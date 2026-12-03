# DeepSeek Flash 原理与工程部署实战

> 先深度剖析 40 层 CED、CSA2（~890 B/tok KV）、196B Engram 与 DSpark 底层原理，再掌握算卡拓扑、PD 分离架构、vLLM / SGLang 逐参调优与本地混合卸载。

- 章节：8 章（00–07），入口页见 `index.html`
- 研究基线：2026-12-01；推理引擎参数与硬件显存配置随版本快速演进，生产上线前应结合实测压测核验。

## 学习路线

| 阶段 | 章节 | 目标 |
|---|---|---|
| 模型原理深潜 | 00–02 | 理解 Agent 时代的算力账本、40 层 CED、CSA2 + FP4 KV 压缩、MoE、Engram 与 DSpark |
| 硬件拓扑规划 | 03 | 掌握 TP / EP / DP 并行切分与四档算卡方案估算 |
| 生产部署与量化 | 04–05 | 拆解单机 8 卡、多机 PD 分离架构、vLLM / SGLang 关键参数及 FP8 / NVFP4 / GGUF 卸载 |
| 实战排障与选型 | 06–07 | 应对多模态与 1M 长上下文前缀缓存调优，并横向对比 Qwen 与 GLM |

## 章节地图

00 为什么需要 Flash 与家族演进；01 40 层 CED 结构与 CSA2 极致 KV 压缩；02 稀疏 MoE、196B Engram、mHC 与 DSpark；03 硬件规划与并行切分（TP / EP / DP）；04 生产级部署架构与 vLLM / SGLang 逐参拆解；05 FP8 / Blackwell NVFP4 量化与本地混合卸载；06 多模态、1M 上下文工程与线上排障树；07 热门开源模型横向对比（DeepSeek Flash vs Qwen vs GLM）。
