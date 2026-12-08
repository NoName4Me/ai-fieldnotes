# 06 · Context 与长期记忆工程体系

> Distill Facts. Resolve Conflicts. Expire Stale Memory.

深入剖析跨会话 AI 长期记忆系统：覆盖四层记忆架构、工作记忆预算、事实提炼、冲突覆写与防记忆腐化、Graphiti 双时态知识图谱（valid_at/invalid_at）、Letta/MemGPT 虚拟内存分页、艾宾浩斯遗忘衰减与多租户隐私隔离，配套 nano-memory 实战。

## 代表开源生态与参考基线

- 参考生态：Mem0 (`mem0ai/mem0`), Zep Graphiti (`getzep/graphiti`), Letta / MemGPT (`letta-ai/letta`)
- 配套从 0 到 1 可运行微缩实战：[`labs/nano-memory/`](labs/nano-memory/README.md)

## 章节目录（00 — 07）

- [00 · 为什么 1M 上下文替代不了记忆系统：四层记忆架构全景](chapters/00-memory-taxonomy.html) — 建立四层 AI 记忆分类学，剖析长窗口替代不了结构化记忆系统的三大工程原因（成本、注意力稀释与事实冲突）。
- [01 · s01 · 工作记忆装配器：Token 预算切片、优先级抢占与 Prefix Cache 守恒](chapters/01-working-memory-budget.html) — 实现确定性 Token 预算分配器，平衡静态系统前缀缓存命中与动态长期记忆召回条数。
- [02 · s02 · 情景记忆与原子事实提炼：Mem0 如何把冗长闲聊浓缩为高信噪比事实](chapters/02-episodic-fact-distillation.html) — 剖析 Mem0 原子事实抽取提示词设计与噪音过滤门禁，实战构建从对话流提炼结构化记忆的管线。
- [03 · s03 · 冲突消解与记忆更新状态机：ADD / UPDATE / DELETE / NOOP 彻底根治记忆腐化](chapters/03-conflict-resolution.html) — 实现 Mem0 核心的四态记忆更新引擎，彻底消灭重复冗余与新旧事实矛盾。
- [04 · s04 · 双时态知识图谱记忆（Zep / Graphiti）：valid_at 与时间旅行查询](chapters/04-bitemporal-memory-graph.html) — 彻底讲透 Graphiti 双时态边（Bi-Temporal Edge）模型，实现既无当前冲突又能回溯任意历史时间点真相的记忆图谱。
- [05 · s05 · 操作系统虚拟内存隐喻：Letta (MemGPT) 自主管理 Core 与 Archival 分页](chapters/05-os-paging-letta-memgpt.html) — 剖析 Letta/MemGPT 的 Core Memory 固定块与 Archival Memory 分页检索机制，对比被动检索与主动记忆管理的适用边界。
- [06 · s06 · 遗忘曲线、多租户隐私隔离与 Mem0 / Zep / Letta 架构横评](chapters/06-decay-privacy-and-landscape.html) — 实现类艾宾浩斯遗忘衰减排序公式与租户硬隔离校验，横评 Mem0、Zep/Graphiti 与 Letta 的工程取舍。
- [07 · 从 0 到 1 复刻 nano-memory：融合 Mem0、Graphiti 与 Letta 的六层长期记忆引擎](chapters/07-nano-memory-capstone.html) — 完整验证 nano-memory 六层代码与自动化单元测试，掌握为任何 Agent 加装长期记忆引擎的落地方法。

## 本地运行配套实战与单元测试

```bash
python3 -m unittest discover -s courses/context-memory/labs/nano-memory -v
python3 courses/context-memory/labs/nano-memory/nano_memory.py --stage all
```
