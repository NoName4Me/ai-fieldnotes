# nano-gui-agent：从 0 到 1 递进构建多模态 GUI Computer-Use 智能体引擎（`s01 → s06`）

配套课程：[Track 08 · 多模态与 GUI Computer-Use 智能体](../../index.html)

| 阶段 | 核心机制 | 关键符号 |
| --- | --- | --- |
| `s01` | AXTree 可见性/遮挡剪枝与 Set-of-Mark（SoM）编号接地 | `extract_som_elements()` |
| `s02` | 分辨率无关 `[0, 1000]` 归一化坐标与 HiDPI 逻辑像素映射 | `denormalize_point()` |
| `s03` | 滑动窗口视觉上下文 GC（仅留最近 K 帧原图） | `prune_visual_history()` |
| `s04` | 驱动层高危防误点拦截器（支付/删除/登录 2FA 人工接管） | `guard_gui_action()` |
| `s05` | 状态指纹死循环熔断器（Stuck-State Circuit Breaker） | `VisualLoopBreaker` |
| `s06` | Playwright MCP / Browser-Use / UI-TARS 多模态路线路由器 | `select_computer_use_stack()` |

```bash
python3 -m unittest discover -s courses/computer-use/labs/nano-gui-agent -v
python3 courses/computer-use/labs/nano-gui-agent/nano_gui_agent.py --stage all
```
