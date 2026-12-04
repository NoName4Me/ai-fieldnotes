# nano-cline：从 0 到 1 递进复刻 Cline 双模型、自愈诊断与时光机回滚（`s01 → s06`）

配套课程：[01-D · Cline IDE 实时自愈与 Checkpoint 回滚](../../index.html) · 上游参考：[cline/cline](https://github.com/cline/cline)

本实验用 **零外部依赖 Python 3 标准库（结合内置 `ast` 静态语法检查器）** 完整实现 Cline 的六大核心机制：

| 阶段 | 对应课程章节 | 本层点亮的核心机制 | 关键类 / 函数 |
| --- | --- | --- | --- |
| `s01` | 第 01 章 | 分级自动审批（`AutoApprovePolicy`）与“驳回附言纠偏”人机循环 | `AutoApprovePolicy`, `NanoClineTask` |
| `s02` | 第 02 章 | 单调游标多块 `SEARCH / REPLACE` 流式局部补丁引擎 | `apply_search_replace_blocks()` |
| `s03` | 第 03 章 | 异构双模型 `Plan / Act` 路由与 `plan_mode_respond` 模式切换 | `DualModelRouter` |
| `s04` | 第 04 章 | 零污染工作区快照追踪器（`ShadowCheckpointTracker`）一键时光倒流 | `ShadowCheckpointTracker` |
| `s05` | 第 05 章 | 写文件后实时采集新增语法/编译诊断差集（`After - Before`）内联自愈 | `collect_workspace_diagnostics()` |
| `s06` | 第 06 章 | 常驻 `.clinerules` 规则合并与两阶段按需展开 `SkillRegistry` | `load_clinerules()`, `SkillRegistry` |

## 快速运行

```bash
python3 -m unittest discover -s courses/cline/labs/nano-cline -v
python3 courses/cline/labs/nano-cline/nano_cline.py
```
