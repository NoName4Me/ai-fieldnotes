# nano-eval：从 0 到 1 递进构建 AI 评测、可观测与红队门禁引擎（`s01 → s06`）

配套课程：[Track 05 · AI 评测、可观测性与红队安全工程](../../index.html)

| 阶段 | 核心机制 | 关键符号 |
| --- | --- | --- |
| `s01` | OpenTelemetry 风格父子 Span 追踪树与缓存成本账本 | `TraceRecorder` |
| `s02` | 确定性断言引擎（Schema / 必调工具 / 引用锚点核验） | `run_deterministic_assertions()` |
| `s03` | LLM-as-a-Judge 校准（Cohen's Kappa + A/B 位置互换去偏） | `cohens_kappa()`, `position_swap_verdict()` |
| `s04` | 自动化红队攻防与金丝雀令牌外泄检测器（ASR 统计） | `RedTeamSuite` |
| `s05` | Agent 轨迹三维评分（结果 × 效率 × 故障韧性） | `score_trajectory()` |
| `s06` | 安全一票否决 + Pass^k 回归 CI/CD 发布门禁 | `evaluate_release_gate()` |

```bash
python3 -m unittest discover -s courses/eval-observability/labs/nano-eval -v
python3 courses/eval-observability/labs/nano-eval/nano_eval.py --stage all
```
