# Mini Harness：从理解到独立实现

目标是使用 TypeScript 从零构建一个小型、可扩展、可测试的 Agent Runtime。采用逐步实现，不一开始引入大型框架。

## 已有可运行实现

进入 [mini-harness](mini-harness/)：

```bash
cd courses/dsh/labs/mini-harness
npm install
npm run typecheck
npm test
```

当前代码包含：
- Mini Agent Loop：Turn/Step、Model Adapter、工具调用和最大步数保护。
- Mini Tool Runtime：注册、输入校验、策略授权、可选审批和执行结果。
- Mini Session：内存 Event Log 与 Model Message Projection。
- Mini Plugin Runtime：Service 提供、插件安装/卸载和逆序 disposer 清理。
- Mini Context Budget：按 required / priority 分配输入预算并保留输出空间。
- Mini Observability：显式 parent span、属性、终态和事件。
- Mini Evaluation：逐例运行、评分、平均分和通过率。
- Node 内置测试与 GitHub Actions 类型检查/测试。

## 当前教学边界

该项目是可运行的最小模型，不是生产级框架。Session 仅在内存中，重启会丢失；Context Token Estimator 是粗略字符估算；Trace 尚无 OpenTelemetry exporter；Tool Runtime 没有 OS 级沙箱；Evaluation 尚无 Judge 校准、置信区间和报告导出。实现中没有分布式租约、多租户隔离和并发写入协议。

## 模块验收与下一步

| 模块 | 当前状态 | 下一步 |
|---|---|---|
| Plugin Runtime | 已有最小 install / dispose | inject 生命周期、作用域和冲突测试 |
| Agent Loop | 已有 fake model 工具闭环 | retry、steering、并发工具、取消结算 |
| Tool Runtime | 已有 schema guard / policy / approval seam | OS sandbox、幂等键、审计 |
| Session | 已有内存事件追加与投影 | JSONL/SQLite、checkpoint、recovery、branch |
| Context | 已有优先级预算 | 真实 tokenizer、compaction、RAG |
| Observability | 已有 span / event 记录 | trace export、跨进程 propagation、replay |
| Evaluation | 已有 dataset runner / scorer | JSONL 数据集、Judge、人评、统计报告 |

## 里程碑

- **M1（已完成）：** Fake LLM + Agent Loop，跑通单工具调用。
- **M2（部分完成）：** 内存 Event Log + Projection；持久化恢复待实现。
- **M3（部分完成）：** Tool Policy + Approval seam；真实 Sandbox Adapter 待实现。
- **M4（部分完成）：** Context Budget；Compaction 待实现。
- **M5（部分完成）：** Trace + Dataset Scorer；Replay、导出和 20–50 例正式回归集待实现。

## 综合架构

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

完成标准不是“能聊天”，而是状态可恢复、工具受控、失败可解释、行为可回放、质量可量化。
