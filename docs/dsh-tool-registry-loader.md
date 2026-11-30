# DSH 源码专题：Tool Registry 与 Cordis Loader

> 研究基线：2026-11-30 上游公开 master。项目处于 developer preview；本文记录的是当前实现，不是稳定 API 承诺。

## 1. 先拆分四个概念

| 概念 | 解决的问题 | 关键实现 |
|---|---|---|
| Scope | 一个 Agent 能继承哪些注册层 | `packages/core/scope/src/store.ts` |
| Tool Registry | 工具定义如何注册、组合与查询 | `packages/core/tools/src/entries.ts`、`native-registry.ts` |
| ToolStep | 本次模型请求声明了哪些确切定义 | `packages/core/tools/src/step.ts` |
| Cordis Loader / Fiber | 插件如何被导入、依赖激活、更新和卸载 | `vendor/loader`、`vendor/cordis/src/fiber.ts` |

不要把它们压扁成“一个 Map 加一个插件加载器”。每层拥有不同的身份、更新和清理语义。

## 2. Scope：最近层覆盖

`ScopedLayers` 有一个始终存在的 global layer，以及按 opaque `ScopeKey` 创建的 scoped layers。读取不创建 layer；注册通过调用者的 Cordis Context 推导 scope，并将同步变更包装进 `ctx.effect()`。effect 的 disposer 只撤销这一次注册，空 layer 会被回收。

`chainLayers(scope)` 从 `scopeChainOf(scope)` 获取当前 scope 到根的链，反转为祖先优先、当前 scope 最后。于是 `merge()` 先复制 global，再依次写入祖先与当前层；Map 的 `set(name, value)` 让最近层赢得同名项。

需要区分两个方向：

- 注册视图向下继承：子 scope 看到祖先层的注册，最近层覆盖同名项。
- 事件接收向上扩展：`scopeTarget()` 让祖先监听器接收后代 scope 的事件，但后代监听器不会反向接收祖先事件。

上游源码：
- [scope/index.ts](https://github.com/deepseek-ai/deepseek-harness/blob/master/packages/core/scope/src/index.ts)
- [scope/store.ts](https://github.com/deepseek-ai/deepseek-harness/blob/master/packages/core/scope/src/store.ts)

## 3. ToolEntries：live inclusion 与歧义检测

`ToolRegistry` 公开四个方法：`register`、`include`、`get`、`getAll`。Native Registry 将它们委托给 `ToolEntries`。

### 3.1 注册身份与 disposer

- 自有定义保存在 `NamedEntries<ToolDefinition>`，同一注册表内同名注册直接失败。
- inclusion 保存在 `AnonymousEntries<ToolSource>`，每次 inclusion 有独立 Symbol 身份。
- 两种插入都返回幂等 disposer，只撤销确切的那次插入。
- 注册前校验 output schema、render 函数、timeoutMs，并保留 `run_code` 作为 PTC 程序入口的专用名称。

### 3.2 include 不是快照复制

`include(registry)` 保存 source 的 `get/getAll` 接口，而不是把 source 当前条目复制进本地 Map。每次查询都会再次读取 source，因此 source 后续新增/撤销会反映到下次查询。定义仍由 source 所有。

### 3.3 为什么有时会报歧义

`collectToolCandidates()` 将 own entries 和 included sources 按名称聚合：

- 同一个 ToolDefinition 对象通过多条路径抵达：去重。
- 不同对象使用同一名称：形成 `AmbiguousCandidate`。
- 最终决策位置调用 `get()` 或 resolve list 时，歧义转成 `ToolCompositionError`。
- 正在解析时再次递归进入同一 ToolEntries，会触发 inclusion-cycle guard。

这里的歧义规则和 Scope 层级覆盖不是同一个机制。Scope 先确定某个 scope 看见的各层注册；Registry inclusion 再对同一组合位置的来源做候选聚合。不要把“最近 scope 遮蔽”解释成“include 后者自动覆盖前者”。

上游源码：
- [tools/registry.ts](https://github.com/deepseek-ai/deepseek-harness/blob/master/packages/core/tools/src/registry.ts)
- [tools/entries.ts](https://github.com/deepseek-ai/deepseek-harness/blob/master/packages/core/tools/src/entries.ts)
- [tools/native-registry.ts](https://github.com/deepseek-ai/deepseek-harness/blob/master/packages/core/tools/src/native-registry.ts)

## 4. ToolStep：对象身份快照

`ToolStep.capture(tools, agent)` 调用 `tools.getAll(agent)`，经 `resolveToolList()` 消歧后创建 `Map<name, ToolDefinition>`。`declares(definition)` 比较的是对象身份：`this.entries.get(definition.name) === definition`。

这带来几个重要行为：

1. 当前模型请求的 tool schema 来自 Step 捕获时的定义集合。
2. Step 期间新增工具不会突然出现在当前模型请求中，只会在后续 Step 捕获。
3. 已捕获工具被撤销，或同名工具被替换为另一个对象，当前 Step 未开始执行的调用不能被新定义接管，会按 `UNKNOWN_TOOL` 处理。
4. 请求重试复用当前 Step 的声明快照，避免相同 Session 输入在重试时看到不同工具实现。

这是一种运行时一致性约束，不只是缓存优化。

源码：[step.ts](https://github.com/deepseek-ai/deepseek-harness/blob/master/packages/core/tools/src/step.ts)

## 5. Cordis Loader：配置树不是依赖排序器

### 5.1 运行时对象关系

- `EntryTree` 持有 entry store、树形路径解析、模块导入与 pending task 等待。
- `EntryGroup` 管理同级条目创建、更新和移除；嵌套 Group 由插件 Fiber 建立。
- `Entry` 保存 options、Context、module namespace、Fiber 和 parent/subgroup 关系。
- `Loader` 负责导入模块、将 entry 信息关联到 Fiber、配置插值和生命周期相关事件。
- Cordis `RegistryService` 创建 Fiber；Fiber 承载依赖状态、配置、effects 和 teardown。

### 5.2 inject 是服务依赖门控

插件可导出 `inject` 元数据，例如 `['tools', 'searchService']`。Cordis 插件 Fiber 会跟踪依赖服务；缺失服务时保持 PENDING，依赖满足后进入加载，服务变化时可卸载并重新运行。

这不是 Loader 对所有插件执行一次静态拓扑排序。Loader EntryGroup 对同级 entry 的 create/update 使用 `Promise.all()`；谁能真正进入 ACTIVE 由 Cordis Service / inject 状态决定。兄弟 Entry 的启动先后不应被当作依赖顺序保证。

### 5.3 await 不是 ACTIVE 保证

`EntryTree.getTasks()` 收集未完成的 import task 或 Fiber inertia；`EntryTree.await()` 反复等待这些 task 结算。它不会把失败的 Fiber 变成成功，也不能单凭 await 断言所有条目 ACTIVE。调用方需要检查 Fiber 状态或应用层激活结果。

### 5.4 当前是非事务型更新

上游设计记录明确选择保持 Loader 更新非事务化：

- Entry options 先被更新。
- 同组条目可以并发更新。
- EntryGroup 对单个 create 失败进行记录，不会把整组更新回滚成旧配置。
- 插件失败可能留下部分已应用的配置树。
- 应用消费者负责检查激活状态、报告失败并执行必要的部分清理。

因此不要把 Loader 描述成“候选代次加载成功后原子切换，失败自动恢复旧代次”。这不是当前实现的保证。

参考设计记录：[Keep Loader changes non-transactional](https://github.com/deepseek-ai/deepseek-harness/blob/master/.agents/notes/implemented/simplification/2026-09-09-nontransactional-loader.zh.md)

上游源码：
- [loader/index.ts](https://github.com/deepseek-ai/deepseek-harness/blob/master/vendor/loader/src/index.ts)
- [config/tree.ts](https://github.com/deepseek-ai/deepseek-harness/blob/master/vendor/loader/src/config/tree.ts)
- [config/group.ts](https://github.com/deepseek-ai/deepseek-harness/blob/master/vendor/loader/src/config/group.ts)
- [config/entry.ts](https://github.com/deepseek-ai/deepseek-harness/blob/master/vendor/loader/src/config/entry.ts)

## 6. Fiber / Effect：资源所有权

Cordis Fiber 表示一个插件应用实例，而不只是插件函数的注册记录。插件函数的 Runtime 可以对应多个 Fiber；每个 Fiber 有自己的依赖、配置和 effect 集合。

`ctx.on`、`ctx.plugin`、`ctx.provide` 等 API 会建立可随 Fiber 卸载而撤销的 effect。外部资源（timer、socket、watcher）通过 `ctx.effect()` 返回 disposer。

清理顺序有一个容易误读的细节：disposer 按注册顺序逆序启动；多个异步 disposer 可能并发执行。如果 B 的清理必须等待 A 完成，应该在同一个 disposer 中显式 `await` 串行执行，而不能依赖两个 effect 之间的注册顺序。

源码：
- [cordis/fiber.ts](https://github.com/deepseek-ai/deepseek-harness/blob/master/vendor/cordis/src/fiber.ts)
- [cordis/context.ts](https://github.com/deepseek-ai/deepseek-harness/blob/master/vendor/cordis/src/context.ts)
- [Cordis lifecycle tutorial](https://github.com/deepseek-ai/deepseek-harness/blob/master/docs/cordis-tutorial/02-lifecycle-and-effects.zh.md)

## 7. 建议的调试实验

1. 在 Global、Preset、Agent 三层注册同名工具，验证最近层遮蔽。
2. 在同一个 Native Registry 中 include 两个不同定义的同名工具，观察歧义错误。
3. include 一个可变 source，注册后再撤销 source 条目，验证下次查询是 live 的。
4. 捕获 ToolStep 后替换同名定义，验证当前 Step 不会调用新对象。
5. 创建一个 inject 依赖缺失的插件，观察 PENDING；再提供 Service，观察 Fiber 激活。
6. 让同组两个 Entry 分别等待不同延迟，确认 Loader 并发启动不保证固定顺序。
7. 让其中一个 Entry 激活失败，确认不会自动恢复整组旧配置。
8. 注册多个 effect，其中一个异步清理，观察逆序启动和异步完成并不等价。

## 8. 研究结论

DSH 的组合边界由多层机制共同建立：Scope 决定继承与遮蔽，Tool Registry 决定来源组合和冲突，ToolStep 决定当前模型请求的工具身份快照；Cordis Loader 将配置条目转成 Fiber，inject 决定依赖激活，effect 决定资源归属。理解这些层次，才能正确推断动态插件更新对模型可见工具、当前 Step 和资源清理的影响。
