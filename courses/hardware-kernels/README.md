# Track 11 · AI 硬件架构、GPU 内核与推理算子实战

从硅片微架构（SM / Warp / Tensor Core / HBM3e）到算子内核（Tiled GEMM / FlashAttention / PagedAttention / Triton / W4A16 量化融合），再到多卡互联拓扑（NVLink / IB / RoCE）与异构芯片（NVIDIA / TPU / Apple Silicon / 国产 NPU）横评。

## 课程目录（00 — 07）

- `00` · 为什么 AI 工程师必须懂硬件？从显存墙与 Roofline 看穿推理与训练瓶颈
- `01` · s01 · GPU 微架构解剖（SM / Warp / Tensor Core / HBM3e）与 Roofline 定量建模
- `02` · s02 · 矩阵乘（GEMM）分块、SRAM/Shared Memory 复用与 Bank Conflict 排障
- `03` · s03 · FlashAttention 核心原理：Online Softmax 数学推导与 IO-Aware 分块融合
- `04` · s04 · 推理引擎显存内核：PagedAttention 分页、Copy-on-Write 前缀复用与 RadixAttention
- `05` · s05 · 算子编写与量化内核：CUDA vs Triton 编程模型、W4A16/FP8 反量化融合与算子 Fuse
- `06` · s06 · 集群互联与异构算力全景：NVLink / IB / RoCE 集合通信与 NVIDIA / TPU / Apple Silicon / 国产 NPU 对比
- `07` · Capstone · 从 0 到 1 复刻 `nano-kernel` 与性能排障决策树

## 配套实验

参见 `labs/nano-kernel/README.md`（零依赖 Python 3，含 6 组单元测试）。
