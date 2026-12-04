# 01-F · Goose · oi-kit 状态机与 MCP 原生底座

> oi-kit Engine. MCP Native. Reusable Recipes. — 隶属 [Agent Harness 工程体系大专题](../harness/index.html)

深入拆解 Linux 基金会 Agentic AI Foundation (AAIF) 旗舰开源项目 aaif-goose/goose（原 block/goose）：掌握 oi-kit (Open Intelligence Kit) 可嵌入无状态 Rust 状态机、70+ MCP 原生扩展网格、宿主外部化存储（BYO Storage）、可挂起 Approval 算子与参数化 Recipes 工作流包。

## 上游源码与参考基线

- 上游仓库：[aaif-goose/goose](https://github.com/aaif-goose/goose)（Apache-2.0 License）
- 渐进式教学参考：[shareAI-lab/learn-claude-code](https://github.com/shareAI-lab/learn-claude-code)（[learn.shareai.run](https://learn.shareai.run/zh/)）
- 配套从 0 到 1 可运行微缩实战：[`labs/nano-goose/`](labs/nano-goose/README.md)

## 章节目录（00 — 07）

- [00 · 从客户端到可嵌入引擎：Goose 与 oi-kit 双层 Rust 架构全景](chapters/00-aaif-and-oikit-architecture.html) — 梳理 Goose 在 AAIF 开放治理下的双层架构（oi-kit 核心状态机 vs Goose Desktop/CLI/ACP），理解其超越纯写代码的通用自动化定位。
- [01 · s01 · oi-kit 可组合状态机：把执行、审批与压缩拆成纯正交 Operation](chapters/01-oikit-state-machine.html) — 深入拆解 oi-kit 风格显式步进状态机的状态转换图，掌握为什么 Yielding State Machine 是嵌入式 Agent 的黄金模式。
- [02 · s02 · 原生 MCP 工具网格：动态 Schema 发现、命名空间与 70+ 扩展挂载](chapters/02-mcp-native-tool-router.html) — 解剖 Goose 以 MCP 为唯一扩展契约的架构设计、双下划线命名空间防冲突路由与大响应资源引用机制。
- [03 · s03 · 存储控制反转（BYO Storage）：无状态恢复与 WASM / 多语言绑定](chapters/03-host-supplied-storage.html) — 剖析 oi-kit 宿主提供存储（Host-Supplied Storage）的契约设计，演示一次对话横跨两个不同工作节点的无缝漂移。
- [04 · s04 · 状态机级权限门禁：可挂起 Approval Operation 与外部 UI 解耦](chapters/04-composable-approval-ops.html) — 剖析 Goose 的四档权限模式（特别是 Smart Approve 智能分级审批）以及单轮并发工具调用的部分挂起与恢复契约。
- [05 · s05 · 跨宿主会话预算治理：水位线监控与无损上下文压缩算子](chapters/05-watermark-compaction.html) — 重点攻克上下文压缩中最容易引发线上 400 故障的“孤立 ToolResult 切分问题”，实现安全对齐的水位线压缩算子。
- [06 · s06 · 把经验打包成代码：参数化 Recipes 配方分发与 goose acp 子进程服务](chapters/06-declarative-recipes-and-acp.html) — 详解 Goose Recipes 的结构规范（参数校验、依赖扩展声明、子配方组合）以及 goose acp 跨客户端后端协议。
- [07 · 从 0 到 1 复刻 nano-goose：六层合体实战与嵌入式选型总结](chapters/07-nano-goose-capstone.html) — 跑通 nano-goose 全量单元测试，深度对比 Codex CLI 与 Goose 两套 Rust 架构的设计重心差异。

## 本地运行配套实战测试

```bash
python3 -m unittest discover -s courses/goose/labs/nano-goose -v
python3 courses/goose/labs/nano-goose/nano_goose.py
```
