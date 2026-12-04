# nano-pi：从 0 到 1 递进复刻 Pi 极简微内核（`s01 → s06`）

配套课程：[01-B · Pi 极简微内核与自扩展 Harness](../../index.html) · 上游参考：[earendil-works/pi](https://github.com/earendil-works/pi)

本实验用 **零外部依赖的 Python 3 标准库** 完整复刻 Pi 最核心的六层工程设计。核心 `run_turn` 循环始终只有二十余行，所有高级能力均沿着章节 `01 → 06` 逐层向外叠加：

| 阶段 | 对应课程章节 | 本层点亮的核心机制 | 关键类 / 函数 |
| --- | --- | --- | --- |
| `s01` | 第 01 章 | 跨厂商归一化消息清洗 + 运行中 `Steering` 插话队列 | `sanitize_for_provider()`, `NanoPiAgent.run_turn()` |
| `s02` | 第 02 章 | 四个原子工具（`read / write / edit / bash`）+ 唯一匹配与尾部截断 | `AtomicToolset` |
| `s03` | 第 03 章 | 单向父指针树状会话（`DAG JSONL`）与零拷贝 `checkout` 原地分叉 | `DagSessionTree` |
| `s04` | 第 04 章 | 进程内 `ExtensionHost` 前后置钩子（高危命令阻断 + 输出脱敏） | `ExtensionHost`, `install_default_guard()` |
| `s05` | 第 05 章 | 树上非破坏性 `Compaction` 摘要节点（保留近期原文确保 `edit` 命中） | `DagSessionTree.compact_active_branch()` |
| `s06` | 第 06 章 | 运行时扩展模块热重载（`/reload`）+ JSON-RPC 服务模式 + 隔离子智能体 | `reload_extensions()`, `handle_rpc_line()`, `delegate_subagent()` |

## 快速运行

```bash
# 运行覆盖 s01..s06 全部六层机制的单元测试
python3 -m unittest discover -s courses/pi/labs/nano-pi -v

# 运行端到端全流程演示（原子编辑 -> 分叉 -> Guard 拦截 -> 压缩 -> 现场写插件热重载）
python3 courses/pi/labs/nano-pi/nano_pi.py
```
