# nano-kernel · AI 硬件架构与推理内核渐进式实战 (`s01 → s06`)

零外部依赖 Python 3 可运行内核模拟器，对应 **Track 11：AI 硬件架构、GPU 内核与推理算子实战** 的 6 层核心机制。

## 快速运行

```bash
cd courses/hardware-kernels/labs/nano-kernel

# 运行全部 6 层演示
python3 nano_kernel.py --stage all

# 单独运行某一层（s01..s06）
python3 nano_kernel.py --stage s03

# 运行 6 组单元测试（含 FlashAttention 数值等价与 CoW 引用计数验证）
python3 -m unittest discover -s . -p "test_*.py" -v
```

## 六层渐进结构

| Stage | 核心主题 | 验证的关键不变量 |
| :--- | :--- | :--- |
| `s01` | Roofline 性能建模与算术强度诊断 | `bs=1` Decode 必为 Memory-Bound，大 Batch Prefill 跨过 Ridge Point 进入 Compute-Bound |
| `s02` | Tiled GEMM SRAM 复用与 Bank Conflict | 128×128 分块把 HBM 访存压低 100x+；Shared Memory 步长 +2 消除 32-way Bank 冲突 |
| `s03` | FlashAttention Online Softmax | 纯 Python 实现分块在线 Softmax，与标准 $O(N^2)$ 注意力最大绝对误差 `< 1e-12` |
| `s04` | PagedAttention 与 CoW 前缀共享 | 虚拟块表零碎片动态分配，分叉共享 System Prompt 引用计数精确递增且写入隔离 |
| `s05` | INT4 分组量化与离群值抗性 | 单通道离群值下，Per-Group (`g=32`) 相比 Per-Tensor 信噪比（SQNR）提升 8+ dB |
| `s06` | 多卡集合通信拓扑与 MFU 评估 | TP=8 Ring AllReduce 在 NVLink-4 下维持 >40% 有效 MFU，PCIe Gen5 下跌破 25% |
