# nano-openhands：从 0 到 1 递进复刻 OpenHands 事件流、ACI 语法拒写门禁与摊销压缩（`s01 → s06`）

配套课程：[01-G · OpenHands 事件流总线与重容器沙箱](../../index.html) · 上游参考：[OpenHands/OpenHands](https://github.com/OpenHands/OpenHands) & [SWE-agent](https://github.com/swe-agent/swe-agent)

本实验使用 **零外部依赖 Python 3 标准库** 完整复刻 OpenHands（及 V1 `software-agent-sdk`）的六层核心机制：

| 阶段 | 对应课程章节 | 本层点亮的核心机制 | 关键类 / 函数 |
| --- | --- | --- | --- |
| `s01` | 第 01 章 | `(ActionEvent, ObservationEvent)` 严格对偶流 + V1 单向事件回调会话 | `ActionEvent`, `ObservationEvent`, `OpenHandsConversation` |
| `s02` | 第 02 章 | 持久态 `CodeAct` Python 内核 + **SWE-agent ACI 语法门禁编辑器**（写坏语法直接拒写回滚！） | `StatefulPythonKernel`, `aci_edit_with_ast_gate()` |
| `s03` | 第 03 章 | 单调追加 `EventStore` 审计恢复与带奖励信号（Reward）的微调轨迹导出 | `EventStore.export_rl_trajectory()` |
| `s04` | 第 04 章 | 控制面与无密钥沙箱环境隔离（`CredentialFreeSandbox`）+ `SecurityAnalyzer` 风险确认门禁 | `CredentialFreeSandbox`, `SecurityAnalyzer` |
| `s05` | 第 05 章 | 锁住头部目标 + 批量摊销折叠中段 + 保留高清尾部的三明治 `AmortizedCondenser` | `AmortizedCondenser` |
| `s06` | 第 06 章 | 共享沙箱磁盘但隔离上下文窗口的专家子智能体委派（`AgentDelegation`） | `OpenHandsConversation.delegate_specialist()` |

## 快速运行

```bash
python3 -m unittest discover -s courses/openhands/labs/nano-openhands -v
python3 courses/openhands/labs/nano-openhands/nano_openhands.py
```
