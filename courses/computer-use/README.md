# 08 · 多模态与 GUI Computer-Use 智能体

> Ground Every Pixel. Normalize Coordinates. Guard Every Irreversible Click.

打通浏览器与桌面操作系统级 GUI 智能体工程：覆盖 Accessibility Tree / DOM 与 Set-of-Mark（SoM）混合感知、分辨率无关坐标归一化、视觉截图上下文预算治理、支付/删除/登录高危防误点与人工接管（Takeover）、异步页面等待与死循环熔断，以及 Browser-Use / Playwright MCP / UI-TARS / OSWorld 横评，配套 nano-gui-agent 实战。

## 代表开源生态与参考基线

- 参考生态：Browser-Use (`browser-use/browser-use`), Playwright MCP (`microsoft/playwright-mcp`), UI-TARS (`bytedance/UI-TARS`), OSWorld (`xlang-ai/OSWorld`)
- 配套从 0 到 1 可运行微缩实战：[`labs/nano-gui-agent/`](labs/nano-gui-agent/README.md)

## 章节目录（00 — 07）

- [00 · 从文本 CLI 到像素与 DOM：Computer-Use 智能体的两大技术路线全景](chapters/00-computer-use-overview.html) — 对比 DOM/AXTree 结构化路线（Playwright MCP / Browser-Use）与纯视觉像素接地路线（UI-TARS / OSWorld）的本质差异与融合趋势。
- [01 · s01 · 混合感知引擎：Accessibility Tree 剪枝与 Set-of-Mark（SoM）编号标注](chapters/01-hybrid-perception-som.html) — 掌握可交互节点过滤（可见性、遮挡检测、视口裁剪）与 Set-of-Mark 编号接地原理。
- [02 · s02 · 原子 GUI 动作空间与分辨率无关坐标归一化（0–1000 Grid）](chapters/02-atomic-gui-action-space.html) — 设计最小完备 GUI 原子动作空间，精确处理逻辑像素（CSS px）、物理像素（DPI Scale）与 0–1000 归一化坐标换算。
- [03 · s03 · 视觉上下文预算治理：分辨率降采样、关键帧去重与历史截图自动 GC](chapters/03-visual-context-budget.html) — 量化多步 GUI 会话的视觉 Token 平方级膨胀，实现滑动窗口截图裁剪与图像尺寸归一化预算控制。
- [04 · s04 · 高危防误点安全门禁：支付/删除/认证拦截与 Human-in-the-Loop Takeover](chapters/04-high-risk-action-guard.html) — 设计不可绕过的 GUI 执行前拦截器，防住网页间接注入攻击与不可逆点击事故。
- [05 · s05 · 异步页面等待、弹窗自愈与视觉死循环熔断器](chapters/05-async-wait-and-loop-breaker.html) — 实现智能稳定性等待（而非死板的 <code>sleep(5)</code>）与基于状态指纹的 GUI 死循环熔断自愈机制。
- [06 · s06 · 生态源码横评：Browser-Use / Playwright MCP / UI-TARS / OSWorld](chapters/06-computer-use-landscape.html) — 对比四大 Computer-Use 开源项目的感知方式、跨应用覆盖能力与评测方法，给出企业落地最佳实践。
- [07 · 从 0 到 1 复刻 nano-gui-agent：六层 GUI 智能体感知、护栏与自愈闭环](chapters/07-nano-gui-agent-capstone.html) — 在本机一键跑通 nano-gui-agent 全部六层核心机制与单元测试，完成全栈 AI 工程九大领域收官拼图。

## 本地运行配套实战与单元测试

```bash
python3 -m unittest discover -s courses/computer-use/labs/nano-gui-agent -v
python3 courses/computer-use/labs/nano-gui-agent/nano_gui_agent.py --stage all
```
