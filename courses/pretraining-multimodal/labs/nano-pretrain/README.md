# nano-pretrain · 大模型预训练、3D 并行与多模态生成实战 (`s01 → s06`)

零外部依赖 Python 3 可运行模拟器，对应 **Track 12：大模型预训练、3D 并行与多模态生成架构** 的 6 层核心机制。

## 快速运行

```bash
cd courses/pretraining-multimodal/labs/nano-pretrain

# 运行全部 6 层演示
python3 nano_pretrain.py --stage all

# 单独运行某一层（s01..s06）
python3 nano_pretrain.py --stage s02

# 运行 6 组单元测试
python3 -m unittest discover -s . -p "test_*.py" -v
```

## 六层渐进结构

| Stage | 核心主题 | 验证的关键不变量 |
| :--- | :--- | :--- |
| `s01` | Chinchilla Scaling Laws 与分词器税 | $C \approx 6ND$ 下 $D/N=20$ 最优比；中文 BPE 压缩率差带来的上下文序列税 |
| `s02` | 3D 并行显存分片与 1F1B 气泡 | ZeRO-3 相比 ZeRO-0 显存骤降；增大 Microbatches 压低流水线气泡 |
| `s03` | 选择性激活重计算与 CP 长序列 | Selective Recompute 以 8% 重算代价砍掉 70% 激活显存 |
| `s04` | 万卡集群 MTBF 与异步 Checkpoint | 4096 卡集群下异步双缓冲快照显著拉升有效训练 Goodput |
| `s05` | ViT Patchify 与 Flow Matching 速度场 | 图像/视频时空 Patch Token 换算与直线插值 $v = x_1 - x_0$ 验证 |
| `s06` | 开源预训练栈选型决策器 | 按集群规模、原生 PyTorch 偏好与多模态需求路由训练框架 |
