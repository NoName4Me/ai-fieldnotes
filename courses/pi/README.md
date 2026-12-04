# 01-B · Pi · 极简微内核与自扩展 Harness

> 4 Tools. Sub-1k Prompt. Self-Extending. — 隶属 [Agent Harness 工程体系大专题](../harness/index.html)

深入拆解 earendil-works/pi（原 badlogic/pi-mono）：剖析四包分层 monorepo、小于 1000 Token 系统提示词、read/write/edit/bash 四原子工具、单向树状 DAG 会话、进程内扩展钩子与 /reload 现场自修改机制。

## 上游源码与参考基线

- 上游仓库：[earendil-works/pi](https://github.com/earendil-works/pi)（MIT License）
- 渐进式教学参考：[shareAI-lab/learn-claude-code](https://github.com/shareAI-lab/learn-claude-code)（[learn.shareai.run](https://learn.shareai.run/zh/)）
- 配套从 0 到 1 可运行微缩实战：[`labs/nano-pi/`](labs/nano-pi/README.md)

## 章节目录（00 — 07）

- [00 · 减法的艺术：四包分层架构与“小于 1k Token”哲学](chapters/00-philosophy-and-monorepo.html) — 剖析 Pi 刻意不内置 MCP、Plan 模式与权限弹窗的原因，拆解 ai / agent / tui / coding-agent 四包职责边界。
- [01 · s01 · 最小核心循环：pi-ai 统一流协议与 pi-agent-core](chapters/01-minimal-core-loop.html) — 拆解 pi-ai 如何抹平 15+ 模型厂商的流式工具调用与中途切模型难题，写出永不重写的 30 行主循环。
- [02 · s02 · 四个原子工具够用吗：read / write / edit / bash 的完备性边界](chapters/02-four-atomic-tools.html) — 深入剖析 Pi 为何只保留 4 个内置工具，以及每个工具在行号切片、唯一匹配替换和终端输出防爆上的工程细节。
- [03 · s03 · 单向树状会话（DAG JSONL）：原地分叉、回溯与断点续跑](chapters/03-dag-session-tree.html) — 拆解 Pi 的单文件树状 JSONL 存储结构，实现零拷贝会话分叉（Branching）、叶节点回溯投影与跨重启恢复。
- [04 · s04 · 进程内 TypeScript 扩展与拦截钩子：不弹窗如何守住边界](chapters/04-in-process-extensions.html) — 详解 Pi 的 Extension API 生命周期事件，实战编写高危命令拦截护栏（Guard Extension）与输出脱敏插件。
- [05 · s05 · 透明上下文预算与显式 Compaction：看清每一个 Token 去向](chapters/05-transparent-compaction.html) — 剖析 Pi 拒绝黑盒暗中截断的设计原因，实战在 DAG 会话树上插入可审计、可回退的 Compaction 摘要节点。
- [06 · s06 · /reload 现场自修改、RPC/SDK 四运行模式与文件交接子智能体](chapters/06-hot-reload-and-rpc.html) — 拆解 Pi 现场自编程热重载闭环、Interactive/Print/RPC/SDK 四运行模式与无上下文污染的子智能体协同。
- [07 · 从 0 到 1 复刻 nano-pi：六层合体实战与对照 DSH](chapters/07-nano-pi-capstone.html) — 汇总 s01→s06 六层机制如何在零依赖 Python 中完整跑通，深入对比 Pi 微内核派与 DSH 插件容器派的适用边界。

## 本地运行配套实战测试

```bash
python3 -m unittest discover -s courses/pi/labs/nano-pi -v
python3 courses/pi/labs/nano-pi/nano_pi.py
```
