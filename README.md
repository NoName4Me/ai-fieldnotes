# AI Fieldnotes

> 从源码理解 AI 系统。把复杂项目拆解成可以验证的心智模型与亲手跑通的微缩代码。

一个面向工程师的 **Interactive Web Fieldnotes & Zero-Dependency Labs** 个人学习工作台（纯静态网页与配套可运行代码套件）。沿着真实开源项目的目录、接口与执行路径，系统拆解 **Agent Harness 七大主流流派**、知识系统与 RAG、智能体平台架构、大模型原理与推理部署及计算机底层基础。

## 学习专题

### 00 · AI Foundations：从硬件到大模型

从晶体管、CPU/GPU、Roofline 与操作系统，到数学优化、Transformer 与存储检索底座。

- [AI Foundations 入口](foundations/index.html) · [基础知识映射表](docs/ai-foundations-map.md)

### 01 · Agent Harness 工程体系大专题（7 门独立子课程 · 71 章 + 7 套实战）

**模型是引擎，Harness 才是整车。** 统一收拢于 [Agent Harness 大专题中枢](courses/harness/index.html)，精选架构流派截然不同的 **7 个代表性开源项目**，每门均独立成课（深度源码剖析 + 页内交互模拟器 + 借鉴 `learn-claude-code` 剥洋葱递进法的 `s01 → s06` 五脏俱全从 0 到 1 可运行实现）：

- **01-A · [DeepSeek Harness (DSH)](courses/dsh/index.html)**（23 章）：Cordis DI 插件底座、Agent Loop 提交边界、Session Event Sourcing 与 [TypeScript Mini Harness](courses/dsh/labs/README.md)（上游：[deepseek-ai/deepseek-harness](https://github.com/deepseek-ai/deepseek-harness)）
- **01-B · [Pi · 极简微内核与自扩展](courses/pi/index.html)**（8 章）：四包分层、小于 1k Token 提示词、4 原子工具、单向 DAG 会话树、`/reload` 现场自修改与 [`labs/nano-pi`](courses/pi/labs/nano-pi/README.md)（上游：[earendil-works/pi](https://github.com/earendil-works/pi)）
- **01-C · [OpenCode · C/S 守护进程与工程化终端](courses/opencode/index.html)**（8 章）：HTTP/SSE 多端守护、`edit.ts` 九级容错替换器、SQLite 重连、`plan/build` 提醒门禁、`system[0/1]` 缓存隔离、ACP 与 [`labs/nano-opencode`](courses/opencode/labs/nano-opencode/README.md)（上游：[anomalyco/opencode](https://github.com/anomalyco/opencode)）
- **01-D · [Cline · IDE 实时自愈与 Checkpoint 回滚](courses/cline/index.html)**（8 章）：多端共享 `Task` 内核、双模型 `Plan/Act`、写后增量 Linter 自愈环、Shadow Git 快照回滚、渐进 Skills 与 [`labs/nano-cline`](courses/cline/labs/nano-cline/README.md)（上游：[cline/cline](https://github.com/cline/cline)）
- **01-E · [Codex CLI · Rust 内核与 OS 原生沙箱](courses/codex/index.html)**（8 章）：`codex-core` SQ/EQ 状态机、无行号事务型 `apply_patch`、macOS Seatbelt / Linux Landlock 无容器沙箱（含 `.git` 只读保护）、Guardian 复核与 [`labs/nano-codex`](courses/codex/labs/nano-codex/README.md)（上游：[openai/codex](https://github.com/openai/codex)）
- **01-F · [Goose · oi-kit 状态机与 MCP 原生底座](courses/goose/index.html)**（8 章）：宿主供存储的可步进状态机 `oi-kit`、全 MCP 命名空间路由、工具对对齐压缩、声明式 `Recipes` 与 [`labs/nano-goose`](courses/goose/labs/nano-goose/README.md)（上游：[aaif-goose/goose](https://github.com/aaif-goose/goose)）
- **01-G · [OpenHands · 事件流总线与重容器沙箱](courses/openhands/index.html)**（8 章）：V0 `EventStream` 到 V1 `software-agent-sdk` 演进、`CodeAct` + SWE-agent ACI 语法拒写门禁、控制面与无密钥容器双平面隔离、摊销 `Condenser` 与 [`labs/nano-openhands`](courses/openhands/labs/nano-openhands/README.md)（上游：[OpenHands/OpenHands](https://github.com/OpenHands/OpenHands)）

### 02 · Knowledge Systems：知识库工程与 RAG（30 章）

从文档解析、切分、混合检索、GraphRAG、评估与权限治理，到 [Tencent/WeKnora](https://github.com/Tencent/WeKnora) 源码剖析与企业知识产品化，配套 [`labs/hybrid-rag-eval`](courses/knowledge-base/labs/hybrid-rag-eval/README.md)。

### 03 · 智能体平台架构与生态（10 章）

拆解平台三面分层、DAG vs 循环图编排、MCP/Skills/A2A 协议、MicroVM 沙箱、模型网关及 Coze Studio / Dify / LangGraph / FastGPT 横评，配套 [`labs/minimal-mcp-server`](courses/agent-platforms/labs/minimal-mcp-server/README.md)。

### 04 · DeepSeek Flash 原理与工程部署实战（8 章）

深入解剖 40 层 CED、CSA2 (~890 B/tok KV)、196B Engram 与 DSpark 原理，掌握算卡、单机 8 卡与多机 PD 分离集群部署及量化混合卸载，配套 [`labs/flash-deploy-kit`](courses/model-deployment/labs/flash-deploy-kit/README.md)。

### 05 · AI 评测、可观测性与红队安全工程（8 章）

打通 OpenTelemetry GenAI 树状追踪、确定性 Golden 断言、LLM-as-a-Judge 偏见校准（Cohen's Kappa）、金丝雀红队攻防与 Langfuse / Arize Phoenix / Promptfoo / Inspect AI 横评，配套 [`labs/nano-eval`](courses/eval-observability/labs/nano-eval/README.md)。

### 06 · Context 与长期记忆工程体系（8 章）

系统拆解四层记忆分类学、缓存友好工作记忆装配、Mem0 原子事实提炼与四态冲突覆写、Zep/Graphiti 双时态知识图谱、Letta/MemGPT 虚拟内存分页与艾宾浩斯遗忘衰减，配套 [`labs/nano-memory`](courses/context-memory/labs/nano-memory/README.md)。

### 07 · 开源模型后训练与 Agent RL 数据飞轮（8 章）

覆盖轨迹拒绝采样（RFT）、LoRA/QLoRA 显存精算与 Assistant-Only Loss Mask、DPO/SimPO 偏好对齐、无 Critic 的 GRPO/RLVR 组内优势数学、多轮 Agentic RL 防 Reward Hacking 与 verl / OpenRLHF / TRL / Unsloth 横评，配套 [`labs/nano-rlvr`](courses/post-training/labs/nano-rlvr/README.md)。

### 08 · 多模态与 GUI Computer-Use 智能体（8 章）

深入剖析 AXTree/DOM 与 Set-of-Mark（SoM）混合感知、0–1000 归一化原子动作、视觉上下文滑动窗口 GC、支付/删除/2FA 防误点与人工接管、死循环熔断及 Browser-Use / Playwright MCP / UI-TARS / OSWorld 横评，配套 [`labs/nano-gui-agent`](courses/computer-use/labs/nano-gui-agent/README.md)。

### 09 · 实时语音与端侧多模态智能体（8 章）

拆解 WebRTC 500ms 延迟预算、VAD + 语义轮次检测、全双工打断（Barge-In）与已播报文本回滚、流式句首 TTS、Apple Silicon MLX / llama.cpp 端侧推理及 LiveKit / Pipecat 横评，配套 [`labs/nano-voice-agent`](courses/voice-edge-ai/labs/nano-voice-agent/README.md)。

### 10 · 长周期多智能体与持久执行引擎（8 章）

拆解事件溯源与确定性重放（Temporal / Restate）、状态图 Checkpointer、多智能体拓扑、A2A 委派、幂等锁与 Saga 补偿、FinOps 预算路由，配套 [`labs/nano-durable`](courses/durable-multi-agent/labs/nano-durable/README.md)。

### 11 · AI 硬件架构与推理内核工程（8 章）

深入 GPU 微架构（SM / Warp / Tensor Core / HBM3e）与 Roofline 定量建模、GEMM Tiling 与 SRAM 层次、FlashAttention Online Softmax、PagedAttention、CUDA/Triton 量化内核及 NVLink / 昇腾 NPU 生态，配套 [`labs/nano-kernel`](courses/hardware-kernels/labs/nano-kernel/README.md)。

### 12 · 大模型预训练、3D 并行与多模态生成（8 章）

系统解析大规模数据清洗与 Tokenizer、3D 并行（ZeRO/FSDP、TP、1F1B PP）、混合精度与重计算、千卡集群容错稳定性、ViT/DiT 与 Flow Matching 多模态生成，配套 [`labs/nano-pretrain`](courses/pretraining-multimodal/labs/nano-pretrain/README.md)。

### 13 · AI 原生产品设计、Generative UI 与高审美交互工程（8 章）

将流式感知延迟（Doherty 400ms）、Generative UI Schema 路由与降级、三档风险审批闸门、Design Token 反 AI-Slop 门禁、DOM 几何视觉品味回归与 ECE/ATR 信任校准沉淀为可执行契约，配套 [`labs/nano-product-ux`](courses/ai-product-ux/labs/nano-product-ux/README.md)。

### 端到端全栈串联与架构剧本

- **全栈闭环实验室**：[`labs/end-to-end-agent-stack`](labs/end-to-end-agent-stack/README.md)（串联 Hybrid RAG → 记忆消解 → 持久编排 → 金丝雀评测）
- **交互工作台**：[`playground.html`](playground.html)（实时单步演练与本机 15 套 `nano-*` 实验直跑）、[`builder.html`](builder.html)（覆盖 Track 01–13 的 10 层全栈 AI 架构生成器）、[`study.html`](study.html)（198 道主动回忆自测台）、[`graph.html`](graph.html)（全栈知识图谱）
- **架构评审与排障**：[系统设计演练剧本](docs/system-design-drills.md) · [生产事故复盘手册](docs/production-postmortems.md)

## 本地预览与全量实验运行

零构建静态架构，直接使用 Python 3 标准库即可预览全站并跑通全部 20 套自动化测试套件与 15 套 `nano-*` CLI 实验室：

```bash
# 1. 使用统一零依赖 CLI 一键启动本地预览、跑全量测试或压测基准
python3 workbench.py serve 8000   # 打开工作台、playground.html、builder.html、study.html 与 graph.html
python3 workbench.py all          # 一键跑完 20 套单测 + 15 套 nano-* 演练 + 全站完整性门禁
# 浏览器打开 http://localhost:8000

# 2. 运行 Agent Harness 六大开源产品 0->1 nano-* 递进实战测试
for id in pi opencode cline codex goose openhands; do
  python3 -m unittest discover -s "courses/$id/labs/nano-$id" -v
done

# 3. 运行其余专题配套实验与全栈串联测试
python3 -m unittest discover -s courses/dsh/comparisons -v
python3 -m unittest discover -s courses/knowledge-base/labs/hybrid-rag-eval -v
python3 -m unittest discover -s courses/agent-platforms/labs/minimal-mcp-server -v
python3 -m unittest discover -s courses/model-deployment/labs/flash-deploy-kit -v
python3 -m unittest discover -s labs/end-to-end-agent-stack -v
```

## 目录结构

```text
.
├── .github/workflows/           # CI：Pages 部署、Mini Harness 测试与全站完整性/20 套测试门禁
├── index.html                   # AI Fieldnotes 个人学习工作台首页
├── playground.html              # 实时单步沙箱演练场与本机 15 套 nano-* 实验直跑台
├── builder.html                 # 覆盖 Track 01–13 的 10 层全栈 AI 架构生成器
├── study.html                   # 198 题主动回忆自测刷题台
├── graph.html                   # 全栈知识图谱与学习路径导航
├── reader.html                  # 站内 Markdown 文档阅读器（支持 ⌘K 搜索直达）
├── assets/                      # 全局样式系统、渐进洋葱条组件、catalog.js 索引与 workbench.js
├── foundations/                 # 专题 00：AI Foundations（5 篇计算机与推理底座）
├── docs/                        # 源码证据清单、系统设计演练与生产事故复盘
├── labs/
│   └── end-to-end-agent-stack/  # 端到端全栈闭环实验室（RAG -> Memory -> Durable -> Eval）
└── courses/
    ├── harness/                 # 专题 01 总中枢：Agent Harness 七大开源产品光谱与 6 层对照器
    ├── dsh/                     # 01-A：DeepSeek Harness（23 章 + comparisons + mini-harness）
    ├── pi/                      # 01-B：Pi 微内核（8 章 + labs/nano-pi s01→s06）
    ├── opencode/                # 01-C：OpenCode 守护进程（8 章 + labs/nano-opencode s01→s06）
    ├── cline/                   # 01-D：Cline IDE 自愈与时光机（8 章 + labs/nano-cline s01→s06）
    ├── codex/                   # 01-E：Codex CLI 原生沙箱（8 章 + labs/nano-codex s01→s06）
    ├── goose/                   # 01-F：Goose oi-kit 与 MCP（8 章 + labs/nano-goose s01→s06）
    ├── openhands/               # 01-G：OpenHands 重容器与 ACI（8 章 + labs/nano-openhands s01→s06）
    ├── knowledge-base/          # 专题 02：Knowledge Systems（30 章 + labs/hybrid-rag-eval）
    ├── agent-platforms/         # 专题 03：智能体平台架构与生态（10 章 + labs/minimal-mcp-server）
    ├── model-deployment/        # 专题 04：DeepSeek Flash 原理与部署实战（8 章 + labs/flash-deploy-kit）
    ├── eval-observability/      # 专题 05：AI 评测、可观测性与红队安全（8 章 + labs/nano-eval）
    ├── context-memory/          # 专题 06：Context 与长期记忆工程（8 章 + labs/nano-memory）
    ├── post-training/           # 专题 07：开源模型后训练与 Agent RLVR（8 章 + labs/nano-rlvr）
    ├── computer-use/            # 专题 08：多模态与 GUI Computer-Use（8 章 + labs/nano-gui-agent）
    ├── voice-edge-ai/           # 专题 09：实时语音与端侧多模态智能体（8 章 + labs/nano-voice-agent）
    ├── durable-multi-agent/     # 专题 10：长周期多智能体与持久执行（8 章 + labs/nano-durable）
    ├── hardware-kernels/        # 专题 11：AI 硬件架构与推理内核（8 章 + labs/nano-kernel）
    ├── pretraining-multimodal/  # 专题 12：大模型预训练与多模态生成（8 章 + labs/nano-pretrain）
    └── ai-product-ux/           # 专题 13：AI 原生产品设计、Generative UI 与高审美交互工程（8 章 + labs/nano-product-ux）
```
