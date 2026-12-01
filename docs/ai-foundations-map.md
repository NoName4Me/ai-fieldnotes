# AI Foundations：基础知识地图

为 DSH、Knowledge Systems 以及后续智能体平台、开源大模型部署等专题提供统一的底层知识底座。每篇均包含核心原理、数量级直觉、交互估算器/推演器与自测检查点。

| 主线 | 核心内容 | 交互实验 | 页面 |
|---|---|---|---|
| 01 · 硬件与体系结构 | 晶体管与功耗墙、CPU/SIMD、存储延迟带宽量级、Roofline 算术强度、GPU Warp/SRAM、FP8/INT4 精度、NVLink/RDMA 互连 | Roofline 与瓶颈估算器 | [硬件与体系结构](../foundations/hardware-computing.html) |
| 02 · 系统软件与分布式 | 内核态/Syscall、进程/协程/事件循环、协作式取消、虚拟内存/Pinned Memory、fsync/WAL、SSE/gRPC/背压、容器与 MicroVM 沙箱、幂等与 Lease | 重试语义与沙箱隔离推演器 | [系统软件与分布式](../foundations/systems-software.html) |
| 03 · 数学与机器学习 | 向量度量与 LoRA 低秩直觉、反向传播与 Norm、Softmax/交叉熵/KL 散度与统计置信度、AdamW 显存拆解、泛化指标、倒排与 ANN 复杂度 | 点积/余弦/L2 排序差异实验器 | [数学与机器学习](../foundations/math-and-ml.html) |
| 04 · 大模型与推理系统 | BPE 分词与两类 Embedding、RoPE/GQA/MLA/MoE、FlashAttention、后训练与 GRPO/LoRA、结构化解码、KV Cache/Prefix Caching、PagedAttention/PD 分离 | 开源大模型部署显存与 KV 估算器 | [大模型与推理系统](../foundations/llm-and-inference.html) |
| 05 · 数据存储与检索基础 | B+Tree vs LSM-Tree、MVCC 与 Event Sourcing、倒排与 BM25、HNSW/IVF-PQ/DiskANN、Pre/Post-filter 权限陷阱、异步队列与语义缓存 | 向量索引与 ACL 过滤决策器 | [数据存储与检索基础](../foundations/data-and-retrieval.html) |

## 课程映射

| 上层工程主题 | 对应底层基础 |
|---|---|
| DSH Agent Loop &amp; 并发取消 | 02 进程/协程/协作式取消、05 Event Sourcing |
| DSH Tool Runtime 安全与沙箱 | 02 容器/gVisor/MicroVM、网络出口、幂等与超时 |
| DSH Session 持久化与恢复 | 02 fsync/WAL、05 B+Tree/LSM-Tree/MVCC |
| DSH Prompt / Context &amp; 模型协议 | 04 Tokenizer、KV Cache、Prefix Caching、流式解码 |
| Knowledge Embedding &amp; 向量检索 | 03 向量度量与归一化、05 BM25/HNSW/IVF-PQ/过滤陷阱 |
| 开源大模型部署（DeepSeek Flash 等） | 01 Roofline/FP8/NVLink、04 MLA/MoE/显存估算/PD 分离 |
