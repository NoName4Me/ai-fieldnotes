# DSH 源码分析：从架构图进入实现细节

> 研究对象：`deepseek-ai/deepseek-harness`  
> 基线：2026-11-30 上游公开 master。项目处于 developer preview；以下描述是版本化研究记录，不应视为稳定 API 承诺。

## 11. 从文档地图到真实实现

本专题采用“契约 → 入口 → 状态变化 → 持久化边界 → 失败路径”的阅读方法。不要从一个大类开始顺序阅读所有函数；先确定要验证的行为，再沿调用链追踪。

| 子系统 | 契约/导航 | 实现入口 | 应重点验证 |
|---|---|---|---|
| Agent Loop | `packages/core/agent-loop/README.zh.md` | `src/index.ts`、`src/agent.ts`、`src/inbox.ts` | 创建、恢复、Turn/Step、取消、drain |
| Agent API | `packages/core/agent/README.zh.md` | `src/index.ts`、`src/model-selection.ts`、`src/dispatch.ts` | Registry、Factory、scope、Model Selection |
| Tools | `docs/subsystems/tools.zh.md` | `packages/core/tools/src` | scope、ToolStep、schema、策略、执行结果 |
| Session | `packages/core/session/README.zh.md` | `packages/core/session/src` | Event append、deriveMessages、投影、fork |
| Persistence | Session 子系统文档 | `packages/session/session-persistence-jsonl`、`session-persistence-sqlite` | 写句柄、flush、generation、恢复 |
| Boot | `packages/boot/app-boot/README.zh.md` | `packages/boot/app-boot/src` | Profile 解析、bundle 解析、patch 叠加 |
| Cordis | `docs/cordis-primer.zh.md` | `vendor/cordis` | loader、inject、effect、事件分发 |

## 12. Agent Loop：必须掌握的实现不变量

### 12.1 Turn 与 Step 的真实边界

一个 Step = 一次模型请求及该请求产生的工具调用；一个 Turn = 从领取首批输入开始，到没有待处理工作时结束的工作边界。工具结果通常会让当前 Turn 欠下下一次模型请求，因此一个 Turn 可以有多个 Step。

```text
turn/start
  claim next-step input + one next-turn message
  capture model selection + ToolStep
  assemble prompt -> agent/pre-step
  reject | enter(messages)
    reject / empty first batch -> turn closes without a step
    enter:
      step/start
      agent/request -> llm.prepareCall()
      commit system updates + accepted user messages
      request/header + request/context
      derive & freeze request
      llm/stream
      assistant/message | assistant/attempt
      tool/call -> tools pipeline -> tool/result
      step/end
      pending tool work or inbox input -> next step
turn/stopping -> turn/end
```

### 12.2 领取与提交是两个不同事务阶段

Agent Loop 从 Inbox 领取消息，并不意味着消息已成为模型可见历史。步骤准入还需要经过 prompt assembly、`agent/pre-step`、`agent/request` 与 `prepareCall()`。在异步准备阶段取消时，候选 system 更新和已接纳 user 批次均不会提交。

这是一个重要的“提交边界”设计：Session 只包含已接纳并可供请求重建的事实；尚未成功准备的输入不会伪装成模型已经看过的内容。Inbox 对已领取但尚未开启 Step 的消息另有放回/恢复规则，不能把它误认为 Session Message 回滚。

### 12.3 模型选择和工具集在 Step 开始时捕获

循环在提示词组装前读取模型选择，并捕获该 Agent 根注册表的 ToolStep。捕获值在本 Step 的重试中保持稳定。并发发生的模型或工具注册变化不会改变当前请求的语义，而是在后续步骤重新捕获。

这属于一致性快照：一次模型请求应由同一组路由、工具声明和提示词上下文解释。否则重试可能在相同的 Session 历史上突然看到不同工具或模型，导致难以回放和诊断。

### 12.4 重试并不等于重新执行整个 Step

模型请求终态错误通过 `agent/request-error` waterfall 暴露；监听器可以返回 retry 决策。重试保留已提交的输入、提示词组装与 ToolStep，不重新执行 pre-step 或重复提交用户消息。工具执行错误、middleware 错误和结果处理错误则不是同一重试通道，通常直接结束当前 Turn。

阅读代码时要区分：
- **请求级重试**：同一个已接纳 Step 的模型请求再次尝试。
- **工具结果**：工具执行已经发生，结果必须进入 Session，后续模型 Step 才能解释。
- **插件失败**：扩展点自身失败，不能随意吞掉或伪装成模型可重试错误。

### 12.5 取消也是一条结算路径

取消不是简单抛出 AbortError 后丢弃所有内容。若模型流已经向用户交付文本，循环会结算 interrupted assistant message，保留已交付前缀；尚未派发的模型工具调用会获得合成的 `ABORTED_BEFORE_DISPATCH` 结果，保证工具调用与结果配对。已经提交的工具结果不会因后续取消而消失。

### 12.6 生命周期是资源所有权协议

创建流程包括 Session 获取/恢复、作用域上下文、SessionStore、`session/created`、可选 setup、AgentRegistry 与串行 `agent/created`。只有这些步骤完成后，排队输入才可被驱动。中途失败需要回滚已准备资源。

teardown 顺序强调：停止并 drain 驱动器 → 撤销作用域注册 → 关闭 Session 写句柄 → detach Agent → detach Session。调用方持有的 AgentHandle disposer 绑定到确切条目，防止旧 disposer 移除同 ID 的新实例。

## 13. Tool Pipeline：从模型调用到规范化结果

工具调用不是直接执行一个任意函数。模型可见的 Tool Schema、内部执行实现、权限策略、结果校验和消息投影是不同层次。

上游维护的精确流水线顺序是：先执行 `tools/pre-execute` waterfall，再运行注册的单调守卫；`pre-execute` 可返回 allow、deny 或 ask。ask 通过一次性 `ctx.approval` 处理，获批后仍需经过守卫。随后执行 `tools/execute` waterfall（围绕 dispatch），再执行 `tools/post-execute` waterfall。定义拥有的 `projectContent` 在后置策略前准备内容，流水线对结果快照/规范化，执行 `finalizeContent` 的最后内容不变式，再同步通知 `tools/result`，并将单一规范结果追加为 Session 的 `tool/result`。拒绝会跳过工具主体，但仍然产生结果。

一个适合学习的抽象路径：

```text
model tool call
  -> resolve tool in captured ToolStep / scope
  -> validate input against schema
  -> tools/pre-execute (waterfall)
  -> policy / approval guard
  -> tools/execute (waterfall around dispatch)
  -> executor
  -> validate/normalize output
  -> render/project model-visible content
  -> tools/post-execute
  -> persist tool result
  -> next model step
```

注意：这一路径省略了 UI pending card、工具自有 Session Event、文件系统写意图守卫以及 active-batch additionalContexts FIFO。精确行为以当前 `docs/tool-execution-pipeline.zh.md`、工具子系统参考及源码为准。不同工具还可能包含超时、并发、独占屏障、长任务与 PTC 子调用。

### 13.1 为什么需要 ToolStep

ToolStep 是 Agent 在一个模型步骤中捕获的工具声明集合。它将“模型此刻能看到哪些工具”与“运行时注册表此刻有哪些工具”分开。步骤中途发生的注册变化不会悄悄改变已经发给模型的 schema。

### 13.2 为什么执行前后都需要扩展点

- pre-execute：验证、拒绝、补充执行上下文或调整输入。
- policy/approval：将权限决策与工具实现解耦。
- execute：围绕真正的 dispatch 做沙箱、审计、计时或路由。
- post-execute/finalize：处理规范化输出、记录事实和清理资源。

一个策略拒绝也应形成可解释的工具结果，而不是让模型等待一个永远不会返回的工具调用。审批不可用、拒绝或取消同样进入 deny 分支；审批不是单调守卫的替代品。

### 13.3 PTC 与受控递归

PTC（Programmatic Tool Calling）允许一个工具程序在执行过程中组合调用其他工具。理解时不要将它看作绕过工具系统的“后门”：子调用仍应经过同一受控流水线、scope、策略和结果规范化，否则审批与审计边界会被绕开。

## 14. Session：持久事实与模型历史的分离

Session Event Log 是持久事实来源；`deriveMessages()` 从事件投影模型历史。UI 可能消费实时 stream，统计和列表可能消费不同 projection，但这些都不应替代模型历史的事实来源。

关键区分：
- `assistant/message`：成功结算并进入模型历史的助手消息。
- `assistant/attempt`：失败、重试、取消等已结算尝试的记录，不等同于普通模型消息。
- `agent/assistant-stream`：进程内实时 start/chunk/end 呈现事件；不能独立作为恢复后的模型历史。
- `tool/call` 与 `tool/result`：让模型工具调用历史保持结构完整。
- `turn/*`、`step/*`：工作边界与步骤边界。

### 14.1 JSONL / SQLite 不只是换一种存储格式

持久化 Provider 负责写句柄、flush 屏障、generation 选择、恢复和并发写入约束。SQLite 还可利用 Segment/共享前缀；JSONL 则以文件 generation 形式组织。上层 Session 消费方依赖逻辑事件契约，不应直接依赖某个文件布局。

## 15. 建议的源码调试练习

1. 在 `agent/pre-step` 处观察 reject 与 enter 两条分支，确认空的首批输入如何结束 Turn。
2. 在 `prepareCall()` 前后比较 Session event 数量，验证取消时哪些事件没有提交。
3. 在 `agent/request-error` 返回 retry，确认同一 Step 是否重复执行 pre-step 和 user/message。
4. 在工具执行器中人为抛错，确认它与模型请求错误走不同的错误边界。
5. 中断模型 stream，检查已交付文本是否成为 interrupted assistant message。
6. 在 Agent setup 注册作用域工具，再 dispose Agent，确认注册是否全部撤销。
7. 在 JSONL 与 SQLite Provider 中分别观察 fork 与恢复的写句柄行为。

## 16. 研究结论

DSH Agent Loop 的核心价值不只是“自动循环调用模型”，而是把 Agent 的运行定义为一组有明确提交边界、稳定快照、可回放事件、可取消执行和资源所有权约束的状态转换。工具流水线则把模型意图转换成经过策略控制、执行、规范化和持久化的结果。二者通过 Session Event Log 连接：Loop 决定何时推进，Tools 决定能力如何安全执行，Session 决定哪些事实可被恢复和重建。

## 上游参考

- [Architecture](https://github.com/deepseek-ai/deepseek-harness/blob/master/docs/architecture.zh.md)
- [Agent lifecycle](https://github.com/deepseek-ai/deepseek-harness/blob/master/docs/agent-lifecycle.zh.md)
- [Agent Loop package](https://github.com/deepseek-ai/deepseek-harness/blob/master/packages/core/agent-loop/README.zh.md)
- [Agent API package](https://github.com/deepseek-ai/deepseek-harness/blob/master/packages/core/agent/README.zh.md)
- [Tools subsystem](https://github.com/deepseek-ai/deepseek-harness/blob/master/docs/subsystems/tools.zh.md)
- [Tool execution pipeline](https://github.com/deepseek-ai/deepseek-harness/blob/master/docs/tool-execution-pipeline.zh.md)
- [Session package](https://github.com/deepseek-ai/deepseek-harness/blob/master/packages/core/session/README.zh.md)


## 17. Tool Registry 与 Cordis Loader

新增独立研究文档：[Tool Registry 与 Cordis Loader：组合、准入和生命周期](dsh-tool-registry-loader.md)。它补足了之前分析中仅以架构视角描述工具注册和插件加载的部分，细化到 Scope 层合并、ToolEntries live inclusion、歧义候选、ToolStep 对象身份快照、Loader EntryTree/EntryGroup/Entry，以及 Cordis Fiber/effect 的资源所有权。

重点纠偏：Scope 最近层覆盖与 Registry 同一组合位置的 include 歧义是两种规则；Cordis inject 是 Service 依赖门控，不是 Loader 对所有插件执行全局拓扑排序；当前 Loader 更新保持非事务型，不保证失败时自动恢复旧配置树。


## 18. Prompt Assembly 与 Context Admission

新增独立研究文档：[Prompt Assembly 与 Context Admission](dsh-prompt-context-admission.md)。该研究将 System Prompt sections、Runtime Context 快照、Session Surface 和 Request Envelope 拆分，沿 Agent Loop 的 preStep → agent/pre-step → prepareRequest/llm.prepareCall → refreshContext → Session admission → buildRequest → llm.stream 追踪真实顺序。

关键结论：Prompt Assembly 先形成候选，Session projection 决定准入增量；Runtime Context 是带来源的 user-role snapshot，不是 system section；refreshContext 只刷新动态 context，不重跑 waterfall 或重新求值 tools/sections/variables；Compaction 先替换历史，System Prompt rebuild 与被移除 Runtime Context 的重注入延迟到下一次模型请求。
