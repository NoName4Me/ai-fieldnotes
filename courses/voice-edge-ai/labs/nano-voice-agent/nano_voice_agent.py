#!/usr/bin/env python3
"""
nano-voice-agent: Zero-dependency progressive 0->1 Full-Duplex Voice & Edge AI Engine
(s01 500ms Latency Budget -> s02 Semantic Turn Detection -> s03 Barge-In & Transcript Rollback ->
 s04 Streaming Clause TTS & Cleaner -> s05 Edge Bandwidth Physics -> s06 Stack Router).
"""
from __future__ import annotations

import argparse
import re


# === Stage s01: End-to-End Voice Latency Budget Ledger ===
def compute_voice_latency_budget(
    vad_ms: int,
    stt_ms: int,
    llm_ttft_ms: int,
    tts_ttfb_ms: int,
    net_ms: int = 40,
) -> dict:
    total = vad_ms + stt_ms + llm_ttft_ms + tts_ttfb_ms + net_ms
    grade = "EXCELLENT" if total <= 650 else ("ACCEPTABLE" if total <= 1000 else "TOO_SLOW")
    return {"total_ms": total, "grade": grade}


# === Stage s02: Hybrid Acoustic + Semantic Turn Detector ===
class SemanticTurnDetector:
    INCOMPLETE_TAILS = ("因为", "但是", "然后", "订单号是", "号码是", "because", "and", "so", "my order is")

    def recommended_wait_ms(self, transcript: str) -> int:
        clean = transcript.strip().lower()
        if not clean:
            return 800
        if clean.endswith(("…", ",", "，")) or any(clean.endswith(t) for t in self.INCOMPLETE_TAILS):
            return 1400
        return 250


# === Stage s03: Full-Duplex Barge-In & Committed Transcript Rollback ===
class BargeInSession:
    def __init__(self):
        self.history: list[dict] = []
        self.audio_queue: list[str] = []

    def start_assistant_reply(self, clauses: list[str]) -> None:
        self.audio_queue = list(clauses)

    def interrupt(self, spoken_clauses: int) -> dict:
        spoken = self.audio_queue[:spoken_clauses]
        dropped = self.audio_queue[spoken_clauses:]
        self.audio_queue.clear()
        committed = " ".join(spoken).strip()
        if dropped:
            committed = f"{committed} [interrupted]".strip()
        self.history.append({"role": "assistant", "content": committed})
        return {"committed": committed, "dropped_clauses": len(dropped), "buffer_cleared": len(self.audio_queue) == 0}


# === Stage s04: Markdown Cleaner & Streaming TTS Clause Chunker ===
def chunk_streaming_sentences(raw_text: str) -> list[str]:
    no_md = re.sub(r"[#*`]+", "", raw_text)
    no_url = re.sub(r"https?://\S+", "链接已发至屏幕", no_md)
    parts = re.split(r"(?<=[。！？!?，,])", no_url)
    return [p.strip() for p in parts if p.strip()]


# === Stage s05: Edge Unified-Memory Bandwidth Physics (Apple MLX / llama.cpp) ===
def estimate_edge_bandwidth_tps(mem_bw_gbs: float, active_params_b: float, quant_bits: int = 4) -> dict:
    weight_gb = round(active_params_b * (quant_bits / 8.0) * 1.12, 2)
    tps = round((mem_bw_gbs * 0.72) / max(0.2, weight_gb), 1)
    return {"weight_gb": weight_gb, "est_tps": tps, "realtime_voice_ready": tps >= 25.0}


# === Stage s06: Voice & Edge Open-Source Stack Router ===
def select_voice_edge_stack(scenario: str) -> str:
    routes = {
        "prod_webrtc_phone": "LiveKit Agents (WebRTC SFU + SIP + Turn Detector)",
        "custom_pipeline": "Pipecat (Composable Frame Processors)",
        "apple_edge_local": "Apple MLX (mlx-lm + local Whisper/TTS)",
        "cross_platform_edge": "llama.cpp (GGUF unified local runtime)",
    }
    if scenario not in routes:
        raise ValueError(f"Unknown scenario: {scenario}")
    return routes[scenario]


def run_stage_demo(stage: str = "all") -> None:
    if stage in ("s01", "all"):
        print("[s01] Voice latency budget:", compute_voice_latency_budget(250, 110, 170, 95))
    if stage in ("s02", "all"):
        td = SemanticTurnDetector()
        print("[s02] Wait ms (complete vs incomplete):", td.recommended_wait_ms("帮我查一下余额"), "|", td.recommended_wait_ms("我的订单号是"))
    if stage in ("s03", "all"):
        sess = BargeInSession()
        sess.start_assistant_reply(["为您查到三趟航班，", "第一趟早八点直飞，", "第二趟下午两点。"])
        print("[s03] Barge-in rollback:", sess.interrupt(spoken_clauses=1))
    if stage in ("s04", "all"):
        print("[s04] Streaming TTS chunks:", chunk_streaming_sentences("**好的**，请看 https://demo.example 详情！"))
    if stage in ("s05", "all"):
        print("[s05] M4 Max 8B 4-bit edge speed:", estimate_edge_bandwidth_tps(546, 8, 4))
    if stage in ("s06", "all"):
        print("[s06] Stack route:", select_voice_edge_stack("prod_webrtc_phone"))


if __name__ == "__main__":
    p = argparse.ArgumentParser(description="nano-voice-agent progressive stage runner")
    p.add_argument("--stage", choices=["s01", "s02", "s03", "s04", "s05", "s06", "all"], default="all")
    run_stage_demo(p.parse_args().stage)
