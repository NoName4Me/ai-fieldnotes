# Agent Framework 横向对比研究

> 本文提供研究对象、比较维度和统一实验方案，不给出脱离版本的“最佳框架”排名。开始实际比较前，应记录每个仓库的 commit、发布日期和所用 API 代际。

## 研究对象

| 项目 | 主要观察视角 | 官方仓库 |
|---|---|---|
| LangGraph | 显式状态图、Checkpoint、Interrupt、恢复 | https://github.com/langchain-ai/langgraph |
| Microsoft AutoGen | 多 Agent 消息交互、团队编排、运行时；注意区分 API 代际 | https://github.com/microsoft/autogen |
| CrewAI | Agent / Task / Crew / Flow 的角色与任务抽象 | https://github.com/crewAIInc/crewAI |
| OpenAI Agents SDK | Agent、Tool、Handoff、Guardrails、Tracing | https://github.com/openai/openai-agents-python |
| Pydantic AI | 类型安全、依赖注入、结构化输出与测试 | https://github.com/pydantic/pydantic-ai |
| Semantic Kernel | 企业集成、Plugin / Function Calling 与 Process 编排 | https://github.com/microsoft/semantic-kernel |
| LlamaIndex | 数据连接、检索、Agent 与工作流 | https://github.com/run-llama/llama_index |

## 统一比较矩阵

| 维度 | 需要回答的问题 |
|---|---|
| Runtime | Agent 的执行生命周期在哪里？ |
| Orchestration | Loop、Graph、Flow 或消息驱动？ |
| Tool System | Schema、注册、执行和权限如何组织？ |
| DI / Plugin | 能力如何注入、覆盖和卸载？ |
| State | 状态是否持久化，如何恢复和分支？ |
| Context | Prompt、History、RAG 如何组装？ |
| Memory | 提取、更新、检索如何实现？ |
| Multi-Agent | 委派、并行、通信和结果合并如何实现？ |
| Observability | Trace、Replay 和成本数据是否完整？ |
| Evaluation | 如何做回归、轨迹评测和 Benchmark？ |
| Security | 身份、授权、沙箱和审批边界在哪里？ |
| Extensibility | 自定义能力的复杂度和稳定契约是什么？ |

## 统一实验任务

对每个框架实现同一个任务：搜索资料 → 读取文件 → 需要审批的写操作 → 总结。记录工具注册、参数验证、执行中间件、权限拦截、状态持久化和恢复能力。

随后注入四类故障：
1. 模型请求失败或流式中断。
2. 工具超时，且远端副作用状态未知。
3. 用户取消任务。
4. Worker 重启后恢复执行。

每个实验都记录：
- 框架版本、commit、运行时版本和模型 ID。
- 完整最小代码、配置和运行命令。
- 成功路径和失败路径 Trace。
- 状态恢复、工具幂等和权限边界。
- 延迟、Token、成本与资源占用。
- 开发复杂度、扩展点和架构代价。

## 如何形成选型结论

不要以功能数量或单次 Demo 作为结论。显式状态流、强持久化任务适合优先考察 Graph/Workflow；多角色协作要重点考察消息协议和协调语义；应用内工具编排则比较 DI、schema、可测试性和安全边界。最终结论必须绑定具体业务约束。

## 可复现基准实验与实测矩阵（`benchmark_fault_matrix.py`）

本目录下提供了零外部依赖的确定性故障注入对比基准，针对上述同一四步任务（`search` → `read` → `approval write` → `summarize`）与四类故障，对比三种核心编排范式：

- **`event_loop_harness`**（DSH / Mini-Harness 风格：Append-only 事件溯源 + 工具幂等账本）
- **`state_graph_pregel`**（LangGraph 风格：Superstep 状态归约 + 节点级 Checkpoint 恢复）
- **`actor_message_bus`**（AutoGen / Crew 风格：多角色消息总线传递，未内置工具级幂等账本与细粒度步骤快照）

运行命令：

```bash
cd courses/dsh/comparisons
python3 benchmark_fault_matrix.py
python3 -m unittest discover -v
```

### 实测对照数据

| 故障注入场景 | `event_loop_harness` | `state_graph_pregel` | `actor_message_bus` | 核心架构差异结论 |
|---|---|---|---|---|
| `happy_path`（正常全链路） | 4 步 / 2,340 tok | 4 步 / 2,500 tok | 4 步 / 3,620 tok | 多角色消息广播带来约 1.5× 上下文 Token 放大开销 |
| `model_transient_error`（首轮流中断） | 5 步 / 安全重试 | 5 步 / 安全重试 | 5 步 / 安全重试 | 未进外部副作用边界前，三种范式均可做请求级无损重试 |
| `write_timeout_ambiguous`（远端已落盘但响应超时） | **写入 1 次（幂等对账）** | **写入 1 次（幂等对账）** | **写入 2 次（重复副作用！）** | 决定生产安全性的不是外层循环形态，而是工具流水线是否强制携带 `idempotency_key` |
| `user_cancel_pre_write`（写操作前用户取消） | 干净中止（0 写入） | 干净中止（0 写入） | 干净中止（0 写入） | 在审批/准入边界检查 `AbortSignal` 可避免产生悬空脏写 |
| `worker_crash_after_read`（读完文档后进程崩溃） | **从 Step 2 恢复（不重读）** | **从 Checkpoint 恢复（不重读）** | **从头重跑（重复读取 + 5,320 tok）** | 缺乏持久化事件日志或 Superstep 快照的编排层在 Worker 重启后会丢失中间进度 |
