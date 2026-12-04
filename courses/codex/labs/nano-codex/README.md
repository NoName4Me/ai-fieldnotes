# nano-codex：从 0 到 1 递进复刻 Codex CLI 状态机、补丁协议与原生沙箱策略（`s01 → s06`）

配套课程：[01-E · Codex CLI Rust 内核与 OS 原生沙箱](../../index.html) · 上游参考：[openai/codex](https://github.com/openai/codex)

本实验使用 **零外部依赖 Python 3 标准库** 完整复刻 `codex-core` 的六层核心机制：

| 阶段 | 对应课程章节 | 本层点亮的核心机制 | 关键类 / 函数 |
| --- | --- | --- | --- |
| `s01` | 第 01 章 | `Submission Queue (SQ)` ↔ `Event Queue (EQ)` 强类型队列与精确中断 | `NanoCodexCore.submit()` |
| `s02` | 第 02 章 | 无需数行号的事务型多文件 `apply_patch`（两阶段内存预演原子落盘） | `apply_codex_patch()` |
| `s03` | 第 03 章 | `Rollout` JSONL 持久化恢复与 CI `--output-schema` 强类型校验门禁 | `RolloutRecorder`, `validate_schema()` |
| `s04` | 第 04 章 | Seatbelt/Landlock 风格 `WritableRoots` 沙箱（含 `.git` 只读遮蔽与禁网）+ `Guardian` 风险复核 | `KernelSandboxPolicy`, `GuardianReviewer` |
| `s05` | 第 05 章 | 跨会话 `RolloutMemoryBank` 稳定仓库经验提炼 | `RolloutMemoryBank` |
| `s06` | 第 06 章 | `app-server` 双向 JSON-RPC 审批协议与单向收紧沙箱的并行子智能体 | `handle_app_server_rpc()`, `spawn_subagents()` |

## 快速运行

```bash
python3 -m unittest discover -s courses/codex/labs/nano-codex -v
python3 courses/codex/labs/nano-codex/nano_codex.py
```
