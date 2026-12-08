# 09 · 实时语音与端侧多模态智能体

> Budget Every Millisecond. Detect Real Turns. Roll Back on Barge-In.

打通文本与 GUI 之外的第三大交互模态：深入拆解 WebRTC 传输与 500ms 延迟预算、VAD 与语义轮次检测、全双工打断（Barge-In）与未播报文本状态回滚、流式句首 TTS 切分、Apple Silicon MLX 与 llama.cpp 端侧本地推理，以及 LiveKit / Pipecat 生态横评，配套 nano-voice-agent 实战。

## 代表开源生态与参考基线

- 参考生态：LiveKit Agents (`livekit/agents`), Pipecat (`pipecat-ai/pipecat`), Apple MLX (`ml-explore/mlx-lm`), llama.cpp (`ggml-org/llama.cpp`)
- 配套从 0 到 1 可运行微缩实战：[`labs/nano-voice-agent/`](labs/nano-voice-agent/README.md)

## 章节目录（00 — 07）

- [00 · 500ms 生死线：级联语音流水线 vs 原生 Speech-to-Speech 全景](chapters/00-voice-edge-overview.html) — 建立实时语音与端侧 AI 的完整工程坐标系，厘清级联架构在工具调用可控性上的优势与原生音频在情感韵律上的突破。
- [01 · s01 · WebRTC 实时传输与 500ms 端到端语音延迟预算精算](chapters/01-webrtc-and-latency-budget.html) — 剖析 WebRTC vs WebSocket 在弱网丢包下的本质差异，精准拆解语音交互全链路延迟账本。
- [02 · s02 · VAD 语音端点检测与语义轮次切分：告别粗暴抢话与漫长冷场](chapters/02-vad-and-semantic-turn-detection.html) — 对比纯声学 VAD 阈值与语义端点检测（Semantic Endpointing）的工程效果，实现动态停顿耐心策略。
- [03 · s03 · 全双工打断（Barge-In）：瞬时清队列与“已播报文本”精确状态回滚](chapters/03-barge-in-and-state-rollback.html) — 实现原子级全双工打断控制环，彻底解决“AI 以为自己说完了，其实用户根本没听见”的记忆错位问题。
- [04 · s04 · 句首流式 TTS 切分、文本规范化与异步工具调用的自然过渡](chapters/04-streaming-tts-and-tool-fillers.html) — 掌握流式 TTS 分句策略、语音口语化清洗（去除 Markdown 符号）与长耗时工具的异步衔接设计。
- [05 · s05 · 端侧与本地多模态推理：Apple Silicon MLX、内存带宽天花板与端云协同](chapters/05-edge-inference-mlx-llamacpp.html) — 深入拆解 Apple MLX 与 llama.cpp 的端侧推理物理公式，量化模型参数、量化位宽与统一内存带宽之间的硬关系。
- [06 · s06 · 生态源码横评：LiveKit Agents / Pipecat / Apple MLX / llama.cpp](chapters/06-voice-edge-landscape.html) — 深度对比四大语音与端侧开源引擎的工程优势与互补关系。
- [07 · 从 0 到 1 复刻 nano-voice-agent：六层全双工语音与端侧智能体闭环](chapters/07-nano-voice-agent-capstone.html) — 在本机一键跑通 nano-voice-agent 全部六层核心机制与单元测试，完成全站 10 大工程域全栈闭环。

## 本地运行配套实战与单元测试

```bash
python3 -m unittest discover -s courses/voice-edge-ai/labs/nano-voice-agent -v
python3 courses/voice-edge-ai/labs/nano-voice-agent/nano_voice_agent.py --stage all
```
