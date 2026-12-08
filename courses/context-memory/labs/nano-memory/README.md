# nano-memory：从 0 到 1 递进构建融合 Mem0 / Graphiti / Letta 的六层长期记忆引擎（`s01 → s06`）

配套课程：[Track 06 · Context 与长期记忆工程体系](../../index.html)

| 阶段 | 核心机制 | 关键符号 |
| --- | --- | --- |
| `s01` | 保护 Prefix Cache 的工作记忆预算装配器 | `pack_working_memory()` |
| `s02` | 过滤瞬态噪音的原子事实提炼器 | `distill_atomic_facts()` |
| `s03` | Mem0 风格四态冲突消解引擎（`ADD / UPDATE / DELETE / NOOP`） | `MemoryReconciler` |
| `s04` | Graphiti 风格双时态知识图谱（`valid_at / invalid_at` 时间旅行） | `BiTemporalGraph` |
| `s05` | Letta/MemGPT 风格自管理 Core Memory + Archival 分页检索 | `SelfEditingMemory` |
| `s06` | 指数遗忘衰减 + 访问频次加固 + 多租户硬隔离存储 | `TenantMemoryStore` |

```bash
python3 -m unittest discover -s courses/context-memory/labs/nano-memory -v
python3 courses/context-memory/labs/nano-memory/nano_memory.py --stage all
```
