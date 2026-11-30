# DSH 高级架构与横向比较（16–18）

本文件把高级专题、框架比较和综合实践放在同一研究线。框架能力随版本变化，比较时应固定仓库 commit/文档版本，不把产品宣传页当作实现证据。

## 16. Context Engineering

### Context 不只是 Prompt

需要区分 System Instructions、Conversation History、Runtime Context、Retrieved Knowledge、Tool Schemas、Working Memory 与 Long-term Memory。它们的来源、更新频率、信任等级、可压缩性和生命周期不同。

### Token Budget 分配

设计预算时，先预留系统约束与工具 schema，再为当前任务输入、必要历史、检索结果和输出空间分配额度。预算策略需要记录被裁剪内容及原因，避免静默丢失关键约束。

### 检索与压缩

检索应关注相关性、时效性、来源可信度和覆盖度，而不是只按向量相似度排序。压缩摘要应保留实体、约束、决策、未完成事项和来源范围；对高风险事实保留原始证据引用。KV Cache 复用依赖前缀稳定性，动态内容放置位置会影响缓存命中。

### Context Injection 防护

将外部网页、文件、工具输出和检索片段标注为不可信数据；不允许这些内容改变系统策略。工具输出需要大小限制、结构化边界和必要的引用来源。评估上下文污染时应覆盖间接 Prompt Injection。

**实践题：** 给一个 32k context 的任务分配预算，设计历史裁剪、RAG 召回、摘要保留和输出预留，并解释不同优先级发生冲突时的策略。

## 17. Multi-Agent 与任务编排

### 常见拓扑

| 模式 | 控制权 | 优点 | 主要代价 |
|---|---|---|---|
| Supervisor | 中央协调者分配任务 | 易统一策略和汇总 | 协调瓶颈、中心故障 |
| Handoff | Agent 之间移交控制 | 交接自然、角色专注 | 状态连续性与循环移交 |
| Planner / Executor | Planner 制定计划 | 计划与执行职责清晰 | 计划过期、执行反馈回流 |
| Parallel Workers | 并行拆分独立子任务 | 降低墙钟时间 | 竞争、重复工作、结果冲突 |
| Shared Blackboard | 多 Agent 读写共享状态 | 信息共享方便 | 一致性、权限和污染风险 |

### 需要显式设计的协议

- Task contract：目标、输入、输出 schema、截止时间和成功条件。
- Delegation context：只传递子任务所需的最小上下文。
- Identity and permissions：子 Agent 权限不得因委派自动扩大。
- Cancellation：父任务取消时如何停止子任务和回收资源。
- Concurrency：幂等键、租约、并发上限和共享状态写入策略。
- Result merge：来源、冲突检测、置信度与最终责任主体。
- Budget propagation：Token、时间、工具调用和费用配额。

**实践题：** 将“研究三种数据库并生成迁移建议”拆成三个并行子任务，设计任务协议、共享证据结构、失败重试和最终冲突消解。

## 18. Production Runtime

生产运行时需要把单进程 Demo 的隐含假设显式化：

1. **多租户隔离：** Session、Memory、Tool Registry、文件和缓存的租户边界。
2. **持久化与恢复：** 任务状态、事件日志、checkpoint、outbox/inbox 和幂等消费。
3. **队列与调度：** 背压、公平性、优先级、租户配额和长任务隔离。
4. **执行隔离：** 每任务/每租户 sandbox、网络出口策略、资源限制和进程回收。
5. **可靠性：** 超时、取消、重试预算、熔断、降级和死信队列。
6. **发布治理：** Prompt/Tool/Model/Runtime 版本绑定、灰度、回滚和兼容性测试。
7. **成本治理：** Token、模型路由、缓存、工具调用和并发预算。
8. **数据治理：** 加密、保留期、删除、审计、备份与恢复演练。

### 参考部署形态

```mermaid
flowchart LR
  U[API / UI] --> Q[Durable Queue]
  Q --> W[Agent Workers]
  W --> L[LLM Gateway]
  W --> T[Tool Sandbox]
  W --> S[(Session Store)]
  W --> O[Trace / Metrics]
  W --> P[Policy / Approval]
  S --> R[Recovery Worker]
```

**实践题：** 设计支持 1 万并发会话的 Agent 服务。写出队列分区、Session 单写者策略、工具沙箱、租户配额、故障恢复和成本预算方案。

## 横向比较：主流 Agent Framework

### 研究对象与官方入口

- [LangGraph](https://github.com/langchain-ai/langgraph)：重点研究显式状态图、checkpoint、interrupt 和恢复。
- [Microsoft AutoGen](https://github.com/microsoft/autogen)：重点研究多 Agent 消息交互、团队编排与运行时；注意区分不同代际 API。
- [CrewAI](https://github.com/crewAIInc/crewAI)：重点研究 Agent/Task/Crew/Flow 的角色与任务抽象。
- [OpenAI Agents SDK](https://github.com/openai/openai-agents-python)：重点研究 Agent、Tool、Handoff、Guardrails、Tracing。
- [Pydantic AI](https://github.com/pydantic/pydantic-ai)：重点研究类型安全、依赖注入、结构化输出与测试。
- [Semantic Kernel](https://github.com/microsoft/semantic-kernel)：重点研究企业集成、Plugin/Function Calling 与 Process 编排。
- [LlamaIndex](https://github.com/run-llama/llama_index)：重点研究数据连接、检索、Agent 与工作流。

### 统一比较矩阵

| 维度 | 核心问题 |
|---|---|
| Runtime | Agent 的执行生命周期在哪里？ |
| Orchestration | Loop、Graph、Flow 或消息驱动？ |
| Tool System | Schema、注册、执行和权限如何组织？ |
| DI / Plugin | 能力如何注入、覆盖和卸载？ |
| State | 状态是否持久化，如何恢复和分支？ |
| Context | Prompt、History、RAG 如何组装？ |
| Memory | 记忆存储、提取、更新和检索如何实现？ |
| Multi-Agent | 委派、并行、通信和结果合并如何实现？ |
| Observability | Trace、Replay 和成本数据是否完整？ |
| Evaluation | 如何做回归、轨迹评测和 Benchmark？ |
| Security | 身份、授权、沙箱和审批边界在哪里？ |
| Extensibility | 自定义能力的复杂度和稳定契约是什么？ |

### 比较方法：不要只看功能列表

对每个框架完成同一组实验：
1. 实现“搜索资料 → 读取文件 → 需要审批的写操作 → 总结”的同一任务。
2. 记录工具注册、参数验证、执行中间件和权限拦截点。
3. 注入模型失败、工具超时、用户取消和进程重启。
4. 检查状态持久化、回放能力、成本统计与测试难度。
5. 记录版本、代码路径、实现复杂度、扩展点和架构代价。

比较结论应写成场景选择建议，而不是绝对排名：显式状态流、强持久化任务适合优先考察 Graph/Workflow；多角色协作要重点考察消息协议和协调语义；类型安全和应用内工具编排则比较 DI、schema 与测试体验。

## Mini Harness：综合实现路线

建议使用 TypeScript，先做最小可运行内核，再逐步加能力；不必一开始引入大型框架。

| 模块 | 最小实现 | 验收 |
|---|---|---|
| Mini Cordis | Plugin、Service、Inject、Dispose | 依赖门控和资源清理测试 |
| Mini Agent Loop | Turn、Step、LLM Adapter、Tool Call | 正常、重试、取消状态测试 |
| Mini Tool Runtime | Registry、Schema、Policy、Approval | 越权与拒绝无副作用测试 |
| Mini Session | Event Log、Projection、Recovery | 崩溃恢复与事件回放测试 |
| Mini Context Engine | Prompt、Budget、History、Compaction | Token 预算与关键事实保留测试 |
| Mini Observability | Trace、Span、Replay | 一次任务可完整关联 |
| Mini Evaluation | Dataset、Runner、Scorer、Report | 回归报告可重复生成 |

综合架构：

```mermaid
flowchart TD
  A[Mini Harness] --> B[Plugin Runtime]
  A --> C[Agent Loop]
  A --> D[Tool Runtime]
  A --> E[Session Store]
  A --> F[Context Engine]
  A --> G[LLM Adapter]
  A --> H[Observability]
  A --> I[Evaluation]
  A --> J[Security Policy]
  C --> D
  C --> E
  C --> F
  C --> G
```

推荐里程碑：
- M1：Mini Agent Loop + fake LLM，跑通单工具调用。
- M2：Session Event Log + Projection，支持重启恢复。
- M3：Tool Policy + Approval + Sandbox adapter，验证越权拒绝。
- M4：Context Budget + Compaction，加入长对话测试。
- M5：Trace + Replay + Evaluation，建立 20–50 个回归样例。

最终验收不是“能聊天”，而是：状态可恢复、工具受控、失败可解释、行为可回放、质量可量化。
