# DeepSeek Harness 源码分析笔记

> 研究对象：`deepseek-ai/deepseek-harness`
> 
> 基线：2026-11-30 公开 master 分支及其中文架构文档。该项目处于 developer preview，分析应视为随源码演进的版本化快照。

## 1. 项目定位

DSH 是一个开源 Agent Harness，基于 Cordis 插件框架构建。上游 README 的核心定位是 **Everything is a Plugin**。模型适配器、工具注册表、会话日志、Agent Loop 等关键产品部分都以插件挂载，产品能力可以通过插件组合和配置覆盖来替换。

这意味着 DSH 的架构中心不是一个继承体系庞大的 Harness 类，而是一个共享 Context 上的插件树：插件通过服务契约获取能力，通过类型化事件协作，通过可逆副作用绑定注册生命周期。

## 2. 源码规模与组织方式

上游仓库是一个规模较大的 TypeScript monorepo，目录主轴包括：

- `apps/`：应用入口，包括 CLI、Web、Desktop、SDK 相关载体。
- `packages/`：功能包，按领域和职责组织，而不是单一应用分层。
- `docs/`：架构、子系统、Cordis 教程、开发指南。
- `vendor/`：被 vendoring 的底层依赖及同步信息。
- `website/`：项目文档网站。
- `python/`、`native/`：额外语言绑定/原生运行时相关内容。

包组覆盖 core、boot、bundle、llm、session、tools、fs、shell、sandbox、subagent、mcp、skill、workspace、client、api、telemetry 等。不能把所有包都当作同一级别的“插件”：有的定义接口，有的实现 Provider，有的是工具 Consumer，有的属于 profile 组装或 UI。

## 3. 核心架构图

```text
Product surfaces
  CLI / Web / Desktop / SDK / ACP
          |
          v
Profile + ordered bundles + patch layers
          |
          v
Cordis Loader -> Plugin tree -> shared Context
          |
          +--> Services / Providers / Consumers
          |      llm, tools, sessions, fs, shell,
          |      subprocess, sandbox, subagents, web...
          |
          +--> Agent Loop
          |      turn -> step -> request -> stream
          |      -> tool pipeline -> next step
          |
          +--> Event domains
                 Session events: durable facts
                 Agent events: live coordination
                 Capability events: cross-cutting policies
```

该图是逻辑关系视图，不能直接等同于 TypeScript import 依赖图。消费方通常依赖服务契约，而非导入某个 Provider 的内部实现。

## 4. Cordis：插件内核

### 4.1 五个核心概念

1. **Plugin**：加载单元，在上下文中贡献服务、事件监听和注册行为。
2. **Context**：共享运行时容器。稳定服务键如 `ctx.llm`、`ctx.tools`、`ctx.sessions`。
3. **Service**：具备明确契约的能力入口。Provider 向上下文提供该服务。
4. **Inject**：声明依赖。Loader 等待依赖服务可用后再执行依赖插件。
5. **Effect / Lifecycle**：工具、事件、提示词、Provider 等注册动作应可撤销，卸载时归还资源。

### 4.2 事件分发语义

上游 Cordis primer 列出五种事件分发模式：

| 模式 | 等待行为 | 主要语义 |
|---|---|---|
| emit | 不等待 | 观察通知 |
| waterfall | 由 next 委托；有返回链 | 包装/修改/短路 |
| parallel | 等待所有监听器 | 并发 fan-out |
| serial | 按序等待 | 顺序异步副作用 |
| bail | 遇到 bail 值停止 | 首个可用处理者 |

Waterfall 是理解 DSH 执行扩展点的关键：监听器可以在下游逻辑周围进行校验、注入上下文或阻止请求。必须遵守事件声明的分发模式，不能将不同模式互换使用。

## 5. 启动与组合机制

### 5.1 Profile / Bundle / Patch

- **Profile**：Harness home 下具名运行时组装，声明有序 Bundle 列表，保存用户安装的树外插件及自己的 patch。
- **Bundle**：可分发的 Cordis 配置与挂载代码集合；它插入的条目仍能被上层 patch 覆盖。
- **Patch**：按插件 ID 定位条目，可替换其整个 config，或插入新条目。

上游架构文档列出的层级顺序：
1. Profile 声明的有序 bundles；
2. 随 bundle 应用的 patch；
3. Profile 的 `cordis.patch.yml`；
4. Harness home patch；
5. 命令行 `--patch` overlay。

Profile 是“运行时由什么组成”的答案，Bundle 是可复用的分发单元，Patch 是配置树变更机制。

### 5.2 随附 Profile

上游架构文档列出 `web`、`headless`、`sdk`、`sdk-minimal`、`acp`。其中 `sdk-minimal` 是刻意保留的独立配置树例外，而不是默认 base profile 的简单删减。

### 5.3 启动器

产品应用通过共享 `dsh` launcher 选择具名 Profile。共享 boot 组件负责环境层、profile/bundle/patch 加载、插件启动和失败诊断；扩展功能优先进入 Profile/Bundle，不应随意增加绕开统一 launcher 的产品入口。

## 6. Core：Agent、Loop、Session、Prompt、Tools

### 6.1 Agent 与 Agent Loop 分离

Core 包地图把 `agent` 和 `agent-loop` 分为两个包：
- `agent` 定义 Agent 接口、实时注册表和事件。
- `agent-loop` 是默认的具体驱动器。

因此插件消费方依赖 Agent 契约，而不是绑定默认循环实现。只有默认“请求模型—运行工具—继续”的生命周期确实无法满足要求，才应实现自定义 Agent。

### 6.2 Turn 与 Step

上游明确区分：
- **Step**：一次模型请求加上该次请求发起的工具调用。
- **Turn**：从领取输入打开，到没有待处理工作时关闭；一个 Turn 可以有多个 Step。

常见路径：
1. Turn 开始，领取下一步输入；
2. 捕获该 Agent 的 ToolStep；
3. 组装系统提示词与工具 schema；
4. `agent/pre-step` 允许、改写或拒绝输入；
5. 记录 Step 与已准入消息；
6. `prepareCall` 绑定 LLM 适配器；
7. `llm/stream` 执行流式请求；
8. 成功消息结算；工具调用经 pre/execute/post/result；
9. 若工具欠下后续请求或 inbox 又有输入，推进下一 Step；
10. 无工作时停止并结束 Turn。

### 6.3 工具流水线

`ToolDefinition` 不只是名称和 execute 函数。其职责通常包括模型 schema、规范输出 schema、执行函数、渲染/投影、超时、并发元数据及可选 UI 展示。调用经 pre-execute、单调策略守卫与审批、around-dispatch、执行主体、内容投影、post-execute、finalize 和结果事件。PTC 子调用仍进入同一受控流水线。

### 6.4 Session Event Sourcing

`dsh-session` 以仅追加事件日志记录模型可见事实，并从日志派生模型历史。核心不是不断覆盖一个 messages 数组，而是事件日志作为事实来源，`deriveMessages()` 投影生成模型历史；UI、统计与会话列表可以有不同投影；JSONL / SQLite 持久化插件负责物理存储；Fork、恢复、Compaction 围绕事件与投影处理。

不是所有 Session Event 都直接发给模型。持久事件、实时 Agent Event 和能力事件应当分开理解。

## 7. Capability Seam

上游把可替换能力建模为三类角色：Service Definition、Service Provider、Consumer。例子：

- `ctx.fs`：fs-local、fs-sandbox、fs-ssh 等 Provider，tool-fs 作为 Consumer。
- `ctx.subprocess`：本地或 SSH 子进程能力，Bash、PTY、LSP 与外部 Subagent 运行时共同消费。
- `ctx.subagents`：进程内、ACP、Codex、Claude Code、DSH SDK 等委派后端。
- `ctx.web`：搜索与抓取 Provider，tool-web 是 Consumer。
- `ctx.sandbox`：把即将执行的进程参数交由环境后端按策略包装。

Seam 的价值是替换 Provider 不必修改 Consumer。但相关 Provider 需要在同一个资源/执行世界中协调，例如文件系统、子进程与沙箱不应各自指向互相矛盾的环境。

## 8. 安全与工程属性

源码设计特别关注工具审批、沙箱与工作区边界、子进程生命周期、取消信号传播、结果 schema、日志格式迁移、插件卸载时的资源回收。因此 Harness 是能力控制平面，不是普通 Prompt wrapper。

## 9. 研究路线与源码锚点

| 主题 | 起点 |
|---|---|
| 全局架构与 Turn Flow | `docs/architecture.zh.md` |
| Cordis 核心概念 | `docs/cordis-primer.zh.md` |
| Agent 轮次时序 | `docs/agent-lifecycle.zh.md` |
| Capability seam | `docs/capability-seams.zh.md` |
| Agent Loop | `packages/core/agent-loop/README.zh.md` |
| Tool Pipeline | `packages/core/tools/README.zh.md`、`docs/subsystems/tools.zh.md` |
| Session | `packages/core/session/README.zh.md` |
| Profile Boot | `packages/boot/app-boot/README.zh.md` |
| Bundle Composition | `packages/bundle/base/README.zh.md` |
| Subagent | `packages/subagent/README.zh.md` |

## 10. 研究结论

DSH 的工程价值不在于某一个 Agent Prompt 或某一个工具，而是把 Agent 运行所需的关键能力都做成可替换的、受生命周期管理的插件系统，并用 Session 事件提供可回放事实。它的主要复杂度也由此而来：组合层级多、契约丰富、事件时序严格、资源所有权与取消语义需要被精心维护。

进一步研究时建议沿“启动组装 → 插件依赖 → Agent 创建 → Turn/Step → 工具流水线 → Session 结算”纵向跟踪，而不是按 packages 目录顺序扫读。
