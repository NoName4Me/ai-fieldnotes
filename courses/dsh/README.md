# DeepSeek Harness 学习专题

> 从源码理解 Agent Harness：建立系统模型，验证执行路径，独立设计可靠运行时。

## 入口
- [课程首页](https://noname4me.github.io/learn-ai-notebook/courses/dsh/)
- [工程化进阶总纲（11–15）](engineering-next.md)
- [框架横向对比与高级架构](architecture-and-practice.md)
- [源码分析总笔记](../../docs/dsh-source-analysis.md)
- [Tool Registry 与 Cordis Loader](../../docs/dsh-tool-registry-loader.md)
- [Prompt Assembly 与 Context Admission](../../docs/dsh-prompt-context-admission.md)

## 学习路径
| 阶段 | 章节 | 目标 |
|---|---|---|
| 基础模型 | 00–07 | Harness、Cordis、组装、Loop、Tools、Session、能力边界 |
| 源码深挖 | 08–10 | Runtime、工具注册生命周期、Prompt/Context 准入 |
| 工程核心 | 11–15 | 端到端执行、持久状态、安全、观测与评测 |
| 高级架构 | 16–18 | Context Engineering、Multi-Agent、生产运行时 |
| 横向比较 | architecture-and-practice.md | 统一维度比较 Agent Framework |
| 动手实现 | architecture-and-practice.md | Mini Harness 实现路线 |

## 学习方法
每章按“问题→心智模型→执行/数据流→源码证据→失败路径→工程取舍→实验→验收”组织。模拟器用于理解机制，不替代真实源码测试。通用架构建议不代表 DSH 已实现能力。

上游项目：<https://github.com/deepseek-ai/deepseek-harness>。研究基线 2026-11-30；项目处于 developer preview。
