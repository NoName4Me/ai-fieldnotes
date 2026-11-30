# 知识库工程：从检索系统到知识型 Agent

> 一套面向工程实践的系统课程。研究知识数据如何进入系统、如何被检索与验证、如何治理和评估，以及如何成为企业业务能力。

- 在线入口：https://noname4me.github.io/learn-ai-notebook/courses/knowledge-base/
- 分析基线：2026-11-30
- 定位：跨产品、跨数据库、跨框架的知识系统工程；不等同于某一个 RAG 产品教程。

## 学习目标

完成课程后，应该能够：
1. 将知识库拆成数据源、解析、规范化、切分、索引、检索、重排、生成、权限、治理和观测等子系统。
2. 针对文档、表格、代码、FAQ、结构化数据、多模态资料选择合适的表示和检索方式。
3. 建立可复现的离线评估集、线上指标、故障定位与持续优化闭环。
4. 对 WeKnora、RAGFlow、Dify、FastGPT、MaxKB、AnythingLLM、Onyx，以及 LlamaIndex、Haystack、LangChain 等不同类型项目做同维度比较。
5. 从问答扩展到企业搜索、知识运营、流程自动化、智能体、Wiki、决策辅助等业务，并控制权限、成本、延迟与风险。

## 章节地图

| 章节 | 主题 | 核心问题 |
|---|---|---|
| 00 | 知识系统全景与问题定义 | 我们构建的究竟是哪一种知识系统？ |
| 01 | 需求建模与知识域设计 | 谁在什么场景下查询哪些可信知识？ |
| 02 | 总体架构与数据模型 | 数据、控制面、检索面如何拆分？ |
| 03 | 数据接入与同步 | 如何可靠接入文件、系统和增量变更？ |
| 04 | 文档解析与多模态理解 | 如何把 PDF、表格、图片变成结构化事实？ |
| 05 | 清洗、切分与知识表示 | Chunk 多大，如何保留结构与上下文？ |
| 06 | Embedding 与索引构建 | 向量、倒排、稀疏向量和结构化索引如何配合？ |
| 07 | 检索基础与向量数据库 | 召回如何工作，数据库如何选型？ |
| 08 | 高级检索与 RAG 优化 | Query Rewrite、Hybrid、Rerank 如何组合？ |
| 09 | GraphRAG、知识图谱与结构化检索 | 什么时候需要实体关系和图遍历？ |
| 10 | RAG 生成、引用与可信性 | 如何让回答可追溯、可拒答、可验证？ |
| 11 | RAG 评估体系与实验方法 | 如何知道系统真的变好了？ |
| 12 | 生产指标、可观测性与故障诊断 | 如何定位质量、性能、成本和稳定性问题？ |
| 13 | 知识治理、安全与多租户 | 权限如何贯穿索引、检索、缓存和引用？ |
| 14 | 增量更新、版本与生命周期 | 更新、删除和权限变更如何正确传播？ |
| 15 | 开源产品全景与选型 | 平台、引擎、框架、数据库各解决什么？ |
| 16 | WeKnora 架构与源码导读 | 如何从真实完整项目理解知识系统？ |
| 17 | 业务拓展：从问答到知识工作流 | 知识底座还能支撑哪些业务？ |
| 18 | 部署、容量规划与成本优化 | 如何用合理成本稳定运行？ |
| 19 | 综合实战与毕业设计 | 如何搭建可评估、可运营的系统？ |

## 推荐路线

- 建立全景：00 → 01 → 02。
- 做出可用 RAG：03 → 04 → 05 → 06 → 07 → 08 → 10。
- 做成生产系统：11 → 12 → 13 → 14 → 18。
- 理解生态与产品：15 → 16 → 17。
- 独立交付：19。

## 核心判断

- RAG 是知识系统的一种查询时上下文增强技术，不是知识库的全部。
- 向量数据库只负责检索基础设施的一部分，不负责知识正确性。
- 解析、切分、元数据、权限与更新策略，常常比更换 embedding 模型更影响业务结果。
- 没有评估集和可观测性，就无法证明一次“优化”真的有效。
- 选型先判断抽象层：应用平台、RAG 引擎、开发框架、检索基础设施不是同类产品。

## 一手资料

- [Tencent/WeKnora](https://github.com/Tencent/WeKnora)
- [infiniflow/RAGFlow](https://github.com/infiniflow/ragflow)
- [langgenius/dify](https://github.com/langgenius/dify)
- [labring/FastGPT](https://github.com/labring/FastGPT)
- [MaxKB](https://github.com/1Panel-dev/MaxKB)
- [AnythingLLM](https://github.com/Mintplex-Labs/anything-llm)
- [Onyx](https://github.com/onyx-dot-app/onyx)
- [LlamaIndex](https://github.com/run-llama/llama_index)
- [Haystack](https://github.com/deepset-ai/haystack)
- [LangChain](https://github.com/langchain-ai/langchain)
- [Qdrant 文档](https://qdrant.tech/documentation/)
- [Milvus 文档](https://milvus.io/docs)
- [Ragas 指标](https://docs.ragas.io/en/latest/concepts/metrics/available_metrics/)

> 开源项目持续演进。功能、许可证、部署依赖和维护状态应在真实选型时回到仓库及许可证原文核验。本课程是学习用的架构比较，不构成法律或安全背书。
