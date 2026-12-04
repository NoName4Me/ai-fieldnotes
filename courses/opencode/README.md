# 01-C · OpenCode · C/S 守护进程与工程化终端

> Server Inside. 9-Stage Edit. Plan Then Build. — 隶属 [Agent Harness 工程体系大专题](../harness/index.html)

深入拆解 anomalyco/opencode（原 sst/opencode）：涵盖 Bun 本地 HTTP/SSE 守护进程与 TUI/Web/IDE 分离架构、edit.ts 九级容错模糊替换器、SQLite 会话重连、plan/build 动态提醒注入、分层缓存系统提示词与 ACP 协议。

## 上游源码与参考基线

- 上游仓库：[anomalyco/opencode](https://github.com/anomalyco/opencode)（MIT License）
- 渐进式教学参考：[shareAI-lab/learn-claude-code](https://github.com/shareAI-lab/learn-claude-code)（[learn.shareai.run](https://learn.shareai.run/zh/)）
- 配套从 0 到 1 可运行微缩实战：[`labs/nano-opencode/`](labs/nano-opencode/README.md)

## 章节目录（00 — 07）

- [00 · 为什么终端 Agent 需要 C/S 架构：HTTP/SSE 守护进程全景](chapters/00-client-server-architecture.html) — 拆解 OpenCode 将 TUI 与本地 HTTP/SSE Server 彻底解耦的设计动机、Monorepo 目录布局与 75+ 模型生态。
- [01 · s01 · 服务端 processor.process() 循环与多端 SSE 实时广播](chapters/01-daemon-session-processor.html) — 剖析 OpenCode 服务端如何用结构化 Part 模型驱动流式执行与多客户端实时同步。
- [02 · s02 · 拯救手抖模型：edit.ts 九级容错替换链与细粒度工具拆分](chapters/02-nine-stage-fuzzy-edit.html) — 逐级解剖 OpenCode edit.ts 的 9 级回退匹配算法、文件级并发写锁，以及拆分 grep/glob/bash 的权限收益。
- [03 · s03 · SQLite 单消息持久化与 opencode attach 断线无感重连](chapters/03-sqlite-session-attach.html) — 拆解 OpenCode 的 SQLite 单消息级事务存储模型，实现跨客户端断线补齐（Catch-up）与多会话管理。
- [04 · s04 · plan / build 双模式动态提醒注入与重复调用熔断器](chapters/04-plan-build-and-loop-guard.html) — 深入剖析 OpenCode agent.ts 的双内置角色权限矩阵、insertReminders() 模式过渡提示词注入与重复调用暂停机制。
- [05 · s05 · system[0] / system[1] 分层缓存隔离与长会话自动压缩](chapters/05-layered-prompt-cache.html) — 解剖 OpenCode llm.ts 的双段式 System Prompt 缓存工程与长程工具输出修剪（Pruning）+ 压缩流水线。
- [06 · s06 · @general 子任务隔离与 opencode acp JSON-RPC 外部控制协议](chapters/06-task-subagent-and-acp.html) — 深入剖析 OpenCode 的 TaskTool (@general 子会话噪音隔离) 与 src/acp/ 编辑器互通标准协议。
- [07 · 从 0 到 1 复刻 nano-opencode：六层合体实战与架构复盘](chapters/07-nano-opencode-capstone.html) — 完整走通 nano-opencode 六层可运行代码与测试套件，总结何时选 Pi 的极简微内核、何时选 OpenCode 的工程化守护进程。

## 本地运行配套实战测试

```bash
python3 -m unittest discover -s courses/opencode/labs/nano-opencode -v
python3 courses/opencode/labs/nano-opencode/nano_opencode.py
```
