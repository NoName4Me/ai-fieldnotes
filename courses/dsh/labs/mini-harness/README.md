# Mini Harness 0.2

这是 DSH 工程学习的可运行起点，不是生产级 Agent 框架。它使用 TypeScript 展示 Agent Loop、Tool Runtime、Event Log、Plugin 生命周期、Context Budget、Trace 和 Evaluation 的最小边界。

## 运行

需要 Node.js 20+。

```bash
npm install
npm run typecheck
npm test
```

## 已实现模块

- **Agent**：Turn/Step 控制流、最大 Step 数、AbortSignal。
- **ToolRuntime**：工具注册、输入验证、策略授权、可选审批和执行。
- **Session**：内存追加式事件日志与消息投影。
- **PluginRuntime**：Service 提供、插件安装/卸载、逆序资源清理。
- **Context Budget**：按 required / priority 选择上下文片段，保留输出预算。
- **Observability**：显式 parent span、属性、终态和事件记录。
- **Evaluation**：数据集运行、逐例评分、平均分和通过率。

## 明确的教学限制

Session Store 仅在进程内存中，重启会丢失；Context token estimator 是粗略字符估算，不是模型 tokenizer；TraceRecorder 尚未实现 OpenTelemetry exporter；ToolRuntime 没有真实 OS 级沙箱；Evaluation 没有 LLM Judge 或统计置信区间。不要将该项目用于生产。

## 下一步

SQLite/JSONL 持久化 → 真实 sandbox adapter → OpenTelemetry exporter → Dataset 文件格式与报告导出 → Context compaction → 并发与租户隔离。
