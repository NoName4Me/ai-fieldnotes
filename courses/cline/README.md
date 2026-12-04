# 01-D · Cline · IDE 实时自愈与 Checkpoint 回滚

> Dual-Model Plan/Act. Linter Closed-Loop. Shadow Git Undo. — 隶属 [Agent Harness 工程体系大专题](../harness/index.html)

深入拆解 cline/cline：剖析跨 VS Code / CLI / Tauri Desktop / @cline/sdk 的统一内核、异构双模型 Plan/Act 切换、写文件后实时采集 IDE Linter/编译器报错的毫秒级自愈环、Shadow Git 隐藏仓库快照回滚与按需加载 Skills。

## 上游源码与参考基线

- 上游仓库：[cline/cline](https://github.com/cline/cline)（Apache-2.0 License）
- 渐进式教学参考：[shareAI-lab/learn-claude-code](https://github.com/shareAI-lab/learn-claude-code)（[learn.shareai.run](https://learn.shareai.run/zh/)）
- 配套从 0 到 1 可运行微缩实战：[`labs/nano-cline/`](labs/nano-cline/README.md)

## 章节目录（00 — 07）

- [00 · 一核多端：从 VS Code 插件到 @cline/sdk、CLI 与 Tauri 桌面架构](chapters/00-multi-surface-core.html) — 梳理 Cline 仓库的多端分层结构，理解 Controller、Task 与宿主环境适配器（HostBridge）的解耦设计。
- [01 · s01 · Controller 与 Task 执行状态机：人机协同流式交互内幕](chapters/01-task-controller-loop.html) — 拆解 Cline Task 类的流式请求循环、ask/say 双向交互协议与分级自动审批矩阵。
- [02 · s02 · 流式 Diff 编辑器与后台终端异步输出监听机制](chapters/02-diff-view-and-terminal-watch.html) — 解剖 Cline 的 replace_in_file 多块顺序解析算法，以及常驻开发服务器异步日志监控设计。
- [03 · s03 · 异构双模型 Plan / Act 架构：工具驱动切换与推理账单优化](chapters/03-dual-model-plan-act.html) — 拆解 Cline 为 Plan 和 Act 分别配置异构模型的工程机制、专用规划响应工具与推理成本最优配比。
- [04 · s04 · 后悔药是怎么炼成的：Shadow Git 隐藏仓库快照与任意步回滚](chapters/04-shadow-git-checkpoints.html) — 详解 Cline 如何利用 GIT_DIR 与 GIT_WORK_TREE 分离实现零侵入 Shadow Git 快照、大目录保护与多粒度恢复。
- [05 · s05 · 写完即验：实时采集 IDE Linter / 编译器报错构建毫秒级自愈环](chapters/05-linter-diagnostic-self-heal.html) — 解剖 Cline 编辑工具如何精准提取新增语法/类型错误，实现零额外命令往返的当场自愈。
- [06 · s06 · .clinerules、按需渐进加载 Skills 与 MCP 生态桥接](chapters/06-clinerules-skills-mcp.html) — 拆解 Cline 的目录级 .clinerules 合并策略、Skills 两阶段按需加载与 MCP 桥接机制。
- [07 · 从 0 到 1 复刻 nano-cline：六层合体实战与 IDE 范式总结](chapters/07-nano-cline-capstone.html) — 跑通 nano-cline 全量自动化测试，横向总结 Pi、OpenCode、Cline 三大 TypeScript 开源 Harness 的核心差异与融合借鉴。

## 本地运行配套实战测试

```bash
python3 -m unittest discover -s courses/cline/labs/nano-cline -v
python3 courses/cline/labs/nano-cline/nano_cline.py
```
