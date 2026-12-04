# 01-G · OpenHands · 事件流总线与重容器沙箱

> CodeAct ACI. Isolated Runtime. V1 SDK Evolution. — 隶属 [Agent Harness 工程体系大专题](../harness/index.html)

深入拆解 OpenHands/OpenHands 与新一代 software-agent-sdk（及 SWE-agent ACI 经典理论对照）：完整掌握 (Action, Observation) 时间序列事件溯源、V0 EventStream 到 V1 同步会话架构重构、Docker/K8s/IPython/Browser 全隔离沙箱、Condenser 上下文压缩流水线与 SecurityAnalyzer 风险策略。

## 上游源码与参考基线

- 上游仓库：[OpenHands/OpenHands](https://github.com/OpenHands/OpenHands)（MIT License）
- 渐进式教学参考：[shareAI-lab/learn-claude-code](https://github.com/shareAI-lab/learn-claude-code)（[learn.shareai.run](https://learn.shareai.run/zh/)）
- 配套从 0 到 1 可运行微缩实战：[`labs/nano-openhands/`](labs/nano-openhands/README.md)

## 章节目录（00 — 07）

- [00 · 从 V0 EventStream 到 V1 software-agent-sdk：云端全栈 Agent 架构演进](chapters/00-v0-eventstream-to-v1-sdk.html) — 深度复盘 OpenHands 从 V0 (AgentController + 中心异步 EventStream + Docker 强绑定) 演进到 V1 software-agent-sdk 的工程教训。
- [01 · s01 · (Action, Observation) 严格时序契约与 V1 同步会话回调循环](chapters/01-action-observation-loop.html) — 剖析 OpenHands 的核心事件分类学（CmdRun / IPythonRun / FileEdit / Browse / Finish）与 V1 会话驱动循环。
- [02 · s02 · CodeAct 与 SWE-agent ACI 法则：为什么 Python/Bash 动作空间完胜碎工具](chapters/02-codeact-and-aci.html) — 深入剖析 CodeAct 用图灵完备代码替代碎 JSON 工具调用的效率跃升，以及 SWE-agent ACI 视窗浏览与语法防呆护栏原理。
- [03 · s03 · EventStore 审计日志、崩溃恢复与高质量 SFT/RL 轨迹导出](chapters/03-eventstore-replay-trajectory.html) — 解剖 OpenHands EventStore 的目录组织、会话恢复对账，以及如何将线上真实修复记录转化为后训练微调数据集。
- [04 · s04 · 重容器远程沙箱（Docker/SSH/Browser）与 SecurityAnalyzer 风险拦截](chapters/04-docker-runtime-and-security.html) — 彻底讲透 OpenHands 将 Agent 控制面与容器内 Action Execution Server 物理分离的安全架构，以及 SecurityAnalyzer 的风险确认机制。
- [05 · s05 · 对抗百步上下文退化：可插拔 Condenser 滑动窗口与摘要压缩流水线](chapters/05-condenser-pipeline.html) — 剖析 OpenHands Condenser 家族的三明治窗口算法（Head Pinning + Amortized Summary + Tail Window）及其对缓存命中率的优化。
- [06 · s06 · 专家子智能体委派（AgentDelegation）与多租户云端集群编排](chapters/06-agent-delegation-and-scale.html) — 剖析 OpenHands 的专家智能体委派协议（共享容器文件系统 + 独立记忆窗口）及云端 Kubernetes 沙箱池化调度架构。
- [07 · 从 0 到 1 复刻 nano-openhands：六层合体实战与七大流派终极对照](chapters/07-nano-openhands-capstone.html) — 跑通 nano-openhands 完整测试闭环，全景横评 DSH、Pi、OpenCode、Cline、Codex CLI、Goose 与 OpenHands 七大开源架构。

## 本地运行配套实战测试

```bash
python3 -m unittest discover -s courses/openhands/labs/nano-openhands -v
python3 courses/openhands/labs/nano-openhands/nano_openhands.py
```
