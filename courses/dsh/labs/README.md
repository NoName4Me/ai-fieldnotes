# Mini Harness：从理解到独立实现

目标是使用 TypeScript 从零构建一个小型、可扩展、可测试的 Agent Runtime。采用逐步实现，不一开始引入大型框架。

## 项目结构建议

```text
mini-harness/
├── packages/
│   ├── runtime/       # Turn / Step / Agent Loop
│   ├── plugins/       # Plugin / Service / Inject / Dispose
│   ├── tools/         # Registry / Schema / Policy / Approval
│   ├── session/       # Event Log / Projection / Recovery
│   ├── context/       # Prompt / Budget / Compaction
│   ├── observability/ # Trace / Span / Replay
│   └── evaluation/    # Dataset / Runner / Scorer / Report
├── examples/
├── tests/
└── README.md
```

## 模块验收

| 模块 | 最小实现 | 自动化验收 |
|---|---|---|
| Mini Cordis | Plugin、Service、Inject、Dispose | 依赖门控与资源清理 |
| Mini Agent Loop | Turn、Step、LLM Adapter、Tool Call | 正常、重试、取消状态 |
| Mini Tool Runtime | Registry、Schema、Policy、Approval | 越权拒绝无副作用 |
| Mini Session | Event Log、Projection、Recovery | 崩溃恢复与事件回放 |
| Mini Context Engine | Prompt、Budget、History、Compaction | Token 预算与关键事实保留 |
| Mini Observability | Trace、Span、Replay | 单任务完整关联 |
| Mini Evaluation | Dataset、Runner、Scorer、Report | 回归报告可重复生成 |

## 里程碑

- **M1：** Mini Agent Loop + fake LLM，跑通单工具调用。
- **M2：** Session Event Log + Projection，支持重启恢复。
- **M3：** Tool Policy + Approval + Sandbox Adapter，验证越权拒绝。
- **M4：** Context Budget + Compaction，加入长对话测试。
- **M5：** Trace + Replay + Evaluation，建立 20–50 个回归样例。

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

## 完成定义

“能聊天”不是完成。完成意味着状态可恢复、工具受控、失败可解释、行为可回放、质量可量化。每个模块都要有单元测试、故障注入测试和最小示例。
