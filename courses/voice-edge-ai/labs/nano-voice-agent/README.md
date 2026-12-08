# nano-voice-agent：从 0 到 1 递进构建全双工实时语音与端侧多模态引擎（`s01 → s06`）

配套课程：[Track 09 · 实时语音与端侧多模态智能体](../../index.html)

| 阶段 | 核心机制 | 关键符号 |
| --- | --- | --- |
| `s01` | 500ms 端到端语音延迟预算账本（WebRTC + VAD + STT + LLM + TTS） | `compute_voice_latency_budget()` |
| `s02` | 声学 + 语义混合轮次检测器（动态防抢话耐心窗口） | `SemanticTurnDetector` |
| `s03` | 全双工打断（Barge-In）与已播报文本精确状态回滚 | `BargeInSession` |
| `s04` | Markdown 语音清洗与句首流式 TTS 分句切分器 | `chunk_streaming_sentences()` |
| `s05` | 端侧统一内存带宽物理吞吐精算（Apple MLX / llama.cpp） | `estimate_edge_bandwidth_tps()` |
| `s06` | LiveKit Agents / Pipecat / MLX / llama.cpp 场景路由器 | `select_voice_edge_stack()` |

```bash
python3 -m unittest discover -s courses/voice-edge-ai/labs/nano-voice-agent -v
python3 courses/voice-edge-ai/labs/nano-voice-agent/nano_voice_agent.py --stage all
```
