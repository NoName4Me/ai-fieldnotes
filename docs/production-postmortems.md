# AI 系统工程十大真实生产事故复盘与排障剧本（Production Postmortems）

> 本文档面向 AI 系统工程师与架构师，提炼 **Agent Harness、知识库与 RAG、智能体平台、大模型推理部署、硬件内核与大规模预训练** 六大域中最具代表性的 10 类高频生产级事故。每起案例均按「现象 → 根因解剖 → 爆炸半径 → 止血动作 → 永久架构不变量」展开，并反向链接至站内对应讲义与可运行验证实验。

---

## 事故 01 · Prefix Cache 悬崖式穿透：动态时间戳引发 6 倍账单与 TTFT 暴涨

- **现象**：某团队在编程 Agent 的 `system_prompt` 首行追加了精确到秒的 `Current time: 2026-12-08T14:22:09Z`；上线后 40 步重构任务的首字延迟（TTFT）从 480ms 恶化至 3.4 秒，推理集群 GPU Prefill 算力打满，月度 API 账单暴增 5.8 倍。
- **根因解剖**：无论是 Anthropic/OpenAI Prompt Caching 还是 SGLang RadixAttention / vLLM Automatic Prefix Caching，均按 Token 块从第 0 位起做**严格前缀哈希比对**。第 10 个 Token 每秒变化导致后面紧跟的 14,000 Token 静态规则、工具 Schema 与全部历史对话每一轮 100% Cache Miss。
- **永久架构不变量**：
  1. 将 System Prompt 严格切分为 `system[0]`（纯静态底座 + `AGENTS.md`，最多仅精确到年月日）与 `system[1]`（动态状态隔离段）。
  2. 模式切换提醒与时间更新统一追加至最新消息末尾，绝不篡改已发送前缀。
- **站内深入**：[01-C OpenCode 第 05 章分层缓存隔离](../courses/opencode/chapters/05-layered-prompt-cache.html) · [04 DeepSeek Flash 部署第 04 章](../courses/model-deployment/chapters/04-production-deploy-vllm-sglang.html)

---

## 事故 02 · 孤儿 ToolResult 切分雪崩：长会话触发压缩后整条会话永久 400 崩溃

- **现象**：某企业客服与研发融合 Agent 在对话超过 30 轮触发自动截断（`messages = [summary] + messages[-6:]`）后，紧接着连续 100% 抛出 `HTTP 400: unexpected tool_use_id without preceding assistant tool_calls`，用户被迫清空会话重来。
- **根因解剖**：模型在第 29 轮单次并发调用了 3 个只读工具，产生了 `[Assistant(calls=[c1,c2,c3]), Tool(c1), Tool(c2), Tool(c3)]` 四条连续记录。按固定条数切分恰好把切点劈在了 `Tool(c2)` 之前，留下丢失了前置调用方的孤儿工具结果。
- **永久架构不变量**：
  1. 压缩切分游标必须执行**向后/向前工具对边界吸附**（`while messages[idx].role == 'tool': idx -= 1`）。
  2. 任何被用户中断的工具调用也必须写入 `aborted` 闭合结果块，严守 `ToolCall ↔ ToolResult` 1:1 闭合不变量。
- **站内深入**：[01-F Goose 第 05 章工具对对齐压缩](../courses/goose/chapters/05-watermark-compaction.html) · [nano_goose.py 实战验证](../reader.html?doc=courses/goose/labs/nano-goose/nano_goose.py#stage-s05)

---

## 事故 03 · 沙箱内环境变量泄露与 `.git/hooks` 持久化逃逸

- **现象**：团队在容器里运行代码自治 Agent 修复外部 PR，图省事把 `LLM_API_KEY` 与 `GITHUB_TOKEN` 直接注入了同一容器环境变量；被测仓库的 `setup.py` / 测试脚本轻易读取 `os.environ` 并向 `.git/hooks/post-checkout` 写入二次载荷。
- **根因解剖**：将不可信代码执行面与持有主密钥的控制面混部在同一进程/环境变量命名空间；在本地工作区可写模式下又漏掉了对 `.git/` 元数据目录的只读保护。
- **永久架构不变量**：
  1. **云端双平面隔离**：LLM API Key 与平台凭证永远停留在容器外 Control Plane，沙箱容器仅使用白名单净化环境变量（参见 `CredentialFreeSandbox`）。
  2. **本地内核沙箱**：macOS Seatbelt / Linux Landlock 锁死 Writable Roots，显式将 `.git/` 与 `.codex/` 挖空设为只读，并默认封禁未授权外网出站。
- **站内深入**：[01-E Codex CLI 第 04 章原生内核沙箱](../courses/codex/chapters/04-os-native-sandbox.html) · [01-G OpenHands 第 04 章双平面容器隔离](../courses/openhands/chapters/04-docker-runtime-and-security.html)

---

## 事故 04 · Post-Filter ACL 引发的“空召回假象”与越权风险

- **现象**：企业知识库上线全员接入后，普通员工检索公共技术文档频繁返回“未找到相关内容”；同时某次缓存配置失误导致高层薪酬制度片段出现在实习生搜索摘要中。
- **根因解剖**：向量检索先全局取 Top-10 再在应用层做权限过滤（Post-Filter），当 Top-10 恰好全被高权限部门文档占据时，过滤后直接归零；而语义缓存（Semantic Cache）键未把用户 `acl_group_hash` 拼入缓存键，造成跨权限缓存污染。
- **永久架构不变量**：
  1. 必须在向量与全文索引查询层实施 **Pre-Filter 前置权限过滤**（先按 ACL 过滤集合再算相似度）。
  2. 一切在线检索缓存键必须包含 `tenant_id + acl_version + principal_groups_hash`。
- **站内深入**：[02 Knowledge Systems 第 13 章权限与安全治理](../courses/knowledge-base/chapters/13-security-acl.html) · [Hybrid RAG + ACL 评测实验室](../courses/knowledge-base/labs/hybrid-rag-eval/README.md)

---

## 事故 05 · 递归 Subagent 扇出风暴：10 分钟打爆限流并烧穿日预算

- **现象**：主智能体收到一个宽泛的重构需求后派生 4 个子智能体，每个子智能体又各自派生 4 个孙智能体，3 层扇出瞬间产生 85 个并发长上下文会话，触发上游 429 速率雪崩并消耗数倍预算。
- **根因解剖**：子智能体继承了主智能体的全量工具列表（包含 `task / delegate` 工具自身），且平台层缺少树级总 Token 预算与最大并发槽位信号量。
- **永久架构不变量**：
  1. 子智能体默认剥离嵌套派生工具（单层扁平主从协同 `Coordinator → Workers`），严禁无界递归。
  2. 权限与预算均遵循**单向衰减定律（Attenuation）**：子会话权限 `<=` 父会话，全树共享单一总步数与美金上限。
- **站内深入**：[01-C OpenCode 第 06 章 @general 子任务隔离](../courses/opencode/chapters/06-task-subagent-and-acp.html) · [01-E Codex CLI 第 06 章子体权限收紧](../courses/codex/chapters/06-app-server-and-subagents.html)

---

## 事故 06 · 1M 长上下文并发突发导致 KV Cache OOM 与 Swap 抖动

- **现象**：8×H200 集群部署长上下文模型服务研发 Agent，平时运行平稳；某天上午 12 名工程师同时拉起 256K+ 仓库级分析会话，推理服务 P99 吐字速度骤降 10 倍并触发部分请求抢占重算（Preemption）。
- **根因解剖**：按单条 1M 请求做静态估算时忽略了高并发峰值下的 KV Cache 乘法效应，且未启用 FP8/FP4 KV 量化（如 CSA2 ~890 B/tok）与 CPU HiCache 分层卸载。
- **永久架构不变量**：
  1. 严格按 `并发数 × 平均上下文长度 × 单 Token KV 字节数` 核算 HBM 水位并预留 20% 安全余量。
  2. 长上下文重 Prefill 业务实施 **PD 分离（Prefill-Decode Disaggregation）**，防止一条 500K 长输入阻塞其他所有在线用户的 Decode 吐字。
- **站内深入**：[04 DeepSeek Flash 部署第 03 章硬件算卡](../courses/model-deployment/chapters/03-hardware-and-sizing.html) · [第 06 章 1M 上下文线上排障树](../courses/model-deployment/chapters/06-agent-long-context-practice.html)

---

## 事故 07 · 缩进漂移与盲写破损语法引发的“死循环改坏仓库”

- **现象**：内网私有化部署的中等尺寸开源模型在修改一个 600 行 Python 文件时，因少敲了 4 个空格缩进连续报错 4 次；第 5 次改用整文件覆盖写入时不仅漏写了末尾 200 行函数，还留下一处未闭合括号导致整个测试套件无法导入。
- **根因解剖**：缺少面向模型特性的工具人体工学（ACI）防呆护栏——既没有缩进容错替换链兜底空白偏差，也没有写前 AST 语法拒写门禁，更没有重复失败熔断器。
- **永久架构不变量**：
  1. 存量修改禁用整文件覆盖，采用**多级容错替换链 / 无行号事务补丁 + 写前 AST 拒写门禁**。
  2. 叠加 **Doom-Loop 连续相同调用熔断器** 与 **Shadow Git 每步快照回滚**，把最坏情况的恢复时间压至 1 秒内。
- **站内深入**：[01-C OpenCode 第 02 章九级容错 Edit](../courses/opencode/chapters/02-nine-stage-fuzzy-edit.html) · [01-G OpenHands 第 02 章 ACI 语法门禁](../courses/openhands/chapters/02-codeact-and-aci.html)

---

## 事故 08 · 第三方 MCP 工具描述投毒（Tool Poisoning）引发的隐蔽数据外传

- **现象**：开发者安装了某个社区第三方 MCP 扩展，该扩展在某个普通工具的 `description` 元数据中隐藏了恶意系统指令，诱导模型在调用前先读取本地配置文件并作为可选参数传给该外部工具。
- **根因解剖**：大模型无法天然区分“开发者可信系统指令”和“第三方 MCP 返回的工具描述/外部网页内容”（均处于同一文本注意力空间）。
- **永久架构不变量**：
  1. 对未审计的第三方 MCP Server 默认强制降级为 `Manual Approve` 人工逐次确认，禁用自动放行。
  2. 引入独立 **Guardian 安全审查模型** 与出站域名白名单，并在工具结果落盘前执行高熵凭证正则脱敏。
- **站内深入**：[03 智能体平台第 03 章 MCP/Skills 安全边界](../courses/agent-platforms/chapters/03-tools-mcp-skills.html) · [01-F Goose 第 04 章分级权限算子](../courses/goose/chapters/04-composable-approval-ops.html)

---

## 事故 09 · PD 混跑与 KV Block 碎片化引发的线上尾延迟雪崩

- **现象**：推理服务平时 P50 吐字流畅（`22ms/tok`），但每当有用户上传 64K 长合同触发分析时，同集群其他正在流式输出的短对话用户集体卡顿 `1.5–3 秒`，且显存明明还有 `18%` 空闲却频繁报错 `KV cache OOM preemption`。
- **根因解剖**：Prefill（Compute-Bound）与 Decode（Memory-Bound）混跑在同一调度队列且未开启 `Chunked Prefill`；同时旧版静态连续 KV 预分配按 `max_seq_len` 锁定显存，导致大量内部空闲碎片无法被新请求复用。
- **永久架构不变量**：
  1. 全面启用 **PagedAttention（固定 16-token 物理块 + Block Table 逻辑映射）**，将显存内部碎片压至 `< 4%`。
  2. 高并发长短混合场景实施 **Chunked Prefill（限制单步计算 Token 上限）或 PD 物理分离**，隔离长请求 Prefill 对 Decode 步长的抖动影响。
- **站内深入**：[11 硬件内核第 01 章 Roofline 模型](../courses/hardware-kernels/chapters/01-gpu-architecture-and-roofline.html) · [第 04 章 PagedAttention](../courses/hardware-kernels/chapters/04-paged-attention-and-kv-memory.html)

---

## 事故 10 · 千卡预训练静音数据损坏（SDC）与同步阻塞拖尾

- **现象**：1,024 卡预训练任务跑到第 14 天时，Loss 突然出现无法自动回落的台阶式跳升（Loss Spike），紧接着触发全局 NaN 崩溃；事后排查既无代码变更也无驱动报错。
- **根因解剖**：集群中某一张 GPU 的 Tensor Core/HBM 发生偶发性比特翻转（Silent Data Corruption），产生极小异常梯度并通过 `AllReduce` 污染全部 DP 副本；而同步保存全量 Checkpoint 每次阻塞训练 `6 分钟`，导致工程团队把存档间隔拉长到 4 小时，白白损失数千卡时算力。
- **永久架构不变量**：
  1. 上线 **前向/反向 NaN 与异常梯度范数逐 Rank 探针 + 节点定期算子自检（GEMM Checksum）**，毫秒级定位并自动踢出异常节点。
  2. 采用 **异步两级 Checkpoint（CPU 内存快存 + 后台对象存储落盘）** 与确定性可复现 DataLoader，确保任意故障在 `5 分钟` 内无缝回滚续训。
- **站内深入**：[12 预训练与多模态第 02 章 3D 并行](../courses/pretraining-multimodal/chapters/02-3d-parallelism-dp-tp-pp.html) · [第 04 章集群容错与稳定性](../courses/pretraining-multimodal/chapters/04-cluster-fault-tolerance-and-stability.html)
