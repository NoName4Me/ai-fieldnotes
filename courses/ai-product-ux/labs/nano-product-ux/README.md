# nano-product-ux · AI 原生产品与高审美交互工程六层模拟器

零外部依赖（纯 Python 3 标准库），对应 Track 13《AI 原生产品设计、Generative UI 与高审美交互工程》的 6 个核心工程层（`s01` → `s06`）：

- `s01`：流式感知延迟与骨架屏调度器（TTFT / ITL / Doherty 400ms 阈值 / Perceived Wait Reduction）
- `s02`：Generative UI Schema 路由器与降级校验器（严格类型卡片路由 + 缺字段自动降级）
- `s03`：三档风险审批闸门与审批疲劳模拟器（Tier 0/1/2 分类 + 批处理降噪与盲点率估算）
- `s04`：Design Token 与反 AI-Slop 审美约束 Linter（WCAG 相对亮度对比度 + 调色板/排版/装饰性 Emoji 阻断）
- `s05`：视觉验收与布局品味回归评分器（溢出/对齐漂移/留白比/点击热区 ≥ 44px/层级对比自动化打分）
- `s06`：AI 产品指标与信任校准评估器（ECE 置信度校准误差 / Accept-Then-Revert 隐性失败率 / 编辑距离比）

## 快速运行

```bash
# 运行全部 6 个阶段
python3 courses/ai-product-ux/labs/nano-product-ux/nano_product_ux.py --stage all

# 运行单个阶段（s01 ~ s06）
python3 courses/ai-product-ux/labs/nano-product-ux/nano_product_ux.py --stage s04

# 运行单元测试
python3 -m unittest discover -s courses/ai-product-ux/labs/nano-product-ux -v
```
