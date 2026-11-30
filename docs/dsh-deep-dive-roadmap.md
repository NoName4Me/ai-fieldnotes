# DSH 深度研究路线：从机制解释到运行时实现

## 后续深化方向
1. **控制流**：输入排队、领取、提交、取消和结算；并发工具如何聚合。
2. **状态与持久化**：事件追加、投影、刷盘、恢复、迁移与删除。
3. **模型协议**：Provider Adapter 如何规范化请求、流事件、usage、错误与重试。
4. **插件运行时**：依赖门控、Scope、Service、Effect、Loader 和资源所有权。
5. **生产边界**：隔离、权限、租户、队列、幂等、观测、评测与故障演练。

## 新增深挖章节
| 章节 | 研究主题 | 核心验收 |
|---|---|---|
| 19 | 并发、取消与资源所有权 | 取消传播、并行工具部分成功、teardown drain |
| 20 | Session 持久化、恢复与一致性 | append/replay/checkpoint/recovery 和副作用对账 |
| 21 | 模型协议、流式响应与请求生命周期 | Fake Provider 测试 delta 聚合、断流、usage 与 retry |
| 22 | Plugin Runtime：依赖、生命周期与隔离 | 依赖门控、精确 disposer、逆序卸载和回滚 |

通用设计模式不代表 DSH 上游已经完整实现。上游事实应回到 [源码证据地图](dsh-source-evidence.md) 逐项验证。

## 建议的研究实验
- 为 Agent Loop 每条终态路径建立状态机和测试。
- 用录制事件构建 deterministic replay，默认禁止重放真实副作用。
- 测量 Session append、flush、恢复和投影重建成本。
- 为 Provider Adapter 建立跨供应商 contract tests。
- 为 Loader 覆盖依赖环、初始化失败、并发卸载、重复注册和 disposer 幂等。
- 对 Tool Runtime 做威胁建模、隔离逃逸和资源耗尽测试。

## 证据模板
记录上游 commit SHA、源码路径、类型/函数/事件、测试或文档、Verified / Inferred / Open Question 和核验日期。