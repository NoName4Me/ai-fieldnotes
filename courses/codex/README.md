# 01-E · Codex CLI · Rust 内核与 OS 原生沙箱

> 97% Rust Core. Kernel Sandbox. Guardian Gated. — 隶属 [Agent Harness 工程体系大专题](../harness/index.html)

深入拆解 openai/codex（97%+ Rust 多 Crate 架构）：掌握 codex-core 共享状态机、apply_patch 结构化补丁协议、零 Docker 依赖的 macOS Seatbelt 与 Linux Landlock 内核级无容器沙箱、Guardian 风险评估模型、Rollout 记忆提炼与 app-server JSON-RPC 协议。

## 上游源码与参考基线

- 上游仓库：[openai/codex](https://github.com/openai/codex)（Apache-2.0 License）
- 渐进式教学参考：[shareAI-lab/learn-claude-code](https://github.com/shareAI-lab/learn-claude-code)（[learn.shareai.run](https://learn.shareai.run/zh/)）
- 配套从 0 到 1 可运行微缩实战：[`labs/nano-codex/`](labs/nano-codex/README.md)

## 章节目录（00 — 07）

- [00 · 为什么重写为 97% Rust：多 Crate 架构与 codex-core 共享内核](chapters/00-rust-workspace-overview.html) — 剖析 Codex 从 TypeScript 全面转向 Rust 的三大工程原因，梳理 codex-core、linux-sandbox、seatbelt 与 app-server 的职责边界。
- [01 · s01 · codex-core 异步状态机：流聚合、结构化事件与取消传播](chapters/01-codex-core-state-machine.html) — 解剖 codex-core 的 Submission Queue 与 Event Queue 双通道契约、Turn 生命周期及精确中断传播。
- [02 · s02 · 结构化 apply_patch 补丁协议与受控 PTY 交互终端](chapters/02-structured-apply-patch.html) — 深入剖析 Codex 专有 apply_patch DSL 的语法设计动机、上下文模糊寻址与多文件事务原子回滚机制。
- [03 · s03 · Rollout 轨迹日志、codex exec --json CI Schema 与云端交接](chapters/03-rollout-log-and-exec-json.html) — 拆解 Codex 的本地 Rollout JSONL 持久化恢复机制，以及 codex exec --json --output-schema 在自动化流水线中的工程价值。
- [04 · s04 · 零容器隔离：macOS Seatbelt 与 Linux Landlock 内核沙箱及 Guardian 复核](chapters/04-os-native-sandbox.html) — 彻底讲透 macOS Seatbelt (SBPL) 与 Linux Landlock + seccomp 的隔离机制、.git 目录只读保护细节及 Guardian 审批模型。
- [05 · s05 · 多模型分级协同：主模型编码、Guardian 审计与 Mini 模型记忆提炼](chapters/05-multi-model-rollout-memory.html) — 剖析 Codex 的多模型职责矩阵、从历史 Rollout 轨迹异步提炼结构化仓库记忆，以及长程任务自动压缩。
- [06 · s06 · app-server JSON-RPC 双向审批协议、MCP/Skills 与并行子智能体](chapters/06-app-server-and-subagents.html) — 解剖 codex app-server 的 Thread/Turn/Item 三级协议模型、反向审批请求机制与受沙箱约束的并行子智能体。
- [07 · 从 0 到 1 复刻 nano-codex：六层合体实战与系统级安全复盘](chapters/07-nano-codex-capstone.html) — 本地跑通 nano-codex 全量单元测试，复盘系统级原生沙箱与纯应用层钩子拦截的本质安全代差。

## 本地运行配套实战测试

```bash
python3 -m unittest discover -s courses/codex/labs/nano-codex -v
python3 courses/codex/labs/nano-codex/nano_codex.py
```
