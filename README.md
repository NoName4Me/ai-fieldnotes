# AI Fieldnotes

> 从源码理解 AI 系统。把复杂项目拆解成可以验证的心智模型。

一个面向工程师的 **Interactive Web Fieldnotes & TypeScript Labs** 集合（纯静态网页工作台与交互式模拟器，非 `.ipynb` Jupyter Notebook）。沿着真实项目的目录、接口与执行路径，研究 Agent 运行时、知识系统、智能体平台架构、大模型原理与推理部署及底层计算机基础。

## 学习专题

### 00 · AI Foundations：从硬件到大模型

从晶体管、数字逻辑、CPU/GPU、内存与网络，到操作系统、并发、数学、机器学习、Transformer 和推理基础设施。DSH 与知识系统课程中的高频概念提供页内概览，并可跳转到独立专题深入学习。

- [AI Foundations 在线入口](https://noname4me.github.io/learn-ai-notebook/foundations/)
- [基础知识地图](docs/ai-foundations-map.md)


### 01 · DeepSeek Harness (DSH)

**Everything is a Plugin.** 从 Cordis 插件运行时出发，深入 Agent Loop、工具流水线、Session Event Sourcing、Profile / Bundle 组装与能力 Seam。

- [在线课程入口](https://noname4me.github.io/learn-ai-notebook/courses/dsh/)
- [专题目录](courses/dsh/)
- [DSH 工程化进阶（11–15）](courses/dsh/engineering-next.md)
- [DSH 高级架构、框架对比与 Mini Harness](courses/dsh/architecture-and-practice.md)
- [DSH 深度研究路线（19–22）](docs/dsh-deep-dive-roadmap.md)
- [上游项目](https://github.com/deepseek-ai/deepseek-harness)

### 02 · Knowledge Systems：知识库工程与 RAG

**Knowledge is a system, not a vector DB.** 从数据接入、文档解析、检索、评估与治理，到企业搜索、智能客服、研发助手、法务、个人知识管理、数据决策和商业化，完整研究知识系统及其产品化。包含 30 章系统课程、WeKnora 深度源码导读，以及 WeKnora / RAGFlow / Dify / FastGPT / MaxKB / AnythingLLM / Onyx 等方案的分层对比。

- [在线课程入口](https://noname4me.github.io/learn-ai-notebook/courses/knowledge-base/)
- [专题目录与学习路线](courses/knowledge-base/)
- [Tencent/WeKnora](https://github.com/Tencent/WeKnora)

### 03 · 智能体平台架构与生态（Agent Platforms）

**Control Plane for Scale, Code & Sandbox for Depth.** 10 章深度+广度体系：覆盖平台三面分层架构、DAG Workflow vs Stateful Cyclic Graph、MCP / Skills / A2A 协议生态、MicroVM 安全沙箱、记忆与模型网关治理，以及 Coze Studio / Dify / LangGraph / FastGPT 架构对比与自建决策。

- [在线课程入口](https://noname4me.github.io/learn-ai-notebook/courses/agent-platforms/)
- [专题目录](courses/agent-platforms/)

### 04 · DeepSeek Flash 原理与工程部署实战

先深度拆解 **DeepSeek-V4.1-Flash / V4-Flash** 的五大底层架构创新（40 层 CED 非对称编码-解码、CSA2 + FP4 ~890 B/tok 极致 KV 压缩、MoE + 196B Engram 条件记忆模块、Mega-mHC 与 DSpark 投机解码），再沿着完整部署架构图讲解算卡与并行切分（TP/EP/DP）、单机 8 卡与多机 PD 分离生产部署、vLLM/SGLang 逐参调优、NVFP4/GGUF 混合卸载、多模态与 1M 长上下文排障，以及与 Qwen、GLM 的横向对比。

- [在线课程入口](https://noname4me.github.io/learn-ai-notebook/courses/model-deployment/)
- [专题目录](courses/model-deployment/)

## 设计原则

- **Source-first**：观点尽量追溯到具体源码或上游架构文档。
- **Interactive**：通过模拟器理解状态、事件、配置覆盖和策略决策。
- **Engineering-focused**：不只解释“是什么”，还讨论为什么、边界在哪里、代价是什么。
- **Incremental**：以专题为单位持续增加，首页作为统一入口。

## 本地预览与实验运行

这是一个纯静态 GitHub Pages 项目，无需构建工具：

```bash
# 1. 启动静态站点预览
python3 -m http.server 8000
# 打开 http://localhost:8000

# 2. 运行四大专题配套工程实验与基准测试
python3 -m unittest discover -s courses/dsh/comparisons -v
python3 -m unittest discover -s courses/knowledge-base/labs/hybrid-rag-eval -v
python3 -m unittest discover -s courses/agent-platforms/labs/minimal-mcp-server -v
python3 -m unittest discover -s courses/model-deployment/labs/flash-deploy-kit -v

# 3. 运行 DSH Mini Harness TypeScript 实验
cd courses/dsh/labs/mini-harness
npm install
npm run typecheck && npm test
```

## 目录结构

```text
.
├── .github/workflows/           # CI：Pages 部署、Mini Harness 测试与全站完整性/实验校验
├── index.html                   # AI Fieldnotes 个人学习工作台首页
├── reader.html                  # 站内 Markdown 文档阅读器（支持 ⌘K 跳转）
├── LICENSE                      # 代码 MIT + 文档 CC-BY-4.0 双协议说明
├── assets/                      # 全局设计系统、lesson.js、catalog.js 索引与 workbench.js 动态壳
├── foundations/                 # 专题 00：AI Foundations（5 篇底座指南 + 导览页）
├── docs/                        # Markdown 源码证据与跨平台核验基线
└── courses/
    ├── dsh/                     # 专题 01：DeepSeek Harness（23 章 + comparisons 基准 + labs/mini-harness）
    ├── knowledge-base/          # 专题 02：Knowledge Systems（30 章 + labs/hybrid-rag-eval）
    ├── agent-platforms/         # 专题 03：智能体平台架构与生态（10 章 + labs/minimal-mcp-server）
    └── model-deployment/        # 专题 04：DeepSeek Flash 原理与部署实战（8 章 + labs/flash-deploy-kit）
```

## 资料与版本

课程内容以对应上游项目在记录日期可见的仓库、文档和许可证为研究基线。开源项目持续演进，功能、许可证、部署依赖和维护状态应在真实选型时重新核验。

---

**Read the source. Build the model. Test your assumptions.**
