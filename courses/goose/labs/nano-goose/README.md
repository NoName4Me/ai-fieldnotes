# nano-goose：从 0 到 1 递进复刻 Goose `oi-kit` 可嵌入状态机、MCP 网格与 Recipes（`s01 → s06`）

配套课程：[01-F · Goose oi-kit 状态机与 MCP 原生底座](../../index.html) · 上游参考：[aaif-goose/goose](https://github.com/aaif-goose/goose)

本实验使用 **零外部依赖 Python 3 标准库** 完整复刻 Goose 与 `oi-kit` 的六层核心机制：

| 阶段 | 对应课程章节 | 本层点亮的核心机制 | 关键类 / 函数 |
| --- | --- | --- | --- |
| `s01` | 第 01 章 | `oi-kit` 显式单步推进与可随时让出控制权的状态机（`step(state)`） | `OiKitEngine.step()` |
| `s02` | 第 02 章 | 统一双下划线命名空间（`server__tool`）防冲突 MCP 扩展路由器 | `McpMeshRouter` |
| `s03` | 第 03 章 | 宿主外部化存储（`BYO Storage`）与跨工作节点反序列化无损续跑 | `InMemoryHostStorage`, `run_until_yield()` |
| `s04` | 第 04 章 | 四档权限模式（`Autonomous / Smart Approve / Manual / Chat Only`）挂起算子 | `evaluate_permission()` |
| `s05` | 第 05 章 | 严格保护 `ToolCall + ToolResult` 成对闭合边界的水位线压缩算子 | `compact_pair_safe()` |
| `s06` | 第 06 章 | 带 MCP 依赖预检与参数模板绑定的声明式 `Recipes` 执行器 + `acp` 接口 | `instantiate_recipe()` |

## 快速运行

```bash
python3 -m unittest discover -s courses/goose/labs/nano-goose -v
python3 courses/goose/labs/nano-goose/nano_goose.py
```
