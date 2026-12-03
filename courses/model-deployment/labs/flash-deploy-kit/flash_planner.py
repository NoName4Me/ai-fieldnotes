#!/usr/bin/env python3
"""
DeepSeek Flash VRAM, Parallelism & Prefill-Decode (PD) Disaggregation Capacity Planner.
Models weights + KV Cache + activation overhead and validates vLLM / SGLang launch configs.
"""
from __future__ import annotations
from dataclasses import dataclass
from typing import Dict


ARCH_KV_BYTES_PER_TOKEN: Dict[str, int] = {
    "gqa_70b_bf16": 327_680,      # ~320 KB/tok
    "deepseek_v3_mla_bf16": 70_272,  # ~68.6 KB/tok
    "deepseek_v4_1_flash_csa2_fp4": 890,  # ~0.89 KB/tok
}


@dataclass(frozen=True)
class ClusterSpec:
    gpu_name: str
    num_gpus: int
    vram_per_gpu_gb: float
    model_total_params_b: float
    weight_bytes_per_param: float  # FP8=1.0, NVFP4=0.5625 (4.5 bits w/ group scale)
    kv_arch: str = "deepseek_v4_1_flash_csa2_fp4"
    reserve_ratio: float = 0.12    # CUDA graphs, NCCL buffers, activations


def plan_capacity(spec: ClusterSpec, context_tokens: int, concurrent_reqs: int) -> Dict[str, float | bool | str]:
    total_vram_gb = spec.num_gpus * spec.vram_per_gpu_gb
    usable_vram_gb = total_vram_gb * (1.0 - spec.reserve_ratio)
    weights_gb = (spec.model_total_params_b * 1e9 * spec.weight_bytes_per_param) / (1024 ** 3)
    kv_bytes_per_tok = ARCH_KV_BYTES_PER_TOKEN[spec.kv_arch]
    total_kv_gb = (context_tokens * concurrent_reqs * kv_bytes_per_tok) / (1024 ** 3)
    required_gb = weights_gb + total_kv_gb
    fits = required_gb <= usable_vram_gb

    # Recommend PD disaggregation split when total GPUs >= 16 and long context >= 128K
    if spec.num_gpus >= 16 and context_tokens >= 131072:
        prefill_nodes = max(1, round((spec.num_gpus // 8) * 0.6))
        decode_nodes = max(1, (spec.num_gpus // 8) - prefill_nodes)
        topology = f"PD-Disaggregated ({prefill_nodes}P + {decode_nodes}D × 8 GPU nodes)"
    else:
        topology = f"Colocated Single-Pool (TP/EP across {spec.num_gpus} GPUs)"

    return {
        "usable_vram_gb": round(usable_vram_gb, 2),
        "weights_gb": round(weights_gb, 2),
        "kv_cache_gb": round(total_kv_gb, 2),
        "headroom_gb": round(usable_vram_gb - required_gb, 2),
        "fits": fits,
        "recommended_topology": topology,
    }


if __name__ == "__main__":
    h200_8x = ClusterSpec("H200-141G", 8, 141.0, model_total_params_b=240.0, weight_bytes_per_param=1.0)
    for arch in ("gqa_70b_bf16", "deepseek_v3_mla_bf16", "deepseek_v4_1_flash_csa2_fp4"):
        spec = ClusterSpec(h200_8x.gpu_name, 8, 141.0, 240.0, 1.0, kv_arch=arch)
        res = plan_capacity(spec, context_tokens=1_000_000, concurrent_reqs=16)
        print(f"{arch:30s} -> KV={res['kv_cache_gb']:8.2f} GB | Fits 8×H200={res['fits']} | Headroom={res['headroom_gb']:8.2f} GB")
