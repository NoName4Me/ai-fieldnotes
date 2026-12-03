// Single source of truth for all tracks, chapters, foundations, and docs.
// Used by the homepage, command palette (Cmd/Ctrl+K), progress tracker, and navigation.
window.AI_NOTEBOOK_CATALOG = {
  tracks: [
    {
      id: 'dsh',
      code: '01',
      title: 'DeepSeek Harness',
      shortTitle: 'DSH · Agent 运行时',
      tagline: 'Everything is a Plugin. 从源码拆解可组合、可观测、可恢复的 Agent 运行时。',
      url: 'courses/dsh/index.html',
      status: 'active',
      statusLabel: '精讲 · 含交互实验',
      upstream: { label: 'deepseek-ai/deepseek-harness', url: 'https://github.com/deepseek-ai/deepseek-harness' },
      groups: [
        { name: '基础与源码内核', range: '00–10' },
        { name: '工程化进阶', range: '11–15' },
        { name: '高级架构与生产', range: '16–18' },
        { name: '运行时深挖', range: '19–22' }
      ],
      items: [
        { id: 'dsh-00', no: '00', group: '基础与源码内核', title: 'Harness 到底是什么？', path: 'courses/dsh/chapters/00-mental-model.html', tags: 'model agent loop harness runtime 心智模型 交互实验' },
        { id: 'dsh-01', no: '01', group: '基础与源码内核', title: 'Cordis：一切皆插件的运行时', path: 'courses/dsh/chapters/01-cordis.html', tags: 'cordis plugin context service inject effect 生命周期 模拟器' },
        { id: 'dsh-02', no: '02', group: '基础与源码内核', title: 'Profile、Bundle 与 Patch：系统如何被拼出来', path: 'courses/dsh/chapters/02-composition.html', tags: 'profile bundle patch overlay 配置 组装' },
        { id: 'dsh-03', no: '03', group: '基础与源码内核', title: 'Agent Loop：一次对话如何运行', path: 'courses/dsh/chapters/03-agent-loop.html', tags: 'turn step request streaming tool call 状态机' },
        { id: 'dsh-04', no: '04', group: '基础与源码内核', title: '工具不是函数：注册、策略与执行流水线', path: 'courses/dsh/chapters/04-tools.html', tags: 'tool schema registry pre execute post approval ptc 沙盒' },
        { id: 'dsh-05', no: '05', group: '基础与源码内核', title: 'Session Event Sourcing：模型历史如何可重建', path: 'courses/dsh/chapters/05-session.html', tags: 'session event sourcing projection compaction 回放' },
        { id: 'dsh-06', no: '06', group: '基础与源码内核', title: '可替换能力：LLM、Filesystem、Shell、Subagent', path: 'courses/dsh/chapters/06-capabilities.html', tags: 'capability seam llm fs shell subagent 解耦' },
        { id: 'dsh-07', no: '07', group: '基础与源码内核', title: '沿源码走一遍：从启动到工具结果', path: 'courses/dsh/chapters/07-source-lab.html', tags: 'source code walkthrough 源码实战 调试' },
        { id: 'dsh-08', no: '08', group: '基础与源码内核', title: 'Agent Loop 内部：从状态机到提交边界', path: 'courses/dsh/chapters/08-runtime-internals.html', tags: 'runtime internals inbox commit boundary retry abort teardown' },
        { id: 'dsh-09', no: '09', group: '基础与源码内核', title: 'Tool Registry 与 Loader：组合、准入和生命周期', path: 'courses/dsh/chapters/09-tool-registry-loader.html', tags: 'registry loader scope live inclusion toolstep effect' },
        { id: 'dsh-10', no: '10', group: '基础与源码内核', title: 'Prompt Assembly 与 Context Admission', path: 'courses/dsh/chapters/10-prompt-context-admission.html', tags: 'prompt assembly context admission kv cache compaction' },
        { id: 'dsh-11', no: '11', group: '工程化进阶', title: 'Agent 端到端执行链路', path: 'courses/dsh/chapters/11-end-to-end-execution.html', tags: 'end to end execution boundary failure recovery 端到端' },
        { id: 'dsh-12', no: '12', group: '工程化进阶', title: 'Session、History 与 Memory', path: 'courses/dsh/chapters/12-session-memory.html', tags: 'session history memory event log projection 记忆' },
        { id: 'dsh-13', no: '13', group: '工程化进阶', title: 'Tool Runtime 安全与权限', path: 'courses/dsh/chapters/13-tool-security.html', tags: 'security permission sandbox approval ssrf prompt injection 安全' },
        { id: 'dsh-14', no: '14', group: '工程化进阶', title: 'Agent Observability 与调试', path: 'courses/dsh/chapters/14-observability.html', tags: 'observability trace span replay metrics 可观测性 调试' },
        { id: 'dsh-15', no: '15', group: '工程化进阶', title: 'Agent Evaluation 与 Benchmark', path: 'courses/dsh/chapters/15-agent-evaluation.html', tags: 'evaluation benchmark dataset scorer 评测' },
        { id: 'dsh-16', no: '16', group: '高级架构与生产', title: 'Context Engineering', path: 'courses/dsh/chapters/16-context-engineering.html', tags: 'context engineering token budget retrieval compression 上下文工程' },
        { id: 'dsh-17', no: '17', group: '高级架构与生产', title: 'Multi-Agent 与任务编排', path: 'courses/dsh/chapters/17-multi-agent.html', tags: 'multi-agent supervisor handoff planner executor blackboard 编排' },
        { id: 'dsh-18', no: '18', group: '高级架构与生产', title: 'Production Runtime', path: 'courses/dsh/chapters/18-production-runtime.html', tags: 'production multi-tenant queue sandbox rollout 生产运行时' },
        { id: 'dsh-19', no: '19', group: '运行时深挖', title: '并发、取消与资源所有权', path: 'courses/dsh/chapters/19-concurrency-cancellation.html', tags: 'concurrency cancellation abortsignal drain teardown 并发' },
        { id: 'dsh-20', no: '20', group: '运行时深挖', title: 'Session 持久化、恢复与一致性', path: 'courses/dsh/chapters/20-session-durability.html', tags: 'durability wal sqlite jsonl crash recovery 持久化' },
        { id: 'dsh-21', no: '21', group: '运行时深挖', title: '模型协议、流式响应与请求生命周期', path: 'courses/dsh/chapters/21-model-protocol.html', tags: 'model protocol streaming adapter retry token 协议' },
        { id: 'dsh-22', no: '22', group: '运行时深挖', title: 'Plugin Runtime：依赖、生命周期与隔离', path: 'courses/dsh/chapters/22-plugin-runtime.html', tags: 'plugin runtime dependency graph scope hot reload 插件' }
      ]
    },
    {
      id: 'knowledge-base',
      code: '02',
      title: 'Knowledge Systems',
      shortTitle: '知识库工程与 RAG',
      tagline: 'Knowledge is a system, not a vector DB. 覆盖全链路检索、评估、治理、WeKnora 源码与产品落地。',
      url: 'courses/knowledge-base/index.html',
      status: 'active',
      statusLabel: '全链路 · 30 章体系',
      upstream: { label: 'Tencent/WeKnora', url: 'https://github.com/Tencent/WeKnora' },
      groups: [
        { name: '架构、接入与检索', range: '00–10' },
        { name: '评估、治理与开源生态', range: '11–19' },
        { name: '产品落地与治理运营', range: '20–29' }
      ],
      items: [
        { id: 'kb-00', no: '00', group: '架构、接入与检索', title: '知识库不等于 RAG：知识系统的边界', path: 'courses/knowledge-base/chapters/00-landscape.html', tags: 'rag landscape knowledge system 全景' },
        { id: 'kb-01', no: '01', group: '架构、接入与检索', title: '需求建模：知识域、用户、任务与数据边界', path: 'courses/knowledge-base/chapters/01-requirements.html', tags: 'requirements sla 需求建模' },
        { id: 'kb-02', no: '02', group: '架构、接入与检索', title: '总体架构：数据面、控制面与在线查询面', path: 'courses/knowledge-base/chapters/02-architecture.html', tags: 'architecture control plane data plane 总体架构' },
        { id: 'kb-03', no: '03', group: '架构、接入与检索', title: '数据接入：连接器、增量同步与可靠任务', path: 'courses/knowledge-base/chapters/03-ingestion.html', tags: 'ingestion connector cdc webhook dlq 数据接入' },
        { id: 'kb-04', no: '04', group: '架构、接入与检索', title: '文档解析：PDF、版面、表格、图片与 OCR', path: 'courses/knowledge-base/chapters/04-parsing.html', tags: 'parsing pdf layout table ocr 文档解析' },
        { id: 'kb-05', no: '05', group: '架构、接入与检索', title: '清洗、切分与知识表示', path: 'courses/knowledge-base/chapters/05-chunking.html', tags: 'chunking parent-child metadata 切分' },
        { id: 'kb-06', no: '06', group: '架构、接入与检索', title: 'Embedding 与多路索引构建', path: 'courses/knowledge-base/chapters/06-embedding-index.html', tags: 'embedding dense sparse bm25 index 索引' },
        { id: 'kb-07', no: '07', group: '架构、接入与检索', title: '检索基础与向量数据库选型', path: 'courses/knowledge-base/chapters/07-vector-db.html', tags: 'vector db ann hnsw ivf milvus qdrant pgvector 向量数据库' },
        { id: 'kb-08', no: '08', group: '架构、接入与检索', title: '高级检索：Hybrid、Rerank 与 Query Planning', path: 'courses/knowledge-base/chapters/08-advanced-retrieval.html', tags: 'hybrid rrf rerank hyde mmr 高级检索' },
        { id: 'kb-09', no: '09', group: '架构、接入与检索', title: 'GraphRAG、知识图谱与结构化查询', path: 'courses/knowledge-base/chapters/09-graph-rag.html', tags: 'graphrag knowledge graph text-to-sql 知识图谱' },
        { id: 'kb-10', no: '10', group: '架构、接入与检索', title: '答案生成、引用、拒答与可信性', path: 'courses/knowledge-base/chapters/10-generation.html', tags: 'generation citation grounding abstention 生成与引用' },
        { id: 'kb-11', no: '11', group: '评估、治理与开源生态', title: 'RAG 指标体系与实验设计', path: 'courses/knowledge-base/chapters/11-evaluation.html', tags: 'evaluation recall mrr ndcg faithfulness 评估' },
        { id: 'kb-12', no: '12', group: '评估、治理与开源生态', title: '生产指标、Tracing 与故障诊断', path: 'courses/knowledge-base/chapters/12-observability.html', tags: 'observability tracing latency 可观测性' },
        { id: 'kb-13', no: '13', group: '评估、治理与开源生态', title: '知识治理：权限、安全、隐私与多租户', path: 'courses/knowledge-base/chapters/13-governance.html', tags: 'acl rbac multi-tenant security 权限 安全' },
        { id: 'kb-14', no: '14', group: '评估、治理与开源生态', title: '增量更新、删除、版本与索引一致性', path: 'courses/knowledge-base/chapters/14-lifecycle.html', tags: 'lifecycle incremental delete version consistency 生命周期' },
        { id: 'kb-15', no: '15', group: '评估、治理与开源生态', title: '开源产品全景：平台、引擎、框架与数据库', path: 'courses/knowledge-base/chapters/15-ecosystem.html', tags: 'ecosystem ragflow dify fastgpt maxkb onyx 开源选型' },
        { id: 'kb-16', no: '16', group: '评估、治理与开源生态', title: 'WeKnora：从 RAG 到 Agent 与 Wiki 的知识平台', path: 'courses/knowledge-base/chapters/16-weknora.html', tags: 'weknora tencent go python docreader 源码研究' },
        { id: 'kb-17', no: '17', group: '评估、治理与开源生态', title: '上层业务拓展：知识如何成为生产力', path: 'courses/knowledge-base/chapters/17-business.html', tags: 'business value use cases 业务拓展' },
        { id: 'kb-18', no: '18', group: '评估、治理与开源生态', title: '部署、容量规划与成本优化', path: 'courses/knowledge-base/chapters/18-production.html', tags: 'deployment capacity slo cost 生产部署' },
        { id: 'kb-19', no: '19', group: '评估、治理与开源生态', title: '毕业设计：构建可评估的企业知识系统', path: 'courses/knowledge-base/chapters/19-capstone.html', tags: 'capstone 综合实战' },
        { id: 'kb-20', no: '20', group: '产品落地与治理运营', title: '知识产品地图：从底座到用户价值', path: 'courses/knowledge-base/chapters/20-product-map.html', tags: 'product map 产品地图' },
        { id: 'kb-21', no: '21', group: '产品落地与治理运营', title: '企业搜索：统一发现组织知识', path: 'courses/knowledge-base/chapters/21-enterprise-search.html', tags: 'enterprise search 企业搜索' },
        { id: 'kb-22', no: '22', group: '产品落地与治理运营', title: '智能客服：知识、会话与业务动作', path: 'courses/knowledge-base/chapters/22-customer-support.html', tags: 'customer support copilot 智能客服' },
        { id: 'kb-23', no: '23', group: '产品落地与治理运营', title: '研发知识助手：代码、架构与故障上下文', path: 'courses/knowledge-base/chapters/23-engineering-copilot.html', tags: 'engineering copilot ast runbook 研发助手' },
        { id: 'kb-24', no: '24', group: '产品落地与治理运营', title: '法务、合同与受监管知识产品', path: 'courses/knowledge-base/chapters/24-legal-compliance.html', tags: 'legal compliance contract 法务合规' },
        { id: 'kb-25', no: '25', group: '产品落地与治理运营', title: '个人知识管理与团队 Wiki', path: 'courses/knowledge-base/chapters/25-personal-wiki.html', tags: 'pkm personal wiki 个人知识管理' },
        { id: 'kb-26', no: '26', group: '产品落地与治理运营', title: '知识驱动的数据分析与决策产品', path: 'courses/knowledge-base/chapters/26-analytics-decision.html', tags: 'analytics bi semantic layer text-to-sql 决策智能' },
        { id: 'kb-27', no: '27', group: '产品落地与治理运营', title: '知识产品架构、集成与商业化', path: 'courses/knowledge-base/chapters/27-product-architecture.html', tags: 'product architecture sso billing 商业化' },
        { id: 'kb-28', no: '28', group: '产品落地与治理运营', title: '知识治理运营：制度、角色与流程', path: 'courses/knowledge-base/chapters/28-governance-operations.html', tags: 'governance operations steward 治理运营' },
        { id: 'kb-29', no: '29', group: '产品落地与治理运营', title: '知识质量、数据血缘与可信度工程', path: 'courses/knowledge-base/chapters/29-quality-lineage.html', tags: 'quality lineage provenance 数据血缘' }
      ]
    },
    {
      id: 'agent-platforms',
      code: '03',
      title: '智能体平台架构与生态',
      shortTitle: 'Agent Platforms',
      tagline: 'Control Plane for Scale, Code & Sandbox for Depth. 拆解编排引擎、MCP/Skills/A2A、安全沙箱、模型网关与 Coze Studio / Dify / LangGraph / FastGPT。',
      url: 'courses/agent-platforms/index.html',
      status: 'active',
      statusLabel: '深度+广度 · 10 章',
      items: [
        { id: 'ap-00', no: '00', group: '全局与分层', title: '智能体平台全景：Runtime、Framework 与 Platform', path: 'courses/agent-platforms/chapters/00-landscape.html', tags: 'agent platform runtime framework coze dify langgraph 全景' },
        { id: 'ap-01', no: '01', group: '全局与分层', title: '平台总体架构：控制面、编排面与执行面', path: 'courses/agent-platforms/chapters/01-architecture.html', tags: 'control plane orchestration execution studio 平台架构' },
        { id: 'ap-02', no: '02', group: '核心引擎与协议', title: '编排引擎核心：DAG Workflow vs Stateful Cyclic Graph', path: 'courses/agent-platforms/chapters/02-workflow-engine.html', tags: 'dag workflow cyclic graph checkpoint hitl 编排引擎' },
        { id: 'ap-03', no: '03', group: '核心引擎与协议', title: '工具与协作协议：OpenAPI、MCP、Skills 与 A2A', path: 'courses/agent-platforms/chapters/03-tools-mcp-skills.html', tags: 'mcp skills a2a agent card openapi 协议 工具生态' },
        { id: 'ap-04', no: '04', group: '核心引擎与协议', title: '代码执行与安全沙箱架构', path: 'courses/agent-platforms/chapters/04-sandbox-execution.html', tags: 'sandbox code interpreter browser firecracker microvm gvisor 沙箱' },
        { id: 'ap-05', no: '05', group: '底座与治理', title: '平台的记忆、会话与知识底座集成', path: 'courses/agent-platforms/chapters/05-memory-knowledge.html', tags: 'memory session rag knowledge 记忆 知识挂载' },
        { id: 'ap-06', no: '06', group: '底座与治理', title: '模型网关（MaaS）、路由、配额与成本治理', path: 'courses/agent-platforms/chapters/06-gateway-routing.html', tags: 'maas gateway routing fallback prefix cache quota 模型网关' },
        { id: 'ap-07', no: '07', group: '底座与治理', title: '平台级可观测性、版本快照与灰度评测', path: 'courses/agent-platforms/chapters/07-observability-eval.html', tags: 'observability trace release snapshot langfuse 可观测性' },
        { id: 'ap-08', no: '08', group: '开源剖析与选型', title: '主流开源平台架构剖析：Coze Studio / Dify / LangGraph / FastGPT', path: 'courses/agent-platforms/chapters/08-opensource-deepdive.html', tags: 'coze studio dify langgraph fastgpt 开源架构对比' },
        { id: 'ap-09', no: '09', group: '开源剖析与选型', title: '选型、二次开发与自建决策框架', path: 'courses/agent-platforms/chapters/09-build-vs-buy.html', tags: 'build vs buy poc license 选型 自建' }
      ]
    },
    {
      id: 'model-deployment',
      code: '04',
      title: 'DeepSeek Flash 原理与部署实战',
      shortTitle: 'DeepSeek Flash 深度与部署',
      tagline: '先深入剖析 40 层 CED、CSA2 (~890 B/tok KV)、196B Engram 与 DSpark 原理，再掌握算卡、单机/PD分离部署架构、vLLM/SGLang 逐参调优与 Qwen/GLM 对比。',
      url: 'courses/model-deployment/index.html',
      status: 'active',
      statusLabel: '原理+部署 · 8 章',
      items: [
        { id: 'md-00', no: '00', group: '模型原理深度剖析', title: '为什么需要 Flash：Agent 时代的算力账本与家族演进', path: 'courses/model-deployment/chapters/00-evolution-and-positioning.html', tags: 'deepseek flash v4 v4.1 evolution agent workload 演进 定位' },
        { id: 'md-01', no: '01', group: '模型原理深度剖析', title: '核心架构深潜（上）：40 层 CED 非对称结构与 CSA2 极致 KV 压缩', path: 'courses/model-deployment/chapters/01-ced-and-csa2.html', tags: 'ced causal encoder decoder csa csa2 hca fp4 kv cache 890 bytes swa' },
        { id: 'md-02', no: '02', group: '模型原理深度剖析', title: '核心架构深潜（下）：稀疏 MoE、196B Engram 记忆、mHC 与 DSpark', path: 'courses/model-deployment/chapters/02-moe-engram-mhc-dspark.html', tags: 'moe engram conditional memory mhc mega-mhc dspark speculative decoding' },
        { id: 'md-03', no: '03', group: '硬件拓扑与并行规划', title: '硬件规划与并行切分：TP / EP / DP 与四档算卡方案', path: 'courses/model-deployment/chapters/03-hardware-and-topology.html', tags: 'hardware vram h200 b200 tp ep dp pp nvlink 算卡器 硬件规划' },
        { id: 'md-04', no: '04', group: '生产部署与量化实战', title: '生产级部署架构：单机 8 卡、多机 PD 分离与 vLLM / SGLang 逐参拆解', path: 'courses/model-deployment/chapters/04-production-deploy-vllm-sglang.html', tags: 'vllm sglang pd disaggregation mooncake hicache nginx 部署架构图 参数' },
        { id: 'md-05', no: '05', group: '生产部署与量化实战', title: '量化原理与轻量折中：FP8、Blackwell NVFP4 与本地混合卸载', path: 'courses/model-deployment/chapters/05-quantization-and-local.html', tags: 'fp8 nvfp4 gguf llama.cpp offload mac studio 量化 混合卸载' },
        { id: 'md-06', no: '06', group: '应用接入与排障调优', title: '实战用好 DeepSeek Flash：多模态、1M 上下文工程与线上排障树', path: 'courses/model-deployment/chapters/06-agent-long-context-practice.html', tags: 'multimodal vision 1m context prefix cache troubleshooting 排障 多模态' },
        { id: 'md-07', no: '07', group: '生态选型对比', title: '热门开源模型简洁横向对比：DeepSeek Flash vs Qwen vs GLM', path: 'courses/model-deployment/chapters/07-open-models-landscape.html', tags: 'comparison deepseek flash qwen3.5 qwen3.8 glm-5.3 横向对比 选型' }
      ]
    },
    {
      id: 'foundations',
      code: '00',
      title: 'AI Foundations',
      shortTitle: '底层基础知识底座',
      tagline: '从硅片与操作系统，到数学优化与 Transformer 推理机制——遇到瓶颈时随时向下钻取的通用底座。',
      url: 'foundations/index.html',
      status: 'reference',
      statusLabel: '通用底座 · 随时查阅',
      items: [
        { id: 'fn-01', no: '01', group: '基础知识', title: '计算机硬件与体系结构', path: 'foundations/hardware-computing.html', tags: 'hardware cpu gpu hbm cache roofline fp8 nvlink 晶体管 显存 硬件' },
        { id: 'fn-02', no: '02', group: '基础知识', title: '系统软件与分布式基础', path: 'foundations/systems-software.html', tags: 'os process thread virtual memory network container sandbox wal idempotency 并发 操作系统 沙箱' },
        { id: 'fn-03', no: '03', group: '基础知识', title: '数学、算法与机器学习', path: 'foundations/math-and-ml.html', tags: 'linear algebra probability calculus optimization lora adamw cosine dot 线性代数 概率 梯度下降' },
        { id: 'fn-04', no: '04', group: '基础知识', title: '大模型与推理系统基础', path: 'foundations/llm-and-inference.html', tags: 'token embedding transformer attention gqa mla moe flashattention kv cache prefill decode vram 推理 部署' },
        { id: 'fn-05', no: '05', group: '基础知识', title: '数据存储与检索基础', path: 'foundations/data-and-retrieval.html', tags: 'btree lsm mvcc wal bm25 hnsw ivf pq diskann pre-filter post-filter acl queue cache 存储 索引 检索' }
      ]
    }
  ],
  docs: [
    { id: 'doc-dsh-eng', title: 'DSH 工程化进阶总纲（11–15）', path: 'courses/dsh/engineering-next.md', group: '深度讲义与研究笔记', tags: 'dsh engineering boundary observability eval' },
    { id: 'doc-dsh-arch', title: 'DSH 高级架构、框架比较与 Mini Harness（16–18）', path: 'courses/dsh/architecture-and-practice.md', group: '深度讲义与研究笔记', tags: 'dsh context multi-agent langgraph autogen crewai' },
    { id: 'doc-dsh-comp', title: 'Agent Framework 横向对比方法论', path: 'courses/dsh/comparisons/README.md', group: '深度讲义与研究笔记', tags: 'comparison langgraph autogen pydantic-ai' },
    { id: 'doc-dsh-lab', title: 'Mini Harness TypeScript 实战路线', path: 'courses/dsh/labs/README.md', group: '深度讲义与研究笔记', tags: 'mini harness lab typescript' },
    { id: 'doc-kb-lab', title: 'Knowledge Systems 混合检索与 ACL 评测实验', path: 'courses/knowledge-base/labs/hybrid-rag-eval/README.md', group: '深度讲义与研究笔记', tags: 'rag hybrid bm25 rrf acl eval lab' },
    { id: 'doc-ap-lab', title: 'Agent Platforms 最小 MCP Server 与沙箱实验', path: 'courses/agent-platforms/labs/minimal-mcp-server/README.md', group: '深度讲义与研究笔记', tags: 'mcp jsonrpc sandbox ssrf lab' },
    { id: 'doc-md-lab', title: 'DeepSeek Flash 算卡器与 vLLM/SGLang 部署套件', path: 'courses/model-deployment/labs/flash-deploy-kit/README.md', group: '深度讲义与研究笔记', tags: 'deepseek flash vllm sglang pd vram lab' },
    { id: 'doc-dsh-src', title: 'DSH 源码深度分析与证据索引', path: 'docs/dsh-source-analysis.md', group: '深度讲义与研究笔记', tags: 'source analysis evidence' },
    { id: 'doc-dsh-ev', title: 'DSH 源码证据清单（Commit 与路径索引）', path: 'docs/dsh-source-evidence.md', group: '深度讲义与研究笔记', tags: 'source evidence commit path' },
    { id: 'doc-dsh-tool', title: 'DSH Tool Registry 与 Loader 源码解析', path: 'docs/dsh-tool-registry-loader.md', group: '深度讲义与研究笔记', tags: 'tool registry loader scope dsh' },
    { id: 'doc-dsh-ctx', title: 'DSH Prompt Assembly 与 Context Admission 解析', path: 'docs/dsh-prompt-context-admission.md', group: '深度讲义与研究笔记', tags: 'prompt assembly context admission kv cache' },
    { id: 'doc-dsh-road', title: 'DSH 深度研究路线（19–22）', path: 'docs/dsh-deep-dive-roadmap.md', group: '深度讲义与研究笔记', tags: 'roadmap concurrency durability protocol' },
    { id: 'doc-kb-ap-ev', title: 'WeKnora 与开源智能体平台源码核验基线', path: 'docs/weknora-and-platforms-evidence.md', group: '深度讲义与研究笔记', tags: 'weknora coze dify langgraph fastgpt commit source evidence' },
    { id: 'doc-fn-map', title: 'AI Foundations 知识映射表', path: 'docs/ai-foundations-map.md', group: '深度讲义与研究笔记', tags: 'foundations mapping' }
  ],
  queue: [
    {
      code: '05',
      title: 'Context & Memory 系统深挖',
      scope: '上下文预算治理、长期记忆架构、摘要压缩保真度与缓存前缀优化',
      status: '规划中'
    },
    {
      code: '06',
      title: 'AI 应用评测、红队与可观测性实战',
      scope: '轨迹评测、合成测试集、在线回归与 LLM-as-a-Judge 工程实践',
      status: '规划中'
    },
    {
      code: '07',
      title: '开源模型后训练与微调实战（LoRA / DPO / GRPO）',
      scope: '高质量数据配比、SFT、强化学习对齐与垂直场景微调闭环',
      status: '规划中'
    }
  ]
};
