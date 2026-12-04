# nano-opencode：从 0 到 1 递进复刻 OpenCode 守护进程与九级编辑容错（`s01 → s06`）

配套课程：[01-C · OpenCode C/S 守护进程与工程化终端](../../index.html) · 上游参考：[anomalyco/opencode](https://github.com/anomalyco/opencode)

本实验使用 **Python 3 标准库（含内置 `sqlite3`）** 完整实现 OpenCode 最具代表性的六层工程设计：

| 阶段 | 对应课程章节 | 本层点亮的核心机制 | 关键类 / 函数 |
| --- | --- | --- | --- |
| `s01` | 第 01 章 | 服务端 `EventBus` 实时事件流广播与零 UI 耦合守护循环 | `EventBus`, `OpenCodeDaemon` |
| `s02` | 第 02 章 | 容错渐进匹配替换链（精确 → 去空白保缩进平移 → 首尾锚点块匹配） | `progressive_edit_replace()` |
| `s03` | 第 03 章 | SQLite WAL 单消息级事务存储与 `sync_since(last_seq)` 断线重连追平 | `SqliteSessionStore` |
| `s04` | 第 04 章 | `plan / build` 只读门禁 + 不破缓存的尾部提醒注入 + 重复调用熔断器 | `inject_mode_reminder()`, `DoomLoopBreaker` |
| `s05` | 第 05 章 | `system[0] / system[1]` 前缀缓存隔离布局 + 远期工具大输出修剪 | `build_layered_system()`, `prune_old_tool_outputs()` |
| `s06` | 第 06 章 | SQLite 父子关联 `@general` 子任务隔离（防套娃）+ JSON-RPC `acp` 协议 | `run_general_subtask()`, `handle_acp_jsonrpc()` |

## 快速运行

```bash
python3 -m unittest discover -s courses/opencode/labs/nano-opencode -v
python3 courses/opencode/labs/nano-opencode/nano_opencode.py
```
