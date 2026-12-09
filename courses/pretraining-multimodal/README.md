# Track 12 · 大模型预训练、3D 并行与多模态生成架构

> Scale Laws. Shard Across 3D Meshes. Unify Text, Vision & Flow.

本专题是 AI 全栈通才 Phase 04 的核心工程拼图，系统拆解从万亿 Token 数据管道、BPE 分词器，到 DP/ZeRO/FSDP + TP + 1F1B PP 3D 并行、FP8 混合精度与 Ring Attention、万卡集群容错与 Goodput，再到 ViT/DiT 与 Flow Matching 多模态生成内核的完整工程体系。

## 课程目录（8 章）

- `00` · 预训练与生成式多模态全景：Scaling Laws、Data Mix 与表征统一
- `01` · `s01` · 数据工程与分词器内核：MinHash 去重、质量过滤与 BPE Token 税
- `02` · `s02` · 分布式 3D 并行通信：ZeRO/FSDP、Megatron TP 与 1F1B 流水线气泡
- `03` · `s03` · 混合精度、激活重计算与长序列 Context Parallel（Ring Attention）
- `04` · `s04` · 万卡集群容错、异步 Checkpointing 与 Loss Spike 稳定性治理
- `05` · `s05` · 视觉与多模态生成内核：ViT Patchify、DiT 与 Flow Matching 速度场
- `06` · `s06` · 主流开源训练栈横评：Megatron-Core / DeepSpeed / TorchTitan / Nanotron
- `07` · Capstone · 从 0 到 1 复刻 `nano-pretrain` 与集群训练排障决策树

## 配套实验

```bash
python3 courses/pretraining-multimodal/labs/nano-pretrain/nano_pretrain.py --stage all
python3 -m unittest discover -s courses/pretraining-multimodal/labs/nano-pretrain -p "test_*.py" -v
```
