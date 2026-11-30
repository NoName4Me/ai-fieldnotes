# DSH 源码专题：Prompt Assembly 与 Context Admission

> 研究基线：2026-11-30 上游公开 master。项目处于 developer preview；本文描述当前实现，不是稳定 API 承诺。

## 1. 四种状态，不要混成一个 prompt 字符串

| 输入面 | 主要内容 | 所有者/机制 | Session 表现 |
|---|---|---|---|
| System Prompt | persona、规则、工具指导、指令段 | `dsh-system-prompt` registry | `system/message` append / replace |
| Runtime Context | 当前工作区、运行环境等动态事实 | context providers + RuntimeContextProjection | 带来源的 `user/message` snapshot |
| Session Surface | 已准入对话、tool call/result、steering、上下文快照 | Session event log + surface projection | 从日志派生的当前模型历史 |
| Request Envelope | provider/model、adapter context、tools、toolHistory、signal | Agent Loop + LLM adapter | `request/header`、`request/context` 与派生请求 |

Prompt Assembly 是候选计算；Admission 是写入 Session；Request Build 是从已准入表层派生模型输入。三者的失败与时序边界不同。

## 2. Agent Loop 的真实顺序

在 `packages/core/agent-loop/src/agent.ts`：

1. `preStep()` 从 Inbox claim 消息，捕获 Model Selection 和 `ToolStep`。
2. 调用 `systemPrompt.assemble({ session, scope, modelSelection, toolStep, ... })`，得到本 Step 的候选 PromptAssembly。
3. 执行 `agent/pre-step` waterfall。它可以 reject 或改写待提交输入；默认分支会投影 runtime-context 候选。
4. `step()` 首先调用 `prepareRequest()`：执行 `agent/request` waterfall，并调用 `llm.prepareCall()` 绑定 adapter。
5. 准备成功后，调用 `systemPrompt.refreshContext()` 刷新动态 context provider，再运行 `RuntimeContextProjection.project()`。
6. 首次尝试调用 `assembly.systemUpdates(retry)`，把 system prompt delta/rebuild 写入 Session；再追加 claim 的 user input 与当前 runtime context snapshot。
7. `buildRequest()` 记录 canonical request header、request context，调用 `session.deriveMessages()` 和 `session.toolHistory()`，构建冻结的 GenerateOptions。
8. 最后才调用 `preparedCall.stream(request)` 或 `llm.stream(request)`。

重要边界：`llm.prepareCall()` 在 prompt/context Session admission 之前。除 `NO_ADAPTER` 的兼容回退外，prepareCall 失败不会先提交候选 system/user 内容。agent/pre-step reject 发生在 step/start 之前。模型 stream 失败则发生在已准入输入之后，历史输入已经成为 Session 事实。

## 3. System Prompt Registry

源码：[packages/core/system-prompt/src/index.ts](https://github.com/deepseek-ai/deepseek-harness/blob/master/packages/core/system-prompt/src/index.ts)

### 3.1 四类贡献

- `section()`：有名称、有顺序的 system prompt 段；支持静态文本或按 AssembleContext 求值的回调。
- `context()`：动态运行时事实，按 order 排序；scope 可以覆盖全局同名 context。
- `tools()`：工具 schema provider。global 与匹配 scoped providers 都可贡献，按当前 ToolStep 返回模型可见集合。
- `variable()`：严格模板变量；scoped variable 覆盖 global 同名变量。

Section 顺序为 `order` 数值升序，平手时按名称 code-unit 顺序，避免依赖 locale。默认对文本执行严格 `{{variable}}` 插值；未知变量、缺值和格式错误都会使组装失败。设置 `interpolate: false` 可保留字面文本。

### 3.2 Scope 和来源生命周期

Section 在每个 scope 内允许同名的多个 registration；当前层最后一个活跃注册生效，最近 scope 覆盖祖先。Disposer 只撤销精确 registration，若遮蔽项被释放则暴露下一条仍活跃的定义。

只有 Session 以前提交过该名称、且当前可见 scope chain 已没有活跃注册，下一次 assembly 才产生 retirement 通知。退役不会调用已卸载 provider 的回调；它使用最后释放 registration 捕获的字面通知或默认通知。

### 3.3 Waterfall 的权限边界

`system-prompt/assemble` waterfall 可以变换 section/context/variables 的 presentation；工具声明仍由 tool providers 所有。有效的 `complete: true` section 在 waterfall 之后恢复为唯一 section，因此 middleware 不能追加或改写完整提示词。多个 complete section 会使 assembly 失败。

### 3.4 Tool schema order

每个 provider 返回 `schemas`，可额外返回限制前的 `knownNames`。Schema 参数会 `structuredClone`，将模型可见 schema 从 provider 对象中分离。若配置 `toolOrder`，它必须恰好包含一次 `<unlisted-tools>`；未知名称会失败，已知但当前 scope/限制下不可见的工具不会出现在输出里。未列出的实际工具按名称排序，插入 rest marker 所在位置。

## 4. System Admission：候选对比已提交投影

源码：
- [admission.ts](https://github.com/deepseek-ai/deepseek-harness/blob/master/packages/core/system-prompt/src/admission.ts)
- [projection.ts](https://github.com/deepseek-ai/deepseek-harness/blob/master/packages/core/system-prompt/src/projection.ts)

`assemble()` 捕获候选 sections、contexts、variables 和 tools，并返回 `systemUpdates(retry)`。后者在调用时读取 Session 的 `SectionAdmissions` projection（由 Session event log 折叠），决定 append/rebuild/no-op。

| 条件 | 写入行为 |
|---|---|
| Session 首次准入 | 建立 system head；即使内容为空也保留锚点 |
| 新 section | 追加归属该 section 的 system message |
| section 文本变化 | 追加 replacement notice + 新文本 |
| 只改变 order | 追加新 section 状态，不需要替换通知 |
| 最后一个可见 registration 释放 | 对曾提交的来源追加 retirement notice |
| 候选与已提交状态相同 | 不写入 |
| complete prompt 进入/退出 | 通过 reset 语义替换完整提示词 |
| compaction summary 已提交 | projection 设置 `needsRebuild`；下一次模型尝试重建 system head |

这是追加式 Session 日志，不是原地编辑旧消息。System message 的 `source.sections` 为文本块保留来源归属、顺序和状态，projection 由此恢复已提交的每个来源。

### 4.1 Retry 的特殊行为

`systemUpdates(retry)` 在 retry 且没有 pending rebuild 时返回空数组。一次 Step 内，其他 writer 在两次尝试之间追加的 system changes 不会改变已捕获的 assembly；来源变化等下一次 assembly。若期间 compaction 设置 `needsRebuild`，retry 允许只提交 rebuild。这使一次 Step 的 section/tools/variables 快照保持稳定。

## 5. Runtime Context：带来源的 User Message 快照

源码：[runtime-context.ts](https://github.com/deepseek-ai/deepseek-harness/blob/master/packages/core/agent-loop/src/runtime-context.ts)

Runtime context 与 system prompt sections 是不同的数据面。它被渲染为带 `<system-reminder>` 包装的 user-role message，并记录：

`source: { kind: 'runtime-context', form: 'snapshot', sections }`

`RuntimeContextProjection` 从 Session 最新保留的 runtime-context message 恢复 retained state，并监听 `session/event`：

- 新 runtime-context user message 成为 retained snapshot。
- 若 surface replacement 遮蔽了 retained message，则 retained 变为 `null)。
- `undefined)：从未存在过快照。
- `null)：曾有快照，但当前 surface 已无该快照。
- 对象：当前保留快照的 seq 和结构化 sections。

`project(sections)` 用 `deepEqualJson` 比较结构化 sections。未变化时不追加；首次快照使用初始介绍；后续变化声明覆盖先前版本；当前集合变空时追加明确的 “Current runtime context: none” 提醒，避免旧事实仍留在历史或摘要中。Proposal 本身不推进 committed state，只有 Session append 事件才会推进投影。

## 6. refreshContext：只刷新动态 context

`SystemPrompt.refreshContext(assembly, context)` 在请求准入前再次读取当前已注册 context providers 的文本，并重新应用 suppression：

- 被抑制的 optional context 会移除。
- `required: true` context 即使 optional context 被抑制也保留。
- assembly 后新注册的 required context 会补入正确的 order。
- assembly waterfall 临时添加的 context 保留其 accepted value。
- 不重跑 waterfall，也不重新求值 sections、tools 或 prompt variables。

这是一条明确的 Step consistency boundary：一个 Step 不会因中途插件变动而重新获得另一套工具 schema 或行为指令；只有 runtime facts 可以在请求准入前刷新。

## 7. Compaction 与 Prompt/Context 的恢复

源码：
- [compaction-basic/index.ts](https://github.com/deepseek-ai/deepseek-harness/blob/master/packages/compaction/compaction-basic/src/index.ts)
- [compaction-basic/region.ts](https://github.com/deepseek-ai/deepseek-harness/blob/master/packages/compaction/compaction-basic/src/region.ts)
- [summarizer.ts](https://github.com/deepseek-ai/deepseek-harness/blob/master/packages/compaction/compaction-basic/src/summarizer.ts)

### 7.1 压缩范围与事务

BasicCompaction 使用 TokenMeter 价格测量当前 Session surface。正常 pressure 达阈值后，可先调用 tool-result pruner 再重新测量；context overflow 路径绕过正常 threshold/retained-tail policy，尝试一次有用的平衡缩减。

Range selection 以 surface positions 为准：
- 初始 system head 不参与压缩。
- 保留最近的 token tail。
- 通过 tool-pairing checks，避免切断 assistant tool-call/result 配对。
- 在异步 summarization 期间检查 surface stability，避免用过期范围覆盖并发变化。

压缩事务先写入 `compaction/start` 作为持久 lock，再生成摘要；成功时写入 summary 事件和带 `surfaceOp: replace` 的 user checkpoint，最后写入 `compaction/end`。中途失败尝试闭合 end；close 失败则留下可检测的 unmatched start。

### 7.2 为什么压缩后延迟重建 System Prompt

`sectionAdmissionsDefinition` 看到 `compaction/summary` 后设置 `needsRebuild`。压缩本身不立即写 system message，因为手动压缩可以在 idle session 运行，而已发布的 Session surface 规则要求普通 system message 写入位于开放 model step 内。

下一次模型尝试重新按当前 scope/provider 求值当前来源，并把完整 system prompt reset 写入头节点。它不是恢复压缩终点当时的历史 prompt，而是恢复当前活跃注册来源；未提交的变化也会被捕获。重建成功后清除 needsRebuild。

### 7.3 摘要请求如何复用 KV Cache 前缀

默认 summarizer 复用被压缩对话的 system prompt、tools 和原始消息前缀，将 compaction instruction 作为最后一条 user message，再通过 `ctx.llm.stream()` 发起 purpose='compaction' 的请求。这样尽量保持原请求的 warm prefix，避免另起一个不同的 summarizer system prompt。摘要输出只保留文本，拒绝 image output，并写入结构化 checkpoint framing。

### 7.4 Runtime Context 为什么也会重注入

若被压缩范围遮蔽了 retained runtime-context message，projection 会清空 retained seq。下一次 preStep 重新生成当前 context snapshot，并在请求准入时追加。若当前事实已经为空，则追加显式清空提醒。

## 8. Token 与 KV Cache 的工程权衡

- System Prompt 普通增量追加保留历史，但新指令从追加位置开始影响后续输入。
- Runtime Context 变化同样以 user message 追加，不重写前缀。
- Tools/schema 属于请求 envelope；变化会改变 request header/tools 序列，并可能改变 adapter 的缓存前缀。
- Compaction 以 surface replacement 改变历史序列；下一次请求会从重建后的 system head 开始。
- KV Cache 是否能复用，取决于最终 adapter wire serialization 的 token 前缀是否一致，而不是 Session event 是否采用 append。

## 9. 调试实验

1. 在 `agent/pre-step` 返回 reject，确认没有 step/start 与 prompt/context admission。
2. 让 `llm.prepareCall()` 失败，确认候选 assembly 不会先写入 Session。
3. 修改 section 文本，检查是否追加 replacement notice 与新段。
4. 只修改 section order，检查是否写入新来源状态但没有 replacement notice。
5. 释放同名 section 的最后一个注册，检查 retirement 何时发生。
6. 将 optional runtime context suppression 打开，确认 required context 仍存在。
7. 在一个 Step 内更新工具注册，确认当前 assembly/toolStep 不会重新捕获。
8. 压缩掉 runtime-context snapshot，观察下一次模型请求重新注入。
9. 压缩 Session 后，在下一次请求检查 system head rebuild，而不是压缩时立即 rebuild。
10. 对比摘要请求与原请求的 system/tools/history 前缀，确认 compaction instruction 位于末尾。

## 10. 研究结论

DSH 的 Prompt Assembly 不是字符串模板，而是一套有来源身份、作用域、顺序、变量解析、工具 schema、动态事实和 Session admission 的状态系统。System Prompt 通过 section projection 管理长期指令；Runtime Context 通过结构化快照管理易变事实；Session surface 是恢复和派生请求的权威来源；Compaction 则以 replacement 改变历史，并把 prompt rebuild 与 runtime-context reinjection 延迟到下一次请求准入。理解这些边界，才能预测动态配置变化、重试、压缩和恢复时模型真正看到什么。
