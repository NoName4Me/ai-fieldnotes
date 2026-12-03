# 知识系统与开源智能体平台源码核验基线（WeKnora / Coze Studio / Dify / LangGraph / FastGPT）

> 本文档为专题 `02 · Knowledge Systems`（第 15–16 章）与专题 `03 · 智能体平台架构与生态`（第 08 章）提供统一的源码锚点、模块路径映射与选型复核清单。阅读或二次开发前，请先使用 `git rev-parse HEAD` 固定上游仓库 Commit SHA。

## 1. 上游参考基线表（Baseline: 2026-12）

| 上游项目 | 仓库标识 | 核心技术栈 | 重点核验目录 / 模块边界 | 架构研究侧重点 |
|---|---|---|---|---|
| **Tencent WeKnora** | `Tencent/WeKnora` | Go + Python (`docreader`) + Vue 3 + Postgres + Redis | `cmd/`、`internal/handler`、`internal/application`、`internal/agent`、`internal/mcp`、`docreader/parser`、`docreader/splitter` | Go 控制面与 Python 解析面 gRPC 契约、多工作空间 RBAC、RAG + Agent + 自动 Wiki 融合 |
| **Coze Studio** | `coze-dev/coze-studio` | Go（DDD 分层）+ React / TypeScript + MySQL / Redis / ES / Milvus / NSQ / MinIO | `backend/domain/`、`backend/application/`、`backend/infra/`、`frontend/` | 领域驱动设计（DDD）边界、高并发流式网关、多基础设施故障隔离与异步队列解耦 |
| **Dify** | `langgenius/dify` | Python（Flask + Celery）+ Next.js + Postgres / Redis + Sandbox | `api/core/workflow/`、`api/core/model_runtime/`、`api/core/rag/`、`web/` | 图工作流变量池（Variable Pool）、多厂商模型运行时插件化、独立代码执行沙箱隔离 |
| **LangGraph** | `langchain-ai/langgraph` | Python / TypeScript SDK + Checkpointer | `libs/langgraph/langgraph/pregel/`、`libs/checkpoint/` | Pregel Superstep 状态机语义、Channel / Reducer 并发归约、`interrupt()` 人机协同恢复 |
| **FastGPT** | `labring/FastGPT` | TypeScript（Next.js 全栈）+ MongoDB + pgvector / Milvus | `packages/service/core/workflow/`、`packages/service/core/dataset/`、`projects/app/` | QA 问答对拆分流水线、混合检索重排调试链路、开源协议附加商用条款边界 |

## 2. 跨项目核心机制源码核对清单

在对比或借鉴上述项目源码时，不要停留在 README 功能列表，建议逐条追踪以下 6 条代码路径并记录具体文件名与函数签名：

1. **权限强制点（ACL Enforcement Point）**
   - 核对检索查询是在**向量/全文召回阶段带 `tenant_id` / `kb_id` / `principal` 预过滤（Pre-filter）**，还是召回 Top-K 后在业务层剔除（Post-filter 易导致有效结果被挤空）。
2. **文档删除与更新的一致性窗口（Lifecycle & Tombstone）**
   - 追踪 `DeleteDocument` 或重切分接口：关系库状态变更、向量库删除、全文索引清理与缓存失效是否通过事务发件箱（Transactional Outbox）或幂等异步任务收敛，失败重试时是否会复活旧切片。
3. **编排引擎的状态快照与恢复边界（Checkpoint & Replay）**
   - 对比 DAG 引擎（按拓扑无环推进变量池）与 Pregel 状态图（每个 Superstep 落盘 Checkpoint）：当外部工具调用超时或进程重启时，恢复逻辑是从头重跑还是从上一个安全边界继续。
4. **代码与工具沙箱边界（Sandbox Isolation）**
   - 检查自定义代码节点与外部 MCP 工具的执行进程：是否限制文件系统挂载、内存/CPU 配额、子进程数（PIDs）以及内网 SSRF 出口路由（如云厂商 `169.254.169.254` 元数据地址）。
5. **模型网关与前缀缓存亲和性（Model Runtime & Prefix Stability）**
   - 检查系统提示词组装顺序：动态时间戳、检索片段与工具列表的插入位置是否会破坏推理层（vLLM / SGLang）的静态前缀缓存命中率。
6. **许可证与二开边界（License Compliance）**
   - 核对根目录 `LICENSE` 及企业目录附加协议（如 Apache-2.0、MIT，或带有多租户 SaaS 商业限制与品牌保留要求的衍生协议），将许可证核验结论纳入架构评审记录。
