# nano-durable：长周期多智能体与持久执行引擎实战（s01 → s06）

零外部依赖的 Python 3 渐进式实战套件，逐层复刻 Temporal / Restate / LangGraph / A2A / FinOps Gateway 的六个核心工程不变量：

| 阶段 | 核心机制 | 验证的工程不变量 |
| :--- | :--- | :--- |
| `s01` | 事件溯源确定性重放 | Worker 崩溃重启后跳过已完成 Activity，绝不重复扣款或重发 PR |
| `s02` | 状态图 Checkpointer | 高危动作自动挂起等待跨天人工审批，收到 Signal 后精确续跑 |
| `s03` | 多智能体拓扑与熔断 | 检测 `A -> B -> A -> B` 乒乓死循环并立刻熔断 |
| `s04` | A2A 委托与权限衰减 | 远端 Agent 实际权限严格取三方交集，仅回传摘要节省 >95% 上下文 |
| `s05` | 幂等键与 Saga 补偿 | 重试同一幂等键仅执行 1 次；下游失败按 LIFO 逆序执行补偿事务 |
| `s06` | FinOps 路由与预算闸门 | 简单任务走小模型、重复请求命中语义缓存、超出预算立刻熔断 |

## 本地运行与测试

```bash
# 运行全部 6 个演进阶段
python3 courses/durable-multi-agent/labs/nano-durable/nano_durable.py --stage all

# 单独运行某一阶段（如 s05 Saga 补偿）
python3 courses/durable-multi-agent/labs/nano-durable/nano_durable.py --stage s05

# 运行单元测试验证全部 6 条核心不变量
python3 -m unittest discover -s courses/durable-multi-agent/labs/nano-durable -v
```
