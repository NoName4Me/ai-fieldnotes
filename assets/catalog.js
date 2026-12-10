// Single source of truth for all tracks, chapters, foundations, and docs.
// Used by the homepage, command palette (Cmd/Ctrl+K), progress tracker, and navigation.
window.AI_NOTEBOOK_CATALOG = {
  tracks: [
    {
      id: 'dsh',
      domain: 'harness',
      code: '01-A',
      title: 'DeepSeek Harness',
      shortTitle: 'DSH · Agent 运行时',
      tagline: 'Everything is a Plugin. 从源码拆解可组合、可观测、可恢复的 Agent 运行时。',
      url: 'courses/dsh/index.html',
      status: 'active',
      statusLabel: '精讲 · 含交互实验',
      upstream: { label: 'deepseek-ai/deepseek-harness', url: 'https://github.com/deepseek-ai/deepseek-harness' },
      groups: [
        { name: '基础与源码内核', range: '00–10' },
        { name: '工程化进阶', range: '11–15' },
        { name: '高级架构与生产', range: '16–18' },
        { name: '运行时深挖', range: '19–22' }
      ],
      items: [
        { id: 'dsh-00', no: '00', group: '基础与源码内核', title: 'Harness 到底是什么？', path: 'courses/dsh/chapters/00-mental-model.html', tags: 'model agent loop harness runtime 心智模型 交互实验' },
        { id: 'dsh-01', no: '01', group: '基础与源码内核', title: 'Cordis：一切皆插件的运行时', path: 'courses/dsh/chapters/01-cordis.html', tags: 'cordis plugin context service inject effect 生命周期 模拟器' },
        { id: 'dsh-02', no: '02', group: '基础与源码内核', title: 'Profile、Bundle 与 Patch：系统如何被拼出来', path: 'courses/dsh/chapters/02-composition.html', tags: 'profile bundle patch overlay 配置 组装' },
        { id: 'dsh-03', no: '03', group: '基础与源码内核', title: 'Agent Loop：一次对话如何运行', path: 'courses/dsh/chapters/03-agent-loop.html', tags: 'turn step request streaming tool call 状态机' },
        { id: 'dsh-04', no: '04', group: '基础与源码内核', title: '工具不是函数：注册、策略与执行流水线', path: 'courses/dsh/chapters/04-tools.html', tags: 'tool schema registry pre execute post approval ptc 沙盒' },
        { id: 'dsh-05', no: '05', group: '基础与源码内核', title: 'Session Event Sourcing：模型历史如何可重建', path: 'courses/dsh/chapters/05-session.html', tags: 'session event sourcing projection compaction 回放' },
        { id: 'dsh-06', no: '06', group: '基础与源码内核', title: '可替换能力：LLM、Filesystem、Shell、Subagent', path: 'courses/dsh/chapters/06-capabilities.html', tags: 'capability seam llm fs shell subagent 解耦' },
        { id: 'dsh-07', no: '07', group: '基础与源码内核', title: '沿源码走一遍：从启动到工具结果', path: 'courses/dsh/chapters/07-source-lab.html', tags: 'source code walkthrough 源码实战 调试' },
        { id: 'dsh-08', no: '08', group: '基础与源码内核', title: 'Agent Loop 内部：从状态机到提交边界', path: 'courses/dsh/chapters/08-runtime-internals.html', tags: 'runtime internals inbox commit boundary retry abort teardown' },
        { id: 'dsh-09', no: '09', group: '基础与源码内核', title: 'Tool Registry 与 Loader：组合、准入和生命周期', path: 'courses/dsh/chapters/09-tool-registry-loader.html', tags: 'registry loader scope live inclusion toolstep effect' },
        { id: 'dsh-10', no: '10', group: '基础与源码内核', title: 'Prompt Assembly 与 Context Admission', path: 'courses/dsh/chapters/10-prompt-context-admission.html', tags: 'prompt assembly context admission kv cache compaction' },
        { id: 'dsh-11', no: '11', group: '工程化进阶', title: 'Agent 端到端执行链路', path: 'courses/dsh/chapters/11-end-to-end-execution.html', tags: 'end to end execution boundary failure recovery 端到端' },
        { id: 'dsh-12', no: '12', group: '工程化进阶', title: 'Session、History 与 Memory', path: 'courses/dsh/chapters/12-session-memory.html', tags: 'session history memory event log projection 记忆' },
        { id: 'dsh-13', no: '13', group: '工程化进阶', title: 'Tool Runtime 安全与权限', path: 'courses/dsh/chapters/13-tool-security.html', tags: 'security permission sandbox approval ssrf prompt injection 安全' },
        { id: 'dsh-14', no: '14', group: '工程化进阶', title: 'Agent Observability 与调试', path: 'courses/dsh/chapters/14-observability.html', tags: 'observability trace span replay metrics 可观测性 调试' },
        { id: 'dsh-15', no: '15', group: '工程化进阶', title: 'Agent Evaluation 与 Benchmark', path: 'courses/dsh/chapters/15-agent-evaluation.html', tags: 'evaluation benchmark dataset scorer 评测' },
        { id: 'dsh-16', no: '16', group: '高级架构与生产', title: 'Context Engineering', path: 'courses/dsh/chapters/16-context-engineering.html', tags: 'context engineering token budget retrieval compression 上下文工程' },
        { id: 'dsh-17', no: '17', group: '高级架构与生产', title: 'Multi-Agent 与任务编排', path: 'courses/dsh/chapters/17-multi-agent.html', tags: 'multi-agent supervisor handoff planner executor blackboard 编排' },
        { id: 'dsh-18', no: '18', group: '高级架构与生产', title: 'Production Runtime', path: 'courses/dsh/chapters/18-production-runtime.html', tags: 'production multi-tenant queue sandbox rollout 生产运行时' },
        { id: 'dsh-19', no: '19', group: '运行时深挖', title: '并发、取消与资源所有权', path: 'courses/dsh/chapters/19-concurrency-cancellation.html', tags: 'concurrency cancellation abortsignal drain teardown 并发' },
        { id: 'dsh-20', no: '20', group: '运行时深挖', title: 'Session 持久化、恢复与一致性', path: 'courses/dsh/chapters/20-session-durability.html', tags: 'durability wal sqlite jsonl crash recovery 持久化' },
        { id: 'dsh-21', no: '21', group: '运行时深挖', title: '模型协议、流式响应与请求生命周期', path: 'courses/dsh/chapters/21-model-protocol.html', tags: 'model protocol streaming adapter retry token 协议' },
        { id: 'dsh-22', no: '22', group: '运行时深挖', title: 'Plugin Runtime：依赖、生命周期与隔离', path: 'courses/dsh/chapters/22-plugin-runtime.html', tags: 'plugin runtime dependency graph scope hot reload 插件' }
      ]
    },
    {
      id: 'pi',
      domain: 'harness',
      code: '01-B',
      title: 'Pi',
      shortTitle: 'Pi · 极简微内核与自扩展 Harness',
      tagline: '深入拆解 earendil-works/pi（原 badlogic/pi-mono）：剖析四包分层 monorepo、小于 1000 Token 系统提示词、read/write/edit/bash 四原子工具、单向树状 DAG 会话、进程内扩展钩子与 /reload 现场自修改机制。',
      url: 'courses/pi/index.html',
      status: 'active',
      statusLabel: '8 章 · 含 nano-pi (s01→s06)',
      upstream: { label: 'earendil-works/pi', url: 'https://github.com/earendil-works/pi' },
      groups: [
        { name: '极简微内核基石', range: '00–02' },
        { name: '会话树、护栏与压缩', range: '03–05' },
        { name: '热重载自进化与全栈合体', range: '06–07' }
      ],
      items: [
        { id: 'pi-00', no: '00', group: '极简微内核基石', title: '减法的艺术：四包分层架构与“小于 1k Token”哲学', path: 'courses/pi/chapters/00-philosophy-and-monorepo.html', tags: 'pi Pi 减法哲学与四包全景 ARCHITECTURE OVERVIEW harness s01 s06' },
        { id: 'pi-01', no: '01', group: '极简微内核基石', title: 's01 · 最小核心循环：pi-ai 统一流协议与 pi-agent-core', path: 'courses/pi/chapters/01-minimal-core-loop.html', tags: 'pi Pi s01 · 最小循环与统一模型流 LAYER S01 · CORE LOOP harness s01 s06' },
        { id: 'pi-02', no: '02', group: '极简微内核基石', title: 's02 · 四个原子工具够用吗：read / write / edit / bash 的完备性边界', path: 'courses/pi/chapters/02-four-atomic-tools.html', tags: 'pi Pi s02 · 四个原子工具设计 LAYER S02 · FOUR ATOMIC TOOLS harness s01 s06' },
        { id: 'pi-03', no: '03', group: '会话树、护栏与压缩', title: 's03 · 单向树状会话（DAG JSONL）：原地分叉、回溯与断点续跑', path: 'courses/pi/chapters/03-dag-session-tree.html', tags: 'pi Pi s03 · 单向 DAG 会话树 LAYER S03 · DAG SESSION TREE harness s01 s06' },
        { id: 'pi-04', no: '04', group: '会话树、护栏与压缩', title: 's04 · 进程内 TypeScript 扩展与拦截钩子：不弹窗如何守住边界', path: 'courses/pi/chapters/04-in-process-extensions.html', tags: 'pi Pi s04 · 进程内扩展与安全拦截 LAYER S04 · EXTENSION HOOKS & GUARDS harness s01 s06' },
        { id: 'pi-05', no: '05', group: '会话树、护栏与压缩', title: 's05 · 透明上下文预算与显式 Compaction：看清每一个 Token 去向', path: 'courses/pi/chapters/05-transparent-compaction.html', tags: 'pi Pi s05 · 透明预算与 Compaction LAYER S05 · TRANSPARENT COMPACTION harness s01 s06' },
        { id: 'pi-06', no: '06', group: '热重载自进化与全栈合体', title: 's06 · /reload 现场自修改、RPC/SDK 四运行模式与文件交接子智能体', path: 'courses/pi/chapters/06-hot-reload-and-rpc.html', tags: 'pi Pi s06 · 热重载自修改与 RPC/SDK LAYER S06 · SELF-EXTENSION & RPC harness s01 s06' },
        { id: 'pi-07', no: '07', group: '热重载自进化与全栈合体', title: '从 0 到 1 复刻 nano-pi：六层合体实战与对照 DSH', path: 'courses/pi/chapters/07-nano-pi-capstone.html', tags: 'pi Pi 07 · nano-pi 合体与横向对比 CAPSTONE & COMPARISON harness s01 s06' }
      ]
    },
    {
      id: 'opencode',
      domain: 'harness',
      code: '01-C',
      title: 'OpenCode',
      shortTitle: 'OpenCode · C/S 守护进程与工程化终端',
      tagline: '深入拆解 anomalyco/opencode（原 sst/opencode）：涵盖 Bun 本地 HTTP/SSE 守护进程与 TUI/Web/IDE 分离架构、edit.ts 九级容错模糊替换器、SQLite 会话重连、plan/build 动态提醒注入、分层缓存系统提示词与 ACP 协议。',
      url: 'courses/opencode/index.html',
      status: 'active',
      statusLabel: '8 章 · 含 nano-opencode (s01→s06)',
      upstream: { label: 'anomalyco/opencode', url: 'https://github.com/anomalyco/opencode' },
      groups: [
        { name: 'C/S 架构与九级编辑容错', range: '00–02' },
        { name: '会话重连、双模式护栏与缓存隔离', range: '03–05' },
        { name: '子智能体、ACP 协议与全栈复刻', range: '06–07' }
      ],
      items: [
        { id: 'opencode-00', no: '00', group: 'C/S 架构与九级编辑容错', title: '为什么终端 Agent 需要 C/S 架构：HTTP/SSE 守护进程全景', path: 'courses/opencode/chapters/00-client-server-architecture.html', tags: 'opencode OpenCode C/S 守护进程架构全景 ARCHITECTURE OVERVIEW harness s01 s06' },
        { id: 'opencode-01', no: '01', group: 'C/S 架构与九级编辑容错', title: 's01 · 服务端 processor.process() 循环与多端 SSE 实时广播', path: 'courses/opencode/chapters/01-daemon-session-processor.html', tags: 'opencode OpenCode s01 · HTTP/SSE 守护循环 LAYER S01 · DAEMON LOOP & SSE BUS harness s01 s06' },
        { id: 'opencode-02', no: '02', group: 'C/S 架构与九级编辑容错', title: 's02 · 拯救手抖模型：edit.ts 九级容错替换链与细粒度工具拆分', path: 'courses/opencode/chapters/02-nine-stage-fuzzy-edit.html', tags: 'opencode OpenCode s02 · 九级容错 Edit 替换器 LAYER S02 · 9-STAGE FALLBACK EDIT harness s01 s06' },
        { id: 'opencode-03', no: '03', group: '会话重连、双模式护栏与缓存隔离', title: 's03 · SQLite 单消息持久化与 opencode attach 断线无感重连', path: 'courses/opencode/chapters/03-sqlite-session-attach.html', tags: 'opencode OpenCode s03 · SQLite 持久化与 Attach LAYER S03 · SQLITE & SESSION ATTACH harness s01 s06' },
        { id: 'opencode-04', no: '04', group: '会话重连、双模式护栏与缓存隔离', title: 's04 · plan / build 双模式动态提醒注入与重复调用熔断器', path: 'courses/opencode/chapters/04-plan-build-and-loop-guard.html', tags: 'opencode OpenCode s04 · Plan/Build 与防死循环 LAYER S04 · PLAN/BUILD & LOOP BREAKER harness s01 s06' },
        { id: 'opencode-05', no: '05', group: '会话重连、双模式护栏与缓存隔离', title: 's05 · system[0] / system[1] 分层缓存隔离与长会话自动压缩', path: 'courses/opencode/chapters/05-layered-prompt-cache.html', tags: 'opencode OpenCode s05 · 分层缓存与上下文压缩 LAYER S05 · PROMPT CACHE & COMPACTION harness s01 s06' },
        { id: 'opencode-06', no: '06', group: '子智能体、ACP 协议与全栈复刻', title: 's06 · @general 子任务隔离与 opencode acp JSON-RPC 外部控制协议', path: 'courses/opencode/chapters/06-task-subagent-and-acp.html', tags: 'opencode OpenCode s06 · @general 子智能体与 ACP LAYER S06 · SUBAGENTS & ACP PROTOCOL harness s01 s06' },
        { id: 'opencode-07', no: '07', group: '子智能体、ACP 协议与全栈复刻', title: '从 0 到 1 复刻 nano-opencode：六层合体实战与架构复盘', path: 'courses/opencode/chapters/07-nano-opencode-capstone.html', tags: 'opencode OpenCode 07 · nano-opencode 合体复盘 CAPSTONE & COMPARISON harness s01 s06' }
      ]
    },
    {
      id: 'cline',
      domain: 'harness',
      code: '01-D',
      title: 'Cline',
      shortTitle: 'Cline · IDE 实时自愈与 Checkpoint 回滚',
      tagline: '深入拆解 cline/cline：剖析跨 VS Code / CLI / Tauri Desktop / @cline/sdk 的统一内核、异构双模型 Plan/Act 切换、写文件后实时采集 IDE Linter/编译器报错的毫秒级自愈环、Shadow Git 隐藏仓库快照回滚与按需加载 Skills。',
      url: 'courses/cline/index.html',
      status: 'active',
      statusLabel: '8 章 · 含 nano-cline (s01→s06)',
      upstream: { label: 'cline/cline', url: 'https://github.com/cline/cline' },
      groups: [
        { name: '一核多端与流式 Diff 交互', range: '00–02' },
        { name: '双模型协同、时光机与编译自愈', range: '03–05' },
        { name: '渐进式规则技能与全栈复刻', range: '06–07' }
      ],
      items: [
        { id: 'cline-00', no: '00', group: '一核多端与流式 Diff 交互', title: '一核多端：从 VS Code 插件到 @cline/sdk、CLI 与 Tauri 桌面架构', path: 'courses/cline/chapters/00-multi-surface-core.html', tags: 'cline Cline 一核多端架构全景 ARCHITECTURE OVERVIEW harness s01 s06' },
        { id: 'cline-01', no: '01', group: '一核多端与流式 Diff 交互', title: 's01 · Controller 与 Task 执行状态机：人机协同流式交互内幕', path: 'courses/cline/chapters/01-task-controller-loop.html', tags: 'cline Cline s01 · Task 人机协同状态机 LAYER S01 · TASK LOOP & ASK/SAY BRIDGE harness s01 s06' },
        { id: 'cline-02', no: '02', group: '一核多端与流式 Diff 交互', title: 's02 · 流式 Diff 编辑器与后台终端异步输出监听机制', path: 'courses/cline/chapters/02-diff-view-and-terminal-watch.html', tags: 'cline Cline s02 · 流式 Diff 与终端监听 LAYER S02 · SEARCH/REPLACE DIFF & TERMINAL WATCH harness s01 s06' },
        { id: 'cline-03', no: '03', group: '双模型协同、时光机与编译自愈', title: 's03 · 异构双模型 Plan / Act 架构：工具驱动切换与推理账单优化', path: 'courses/cline/chapters/03-dual-model-plan-act.html', tags: 'cline Cline s03 · 异构双模型 Plan / Act LAYER S03 · DUAL-MODEL PLAN / ACT harness s01 s06' },
        { id: 'cline-04', no: '04', group: '双模型协同、时光机与编译自愈', title: 's04 · 后悔药是怎么炼成的：Shadow Git 隐藏仓库快照与任意步回滚', path: 'courses/cline/chapters/04-shadow-git-checkpoints.html', tags: 'cline Cline s04 · Shadow Git 快照回滚 LAYER S04 · SHADOW GIT CHECKPOINTS harness s01 s06' },
        { id: 'cline-05', no: '05', group: '双模型协同、时光机与编译自愈', title: 's05 · 写完即验：实时采集 IDE Linter / 编译器报错构建毫秒级自愈环', path: 'courses/cline/chapters/05-linter-diagnostic-self-heal.html', tags: 'cline Cline s05 · Linter 实时诊断自愈环 LAYER S05 · LINTER SELF-HEALING LOOP harness s01 s06' },
        { id: 'cline-06', no: '06', group: '渐进式规则技能与全栈复刻', title: 's06 · .clinerules、按需渐进加载 Skills 与 MCP 生态桥接', path: 'courses/cline/chapters/06-clinerules-skills-mcp.html', tags: 'cline Cline s06 · .clinerules 与按需 Skills LAYER S06 · CLINERULES, SKILLS & MCP harness s01 s06' },
        { id: 'cline-07', no: '07', group: '渐进式规则技能与全栈复刻', title: '从 0 到 1 复刻 nano-cline：六层合体实战与 IDE 范式总结', path: 'courses/cline/chapters/07-nano-cline-capstone.html', tags: 'cline Cline 07 · nano-cline 合体复盘 CAPSTONE & COMPARISON harness s01 s06' }
      ]
    },
    {
      id: 'codex',
      domain: 'harness',
      code: '01-E',
      title: 'Codex CLI',
      shortTitle: 'Codex CLI · Rust 内核与 OS 原生沙箱',
      tagline: '深入拆解 openai/codex（97%+ Rust 多 Crate 架构）：掌握 codex-core 共享状态机、apply_patch 结构化补丁协议、零 Docker 依赖的 macOS Seatbelt 与 Linux Landlock 内核级无容器沙箱、Guardian 风险评估模型、Rollout 记忆提炼与 app-server JSON-RPC 协议。',
      url: 'courses/codex/index.html',
      status: 'active',
      statusLabel: '8 章 · 含 nano-codex (s01→s06)',
      upstream: { label: 'openai/codex', url: 'https://github.com/openai/codex' },
      groups: [
        { name: '多 Crate 内核与补丁人体工学', range: '00–02' },
        { name: '轨迹、内核沙箱与分级模型', range: '03–05' },
        { name: 'JSON-RPC 服务化与全栈复刻', range: '06–07' }
      ],
      items: [
        { id: 'codex-00', no: '00', group: '多 Crate 内核与补丁人体工学', title: '为什么重写为 97% Rust：多 Crate 架构与 codex-core 共享内核', path: 'courses/codex/chapters/00-rust-workspace-overview.html', tags: 'codex Codex CLI Rust 多 Crate 架构全景 ARCHITECTURE OVERVIEW harness s01 s06' },
        { id: 'codex-01', no: '01', group: '多 Crate 内核与补丁人体工学', title: 's01 · codex-core 异步状态机：流聚合、结构化事件与取消传播', path: 'courses/codex/chapters/01-codex-core-state-machine.html', tags: 'codex Codex CLI s01 · codex-core 异步状态机 LAYER S01 · SUBMISSION / EVENT QUEUE LOOP harness s01 s06' },
        { id: 'codex-02', no: '02', group: '多 Crate 内核与补丁人体工学', title: 's02 · 结构化 apply_patch 补丁协议与受控 PTY 交互终端', path: 'courses/codex/chapters/02-structured-apply-patch.html', tags: 'codex Codex CLI s02 · apply_patch 补丁协议 LAYER S02 · APPLY_PATCH GRAMMAR harness s01 s06' },
        { id: 'codex-03', no: '03', group: '轨迹、内核沙箱与分级模型', title: 's03 · Rollout 轨迹日志、codex exec --json CI Schema 与云端交接', path: 'courses/codex/chapters/03-rollout-log-and-exec-json.html', tags: 'codex Codex CLI s03 · Rollout 日志与 CI JSON LAYER S03 · ROLLOUT LOG & STRUCTURED CI OUTPUT harness s01 s06' },
        { id: 'codex-04', no: '04', group: '轨迹、内核沙箱与分级模型', title: 's04 · 零容器隔离：macOS Seatbelt 与 Linux Landlock 内核沙箱及 Guardian 复核', path: 'courses/codex/chapters/04-os-native-sandbox.html', tags: 'codex Codex CLI s04 · Seatbelt/Landlock 原生沙箱 LAYER S04 · KERNEL SANDBOX & GUARDIAN harness s01 s06' },
        { id: 'codex-05', no: '05', group: '轨迹、内核沙箱与分级模型', title: 's05 · 多模型分级协同：主模型编码、Guardian 审计与 Mini 模型记忆提炼', path: 'courses/codex/chapters/05-multi-model-rollout-memory.html', tags: 'codex Codex CLI s05 · 多模型记忆提炼与压缩 LAYER S05 · ROLLOUT MEMORY & COMPACTION harness s01 s06' },
        { id: 'codex-06', no: '06', group: 'JSON-RPC 服务化与全栈复刻', title: 's06 · app-server JSON-RPC 双向审批协议、MCP/Skills 与并行子智能体', path: 'courses/codex/chapters/06-app-server-and-subagents.html', tags: 'codex Codex CLI s06 · app-server 与并行子智能体 LAYER S06 · APP-SERVER & PARALLEL SUBAGENTS harness s01 s06' },
        { id: 'codex-07', no: '07', group: 'JSON-RPC 服务化与全栈复刻', title: '从 0 到 1 复刻 nano-codex：六层合体实战与系统级安全复盘', path: 'courses/codex/chapters/07-nano-codex-capstone.html', tags: 'codex Codex CLI 07 · nano-codex 合体复盘 CAPSTONE & SECURITY REVIEW harness s01 s06' }
      ]
    },
    {
      id: 'goose',
      domain: 'harness',
      code: '01-F',
      title: 'Goose',
      shortTitle: 'Goose · oi-kit 状态机与 MCP 原生底座',
      tagline: '深入拆解 Linux 基金会 Agentic AI Foundation (AAIF) 旗舰开源项目 aaif-goose/goose（原 block/goose）：掌握 oi-kit (Open Intelligence Kit) 可嵌入无状态 Rust 状态机、70+ MCP 原生扩展网格、宿主外部化存储（BYO Storage）、可挂起 Approval 算子与参数化 Recipes 工作流包。',
      url: 'courses/goose/index.html',
      status: 'active',
      statusLabel: '8 章 · 含 nano-goose (s01→s06)',
      upstream: { label: 'aaif-goose/goose', url: 'https://github.com/aaif-goose/goose' },
      groups: [
        { name: '可嵌入状态机与全 MCP 架构', range: '00–02' },
        { name: '外部化持久、可挂起审批与压缩', range: '03–05' },
        { name: '声明式配方包与全栈复刻', range: '06–07' }
      ],
      items: [
        { id: 'goose-00', no: '00', group: '可嵌入状态机与全 MCP 架构', title: '从客户端到可嵌入引擎：Goose 与 oi-kit 双层 Rust 架构全景', path: 'courses/goose/chapters/00-aaif-and-oikit-architecture.html', tags: 'goose Goose Goose 与 oi-kit 双层全景 ARCHITECTURE OVERVIEW harness s01 s06' },
        { id: 'goose-01', no: '01', group: '可嵌入状态机与全 MCP 架构', title: 's01 · oi-kit 可组合状态机：把执行、审批与压缩拆成纯正交 Operation', path: 'courses/goose/chapters/01-oikit-state-machine.html', tags: 'goose Goose s01 · oi-kit 可组合状态机 LAYER S01 · COMPOSABLE STEP STATE MACHINE harness s01 s06' },
        { id: 'goose-02', no: '02', group: '可嵌入状态机与全 MCP 架构', title: 's02 · 原生 MCP 工具网格：动态 Schema 发现、命名空间与 70+ 扩展挂载', path: 'courses/goose/chapters/02-mcp-native-tool-router.html', tags: 'goose Goose s02 · 原生 MCP 扩展工具网格 LAYER S02 · MCP-NATIVE EXTENSION ROUTER harness s01 s06' },
        { id: 'goose-03', no: '03', group: '外部化持久、可挂起审批与压缩', title: 's03 · 存储控制反转（BYO Storage）：无状态恢复与 WASM / 多语言绑定', path: 'courses/goose/chapters/03-host-supplied-storage.html', tags: 'goose Goose s03 · 存储控制反转（BYO Storage） LAYER S03 · BRING YOUR OWN STORAGE harness s01 s06' },
        { id: 'goose-04', no: '04', group: '外部化持久、可挂起审批与压缩', title: 's04 · 状态机级权限门禁：可挂起 Approval Operation 与外部 UI 解耦', path: 'courses/goose/chapters/04-composable-approval-ops.html', tags: 'goose Goose s04 · 可挂起 Approval 权限算子 LAYER S04 · COMPOSABLE APPROVAL OPERATION harness s01 s06' },
        { id: 'goose-05', no: '05', group: '外部化持久、可挂起审批与压缩', title: 's05 · 跨宿主会话预算治理：水位线监控与无损上下文压缩算子', path: 'courses/goose/chapters/05-watermark-compaction.html', tags: 'goose Goose s05 · 水位线上下文压缩算子 LAYER S05 · WATERMARK COMPACTION OP harness s01 s06' },
        { id: 'goose-06', no: '06', group: '声明式配方包与全栈复刻', title: 's06 · 把经验打包成代码：参数化 Recipes 配方分发与 goose acp 子进程服务', path: 'courses/goose/chapters/06-declarative-recipes-and-acp.html', tags: 'goose Goose s06 · 参数化 Recipes 与 ACP LAYER S06 · DECLARATIVE RECIPES & ACP harness s01 s06' },
        { id: 'goose-07', no: '07', group: '声明式配方包与全栈复刻', title: '从 0 到 1 复刻 nano-goose：六层合体实战与嵌入式选型总结', path: 'courses/goose/chapters/07-nano-goose-capstone.html', tags: 'goose Goose 07 · nano-goose 合体复盘 CAPSTONE & COMPARISON harness s01 s06' }
      ]
    },
    {
      id: 'openhands',
      domain: 'harness',
      code: '01-G',
      title: 'OpenHands',
      shortTitle: 'OpenHands · 事件流总线与重容器沙箱',
      tagline: '深入拆解 OpenHands/OpenHands 与新一代 software-agent-sdk（及 SWE-agent ACI 经典理论对照）：完整掌握 (Action, Observation) 时间序列事件溯源、V0 EventStream 到 V1 同步会话架构重构、Docker/K8s/IPython/Browser 全隔离沙箱、Condenser 上下文压缩流水线与 SecurityAnalyzer 风险策略。',
      url: 'courses/openhands/index.html',
      status: 'active',
      statusLabel: '8 章 · 含 nano-openhands (s01→s06)',
      upstream: { label: 'OpenHands/OpenHands', url: 'https://github.com/OpenHands/OpenHands' },
      groups: [
        { name: '架构代际演进与人机/机机界面设计', range: '00–02' },
        { name: '轨迹回放、重容器沙箱与百步压缩', range: '03–05' },
        { name: '专家委派与七大开源流派终极总表', range: '06–07' }
      ],
      items: [
        { id: 'openhands-00', no: '00', group: '架构代际演进与人机/机机界面设计', title: '从 V0 EventStream 到 V1 software-agent-sdk：云端全栈 Agent 架构演进', path: 'courses/openhands/chapters/00-v0-eventstream-to-v1-sdk.html', tags: 'openhands OpenHands V0 到 V1 SDK 架构演进 ARCHITECTURE OVERVIEW & V1 LESSON harness s01 s06' },
        { id: 'openhands-01', no: '01', group: '架构代际演进与人机/机机界面设计', title: 's01 · (Action, Observation) 严格时序契约与 V1 同步会话回调循环', path: 'courses/openhands/chapters/01-action-observation-loop.html', tags: 'openhands OpenHands s01 · Action/Observation 契约 LAYER S01 · ACTION / OBSERVATION STREAM harness s01 s06' },
        { id: 'openhands-02', no: '02', group: '架构代际演进与人机/机机界面设计', title: 's02 · CodeAct 与 SWE-agent ACI 法则：为什么 Python/Bash 动作空间完胜碎工具', path: 'courses/openhands/chapters/02-codeact-and-aci.html', tags: 'openhands OpenHands s02 · CodeAct 与 SWE-agent ACI LAYER S02 · CODEACT & ACI ERGONOMICS harness s01 s06' },
        { id: 'openhands-03', no: '03', group: '轨迹回放、重容器沙箱与百步压缩', title: 's03 · EventStore 审计日志、崩溃恢复与高质量 SFT/RL 轨迹导出', path: 'courses/openhands/chapters/03-eventstore-replay-trajectory.html', tags: 'openhands OpenHands s03 · EventStore 与训练轨迹导出 LAYER S03 · EVENTSTORE & TRAJECTORY EXPORT harness s01 s06' },
        { id: 'openhands-04', no: '04', group: '轨迹回放、重容器沙箱与百步压缩', title: 's04 · 重容器远程沙箱（Docker/SSH/Browser）与 SecurityAnalyzer 风险拦截', path: 'courses/openhands/chapters/04-docker-runtime-and-security.html', tags: 'openhands OpenHands s04 · 容器远程沙箱与安全分析器 LAYER S04 · CONTAINER SANDBOX & SECURITY ANALYZER harness s01 s06' },
        { id: 'openhands-05', no: '05', group: '轨迹回放、重容器沙箱与百步压缩', title: 's05 · 对抗百步上下文退化：可插拔 Condenser 滑动窗口与摘要压缩流水线', path: 'courses/openhands/chapters/05-condenser-pipeline.html', tags: 'openhands OpenHands s05 · Condenser 轨迹压缩流水线 LAYER S05 · PLUGGABLE CONDENSER PIPELINE harness s01 s06' },
        { id: 'openhands-06', no: '06', group: '专家委派与七大开源流派终极总表', title: 's06 · 专家子智能体委派（AgentDelegation）与多租户云端集群编排', path: 'courses/openhands/chapters/06-agent-delegation-and-scale.html', tags: 'openhands OpenHands s06 · 专家子智能体委派与集群 LAYER S06 · SPECIALIST DELEGATION & CLOUD SCALE harness s01 s06' },
        { id: 'openhands-07', no: '07', group: '专家委派与七大开源流派终极总表', title: '从 0 到 1 复刻 nano-openhands：六层合体实战与七大流派终极对照', path: 'courses/openhands/chapters/07-nano-openhands-capstone.html', tags: 'openhands OpenHands 07 · 七大流派终极对照与合体 GRAND CAPSTONE · ALL 7 HARNESSES COMPARED harness s01 s06' }
      ]
    },
    {
      id: 'knowledge-base',
      code: '02',
      title: 'Knowledge Systems',
      shortTitle: '知识库工程与 RAG',
      tagline: 'Knowledge is a system, not a vector DB. 覆盖全链路检索、评估、治理、WeKnora 源码与产品落地。',
      url: 'courses/knowledge-base/index.html',
      status: 'active',
      statusLabel: '全链路 · 30 章体系',
      upstream: { label: 'Tencent/WeKnora', url: 'https://github.com/Tencent/WeKnora' },
      groups: [
        { name: '架构、接入与检索', range: '00–10' },
        { name: '评估、治理与开源生态', range: '11–19' },
        { name: '产品落地与治理运营', range: '20–29' }
      ],
      items: [
        { id: 'kb-00', no: '00', group: '架构、接入与检索', title: '知识库不等于 RAG：知识系统的边界', path: 'courses/knowledge-base/chapters/00-landscape.html', tags: 'rag landscape knowledge system 全景' },
        { id: 'kb-01', no: '01', group: '架构、接入与检索', title: '需求建模：知识域、用户、任务与数据边界', path: 'courses/knowledge-base/chapters/01-requirements.html', tags: 'requirements sla 需求建模' },
        { id: 'kb-02', no: '02', group: '架构、接入与检索', title: '总体架构：数据面、控制面与在线查询面', path: 'courses/knowledge-base/chapters/02-architecture.html', tags: 'architecture control plane data plane 总体架构' },
        { id: 'kb-03', no: '03', group: '架构、接入与检索', title: '数据接入：连接器、增量同步与可靠任务', path: 'courses/knowledge-base/chapters/03-ingestion.html', tags: 'ingestion connector cdc webhook dlq 数据接入' },
        { id: 'kb-04', no: '04', group: '架构、接入与检索', title: '文档解析：PDF、版面、表格、图片与 OCR', path: 'courses/knowledge-base/chapters/04-parsing.html', tags: 'parsing pdf layout table ocr 文档解析' },
        { id: 'kb-05', no: '05', group: '架构、接入与检索', title: '清洗、切分与知识表示', path: 'courses/knowledge-base/chapters/05-chunking.html', tags: 'chunking parent-child metadata 切分' },
        { id: 'kb-06', no: '06', group: '架构、接入与检索', title: 'Embedding 与多路索引构建', path: 'courses/knowledge-base/chapters/06-embedding-index.html', tags: 'embedding dense sparse bm25 index 索引' },
        { id: 'kb-07', no: '07', group: '架构、接入与检索', title: '检索基础与向量数据库选型', path: 'courses/knowledge-base/chapters/07-vector-db.html', tags: 'vector db ann hnsw ivf milvus qdrant pgvector 向量数据库' },
        { id: 'kb-08', no: '08', group: '架构、接入与检索', title: '高级检索：Hybrid、Rerank 与 Query Planning', path: 'courses/knowledge-base/chapters/08-advanced-retrieval.html', tags: 'hybrid rrf rerank hyde mmr 高级检索' },
        { id: 'kb-09', no: '09', group: '架构、接入与检索', title: 'GraphRAG、知识图谱与结构化查询', path: 'courses/knowledge-base/chapters/09-graph-rag.html', tags: 'graphrag knowledge graph text-to-sql 知识图谱' },
        { id: 'kb-10', no: '10', group: '架构、接入与检索', title: '答案生成、引用、拒答与可信性', path: 'courses/knowledge-base/chapters/10-generation.html', tags: 'generation citation grounding abstention 生成与引用' },
        { id: 'kb-11', no: '11', group: '评估、治理与开源生态', title: 'RAG 指标体系与实验设计', path: 'courses/knowledge-base/chapters/11-evaluation.html', tags: 'evaluation recall mrr ndcg faithfulness 评估' },
        { id: 'kb-12', no: '12', group: '评估、治理与开源生态', title: '生产指标、Tracing 与故障诊断', path: 'courses/knowledge-base/chapters/12-observability.html', tags: 'observability tracing latency 可观测性' },
        { id: 'kb-13', no: '13', group: '评估、治理与开源生态', title: '知识治理：权限、安全、隐私与多租户', path: 'courses/knowledge-base/chapters/13-governance.html', tags: 'acl rbac multi-tenant security 权限 安全' },
        { id: 'kb-14', no: '14', group: '评估、治理与开源生态', title: '增量更新、删除、版本与索引一致性', path: 'courses/knowledge-base/chapters/14-lifecycle.html', tags: 'lifecycle incremental delete version consistency 生命周期' },
        { id: 'kb-15', no: '15', group: '评估、治理与开源生态', title: '开源产品全景：平台、引擎、框架与数据库', path: 'courses/knowledge-base/chapters/15-ecosystem.html', tags: 'ecosystem ragflow dify fastgpt maxkb onyx 开源选型' },
        { id: 'kb-16', no: '16', group: '评估、治理与开源生态', title: 'WeKnora：从 RAG 到 Agent 与 Wiki 的知识平台', path: 'courses/knowledge-base/chapters/16-weknora.html', tags: 'weknora tencent go python docreader 源码研究' },
        { id: 'kb-17', no: '17', group: '评估、治理与开源生态', title: '上层业务拓展：知识如何成为生产力', path: 'courses/knowledge-base/chapters/17-business.html', tags: 'business value use cases 业务拓展' },
        { id: 'kb-18', no: '18', group: '评估、治理与开源生态', title: '部署、容量规划与成本优化', path: 'courses/knowledge-base/chapters/18-production.html', tags: 'deployment capacity slo cost 生产部署' },
        { id: 'kb-19', no: '19', group: '评估、治理与开源生态', title: '毕业设计：构建可评估的企业知识系统', path: 'courses/knowledge-base/chapters/19-capstone.html', tags: 'capstone 综合实战' },
        { id: 'kb-20', no: '20', group: '产品落地与治理运营', title: '知识产品地图：从底座到用户价值', path: 'courses/knowledge-base/chapters/20-product-map.html', tags: 'product map 产品地图' },
        { id: 'kb-21', no: '21', group: '产品落地与治理运营', title: '企业搜索：统一发现组织知识', path: 'courses/knowledge-base/chapters/21-enterprise-search.html', tags: 'enterprise search 企业搜索' },
        { id: 'kb-22', no: '22', group: '产品落地与治理运营', title: '智能客服：知识、会话与业务动作', path: 'courses/knowledge-base/chapters/22-customer-support.html', tags: 'customer support copilot 智能客服' },
        { id: 'kb-23', no: '23', group: '产品落地与治理运营', title: '研发知识助手：代码、架构与故障上下文', path: 'courses/knowledge-base/chapters/23-engineering-copilot.html', tags: 'engineering copilot ast runbook 研发助手' },
        { id: 'kb-24', no: '24', group: '产品落地与治理运营', title: '法务、合同与受监管知识产品', path: 'courses/knowledge-base/chapters/24-legal-compliance.html', tags: 'legal compliance contract 法务合规' },
        { id: 'kb-25', no: '25', group: '产品落地与治理运营', title: '个人知识管理与团队 Wiki', path: 'courses/knowledge-base/chapters/25-personal-wiki.html', tags: 'pkm personal wiki 个人知识管理' },
        { id: 'kb-26', no: '26', group: '产品落地与治理运营', title: '知识驱动的数据分析与决策产品', path: 'courses/knowledge-base/chapters/26-analytics-decision.html', tags: 'analytics bi semantic layer text-to-sql 决策智能' },
        { id: 'kb-27', no: '27', group: '产品落地与治理运营', title: '知识产品架构、集成与商业化', path: 'courses/knowledge-base/chapters/27-product-architecture.html', tags: 'product architecture sso billing 商业化' },
        { id: 'kb-28', no: '28', group: '产品落地与治理运营', title: '知识治理运营：制度、角色与流程', path: 'courses/knowledge-base/chapters/28-governance-operations.html', tags: 'governance operations steward 治理运营' },
        { id: 'kb-29', no: '29', group: '产品落地与治理运营', title: '知识质量、数据血缘与可信度工程', path: 'courses/knowledge-base/chapters/29-quality-lineage.html', tags: 'quality lineage provenance 数据血缘' }
      ]
    },
    {
      id: 'agent-platforms',
      code: '03',
      title: '智能体平台架构与生态',
      shortTitle: 'Agent Platforms',
      tagline: 'Control Plane for Scale, Code & Sandbox for Depth. 拆解编排引擎、MCP/Skills/A2A、安全沙箱、模型网关与 Coze Studio / Dify / LangGraph / FastGPT。',
      url: 'courses/agent-platforms/index.html',
      status: 'active',
      statusLabel: '深度+广度 · 10 章',
      items: [
        { id: 'ap-00', no: '00', group: '全局与分层', title: '智能体平台全景：Runtime、Framework 与 Platform', path: 'courses/agent-platforms/chapters/00-landscape.html', tags: 'agent platform runtime framework coze dify langgraph 全景' },
        { id: 'ap-01', no: '01', group: '全局与分层', title: '平台总体架构：控制面、编排面与执行面', path: 'courses/agent-platforms/chapters/01-architecture.html', tags: 'control plane orchestration execution studio 平台架构' },
        { id: 'ap-02', no: '02', group: '核心引擎与协议', title: '编排引擎核心：DAG Workflow vs Stateful Cyclic Graph', path: 'courses/agent-platforms/chapters/02-workflow-engine.html', tags: 'dag workflow cyclic graph checkpoint hitl 编排引擎' },
        { id: 'ap-03', no: '03', group: '核心引擎与协议', title: '工具与协作协议：OpenAPI、MCP、Skills 与 A2A', path: 'courses/agent-platforms/chapters/03-tools-mcp-skills.html', tags: 'mcp skills a2a agent card openapi 协议 工具生态' },
        { id: 'ap-04', no: '04', group: '核心引擎与协议', title: '代码执行与安全沙箱架构', path: 'courses/agent-platforms/chapters/04-sandbox-execution.html', tags: 'sandbox code interpreter browser firecracker microvm gvisor 沙箱' },
        { id: 'ap-05', no: '05', group: '底座与治理', title: '平台的记忆、会话与知识底座集成', path: 'courses/agent-platforms/chapters/05-memory-knowledge.html', tags: 'memory session rag knowledge 记忆 知识挂载' },
        { id: 'ap-06', no: '06', group: '底座与治理', title: '模型网关（MaaS）、路由、配额与成本治理', path: 'courses/agent-platforms/chapters/06-gateway-routing.html', tags: 'maas gateway routing fallback prefix cache quota 模型网关' },
        { id: 'ap-07', no: '07', group: '底座与治理', title: '平台级可观测性、版本快照与灰度评测', path: 'courses/agent-platforms/chapters/07-observability-eval.html', tags: 'observability trace release snapshot langfuse 可观测性' },
        { id: 'ap-08', no: '08', group: '开源剖析与选型', title: '主流开源平台架构剖析：Coze Studio / Dify / LangGraph / FastGPT', path: 'courses/agent-platforms/chapters/08-opensource-deepdive.html', tags: 'coze studio dify langgraph fastgpt 开源架构对比' },
        { id: 'ap-09', no: '09', group: '开源剖析与选型', title: '选型、二次开发与自建决策框架', path: 'courses/agent-platforms/chapters/09-build-vs-buy.html', tags: 'build vs buy poc license 选型 自建' }
      ]
    },
    {
      id: 'model-deployment',
      code: '04',
      title: 'DeepSeek Flash 原理与部署实战',
      shortTitle: 'DeepSeek Flash 深度与部署',
      tagline: '先深入剖析 40 层 CED、CSA2 (~890 B/tok KV)、196B Engram 与 DSpark 原理，再掌握算卡、单机/PD分离部署架构、vLLM/SGLang 逐参调优与 Qwen/GLM 对比。',
      url: 'courses/model-deployment/index.html',
      status: 'active',
      statusLabel: '原理+部署 · 8 章',
      items: [
        { id: 'md-00', no: '00', group: '模型原理深度剖析', title: '为什么需要 Flash：Agent 时代的算力账本与家族演进', path: 'courses/model-deployment/chapters/00-evolution-and-positioning.html', tags: 'deepseek flash v4 v4.1 evolution agent workload 演进 定位' },
        { id: 'md-01', no: '01', group: '模型原理深度剖析', title: '核心架构深潜（上）：40 层 CED 非对称结构与 CSA2 极致 KV 压缩', path: 'courses/model-deployment/chapters/01-ced-and-csa2.html', tags: 'ced causal encoder decoder csa csa2 hca fp4 kv cache 890 bytes swa' },
        { id: 'md-02', no: '02', group: '模型原理深度剖析', title: '核心架构深潜（下）：稀疏 MoE、196B Engram 记忆、mHC 与 DSpark', path: 'courses/model-deployment/chapters/02-moe-engram-mhc-dspark.html', tags: 'moe engram conditional memory mhc mega-mhc dspark speculative decoding' },
        { id: 'md-03', no: '03', group: '硬件拓扑与并行规划', title: '硬件规划与并行切分：TP / EP / DP 与四档算卡方案', path: 'courses/model-deployment/chapters/03-hardware-and-topology.html', tags: 'hardware vram h200 b200 tp ep dp pp nvlink 算卡器 硬件规划' },
        { id: 'md-04', no: '04', group: '生产部署与量化实战', title: '生产级部署架构：单机 8 卡、多机 PD 分离与 vLLM / SGLang 逐参拆解', path: 'courses/model-deployment/chapters/04-production-deploy-vllm-sglang.html', tags: 'vllm sglang pd disaggregation mooncake hicache nginx 部署架构图 参数' },
        { id: 'md-05', no: '05', group: '生产部署与量化实战', title: '量化原理与轻量折中：FP8、Blackwell NVFP4 与本地混合卸载', path: 'courses/model-deployment/chapters/05-quantization-and-local.html', tags: 'fp8 nvfp4 gguf llama.cpp offload mac studio 量化 混合卸载' },
        { id: 'md-06', no: '06', group: '应用接入与排障调优', title: '实战用好 DeepSeek Flash：多模态、1M 上下文工程与线上排障树', path: 'courses/model-deployment/chapters/06-agent-long-context-practice.html', tags: 'multimodal vision 1m context prefix cache troubleshooting 排障 多模态' },
        { id: 'md-07', no: '07', group: '生态选型对比', title: '热门开源模型简洁横向对比：DeepSeek Flash vs Qwen vs GLM', path: 'courses/model-deployment/chapters/07-open-models-landscape.html', tags: 'comparison deepseek flash qwen3.5 qwen3.8 glm-5.3 横向对比 选型' }
      ]
    },
    {
      id: 'eval-observability',
      code: '05',
      title: 'AI 评测、可观测性与红队安全工程',
      shortTitle: 'Eval, Tracing & Red-Team',
      tagline: 'Trace Every Token. Calibrate Judges. Gate Every Release. 打通 Langfuse / Arize Phoenix / Promptfoo / Inspect AI 全链路质量与安全门禁。',
      url: 'courses/eval-observability/index.html',
      status: 'active',
      statusLabel: '8 章 · 含 nano-eval (s01→s06)',
      upstream: { label: 'Langfuse / Phoenix / Promptfoo / Inspect AI', url: 'https://github.com/langfuse/langfuse' },
      groups: [
        { name: '可靠性哲学与全链路观测', range: '00–02' },
        { name: '裁判校准、红队与轨迹回归', range: '03–05' },
        { name: '开源生态横评与 nano-eval 合体', range: '06–07' }
      ],
      items: [
        { id: 'ev-00', no: '00', group: '可靠性哲学与全链路观测', title: '评测驱动的 AI 工程（EDD）：从“凭感觉调 Prompt”到 Pass^k 门禁', path: 'courses/eval-observability/chapters/00-eval-driven-engineering.html', tags: 'eval edd pass^k golden dataset pyramid 评测驱动' },
        { id: 'ev-01', no: '01', group: '可靠性哲学与全链路观测', title: 's01 · OpenTelemetry GenAI 语义规范：树状 Span 追踪、TTFT 与成本归因', path: 'courses/eval-observability/chapters/01-otel-genai-tracing.html', tags: 'otel trace span langfuse phoenix ttft cost 可观测性' },
        { id: 'ev-02', no: '02', group: '可靠性哲学与全链路观测', title: 's02 · 确定性评测引擎：Golden Dataset、Schema 断言与工具轨迹校验', path: 'courses/eval-observability/chapters/02-deterministic-golden-evals.html', tags: 'deterministic assertions promptfoo schema citations 确定性断言' },
        { id: 'ev-03', no: '03', group: '裁判校准、红队与轨迹回归', title: 's03 · LLM-as-a-Judge 工程：消除位置/长度偏见与 Cohen\'s Kappa 校准', path: 'courses/eval-observability/chapters/03-llm-as-a-judge-calibration.html', tags: 'llm-as-a-judge kappa position swap bias rubric 裁判校准' },
        { id: 'ev-04', no: '04', group: '裁判校准、红队与轨迹回归', title: 's04 · 自动化红队攻防：间接 Prompt Injection、越狱与 MCP 工具投毒探测', path: 'courses/eval-observability/chapters/04-automated-red-teaming.html', tags: 'red-team prompt injection canary token asr mcp 安全红队' },
        { id: 'ev-05', no: '05', group: '裁判校准、红队与轨迹回归', title: 's05 · 轨迹级 Agent 评测：环境结果校验、步数效率与确定性故障注入', path: 'courses/eval-observability/chapters/05-agent-trajectory-evals.html', tags: 'trajectory eval inspect ai swe-bench fault injection 轨迹评测' },
        { id: 'ev-06', no: '06', group: '开源生态横评与 nano-eval 合体', title: 's06 · 开源生态源码横评：Langfuse / Arize Phoenix / Promptfoo / Inspect AI', path: 'courses/eval-observability/chapters/06-open-source-eval-landscape.html', tags: 'langfuse phoenix promptfoo inspect ai comparison 生态横评' },
        { id: 'ev-07', no: '07', group: '开源生态横评与 nano-eval 合体', title: '从 0 到 1 复刻 nano-eval：六层评测、红队与 CI 门禁完整闭环', path: 'courses/eval-observability/chapters/07-nano-eval-capstone.html', tags: 'nano-eval capstone ci gate s01 s06 实战复盘' }
      ]
    },
    {
      id: 'context-memory',
      code: '06',
      title: 'Context 与长期记忆工程体系',
      shortTitle: 'Context & Memory',
      tagline: 'Distill Facts. Resolve Conflicts. Expire Stale Memory. 深度拆解 Mem0 / Zep (Graphiti) / Letta (MemGPT) 三大长期记忆流派。',
      url: 'courses/context-memory/index.html',
      status: 'active',
      statusLabel: '8 章 · 含 nano-memory (s01→s06)',
      upstream: { label: 'Mem0 / Zep Graphiti / Letta', url: 'https://github.com/mem0ai/mem0' },
      groups: [
        { name: '四层记忆全景与事实验证提炼', range: '00–02' },
        { name: '冲突覆写、双时态图谱与虚拟内存', range: '03–05' },
        { name: '遗忘衰减、隐私合规与 nano-memory 合体', range: '06–07' }
      ],
      items: [
        { id: 'mm-00', no: '00', group: '四层记忆全景与事实验证提炼', title: '为什么 1M 上下文替代不了记忆系统：四层记忆架构全景', path: 'courses/context-memory/chapters/00-memory-taxonomy.html', tags: 'memory taxonomy working episodic semantic procedural 记忆全景' },
        { id: 'mm-01', no: '01', group: '四层记忆全景与事实验证提炼', title: 's01 · 工作记忆装配器：Token 预算切片、优先级抢占与 Prefix Cache 守恒', path: 'courses/context-memory/chapters/01-working-memory-budget.html', tags: 'working memory budget prefix cache packing 工作记忆' },
        { id: 'mm-02', no: '02', group: '四层记忆全景与事实验证提炼', title: 's02 · 情景记忆与原子事实提炼：Mem0 如何把冗长闲聊浓缩为高信噪比事实', path: 'courses/context-memory/chapters/02-episodic-fact-distillation.html', tags: 'mem0 atomic facts distillation pronoun resolution 事实提炼' },
        { id: 'mm-03', no: '03', group: '冲突覆写、双时态图谱与虚拟内存', title: 's03 · 冲突消解与记忆更新状态机：ADD / UPDATE / DELETE / NOOP 彻底根治记忆腐化', path: 'courses/context-memory/chapters/03-conflict-resolution.html', tags: 'conflict resolution add update delete noop reconciliation 冲突覆写' },
        { id: 'mm-04', no: '04', group: '冲突覆写、双时态图谱与虚拟内存', title: 's04 · 双时态知识图谱记忆（Zep / Graphiti）：valid_at 与时间旅行查询', path: 'courses/context-memory/chapters/04-bitemporal-memory-graph.html', tags: 'zep graphiti bitemporal graph valid_at invalid_at 双时态图谱' },
        { id: 'mm-05', no: '05', group: '冲突覆写、双时态图谱与虚拟内存', title: 's05 · 操作系统虚拟内存隐喻：Letta (MemGPT) 自主管理 Core 与 Archival 分页', path: 'courses/context-memory/chapters/05-os-paging-letta-memgpt.html', tags: 'letta memgpt core memory archival paging 虚拟内存分页' },
        { id: 'mm-06', no: '06', group: '遗忘衰减、隐私合规与 nano-memory 合体', title: 's06 · 遗忘曲线、多租户隐私隔离与 Mem0 / Zep / Letta 架构横评', path: 'courses/context-memory/chapters/06-decay-privacy-and-landscape.html', tags: 'forgetting decay multi-tenant gdpr mem0 zep letta 遗忘衰减' },
        { id: 'mm-07', no: '07', group: '遗忘衰减、隐私合规与 nano-memory 合体', title: '从 0 到 1 复刻 nano-memory：融合 Mem0、Graphiti 与 Letta 的六层长期记忆引擎', path: 'courses/context-memory/chapters/07-nano-memory-capstone.html', tags: 'nano-memory capstone s01 s06 实战复盘' }
      ]
    },
    {
      id: 'post-training',
      code: '07',
      title: '开源模型后训练与 Agent RL 数据飞轮',
      shortTitle: 'Post-Training & RLVR',
      tagline: 'Filter Trajectories. Verify Rewards. Compound Intelligence. 掌握 RFT、LoRA/QLoRA、DPO/SimPO、GRPO/RLVR 与 verl / OpenRLHF / TRL / Unsloth。',
      url: 'courses/post-training/index.html',
      status: 'active',
      statusLabel: '8 章 · 含 nano-rlvr (s01→s06)',
      upstream: { label: 'verl / OpenRLHF / TRL / Unsloth', url: 'https://github.com/volcengine/verl' },
      groups: [
        { name: '后训练全景、拒绝采样与显存精算', range: '00–02' },
        { name: '偏好对齐、可验证强化与防作弊', range: '03–05' },
        { name: '训练框架横评与 nano-rlvr 合体', range: '06–07' }
      ],
      items: [
        { id: 'pt-00', no: '00', group: '后训练全景、拒绝采样与显存精算', title: '后训练工程全景：什么时候该微调，为什么“SFT 冷启动 + RLVR”成为现代范式', path: 'courses/post-training/chapters/00-post-training-overview.html', tags: 'post-training sft dpo rlvr flywheel 后训练全景' },
        { id: 'pt-01', no: '01', group: '后训练全景、拒绝采样与显存精算', title: 's01 · 拒绝采样微调（RFT）：从海量探索轨迹中洗出 99% 纯度的黄金训练集', path: 'courses/post-training/chapters/01-trajectory-rejection-sampling.html', tags: 'rft rejection sampling decontamination trajectory 拒绝采样' },
        { id: 'pt-02', no: '02', group: '后训练全景、拒绝采样与显存精算', title: 's02 · 高质量 SFT 与 LoRA / QLoRA：显存解剖、Loss Masking 与防过拟合', path: 'courses/post-training/chapters/02-sft-lora-qlora-vram.html', tags: 'sft lora qlora vram adamw loss masking 显存精算' },
        { id: 'pt-03', no: '03', group: '偏好对齐、可验证强化与防作弊', title: 's03 · 偏好对齐（DPO / SimPO）：告别独立 Reward Model 的成对边界拉大', path: 'courses/post-training/chapters/03-dpo-simpo-alignment.html', tags: 'dpo simpo preference alignment beta kl 偏好对齐' },
        { id: 'pt-04', no: '04', group: '偏好对齐、可验证强化与防作弊', title: 's04 · 可验证奖励强化学习（RLVR）与 GRPO：为什么扔掉 Critic 模型引爆了推理革命', path: 'courses/post-training/chapters/04-rlvr-and-grpo-math.html', tags: 'rlvr grpo advantage critic-free dapo ppo-clip 组内优势' },
        { id: 'pt-05', no: '05', group: '偏好对齐、可验证强化与防作弊', title: 's05 · 多轮 Agentic RL：异步沙箱 Rollout 与彻底封堵 Reward Hacking 漏洞', path: 'courses/post-training/chapters/05-agentic-rl-reward-hacking.html', tags: 'agentic rl reward hacking sandbox verifier 防作弊' },
        { id: 'pt-06', no: '06', group: '训练框架横评与 nano-rlvr 合体', title: 's06 · 开源后训练框架源码横评：verl (HybridFlow) / OpenRLHF / TRL / Unsloth', path: 'courses/post-training/chapters/06-post-training-frameworks.html', tags: 'verl hybridflow openrlhf trl unsloth 训练框架横评' },
        { id: 'pt-07', no: '07', group: '训练框架横评与 nano-rlvr 合体', title: '从 0 到 1 复刻 nano-rlvr：六层后训练与 GRPO 数据飞轮全栈闭环', path: 'courses/post-training/chapters/07-nano-rlvr-capstone.html', tags: 'nano-rlvr capstone s01 s06 实战复盘' }
      ]
    },
    {
      id: 'computer-use',
      code: '08',
      title: '多模态与 GUI Computer-Use 智能体',
      shortTitle: 'Computer-Use GUI',
      tagline: 'Ground Every Pixel. Normalize Coordinates. Guard Every Irreversible Click. 拆解 Browser-Use / Playwright MCP / UI-TARS / OSWorld。',
      url: 'courses/computer-use/index.html',
      status: 'active',
      statusLabel: '8 章 · 含 nano-gui-agent (s01→s06)',
      upstream: { label: 'Browser-Use / Playwright MCP / UI-TARS / OSWorld', url: 'https://github.com/browser-use/browser-use' },
      groups: [
        { name: '混合感知、视觉接地与坐标归一化', range: '00–02' },
        { name: '视觉预算、高危门禁与自愈熔断', range: '03–05' },
        { name: '四大标杆横评与 nano-gui-agent 合体', range: '06–07' }
      ],
      items: [
        { id: 'cu-00', no: '00', group: '混合感知、视觉接地与坐标归一化', title: '从文本 CLI 到像素与 DOM：Computer-Use 智能体的两大技术路线全景', path: 'courses/computer-use/chapters/00-computer-use-overview.html', tags: 'computer-use gui browser desktop dom pixel 全景' },
        { id: 'cu-01', no: '01', group: '混合感知、视觉接地与坐标归一化', title: 's01 · 混合感知引擎：Accessibility Tree 剪枝与 Set-of-Mark（SoM）编号标注', path: 'courses/computer-use/chapters/01-hybrid-perception-som.html', tags: 'axtree dom set-of-mark som grounding 混合感知' },
        { id: 'cu-02', no: '02', group: '混合感知、视觉接地与坐标归一化', title: 's02 · 原子 GUI 动作空间与分辨率无关坐标归一化（0–1000 Grid）', path: 'courses/computer-use/chapters/02-atomic-gui-action-space.html', tags: 'action space normalized coordinates retina hidpi 坐标归一化' },
        { id: 'cu-03', no: '03', group: '视觉预算、高危门禁与自愈熔断', title: 's03 · 视觉上下文预算治理：分辨率降采样、关键帧去重与历史截图自动 GC', path: 'courses/computer-use/chapters/03-visual-context-budget.html', tags: 'visual context pruning screenshot gc tokens 视觉预算' },
        { id: 'cu-04', no: '04', group: '视觉预算、高危门禁与自愈熔断', title: 's04 · 高危防误点安全门禁：支付/删除/认证拦截与 Human-in-the-Loop Takeover', path: 'courses/computer-use/chapters/04-high-risk-action-guard.html', tags: 'safety guard human takeover captcha payment prompt injection 防误点' },
        { id: 'cu-05', no: '05', group: '视觉预算、高危门禁与自愈熔断', title: 's05 · 异步页面等待、弹窗自愈与视觉死循环熔断器', path: 'courses/computer-use/chapters/05-async-wait-and-loop-breaker.html', tags: 'async wait circuit breaker state hash stuck detection 死循环熔断' },
        { id: 'cu-06', no: '06', group: '四大标杆横评与 nano-gui-agent 合体', title: 's06 · 生态源码横评：Browser-Use / Playwright MCP / UI-TARS / OSWorld', path: 'courses/computer-use/chapters/06-computer-use-landscape.html', tags: 'browser-use playwright mcp ui-tars osworld 生态横评' },
        { id: 'cu-07', no: '07', group: '四大标杆横评与 nano-gui-agent 合体', title: '从 0 到 1 复刻 nano-gui-agent：六层 GUI 智能体感知、护栏与自愈闭环', path: 'courses/computer-use/chapters/07-nano-gui-agent-capstone.html', tags: 'nano-gui-agent capstone s01 s06 实战复盘' }
      ]
    },
    {
      id: 'voice-edge-ai',
      code: '09',
      title: '实时语音与端侧多模态智能体',
      shortTitle: 'Voice & Edge AI',
      tagline: 'Budget Every Millisecond. Detect Real Turns. Roll Back on Barge-In. 拆解 LiveKit Agents / Pipecat / Apple MLX / llama.cpp。',
      url: 'courses/voice-edge-ai/index.html',
      status: 'active',
      statusLabel: '8 章 · 含 nano-voice-agent (s01→s06)',
      upstream: { label: 'LiveKit / Pipecat / Apple MLX / llama.cpp', url: 'https://github.com/livekit/agents' },
      groups: [
        { name: '500ms 生死线与语义端点检测', range: '00–02' },
        { name: '全双工打断回滚、流式播报与端侧推理', range: '03–05' },
        { name: '四大标杆横评与 nano-voice-agent 合体', range: '06–07' }
      ],
      items: [
        { id: 've-00', no: '00', group: '500ms 生死线与语义端点检测', title: '500ms 生死线：级联语音流水线 vs 原生 Speech-to-Speech 全景', path: 'courses/voice-edge-ai/chapters/00-voice-edge-overview.html', tags: 'voice realtime speech-to-speech cascaded latency 语音全景' },
        { id: 've-01', no: '01', group: '500ms 生死线与语义端点检测', title: 's01 · WebRTC 实时传输与 500ms 端到端语音延迟预算精算', path: 'courses/voice-edge-ai/chapters/01-webrtc-and-latency-budget.html', tags: 'webrtc udp opus ttft ttfb latency budget 延迟预算' },
        { id: 've-02', no: '02', group: '500ms 生死线与语义端点检测', title: 's02 · VAD 语音端点检测与语义轮次切分：告别粗暴抢话与漫长冷场', path: 'courses/voice-edge-ai/chapters/02-vad-and-semantic-turn-detection.html', tags: 'vad silero semantic turn detection eot 端点检测' },
        { id: 've-03', no: '03', group: '全双工打断回滚、流式播报与端侧推理', title: 's03 · 全双工打断（Barge-In）：瞬时清队列与“已播报文本”精确状态回滚', path: 'courses/voice-edge-ai/chapters/03-barge-in-and-state-rollback.html', tags: 'barge-in interrupt rollback playout cursor 全双工打断' },
        { id: 've-04', no: '04', group: '全双工打断回滚、流式播报与端侧推理', title: 's04 · 句首流式 TTS 切分、文本规范化与异步工具调用的自然过渡', path: 'courses/voice-edge-ai/chapters/04-streaming-tts-and-tool-fillers.html', tags: 'streaming tts clause chunking filler markdown 流式播报' },
        { id: 've-05', no: '05', group: '全双工打断回滚、流式播报与端侧推理', title: 's05 · 端侧与本地多模态推理：Apple Silicon MLX、内存带宽天花板与端云协同', path: 'courses/voice-edge-ai/chapters/05-edge-inference-mlx-llamacpp.html', tags: 'edge apple silicon mlx llama.cpp memory bandwidth 端侧推理' },
        { id: 've-06', no: '06', group: '四大标杆横评与 nano-voice-agent 合体', title: 's06 · 生态源码横评：LiveKit Agents / Pipecat / Apple MLX / llama.cpp', path: 'courses/voice-edge-ai/chapters/06-voice-edge-landscape.html', tags: 'livekit pipecat mlx llama.cpp comparison 生态横评' },
        { id: 've-07', no: '07', group: '四大标杆横评与 nano-voice-agent 合体', title: '从 0 到 1 复刻 nano-voice-agent：六层全双工语音与端侧智能体闭环', path: 'courses/voice-edge-ai/chapters/07-nano-voice-agent-capstone.html', tags: 'nano-voice-agent capstone s01 s06 实战复盘' }
      ]
    },
    {
      id: 'durable-multi-agent',
      code: '10',
      title: '长周期多智能体与持久执行引擎',
      shortTitle: 'Durable & Multi-Agent',
      tagline: 'Replay Deterministically. Pause Without Threads. Compensate Side Effects. 拆解 Temporal / Restate / LangGraph / A2A 与 FinOps 成本熔断。',
      url: 'courses/durable-multi-agent/index.html',
      status: 'active',
      statusLabel: '8 章 · 含 nano-durable (s01→s06)',
      upstream: { label: 'Temporal / Restate / LangGraph / A2A', url: 'https://github.com/temporalio/temporal' },
      groups: [
        { name: '持久执行与跨天挂起', range: '00–02' },
        { name: '多智能体拓扑、A2A 与 Saga 补偿', range: '03–05' },
        { name: 'FinOps 熔断与 nano-durable 合体', range: '06–07' }
      ],
      items: [
        { id: 'dm-00', no: '00', group: '持久执行与跨天挂起', title: '为什么普通异步循环扛不住长周期 Agent？崩溃恢复与副作用不变量', path: 'courses/durable-multi-agent/chapters/00-why-durable-execution.html', tags: 'durable execution crash recovery long-running agent 持久执行' },
        { id: 'dm-01', no: '01', group: '持久执行与跨天挂起', title: 's01 · 事件溯源与确定性重放：Temporal / Restate 的 Workflow 与 Activity 边界', path: 'courses/durable-multi-agent/chapters/01-event-sourcing-and-replay.html', tags: 'temporal restate event sourcing deterministic replay workflow activity 事件溯源' },
        { id: 'dm-02', no: '02', group: '持久执行与跨天挂起', title: 's02 · 状态图 Checkpointer 与跨天人工审批挂起（Interrupt / Resume / Time-Travel）', path: 'courses/durable-multi-agent/chapters/02-state-graph-and-checkpointer.html', tags: 'langgraph checkpointer interrupt resume hitl time-travel 人工审批' },
        { id: 'dm-03', no: '03', group: '多智能体拓扑、A2A 与 Saga 补偿', title: 's03 · 多智能体拓扑架构与防失控：Supervisor / Swarm / Handoff 与乒乓死循环检测', path: 'courses/durable-multi-agent/chapters/03-multi-agent-topologies.html', tags: 'multi-agent supervisor swarm handoff cycle breaker deadlock 多智能体' },
        { id: 'dm-04', no: '04', group: '多智能体拓扑、A2A 与 Saga 补偿', title: 's04 · 跨系统 Agent 协作协议：A2A AgentCard、权限衰减与上下文摘要回传', path: 'courses/durable-multi-agent/chapters/04-a2a-and-task-delegation.html', tags: 'a2a agentcard delegation permission attenuation summary 协作协议' },
        { id: 'dm-05', no: '05', group: '多智能体拓扑、A2A 与 Saga 补偿', title: 's05 · 分布式副作用治理：幂等键、租约锁、Outbox 与 LIFO Saga 补偿事务', path: 'courses/durable-multi-agent/chapters/05-idempotency-locks-and-sagas.html', tags: 'idempotency key lease lock outbox saga compensation 幂等 补偿' },
        { id: 'dm-06', no: '06', group: 'FinOps 熔断与 nano-durable 合体', title: 's06 · 生产级 FinOps 与成本熔断：模型分级路由、语义缓存与单任务预算闸门', path: 'courses/durable-multi-agent/chapters/06-budget-finops-and-routing.html', tags: 'finops model routing semantic cache circuit breaker budget 成本熔断' },
        { id: 'dm-07', no: '07', group: 'FinOps 熔断与 nano-durable 合体', title: '从 0 到 1 复刻 nano-durable：六层闭环与 Temporal / Restate / LangGraph 选型决策树', path: 'courses/durable-multi-agent/chapters/07-nano-durable-capstone.html', tags: 'nano-durable capstone temporal restate langgraph s01 s06 实战复盘' }
      ]
    },
    {
      id: 'hardware-kernels',
      code: '11',
      title: 'AI 硬件架构、GPU 内核与推理算子实战',
      shortTitle: 'AI 硬件架构与推理内核',
      tagline: 'FLOPs Are Cheap. HBM Bandwidth Is Precious. Fuse Until Compute-Bound. 系统拆解 Roofline、Tiled GEMM、FlashAttention、PagedAttention、Triton 量化融合与 NVLink/IB 集合通信。',
      url: 'courses/hardware-kernels/index.html',
      status: 'active',
      statusLabel: '8 章 · 含 nano-kernel (s01→s06)',
      upstream: { label: 'FlashAttention / Triton / vLLM PagedAttention', url: 'https://github.com/Dao-AILab/flash-attention' },
      groups: [
        { name: '芯片微架构与片上分块', range: '00–02' },
        { name: '注意力内核、显存分页与量化算子', range: '03–05' },
        { name: '集群通信、异构芯片与 nano-kernel 合体', range: '06–07' }
      ],
      items: [
        { id: 'hk-00', no: '00', group: '芯片微架构与片上分块', title: '为什么 AI 工程师必须懂硬件？从「显存墙」看穿推理与训练瓶颈', path: 'courses/hardware-kernels/chapters/00-why-hardware-matters.html', tags: 'hardware memory wall hbm bandwidth roofline gpu 硬件 显存墙' },
        { id: 'hk-01', no: '01', group: '芯片微架构与片上分块', title: 's01 · GPU 微架构解剖（SM / Warp / Tensor Core / HBM3e）与 Roofline 定量建模', path: 'courses/hardware-kernels/chapters/01-gpu-architecture-and-roofline.html', tags: 'gpu sm warp tensor core hbm3e roofline ridge point arithmetic intensity 微架构' },
        { id: 'hk-02', no: '02', group: '芯片微架构与片上分块', title: 's02 · 矩阵乘（GEMM）分块、SRAM/Shared Memory 复用与 Bank Conflict 排障', path: 'courses/hardware-kernels/chapters/02-gemm-tiling-and-sram-hierarchy.html', tags: 'gemm tiling sram shared memory bank conflict swizzle padding 分块' },
        { id: 'hk-03', no: '03', group: '注意力内核、显存分页与量化算子', title: 's03 · FlashAttention 核心原理：Online Softmax 数学推导与 IO-Aware 分块融合', path: 'courses/hardware-kernels/chapters/03-flash-attention-and-online-softmax.html', tags: 'flashattention online softmax io-aware tiling sram 注意力内核' },
        { id: 'hk-04', no: '04', group: '注意力内核、显存分页与量化算子', title: 's04 · 推理引擎显存内核：PagedAttention 分页、Copy-on-Write 前缀复用与 RadixAttention', path: 'courses/hardware-kernels/chapters/04-paged-attention-and-kv-memory.html', tags: 'pagedattention vllm kv cache block table cow copy-on-write radixattention 显存分页' },
        { id: 'hk-05', no: '05', group: '注意力内核、显存分页与量化算子', title: 's05 · 算子编写与量化内核：CUDA vs Triton 编程模型、W4A16/FP8 反量化融合与算子 Fuse', path: 'courses/hardware-kernels/chapters/05-cuda-triton-and-quant-kernels.html', tags: 'cuda triton kernel fusion w4a16 fp8 awq gptq quantization outlier 算子 量化' },
        { id: 'hk-06', no: '06', group: '集群通信、异构芯片与 nano-kernel 合体', title: 's06 · 集群互联与异构算力全景：NVLink / IB / RoCE 集合通信与 NVIDIA / TPU / Apple Silicon / 国产 NPU 对比', path: 'courses/hardware-kernels/chapters/06-interconnects-nvlink-and-npu-landscape.html', tags: 'nvlink infiniband roce allreduce all-to-all mfu tpu apple silicon ascend npu 集群互联' },
        { id: 'hk-07', no: '07', group: '集群通信、异构芯片与 nano-kernel 合体', title: '从 0 到 1 复刻 nano-kernel：六层硬件与内核闭环实战及性能排障决策树', path: 'courses/hardware-kernels/chapters/07-nano-kernel-capstone.html', tags: 'nano-kernel capstone s01 s06 troubleshooting 硬件内核 排障' }
      ]
    },
    {
      id: 'pretraining-multimodal',
      code: '12',
      title: '大模型预训练、3D 并行与多模态生成架构',
      shortTitle: '预训练 3D 并行与多模态',
      tagline: 'Shard Weights. Overlap Collectives. Unify Modalities. 系统拆解 Chinchilla Scaling Laws、MinHash 去重与 BPE Token 税、DP/ZeRO/TP/1F1B PP 3D 并行、FP8 与 Ring Attention、万卡异步快照及 ViT/DiT/Flow Matching。',
      url: 'courses/pretraining-multimodal/index.html',
      status: 'active',
      statusLabel: '8 章 · 含 nano-pretrain (s01→s06)',
      upstream: { label: 'Megatron-Core / TorchTitan / DiT', url: 'https://github.com/pytorch/torchtitan' },
      groups: [
        { name: '缩放定律、分词器与 3D 并行', range: '00–02' },
        { name: '混合精度、万卡容错与多模态生成', range: '03–05' },
        { name: '开源训练栈横评与 nano-pretrain 合体', range: '06–07' }
      ],
      items: [
        { id: 'pm-00', no: '00', group: '缩放定律、分词器与 3D 并行', title: '预训练与生成式多模态全景：Scaling Laws、Data Mix 与表征统一', path: 'courses/pretraining-multimodal/chapters/00-pretrain-and-multimodal-overview.html', tags: 'pretraining scaling laws chinchilla data mix multimodal 预训练 全景' },
        { id: 'pm-01', no: '01', group: '缩放定律、分词器与 3D 并行', title: 's01 · 数据工程与分词器内核：MinHash 去重、质量过滤与 BPE Token 税', path: 'courses/pretraining-multimodal/chapters/01-data-pipeline-and-tokenizer.html', tags: 'minhash lsh dedup bpe tokenizer compression tax 分词器 去重' },
        { id: 'pm-02', no: '02', group: '缩放定律、分词器与 3D 并行', title: 's02 · 分布式 3D 并行通信：ZeRO-1/2/3、Megatron TP 与 1F1B 流水线气泡', path: 'courses/pretraining-multimodal/chapters/02-3d-parallelism-dp-tp-pp.html', tags: '3d parallelism zero dp tp pp 1f1b pipeline bubble 分布式并行' },
        { id: 'pm-03', no: '03', group: '混合精度、万卡容错与多模态生成', title: 's03 · 混合精度、激活重计算与长序列 Context Parallel（Ring Attention）', path: 'courses/pretraining-multimodal/chapters/03-mixed-precision-recompute-cp.html', tags: 'fp8 selective recompute activation checkpointing context parallel ring attention 重计算' },
        { id: 'pm-04', no: '04', group: '混合精度、万卡容错与多模态生成', title: 's04 · 万卡集群容错、异步 Checkpointing 与 Loss Spike 稳定性治理', path: 'courses/pretraining-multimodal/chapters/04-cluster-fault-tolerance-and-stability.html', tags: 'mtbf goodput async checkpointing qk-norm z-loss loss spike 容错 稳定性' },
        { id: 'pm-05', no: '05', group: '混合精度、万卡容错与多模态生成', title: 's05 · 视觉与多模态生成内核：ViT Patchify、Early-Fusion 与 DiT Flow Matching', path: 'courses/pretraining-multimodal/chapters/05-vit-dit-and-flow-matching.html', tags: 'vit patchify early fusion dit flow matching rectified flow 多模态 生成' },
        { id: 'pm-06', no: '06', group: '开源训练栈横评与 nano-pretrain 合体', title: 's06 · 主流开源训练栈横评：Megatron-Core / DeepSpeed / PyTorch TorchTitan / Nanotron', path: 'courses/pretraining-multimodal/chapters/06-pretrain-frameworks-landscape.html', tags: 'megatron-core torchtitan deepspeed nanotron fsdp2 训练框架 选型' },
        { id: 'pm-07', no: '07', group: '开源训练栈横评与 nano-pretrain 合体', title: '从 0 到 1 复刻 nano-pretrain：六层训练模拟器与万卡训练排障决策树', path: 'courses/pretraining-multimodal/chapters/07-nano-pretrain-capstone.html', tags: 'nano-pretrain capstone s01 s06 troubleshooting 预训练 排障' }
      ]
    },
    {
      id: 'ai-product-ux',
      code: '13',
      title: 'AI 原生产品设计、Generative UI 与高审美交互工程',
      shortTitle: 'AI 原生产品与交互工程',
      tagline: 'Constrain Tokens. Stream Intent. Calibrate Trust. 把流式感知延迟、Generative UI Schema 路由、三档风险审批闸门、Design Token 反 AI-Slop 门禁、视觉品味回归与 ECE 信任校准变成可执行工程契约。',
      url: 'courses/ai-product-ux/index.html',
      status: 'active',
      statusLabel: '8 章 · 含 nano-product-ux (s01→s06)',
      upstream: { label: 'Vercel AI SDK / WCAG 2.1 / Design Tokens', url: 'https://www.w3.org/TR/WCAG21/' },
      groups: [
        { name: '非确定性交互、流式体验与结构化界面', range: '00–02' },
        { name: '可控 Agent、审美约束与视觉回归', range: '03–05' },
        { name: '信任校准指标与 nano-product-ux 合体', range: '06–07' }
      ],
      items: [
        { id: 'ux-00', no: '00', group: '非确定性交互、流式体验与结构化界面', title: '为什么传统软件 UX 在 AI 时代失效：从确定性 GUI 到概率性意图协作', path: 'courses/ai-product-ux/chapters/00-why-ai-native-ux.html', tags: 'ai native ux probabilistic interface direct manipulation 产品设计 全景' },
        { id: 'ux-01', no: '01', group: '非确定性交互、流式体验与结构化界面', title: 's01 · 流式输出与延迟心理学：TTFT、骨架屏与 Doherty 400ms 阈值', path: 'courses/ai-product-ux/chapters/01-streaming-and-perceived-latency.html', tags: 'streaming ttft itl doherty threshold skeleton perceived latency 流式延迟 模拟器' },
        { id: 'ux-02', no: '02', group: '非确定性交互、流式体验与结构化界面', title: 's02 · Generative UI 工程落地：Schema 路由、结构化卡片与优雅降级', path: 'courses/ai-product-ux/chapters/02-generative-ui-and-structured-cards.html', tags: 'generative ui schema router structured cards fallback 卡片路由' },
        { id: 'ux-03', no: '03', group: '可控 Agent、审美约束与视觉回归', title: 's03 · 可控 Agent 与三档风险审批闸门：用分层授权根除审批疲劳', path: 'courses/ai-product-ux/chapters/03-steerable-agents-and-hitl-gates.html', tags: 'steerable agent hitl approval fatigue risk tier rubber stamping 审批疲劳 模拟器' },
        { id: 'ux-04', no: '04', group: '可控 Agent、审美约束与视觉回归', title: 's04 · 反 AI-Slop 审美工程：用 Design Token 与 WCAG 契约约束生成界面', path: 'courses/ai-product-ux/chapters/04-design-tokens-and-ai-constraints.html', tags: 'design tokens anti ai slop wcag contrast palette typography 审美约束' },
        { id: 'ux-05', no: '05', group: '可控 Agent、审美约束与视觉回归', title: 's05 · 视觉验收与品味评测闭环：从 DOM 几何遥测到多模态 Critic', path: 'courses/ai-product-ux/chapters/05-visual-verification-and-taste-evals.html', tags: 'visual verification taste eval dom geometry overflow hit target 视觉回归' },
        { id: 'ux-06', no: '06', group: '信任校准指标与 nano-product-ux 合体', title: 's06 · AI 产品指标与信任校准：ECE、Accept-Then-Revert 与编辑距离比', path: 'courses/ai-product-ux/chapters/06-ai-product-metrics-and-trust-calibration.html', tags: 'trust calibration ece accept then revert edr ai metrics 信任校准' },
        { id: 'ux-07', no: '07', group: '信任校准指标与 nano-product-ux 合体', title: '从 0 到 1 复刻 nano-product-ux：AI 产品上线前 UX 与审美自检清单', path: 'courses/ai-product-ux/chapters/07-nano-product-ux-capstone.html', tags: 'nano-product-ux capstone s01 s06 checklist 发布清单' }
      ]
    },
    {
      id: 'foundations',
      code: '00',
      title: 'AI Foundations',
      shortTitle: '底层基础知识底座',
      tagline: '从硅片与操作系统，到数学优化与 Transformer 推理机制——遇到瓶颈时随时向下钻取的通用底座。',
      url: 'foundations/index.html',
      status: 'reference',
      statusLabel: '通用底座 · 随时查阅',
      items: [
        { id: 'fn-01', no: '01', group: '基础知识', title: '计算机硬件与体系结构', path: 'foundations/hardware-computing.html', tags: 'hardware cpu gpu hbm cache roofline fp8 nvlink 晶体管 显存 硬件' },
        { id: 'fn-02', no: '02', group: '基础知识', title: '系统软件与分布式基础', path: 'foundations/systems-software.html', tags: 'os process thread virtual memory network container sandbox wal idempotency 并发 操作系统 沙箱' },
        { id: 'fn-03', no: '03', group: '基础知识', title: '数学、算法与机器学习', path: 'foundations/math-and-ml.html', tags: 'linear algebra probability calculus optimization lora adamw cosine dot 线性代数 概率 梯度下降' },
        { id: 'fn-04', no: '04', group: '基础知识', title: '大模型与推理系统基础', path: 'foundations/llm-and-inference.html', tags: 'token embedding transformer attention gqa mla moe flashattention kv cache prefill decode vram 推理 部署' },
        { id: 'fn-05', no: '05', group: '基础知识', title: '数据存储与检索基础', path: 'foundations/data-and-retrieval.html', tags: 'btree lsm mvcc wal bm25 hnsw ivf pq diskann pre-filter post-filter acl queue cache 存储 索引 检索' }
      ]
    }
  ],
  docs: [
    { id: 'doc-postmortems', title: 'AI 系统工程八大真实生产事故复盘与排障剧本', path: 'docs/production-postmortems.md', group: '深度研究与事故复盘', tags: 'postmortem outage prefix cache oom acl sandbox mcp 事故 复盘 排障' },
    { id: 'doc-sys-drills', title: 'AI 系统设计架构评审 8 道实战剧本（容量速算与权衡树）', path: 'docs/system-design-drills.md', group: '深度研究与事故复盘', tags: 'system design drills architecture review capacity latency cost 架构评审 面试' },
    { id: 'doc-e2e-lab', title: '跨专题端到端参考架构实战（融合 Track 01 + 05 + 06 + 10）', path: 'labs/end-to-end-agent-stack/README.md', group: '端到端参考架构与持久执行实战', tags: 'end-to-end reference stack durable memory eval guard 端到端' },
    { id: 'doc-e2e-src', title: 'e2e_agent_stack.py 跨专题四层闭环参考源码', path: 'labs/end-to-end-agent-stack/e2e_agent_stack.py', group: '端到端参考架构与持久执行实战', tags: 'e2e_agent_stack.py source code python' },
    { id: 'doc-durable-lab', title: 'nano-durable 长周期多智能体与持久执行实战 (s01→s06)', path: 'courses/durable-multi-agent/labs/nano-durable/README.md', group: '端到端参考架构与持久执行实战', tags: 'nano-durable temporal checkpointer saga finops a2a lab' },
    { id: 'doc-durable-src', title: 'nano_durable.py 完整六层持久执行与成本熔断源码', path: 'courses/durable-multi-agent/labs/nano-durable/nano_durable.py', group: '端到端参考架构与持久执行实战', tags: 'nano_durable.py source code s01 s06 python' },
    { id: 'doc-kernel-lab', title: 'nano-kernel AI 硬件架构与推理算子六层实战指南 (s01→s06)', path: 'courses/hardware-kernels/labs/nano-kernel/README.md', group: '端到端参考架构与持久执行实战', tags: 'nano-kernel roofline gemm flashattention pagedattention triton nvlink lab' },
    { id: 'doc-kernel-src', title: 'nano_kernel.py 完整六层硬件架构与推理算子模拟器源码', path: 'courses/hardware-kernels/labs/nano-kernel/nano_kernel.py', group: '端到端参考架构与持久执行实战', tags: 'nano_kernel.py source code s01 s06 python' },
    { id: 'doc-pretrain-lab', title: 'nano-pretrain 大模型预训练、3D 并行与多模态生成实战指南 (s01→s06)', path: 'courses/pretraining-multimodal/labs/nano-pretrain/README.md', group: '端到端参考架构与持久执行实战', tags: 'nano-pretrain scaling 3d parallel zero tp pp ring attention dit flow matching lab' },
    { id: 'doc-pretrain-src', title: 'nano_pretrain.py 完整六层预训练与多模态生成模拟器源码', path: 'courses/pretraining-multimodal/labs/nano-pretrain/nano_pretrain.py', group: '端到端参考架构与持久执行实战', tags: 'nano_pretrain.py source code s01 s06 python' },
    { id: 'doc-product-ux-lab', title: 'nano-product-ux AI 原生产品与高审美交互工程实战指南 (s01→s06)', path: 'courses/ai-product-ux/labs/nano-product-ux/README.md', group: '端到端参考架构与持久执行实战', tags: 'nano-product-ux generative ui streaming hitl design tokens wcag ece lab' },
    { id: 'doc-product-ux-src', title: 'nano_product_ux.py 完整六层 AI 原生交互与审美门禁模拟器源码', path: 'courses/ai-product-ux/labs/nano-product-ux/nano_product_ux.py', group: '端到端参考架构与持久执行实战', tags: 'nano_product_ux.py source code s01 s06 python' },
    { id: 'doc-eval-lab', title: 'nano-eval 六层评测、OTel 追踪与红队门禁指南 (s01→s06)', path: 'courses/eval-observability/labs/nano-eval/README.md', group: '四大新专题 0→1 递进实战', tags: 'nano-eval otel kappa red-team canary lab' },
    { id: 'doc-eval-src', title: 'nano_eval.py 完整六层评测与红队源码', path: 'courses/eval-observability/labs/nano-eval/nano_eval.py', group: '四大新专题 0→1 可运行源码', tags: 'nano_eval.py source code s01 s06 python' },
    { id: 'doc-memory-lab', title: 'nano-memory 融合 Mem0/Graphiti/Letta 六层记忆实战 (s01→s06)', path: 'courses/context-memory/labs/nano-memory/README.md', group: '四大新专题 0→1 递进实战', tags: 'nano-memory mem0 graphiti letta bitemporal lab' },
    { id: 'doc-memory-src', title: 'nano_memory.py 完整六层长期记忆引擎源码', path: 'courses/context-memory/labs/nano-memory/nano_memory.py', group: '四大新专题 0→1 可运行源码', tags: 'nano_memory.py source code s01 s06 python' },
    { id: 'doc-rlvr-lab', title: 'nano-rlvr 六层后训练与 GRPO 数据飞轮实战 (s01→s06)', path: 'courses/post-training/labs/nano-rlvr/README.md', group: '四大新专题 0→1 递进实战', tags: 'nano-rlvr rft dpo grpo rlvr reward hacking lab' },
    { id: 'doc-rlvr-src', title: 'nano_rlvr.py 完整六层后训练与 GRPO 源码', path: 'courses/post-training/labs/nano-rlvr/nano_rlvr.py', group: '四大新专题 0→1 可运行源码', tags: 'nano_rlvr.py source code s01 s06 python' },
    { id: 'doc-gui-lab', title: 'nano-gui-agent 六层 GUI 智能体感知与护栏实战 (s01→s06)', path: 'courses/computer-use/labs/nano-gui-agent/README.md', group: '四大新专题 0→1 递进实战', tags: 'nano-gui-agent som axtree safety takeover lab' },
    { id: 'doc-gui-src', title: 'nano_gui_agent.py 完整六层 GUI 智能体源码', path: 'courses/computer-use/labs/nano-gui-agent/nano_gui_agent.py', group: '五大新专题 0→1 可运行源码', tags: 'nano_gui_agent.py source code s01 s06 python' },
    { id: 'doc-voice-lab', title: 'nano-voice-agent 六层全双工语音与端侧推理实战 (s01→s06)', path: 'courses/voice-edge-ai/labs/nano-voice-agent/README.md', group: '五大新专题 0→1 递进实战', tags: 'nano-voice-agent webrtc vad barge-in mlx lab' },
    { id: 'doc-voice-src', title: 'nano_voice_agent.py 完整六层实时语音与端侧源码', path: 'courses/voice-edge-ai/labs/nano-voice-agent/nano_voice_agent.py', group: '五大新专题 0→1 可运行源码', tags: 'nano_voice_agent.py source code s01 s06 python' },
    { id: 'doc-harness-bench', title: '跨六大 nano-* 统一工程压力基准套件 (benchmark_all_nanos.py)', path: 'courses/harness/benchmark_all_nanos.py', group: 'Agent Harness 0→1 可运行源码', tags: 'benchmark stress test pi opencode cline codex goose openhands' },
    { id: 'doc-harness-hub', title: 'Agent Harness 七大开源产品大专题总纲', path: 'courses/harness/README.md', group: 'Agent Harness 大专题与递进实战', tags: 'harness hub pi opencode cline codex goose openhands dsh' },
    { id: 'doc-pi-lab', title: 'nano-pi 从 0 到 1 六层微内核实战指南 (s01→s06)', path: 'courses/pi/labs/nano-pi/README.md', group: 'Agent Harness 大专题与递进实战', tags: 'pi nano-pi dag jsonl reload rpc lab' },
    { id: 'doc-opencode-lab', title: 'nano-opencode 从 0 到 1 守护进程与容错编辑实战 (s01→s06)', path: 'courses/opencode/labs/nano-opencode/README.md', group: 'Agent Harness 大专题与递进实战', tags: 'opencode nano-opencode 9-stage edit sqlite acp lab' },
    { id: 'doc-cline-lab', title: 'nano-cline 从 0 到 1 双模型自愈与快照实战 (s01→s06)', path: 'courses/cline/labs/nano-cline/README.md', group: 'Agent Harness 大专题与递进实战', tags: 'cline nano-cline shadow git linter skills lab' },
    { id: 'doc-codex-lab', title: 'nano-codex 从 0 到 1 补丁协议与原生沙箱实战 (s01→s06)', path: 'courses/codex/labs/nano-codex/README.md', group: 'Agent Harness 大专题与递进实战', tags: 'codex nano-codex apply_patch seatbelt landlock guardian lab' },
    { id: 'doc-goose-lab', title: 'nano-goose 从 0 到 1 oi-kit 状态机与 Recipes 实战 (s01→s06)', path: 'courses/goose/labs/nano-goose/README.md', group: 'Agent Harness 大专题与递进实战', tags: 'goose nano-goose oi-kit mcp recipes lab' },
    { id: 'doc-openhands-lab', title: 'nano-openhands 从 0 到 1 CodeAct/ACI 与容器沙箱实战 (s01→s06)', path: 'courses/openhands/labs/nano-openhands/README.md', group: 'Agent Harness 大专题与递进实战', tags: 'openhands nano-openhands codeact aci condenser sandbox lab' },
    { id: 'doc-pi-src', title: 'nano_pi.py 完整六层可运行微内核源码', path: 'courses/pi/labs/nano-pi/nano_pi.py', group: 'Agent Harness 0→1 可运行源码', tags: 'nano_pi.py source code s01 s06 python' },
    { id: 'doc-opencode-src', title: 'nano_opencode.py 完整守护进程与九级容错源码', path: 'courses/opencode/labs/nano-opencode/nano_opencode.py', group: 'Agent Harness 0→1 可运行源码', tags: 'nano_opencode.py source code s01 s06 python' },
    { id: 'doc-cline-src', title: 'nano_cline.py 完整双模型自愈与时光机源码', path: 'courses/cline/labs/nano-cline/nano_cline.py', group: 'Agent Harness 0→1 可运行源码', tags: 'nano_cline.py source code s01 s06 python' },
    { id: 'doc-codex-src', title: 'nano_codex.py 完整补丁协议与原生沙箱源码', path: 'courses/codex/labs/nano-codex/nano_codex.py', group: 'Agent Harness 0→1 可运行源码', tags: 'nano_codex.py source code s01 s06 python' },
    { id: 'doc-goose-src', title: 'nano_goose.py 完整 oi-kit 状态机与 Recipes 源码', path: 'courses/goose/labs/nano-goose/nano_goose.py', group: 'Agent Harness 0→1 可运行源码', tags: 'nano_goose.py source code s01 s06 python' },
    { id: 'doc-openhands-src', title: 'nano_openhands.py 完整 CodeAct/ACI 与容器隔离源码', path: 'courses/openhands/labs/nano-openhands/nano_openhands.py', group: 'Agent Harness 0→1 可运行源码', tags: 'nano_openhands.py source code s01 s06 python' },
    { id: 'doc-dsh-eng', title: 'DSH 工程化进阶总纲（11–15）', path: 'courses/dsh/engineering-next.md', group: '深度讲义与研究笔记', tags: 'dsh engineering boundary observability eval' },
    { id: 'doc-dsh-arch', title: 'DSH 高级架构、框架比较与 Mini Harness（16–18）', path: 'courses/dsh/architecture-and-practice.md', group: '深度讲义与研究笔记', tags: 'dsh context multi-agent langgraph autogen crewai' },
    { id: 'doc-dsh-comp', title: 'Agent Framework 横向对比方法论', path: 'courses/dsh/comparisons/README.md', group: '深度讲义与研究笔记', tags: 'comparison langgraph autogen pydantic-ai' },
    { id: 'doc-dsh-lab', title: 'Mini Harness TypeScript 实战路线', path: 'courses/dsh/labs/README.md', group: '深度讲义与研究笔记', tags: 'mini harness lab typescript' },
    { id: 'doc-kb-lab', title: 'Knowledge Systems 混合检索与 ACL 评测实验', path: 'courses/knowledge-base/labs/hybrid-rag-eval/README.md', group: '深度讲义与研究笔记', tags: 'rag hybrid bm25 rrf acl eval lab' },
    { id: 'doc-ap-lab', title: 'Agent Platforms 最小 MCP Server 与沙箱实验', path: 'courses/agent-platforms/labs/minimal-mcp-server/README.md', group: '深度讲义与研究笔记', tags: 'mcp jsonrpc sandbox ssrf lab' },
    { id: 'doc-md-lab', title: 'DeepSeek Flash 算卡器与 vLLM/SGLang 部署套件', path: 'courses/model-deployment/labs/flash-deploy-kit/README.md', group: '深度讲义与研究笔记', tags: 'deepseek flash vllm sglang pd vram lab' },
    { id: 'doc-dsh-src', title: 'DSH 源码深度分析与证据索引', path: 'docs/dsh-source-analysis.md', group: '深度讲义与研究笔记', tags: 'source analysis evidence' },
    { id: 'doc-dsh-ev', title: 'DSH 源码证据清单（Commit 与路径索引）', path: 'docs/dsh-source-evidence.md', group: '深度讲义与研究笔记', tags: 'source evidence commit path' },
    { id: 'doc-dsh-tool', title: 'DSH Tool Registry 与 Loader 源码解析', path: 'docs/dsh-tool-registry-loader.md', group: '深度讲义与研究笔记', tags: 'tool registry loader scope dsh' },
    { id: 'doc-dsh-ctx', title: 'DSH Prompt Assembly 与 Context Admission 解析', path: 'docs/dsh-prompt-context-admission.md', group: '深度讲义与研究笔记', tags: 'prompt assembly context admission kv cache' },
    { id: 'doc-dsh-road', title: 'DSH 深度研究路线（19–22）', path: 'docs/dsh-deep-dive-roadmap.md', group: '深度讲义与研究笔记', tags: 'roadmap concurrency durability protocol' },
    { id: 'doc-kb-ap-ev', title: 'WeKnora 与开源智能体平台源码核验基线', path: 'docs/weknora-and-platforms-evidence.md', group: '深度讲义与研究笔记', tags: 'weknora coze dify langgraph fastgpt commit source evidence' },
    { id: 'doc-fn-map', title: 'AI Foundations 知识映射表', path: 'docs/ai-foundations-map.md', group: '深度讲义与研究笔记', tags: 'foundations mapping' }
  ]
};
