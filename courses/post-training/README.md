# 07 · 开源模型后训练与 Agent RL 数据飞轮

> Filter Trajectories. Verify Rewards. Compound Intelligence.

打通专属领域模型从数据飞轮到强化学习的全栈后训练工程：覆盖线上轨迹拒绝采样（RFT）、高质量 SFT 与 LoRA/QLoRA 显存预算、DPO/SimPO 偏好对齐、可验证奖励强化学习（RLVR）与无 Critic 的 GRPO 组内相对优势、多轮 Agentic RL 防 Reward Hacking，以及 verl / OpenRLHF / TRL / Unsloth 生态横评，配套 nano-rlvr 实战。

## 代表开源生态与参考基线

- 参考生态：verl (`volcengine/verl`), OpenRLHF (`OpenRLHF/OpenRLHF`), HuggingFace TRL (`huggingface/trl`), Unsloth (`unslothai/unsloth`)
- 配套从 0 到 1 可运行微缩实战：[`labs/nano-rlvr/`](labs/nano-rlvr/README.md)

## 章节目录（00 — 07）

- [00 · 后训练工程全景：什么时候该微调，为什么“SFT 冷启动 + RLVR”成为现代范式](chapters/00-post-training-overview.html) — 建立现代大模型后训练三阶段全景，明确业务何时该停留在 Prompt/RAG，何时启动小模型蒸馏与 RLVR。
- [01 · s01 · 拒绝采样微调（RFT）：从海量探索轨迹中洗出 99% 纯度的黄金训练集](chapters/01-trajectory-rejection-sampling.html) — 掌握拒绝采样（Rejection Sampling Fine-Tuning）管线，实现结果校验、冗余剪枝与防测试集污染检测。
- [02 · s02 · 高质量 SFT 与 LoRA / QLoRA：显存解剖、Loss Masking 与防过拟合](chapters/02-sft-lora-qlora-vram.html) — 量化权重、梯度、AdamW 优化器状态与激活值四大显存块，掌握多轮 Agent 轨迹的精确 Loss Masking 原则。
- [03 · s03 · 偏好对齐（DPO / SimPO）：告别独立 Reward Model 的成对边界拉大](chapters/03-dpo-simpo-alignment.html) — 透彻理解 DPO 的隐式奖励推导与 $\beta$ 温度系数含义，以及 SimPO 如何通过长度归一化彻底根治“越训越啰嗦”。
- [04 · s04 · 可验证奖励强化学习（RLVR）与 GRPO：为什么扔掉 Critic 模型引爆了推理革命](chapters/04-rlvr-and-grpo-math.html) — 推导 GRPO 组内相对优势公式与 PPO-Clip 目标函数，理解零方差组（全对或全错）梯度消失的工程对策（Dynamic Sampling / DAPO）。
- [05 · s05 · 多轮 Agentic RL：异步沙箱 Rollout 与彻底封堵 Reward Hacking 漏洞](chapters/05-agentic-rl-reward-hacking.html) — 攻克多轮 Agentic RL 的两大核心工程难题：环境吞吐瓶颈与模型篡改测试/刷分的 Reward Hacking 漏洞。
- [06 · s06 · 开源后训练框架源码横评：verl (HybridFlow) / OpenRLHF / TRL / Unsloth](chapters/06-post-training-frameworks.html) — 深入比较四大开源后训练框架在 Rollout 引擎耦合、显存复用与多轮 Agentic RL 支持上的核心差异。
- [07 · 从 0 到 1 复刻 nano-rlvr：六层后训练与 GRPO 数据飞轮全栈闭环](chapters/07-nano-rlvr-capstone.html) — 在本机零 GPU 环境跑通 nano-rlvr 全部六层数学与数据飞轮引擎，彻底吃透现代后训练底层逻辑。

## 本地运行配套实战与单元测试

```bash
python3 -m unittest discover -s courses/post-training/labs/nano-rlvr -v
python3 courses/post-training/labs/nano-rlvr/nano_rlvr.py --stage all
```
