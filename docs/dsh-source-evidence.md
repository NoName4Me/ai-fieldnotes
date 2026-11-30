# DSH 源码证据地图

## 研究基线

- 上游：<https://github.com/deepseek-ai/deepseek-harness>
- 研究分支：master
- 本次核验 HEAD：`841f76d3c51966375ebed9b25512ebce4ac02079`
- 核验日期：2026-11-30
- 项目阶段：developer preview；接口和实现可能继续演进。

## 源码阅读入口

| 主题 | 重点入口 | 需要验证的行为 |
|---|---|---|
| Agent Loop | `packages/core/agent-loop/src/agent.ts`、`inbox.ts` | Turn/Step、claim、retry、abort、teardown |
| Tool Registry | `packages/core/tools`、Agent 工具注册相关包 | Scope、ToolStep 快照、冲突和执行准入 |
| Cordis | `vendor/cordis`、Cordis primer | Context、Service、inject、Loader、Effect |
| Session | `packages/core/session` | Event append、deriveMessages、projection |
| Persistence | `packages/session/session-persistence-jsonl`、`session-persistence-sqlite` | flush、恢复、并发写入与 schema |
| Boot / Composition | `packages/boot/app-boot` | Profile、Bundle、Patch 的解析和叠加 |
| Prompt / Context | Agent Loop 与 System Prompt 相关包 | Assembly、Admission、Runtime Context、Compaction |

## 证据等级

- **Verified**：该结论由上述 commit 的源码、测试或官方文档直接支持。
- **Inferred**：由多个实现细节推导，必须写明推理前提。
- **Open Question**：尚未验证；必须写出缺少的证据和下一步检查方式。

## 引用规则

重要结论至少记录 commit SHA、文件路径、函数/类型名称和核验日期。若上游 HEAD 变化，先比较受影响文件，再更新专题结论。不能把通用架构建议写成 DSH 已实现的功能；不能把文档中的目标能力当成当前代码行为。
