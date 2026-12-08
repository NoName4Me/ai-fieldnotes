# 05 · AI 评测、可观测性与红队安全工程

> Trace Every Token. Calibrate Judges. Gate Every Release.

系统掌握生产级 AI 质量工程：从 OpenTelemetry GenAI 全链路 Trace 与成本归因、确定性 Golden 断言集、LLM-as-a-Judge 偏见校准（Cohen's Kappa）、自动化红队攻防，到 Agent 轨迹回归与灰度门禁，配套 nano-eval 实战。

## 代表开源生态与参考基线

- 参考生态：Langfuse (`langfuse/langfuse`), Arize Phoenix (`Arize-ai/phoenix`), Promptfoo (`promptfoo/promptfoo`), Inspect AI (`UKGovernmentBEIS/inspect_ai`)
- 配套从 0 到 1 可运行微缩实战：[`labs/nano-eval/`](labs/nano-eval/README.md)

## 章节目录（00 — 07）

- [00 · 评测驱动的 AI 工程（EDD）：从“凭感觉调 Prompt”到 Pass^k 门禁](chapters/00-eval-driven-engineering.html) — 建立三层 AI 评测金字塔，区分开发期探索、CI 离线门禁与线上灰度监控的职责边界。
- [01 · s01 · OpenTelemetry GenAI 语义规范：树状 Span 追踪、TTFT 与成本归因](chapters/01-otel-genai-tracing.html) — 实现父子嵌套 Span 追踪器，计算单次 Trace 的端到端延迟、Token 明细与前缀缓存节省比例。
- [02 · s02 · 确定性评测引擎：Golden Dataset、Schema 断言与工具轨迹校验](chapters/02-deterministic-golden-evals.html) — 设计可版本化的 Golden 评测数据集，实现零 API 成本的多维确定性断言执行器。
- [03 · s03 · LLM-as-a-Judge 工程：消除位置/长度偏见与 Cohen's Kappa 校准](chapters/03-llm-as-a-judge-calibration.html) — 解决 LLM-as-a-Judge 的三大系统性偏见（位置偏见、啰嗦偏见、自恋偏见），用数学指标证明裁判可信度。
- [04 · s04 · 自动化红队攻防：间接 Prompt Injection、越狱与 MCP 工具投毒探测](chapters/04-automated-red-teaming.html) — 拆解四大核心 AI 安全攻击面，实战编写自动化红队探针并量化攻击成功率（ASR）。
- [05 · s05 · 轨迹级 Agent 评测：环境结果校验、步数效率与确定性故障注入](chapters/05-agent-trajectory-evals.html) — 构建面向多步 Agent 的三维评测框架，并演示如何用 Mock 录制/回放消除评测时的外部 API 波动。
- [06 · s06 · 开源生态源码横评：Langfuse / Arize Phoenix / Promptfoo / Inspect AI](chapters/06-open-source-eval-landscape.html) — 深度对比四大开源评测与可观测性项目的架构底座、部署难度与最佳黄金搭配。
- [07 · 从 0 到 1 复刻 nano-eval：六层评测、红队与 CI 门禁完整闭环](chapters/07-nano-eval-capstone.html) — 在本机一键跑通 nano-eval 全部六层演示与自动化单测，形成可直接移植到实际项目的评测框架骨架。

## 本地运行配套实战与单元测试

```bash
python3 -m unittest discover -s courses/eval-observability/labs/nano-eval -v
python3 courses/eval-observability/labs/nano-eval/nano_eval.py --stage all
```
