# nano-rlvr：从 0 到 1 递进构建后训练与 Agent RL 数据飞轮引擎（`s01 → s06`）

配套课程：[Track 07 · 开源模型后训练与 Agent RL 数据飞轮](../../index.html)

| 阶段 | 核心机制 | 关键符号 |
| --- | --- | --- |
| `s01` | 轨迹拒绝采样（RFT）与评测集防污染去重 | `rejection_sample()` |
| `s02` | Full / LoRA / QLoRA 显存精算与 Assistant-Only Loss Mask | `estimate_vram_gb()`, `build_assistant_loss_mask()` |
| `s03` | DPO 与长度归一化 SimPO 偏好对齐损失 | `dpo_loss()`, `simpo_loss()` |
| `s04` | 无 Critic 的 GRPO 组内相对优势与 PPO-Clip 目标函数 | `grpo_advantages()`, `grpo_clipped_objective()` |
| `s05` | 多轮 Agentic RL 反 Reward Hacking 补丁审校器 | `audit_reward_hacking()` |
| `s06` | Unsloth / TRL / OpenRLHF / verl 算力栈路由器 | `select_training_stack()` |

```bash
python3 -m unittest discover -s courses/post-training/labs/nano-rlvr -v
python3 courses/post-training/labs/nano-rlvr/nano_rlvr.py --stage all
```
