# AI Fieldnotes

> 从源码理解 AI 系统。把复杂项目拆解成可以验证的心智模型。

一个面向工程师的 AI 学习笔记与交互课程集合。这里不只记录概念，更沿着真实项目的目录、接口与执行路径，研究 AI Agent、Harness、上下文工程、工具系统与模型运行时。

## 当前专题

### DeepSeek Harness (DSH)

**Everything is a Plugin.** 从 Cordis 插件运行时出发，深入 Agent Loop、工具流水线、Session Event Sourcing、Profile / Bundle 组装与能力 Seam。

- [在线课程入口](https://noname4me.github.io/learn-ai-notebook/courses/dsh/)
- [源码专题目录](courses/dsh/)
- [上游项目](https://github.com/deepseek-ai/deepseek-harness)

专题包含概念讲解、源码阅读地图、时序与架构图、可交互实验、检查题和工程权衡分析，并持续增加函数级实现拆解。

- [Agent Loop 实现深挖](courses/dsh/chapters/08-runtime-internals.html)
- [DSH 源码分析笔记](docs/dsh-source-analysis.md)
- [Tool Registry 与 Cordis Loader 深度研究](docs/dsh-tool-registry-loader.md)
- [Prompt Assembly 与 Context Admission 深度研究](docs/dsh-prompt-context-admission.md)

## 设计原则

- **Source-first**：观点尽量追溯到具体源码或上游架构文档。
- **Interactive**：通过模拟器理解状态、事件、配置覆盖和策略决策。
- **Engineering-focused**：不只解释“是什么”，还讨论为什么、边界在哪里、代价是什么。
- **Incremental**：以专题为单位持续增加，首页作为统一入口。

## 本地预览

这是一个纯静态 GitHub Pages 项目，无需构建工具：

```bash
python3 -m http.server 8000
```

打开 `http://localhost:8000`。

## 目录结构

```text
.
├── index.html
├── assets/
└── courses/
    └── dsh/
        ├── index.html
        ├── chapters/
        ├── course.css
        └── lesson.js
```

## 资料基线

DSH 专题以 [deepseek-ai/deepseek-harness](https://github.com/deepseek-ai/deepseek-harness) 的公开仓库为研究对象。源码更新迅速，专题中的接口与行为描述应结合上游当前版本核验。项目仍处于 developer preview。

---

**Read the source. Build the model. Test your assumptions.**
