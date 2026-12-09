# 跨专题端到端参考架构实战（End-to-End Agent Stack）

将 AI Fieldnotes 四个核心专题的工程机制真正串成一条零依赖、可运行的闭环参考流水线：

1. **Track 01 · 执行内核与工具护栏**：在真正调用外部工具前拦截破坏性命令，记录每次执行的标准化结果。
2. **Track 06 · 双时态事实记忆**：用户偏好变更（如部署区域从 `us-east-1` 切换为 `ap-northeast-1`）自动关闭旧事实 `valid_to` 并写入新事实，避免记忆冲突。
3. **Track 10 · 持久执行与崩溃重放**：模拟 Worker 在 Step 1 之后崩溃重启，重启后 Step 1 直接从持久化 Journal 重放而不重复产生副作用（总工具执行次数严格为 `2` 而非 `3`）。
4. **Track 05 · OTel Span 追踪与安全一票否决门禁**：全链路记录每层 Span，并在最终输出前执行红队金丝雀泄露检测。

## 本地运行与测试

```bash
# 运行端到端崩溃恢复 + 记忆覆写 + 安全门禁演示
python3 labs/end-to-end-agent-stack/e2e_agent_stack.py

# 运行集成单元测试
python3 -m unittest discover -s labs/end-to-end-agent-stack -v
```
