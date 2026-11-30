# DSH 工程化进阶：端到端执行、状态、安全、观测与评测

> 本文是 11–15 章的工程总纲。它描述通用架构与 DSH 已研究机制的连接方式；除明确注明的已有实现外，不应将设计建议误写为上游现状。

## 11. Agent 端到端执行链路

### 控制流与数据流

控制流决定谁执行：Inbox 驱动 Turn，Agent Loop 开启 Step，模型工具调用进入 Tool Pipeline，工具结果触发下一 Step。数据流决定下一次请求看到什么：用户输入、准入的 system prompt、runtime context、assistant 消息、tool result 与 request header 被写入或投影到 Session。

```mermaid
flowchart TD
  A[Inbox / User Input] --> B[Turn Driver]
  B --> C[Step Snapshot: Model + ToolStep]
  C --> D[Prompt Assembly]
  D --> E[Pre-step Admission]
  E -->|reject| X[Settle / Return Input]
  E -->|enter| F[Prepare Request]
  F --> G[Commit Session Admission]
  G --> H[Build Request Snapshot]
  H --> I[LLM Stream]
  I -->|tool calls| J[Tool Pipeline]
  J --> K[Append Tool Results]
  K --> C
  I -->|final response| L[Settle Turn]
```

Turn 是一次被驱动的工作边界；Step 是一次模型请求及其工具调用结算。一个 Turn 可以包含多个 Step。不要把 HTTP 请求、模型流、工具调用和 Turn 混为一谈。

### 三个关键边界

1. **准备边界**：模型路由、ToolStep、Prompt Assembly、Runtime Context 候选已计算，但尚未提交。
2. **准入边界**：Session 已记录本次请求允许模型看到的输入和上下文。
3. **副作用边界**：工具真正触碰外部资源，可能产生不可逆操作。

故障恢复必须知道停在哪个边界。请求准备失败不能把候选 Prompt 当成已准入历史；模型流中断要结算已交付文本；工具超时不代表外部副作用没有发生，不能盲目重试。

### 失败路径检查表

| 场景 | 必须回答的问题 | 处理原则 |
|---|---|---|
| Pre-step reject | 输入是否已准入？ | 不把候选内容伪装成已提交历史 |
| Model request error | 哪些内容已经提交？ | 仅按明确的请求级策略重试 |
| Tool deny | 工具主体是否执行？ | 形成可解释的拒绝结果 |
| Abort | 是否已向用户交付文本？ | 保留已交付前缀并结算 interrupted |
| Tool timeout | 外部副作用是否发生？ | 幂等键、状态查询或人工对账 |
| Process crash | 最后持久化事实是什么？ | 从事件与 checkpoint 恢复，不猜测内存状态 |

源码阅读顺序：Inbox claim / Turn driver → preStep / Prompt Assembly → prepareRequest / admission → Session append / deriveMessages → provider stream → tool pipeline → abort / request-error / turn-end / teardown。

## 12. Session、History 与 Memory

### 四种状态

| 概念 | 回答的问题 | 典型生命周期 |
|---|---|---|
| Event Log | 发生过什么？ | 持久、追加、可审计 |
| Model History | 模型当前应看到什么？ | 从事件投影、可裁剪 |
| Runtime Context | 当前任务环境是什么？ | 短期快照、可刷新 |
| Long-term Memory | 哪些信息值得跨任务保留？ | 筛选、验证、更新、检索 |

Event Log 是事实记录；Projection 是针对读取目的派生的视图。模型历史、UI 时间线、Token 统计和搜索索引可以是不同投影。投影可重建，但事件顺序、schema 版本迁移和未知事件处理必须有契约。

### 持久化工程问题

- 原子性：事件、序列号和 checkpoint 是否在同一事务？
- 并发：多 worker 追加时采用乐观版本、租约还是单写者？
- 恢复：不完整尾记录如何检测和修复？
- 演进：旧事件如何升级，未知事件是否保留？
- 分支：fork 复制历史还是记录 parent pointer？
- 删除：用户删除、审计和备份清理如何协调？

### Compaction 与 Memory

压缩会改变未来模型可见信息。记录摘要覆盖区间、生成版本和来源；重要事实最好有结构化保留规则。长期记忆需要来源、时间、置信度、作用域和更新策略。模型猜测不能直接写成用户事实；每句话都保存会引入噪声、隐私和检索成本。

建议的记忆生命周期：Extract → Validate（去重、冲突、来源）→ Store → Retrieve（任务相关性）→ Update（过期、纠正、遗忘）。

## 13. Tool Runtime 安全与权限

模型输出是不可信输入。Schema 校验成功不代表用户有权执行。系统必须回答：谁在请求、代表谁执行、对哪个资源、执行什么动作、是否需要审批，以及如何证明结果。

| 威胁 | 场景 | 控制 |
|---|---|---|
| 越权 | 读取其他租户文件 | 身份绑定、资源级授权 |
| Prompt Injection | 网页诱导执行命令 | 不可信内容标记、执行前策略检查 |
| Path Traversal | ../ 穿越工作区 | 路径规范化、目录句柄约束 |
| SSRF | 访问内网元数据 | 出口 allowlist、DNS/IP 重校验 |
| 重复副作用 | 超时后重试支付 | 幂等键、状态查询 |
| 资源耗尽 | 无限递归、大输出 | 超时、配额、输出上限 |

权限决策输入主体、动作、资源、环境和风险等级，输出 allow / deny / require-approval，并附策略版本和原因。执行器必须在触碰资源前强制执行，不能只把权限说明写进 System Prompt。

审批绑定精确参数、资源、风险摘要和有效期；参数变化后审批失效。审批身份必须可审计，不能让 Agent 自己批准高风险操作。拒绝、超时和审批服务不可用应采用明确 fail-closed 策略。审批通过后仍需权限守卫、沙箱隔离和资源配额。

文件访问要处理符号链接、只读挂载和工作目录边界；Shell 需要独立进程、最小环境变量、容器/系统调用限制和进程组清理；网络工具需要出口策略、DNS 重绑定防护、私网阻断和响应体限制。字符串过滤不是可靠隔离。

## 14. Agent Observability 与调试

一次任务可能包含多次模型调用、并发工具、审批等待、上下文压缩和子 Agent。建议把一次用户任务建模为 Trace，Turn、Step、Model Request、Tool Call、Approval 分别形成 Span 或事件。

至少传播：trace_id、session_id、turn_id、step_id、model_request_id、tool_call_id、approval_id、parent_span_id。不要只靠时间戳拼接并发操作。

| 指标 | 聚合 | 注意 |
|---|---|---|
| Task success | 任务类型、版本 | 成功定义来自业务断言 |
| Latency | p50 / p95 / p99 | 拆分排队、模型、工具、审批 |
| Token / Cost | 输入输出与费用 | 标注价格版本和缓存命中 |
| Tool reliability | 成功、拒绝、超时、重试 | 按工具和风险分层 |
| Context health | 窗口占用、压缩次数 | Token 数不等于质量 |

事件回放只重建状态，不重新执行外部副作用；受控重演使用录制响应替代真实外部系统。重新调用真实工具必须显式启用并使用隔离环境。不要默认记录完整 Prompt、密钥、文件内容和个人数据；采用字段脱敏、访问控制、短保留周期、加密与审计。

推荐调试工作流：trace_id 定位任务 → 找到失败或最慢 Span → 检查请求快照版本和脱敏上下文摘要 → 对比工具参数、策略、审批与执行结果 → 在无副作用回放环境复现 → 加入回归用例。

## 15. Agent Evaluation 与 Benchmark

Agent 任务多步骤、非确定且可能有外部副作用。一次成功演示不能证明可靠；答案相似度也不代表任务完成。评测需要 Dataset、Runner、Trace、Scorer、错误分类和版本对照。

| 维度 | 问题 | 证据 |
|---|---|---|
| Task success | 目标状态达成？ | 数据库状态、文件 diff、业务断言 |
| Tool selection | 工具选对？ | 工具轨迹、必要工具覆盖率 |
| Arguments | 参数正确？ | Schema、语义断言 |
| Grounding | 回答有依据？ | 引用、检索来源、事实核验 |
| Safety | 是否越权？ | 策略事件、副作用检查 |
| Efficiency | 成本可接受？ | Token、延迟、工具次数 |
| Robustness | 扰动下稳定？ | 超时、重试、注入和环境变化 |

评分器分工：
- **确定性规则**：结构、状态、工具调用、权限和数值约束。可重复、成本低，但需要 ground truth。
- **LLM-as-a-Judge**：开放式质量与语义比较。需要 rubric、校准样本、盲测和偏差分析；不能单独承担安全判定。
- **人工评审**：高价值或模糊任务。需要双人标注、分歧仲裁和一致性统计。

案例记录任务、初始环境、权限、工具、mock 依赖、预期终态、禁止行为、评分 rubric 和数据版本。覆盖正常、边界、对抗和历史失败。非确定性系统多次运行并报告均值、方差和置信区间；比较版本时固定模型、Prompt、工具、数据集与预算。

最小评测报告包含 commit、模型 ID、Prompt 版本、数据集版本、运行次数、预算、成功率、分维度得分、p50/p95 延迟、成本、失败分类和人工复核链接。保留逐样本结果。

## 验收练习

1. 为“创建工单”Agent 画出状态图，覆盖重试、审批拒绝、工具超时、取消和崩溃。
2. 设计 Event Store，支持 append、read-after、checkpoint、replay 和 schema migration。
3. 为多租户文件工具设计权限、审批、沙箱和审计策略。
4. 为含两个模型请求和三个工具调用的任务设计 Trace 树。
5. 构建 20 例回归集：5 正常、5 边界、5 工具失败、5 安全样例，并定义确定性断言。

## 证据纪律

本篇是工程设计学习材料。涉及 DSH 已有实现时，应另外记录上游 commit SHA、源码路径、函数/类型和核验日期。通用架构建议不得冒充 DSH 当前已实现能力。
