# Track 10：长周期多智能体与持久执行引擎

围绕 **Temporal / Restate / LangGraph / A2A / FinOps Gateway** 五大生产级核心组件，系统拆解如何构建能跨小时、跨天稳定运行、崩溃零重复副作用、支持人工审批挂起与成本熔断的分布式多智能体引擎。

## 课程章节（00 — 07）

- `00` · 为什么普通异步循环扛不住长周期 Agent？崩溃恢复、状态重放与副作用幂等性
- `01` · s01 · 事件溯源与确定性重放：Temporal / Restate 的 Workflow 与 Activity 边界
- `02` · s02 · 状态图 Checkpointer 与跨天人工审批挂起（Interrupt / Resume / Time-Travel）
- `03` · s03 · 多智能体拓扑架构与防失控设计（Supervisor / Swarm / Handoff 与乒乓死循环检测）
- `04` · s04 · 跨系统 Agent 协作协议（A2A AgentCard、权限衰减与上下文摘要回传）
- `05` · s05 · 分布式副作用治理：幂等键、租约锁、Outbox 与 LIFO Saga 补偿事务
- `06` · s06 · 生产级 FinOps 与成本熔断（模型分级路由、语义缓存与单任务预算闸门）
- `07` · 从 0 到 1 复刻 `nano-durable`：六层闭环与 Temporal / Restate / LangGraph / CrewAI 选型决策树

## 配套零依赖实战

- 源码目录：`courses/durable-multi-agent/labs/nano-durable/`
- 运行全部阶段：`python3 courses/durable-multi-agent/labs/nano-durable/nano_durable.py --stage all`
- 运行单元测试：`python3 -m unittest discover -s courses/durable-multi-agent/labs/nano-durable -v`
