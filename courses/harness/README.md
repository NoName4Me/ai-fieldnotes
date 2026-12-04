# 01 · Agent Harness 工程体系大专题

> 模型是引擎，Harness 才是整车（The model is the driver; the harness is the vehicle）。

本大专题统合 **7 门独立的开源 Agent Harness 深度课程**，借鉴 `learn.shareai.run` 的剥洋葱渐进教学法（`s01 → s06`，每课聚焦一个正交工程机制并附核心格言），同时为每门新课配套一个**从 0 到 1 五脏俱全的可运行微缩实战（`labs/nano-*`）**。

- 大专题在线中枢：`courses/harness/index.html`

## 子专题矩阵

| 编号 | 独立子专题 | 上游基准项目 | 架构流派定位 | 规模与配套实战 |
|---|---|---|---|---|
| **01-A** | [DeepSeek Harness](../dsh/) | `deepseek-ai/deepseek-harness` | Cordis 插件树与事件溯源内核 | 23 章 + `labs/mini-harness` (TS) + `comparisons` |
| **01-B** | [Pi](../pi/) | `earendil-works/pi` (`pi-mono`) | 极简微内核、4 原子工具与热重载自扩展 | 8 章 + `labs/nano-pi` (`s01→s06`) |
| **01-C** | [OpenCode](../opencode/) | `anomalyco/opencode` | C/S HTTP 守护进程、9 级容错 Edit 与 ACP | 8 章 + `labs/nano-opencode` (`s01→s06`) |
| **01-D** | [Cline](../cline/) | `cline/cline` | IDE 双模型 Plan/Act、Linter 自愈与 Git 快照回滚 | 8 章 + `labs/nano-cline` (`s01→s06`) |
| **01-E** | [Codex CLI](../codex/) | `openai/codex` | Rust `codex-core` 与 Seatbelt/Landlock 原生沙箱 | 8 章 + `labs/nano-codex` (`s01→s06`) |
| **01-F** | [Goose](../goose/) | `aaif-goose/goose` | `oi-kit` 可嵌入状态机、Recipes 与 MCP 原生 | 8 章 + `labs/nano-goose` (`s01→s06`) |
| **01-G** | [OpenHands](../openhands/) | `OpenHands/OpenHands` | 事件流总线、Docker 重隔离容器与 ACI 工具工程 | 8 章 + `labs/nano-openhands` (`s01→s06`) |
