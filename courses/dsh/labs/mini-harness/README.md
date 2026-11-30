# Mini Harness 0.1

这是 DSH 工程学习的可运行起点，不是生产级 Agent 框架。它刻意保持零运行时依赖，用 TypeScript 展示 Agent Loop、Tool Runtime、Event Log 与 Model Adapter 的最小边界。

## 运行

需要 Node.js 20+。

```bash
npm install
npm test
npm run typecheck
```

## 架构

- ModelAdapter：模型边界，测试使用 FakeModel，不需要真实 API Key。
- Agent：Turn/Step 控制流，限制最大 Step 数，支持 AbortSignal。
- ToolRuntime：输入校验、策略授权、可选审批和工具执行。
- InMemorySessionStore：追加事件并从事件派生模型消息。

## 当前边界与下一步

当前 Session Store 仅用于教学，进程重启会丢失；尚未实现持久化、并发写入控制、分布式租约、真正 OS 沙箱、Tracing Exporter 和 LLM Judge。不要将内存实现用于生产。

推荐扩展顺序：SQLite/JSONL 持久化 → Tool sandbox adapter → Trace/Span → Dataset runner → Context budget/compaction → Plugin lifecycle。

## 目录

- src/types.ts：消息、模型、工具与事件契约
- src/session.ts：追加式事件日志和消息投影
- src/tool-runtime.ts：策略、审批和执行
- src/agent.ts：Agent Loop
- tests/runtime.test.ts：工具调用闭环、拒绝和取消测试
