# AI Foundations：基础知识地图

为 DSH、Knowledge Systems 和后续专题提供统一的基础知识入口。课程页面中的概念采用两级阅读：就地展开简要说明；需要深入时打开对应专题。

| 主线 | 内容 | 页面 |
|---|---|---|
| 硬件与体系结构 | 晶体管、逻辑门、CPU、缓存、DRAM、GPU、显存、互连、存储与网络 | [硬件](../foundations/hardware-computing.html) |
| 系统软件 | OS、进程线程、虚拟内存、I/O、网络、容器、并发、分布式系统 | [系统软件](../foundations/systems-software.html) |
| 数学与 ML | 线性代数、概率统计、微积分、优化、泛化、算法复杂度 | [数学与机器学习](../foundations/math-and-ml.html) |
| LLM 与推理 | Token、Transformer、Attention、训练、KV Cache、推理调度 | [LLM 基础](../foundations/llm-and-inference.html) |

## 概念链接约定
- 概览可在当前课程页快速读完；详情通过站内相对链接在新标签页打开。
- 区分相近术语，例如 Token Embedding 与语义 Embedding、并发与并行、显存容量与带宽。
- 概念说明回答是什么、为什么重要、在 AI 系统中出现在哪里、容易混淆什么。

## 课程映射
| 课程主题 | 基础知识 |
|---|---|
| DSH Agent Loop | 事件循环、异步 I/O、并发、取消、状态机、进程生命周期 |
| DSH Tool Runtime | OS 权限、进程隔离、容器、网络出口、幂等与超时 |
| DSH Session | 文件系统、事务、WAL、事件溯源、崩溃恢复 |
| DSH Prompt / Context | Tokenizer、上下文窗口、KV Cache、Prefill / Decode |
| Knowledge Embedding | 向量、点积、余弦距离、矩阵运算、数值精度 |
| Vector DB / ANN | 数据结构、图索引、复杂度、内存局部性、磁盘 I/O |

Foundations 解释通用原理；课程章节解释原理如何作用于具体系统。开源项目实现仍需独立引用版本、源码路径和测试证据。