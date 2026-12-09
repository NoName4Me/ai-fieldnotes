#!/usr/bin/env python3
"""
nano-pretrain: Zero-dependency Python 3 simulator for Track 12
(Pretraining Scaling Laws, 3D Parallelism, FP8/Recompute/CP, Fault Tolerance,
ViT/DiT/Flow Matching, and Pretraining Stack Selection).
"""
from __future__ import annotations

import argparse
import dataclasses
import math
from typing import Dict, List


# ==============================================================================
# s01: Scaling Laws (Chinchilla) & Tokenizer Compression Tax
# ==============================================================================
class ScalingAndTokenizerSim:
    @staticmethod
    def chinchilla_optimal(compute_flops: float) -> Dict[str, float]:
        """Chinchilla compute-optimal rule: C ~ 6 * N * D, D ~ 20 * N => N = sqrt(C / 120)."""
        n_params = math.sqrt(compute_flops / 120.0)
        d_tokens = 20.0 * n_params
        return {
            "compute_flops": compute_flops,
            "optimal_params_b": n_params / 1e9,
            "optimal_tokens_t": d_tokens / 1e12,
            "tokens_per_param": d_tokens / n_params,
        }

    @staticmethod
    def tokenizer_tax(bytes_en: int, tokens_en: int, bytes_zh: int, tokens_zh: int) -> Dict[str, float]:
        bpt_en = bytes_en / max(1, tokens_en)
        bpt_zh = bytes_zh / max(1, tokens_zh)
        # Higher bytes/token = better compression; lower = more tokens per byte = higher attention cost
        relative_token_tax = bpt_en / max(1e-9, bpt_zh)
        return {
            "en_bytes_per_token": round(bpt_en, 3),
            "zh_bytes_per_token": round(bpt_zh, 3),
            "zh_relative_sequence_tax": round(relative_token_tax, 3),
        }


# ==============================================================================
# s02: 3D Parallelism (DP/ZeRO + Megatron TP + 1F1B PP)
# ==============================================================================
@dataclasses.dataclass
class Cluster3DConfig:
    params_b: float
    dp: int
    tp: int
    pp: int
    microbatches: int
    zero_stage: int  # 0, 1, 2, 3


class Parallelism3DSim:
    @staticmethod
    def analyze(cfg: Cluster3DConfig) -> Dict[str, float]:
        # Standard mixed-precision AdamW bytes per param:
        # 2B bf16 weights + 2B bf16 grads + 12B fp32 optimizer states (fp32 weight + m + v) = 16B
        total_params = cfg.params_b * 1e9
        shard_tp_pp = max(1, cfg.tp * cfg.pp)
        base_w = 2.0 * total_params / shard_tp_pp
        base_g = 2.0 * total_params / shard_tp_pp
        base_opt = 12.0 * total_params / shard_tp_pp

        if cfg.zero_stage == 0:
            w, g, opt = base_w, base_g, base_opt
        elif cfg.zero_stage == 1:
            w, g, opt = base_w, base_g, base_opt / cfg.dp
        elif cfg.zero_stage == 2:
            w, g, opt = base_w, base_g / cfg.dp, base_opt / cfg.dp
        else:  # ZeRO-3 / FSDP
            w, g, opt = base_w / cfg.dp, base_g / cfg.dp, base_opt / cfg.dp

        mem_gb = (w + g + opt) / (1024 ** 3)
        # 1F1B pipeline bubble fraction = (pp - 1) / (microbatches + pp - 1)
        bubble_ratio = (cfg.pp - 1) / max(1, cfg.microbatches + cfg.pp - 1) if cfg.pp > 1 else 0.0
        # TP requires 2 AllReduces per Transformer layer (fwd + bwd) in activation space
        tp_allreduce_per_layer = 2 if cfg.tp > 1 else 0
        return {
            "total_gpus": cfg.dp * cfg.tp * cfg.pp,
            "static_mem_per_gpu_gb": round(mem_gb, 2),
            "pp_bubble_ratio": round(bubble_ratio, 4),
            "tp_allreduce_per_layer": tp_allreduce_per_layer,
        }


# ==============================================================================
# s03: Mixed Precision, Selective Recompute & Context Parallel (Ring Attention)
# ==============================================================================
class MemoryActivationSim:
    @staticmethod
    def activation_mem_gb(
        layers: int,
        seq_len: int,
        batch_micro: int,
        hidden_dim: int,
        tp: int = 1,
        cp: int = 1,
        recompute_mode: str = "none",  # "none" | "selective" | "full"
    ) -> Dict[str, float]:
        # Approximate Transformer activation footprint per layer (bytes) with sequence parallel / CP
        # Full: ~34 * b * s * h (with attention score matrix); Selective checkpoints attn scores (~10 * b * s * h); Full recompute (~2 * b * s * h)
        eff_seq = seq_len / max(1, tp * cp)
        if recompute_mode == "full":
            factor = 2.0
            recompute_overhead = 0.33
        elif recompute_mode == "selective":
            factor = 10.0
            recompute_overhead = 0.08
        else:
            factor = 34.0
            recompute_overhead = 0.0

        bytes_total = layers * factor * batch_micro * eff_seq * hidden_dim
        return {
            "activation_mem_gb": round(bytes_total / (1024 ** 3), 2),
            "recompute_flop_overhead": recompute_overhead,
            "effective_seq_per_gpu": int(eff_seq),
        }


# ==============================================================================
# s04: Cluster Fault Tolerance, Async Checkpointing & Goodput
# ==============================================================================
class StabilityFaultSim:
    @staticmethod
    def effective_goodput(
        num_gpus: int,
        mtbf_hours_per_gpu: float,
        ckpt_interval_min: float,
        ckpt_sync_stall_min: float,
        restart_recovery_min: float,
        async_ckpt: bool = False,
    ) -> Dict[str, float]:
        # Cluster MTBF scales inversely with GPU count
        cluster_mtbf_min = (mtbf_hours_per_gpu * 60.0) / max(1, num_gpus)
        # Expected wasted progress on failure = half of checkpoint interval
        expected_rollback_min = 0.5 * ckpt_interval_min
        stall_per_ckpt = 0.0 if async_ckpt else ckpt_sync_stall_min
        ckpts_per_cycle = cluster_mtbf_min / max(1e-6, ckpt_interval_min)
        total_ckpt_stall_min = ckpts_per_cycle * stall_per_ckpt
        useful_min = max(0.0, cluster_mtbf_min - total_ckpt_stall_min - expected_rollback_min)
        total_cycle_min = cluster_mtbf_min + restart_recovery_min
        goodput = useful_min / max(1e-6, total_cycle_min)
        return {
            "cluster_mtbf_min": round(cluster_mtbf_min, 1),
            "goodput_ratio": round(goodput, 4),
            "async_ckpt": async_ckpt,
        }


# ==============================================================================
# s05: ViT Patchify, DiT & Flow Matching Generation
# ==============================================================================
class DiTAndMultimodalSim:
    @staticmethod
    def patchify_tokens(height: int, width: int, patch_size: int, frames: int = 1, temporal_stride: int = 1) -> int:
        spatial = (height // patch_size) * (width // patch_size)
        temporal = max(1, frames // max(1, temporal_stride))
        return spatial * temporal

    @staticmethod
    def flow_matching_step(x0: List[float], x1: List[float], t: float) -> Dict[str, List[float]]:
        """Rectified Flow / Flow Matching straight-line interpolation: x_t = (1-t)*x0 + t*x1, target v = x1 - x0."""
        xt = [round((1.0 - t) * a + t * b, 6) for a, b in zip(x0, x1)]
        target_v = [round(b - a, 6) for a, b in zip(x0, x1)]
        return {"xt": xt, "target_velocity": target_v}


# ==============================================================================
# s06: Pretraining Framework Router
# ==============================================================================
class PretrainStackSelector:
    @staticmethod
    def recommend(num_gpus: int, model_params_b: float, need_multimodal_dit: bool, prefer_pytorch_native: bool) -> Dict[str, str]:
        if prefer_pytorch_native and num_gpus <= 512:
            return {
                "stack": "PyTorch TorchTitan (FSDP2 + TP + Async Checkpoint)",
                "reason": "Clean PyTorch-native composability with minimal wrapper overhead under 512 GPUs.",
            }
        if num_gpus >= 1024 or model_params_b >= 70:
            return {
                "stack": "Megatron-Core (3D Parallel + FP8 TransformerEngine + CP)",
                "reason": "Battle-tested 3D/CP parallelism and FP8 kernels for >=70B or >=1k GPU clusters.",
            }
        if need_multimodal_dit:
            return {
                "stack": "PyTorch FSDP2 / Megatron-Energon Multimodal Pipeline",
                "reason": "Flexible dynamic sequence packing across interleaved image/video/text tokens.",
            }
        return {
            "stack": "DeepSpeed ZeRO-2/3 + FlashAttention-2",
            "reason": "Quick memory sharding setup for medium-scale dense or continual pretraining.",
        }


# ==============================================================================
# CLI Stage Runners
# ==============================================================================
def run_s01() -> None:
    print("=== s01: Scaling Laws (Chinchilla) & Tokenizer Compression ===")
    opt = ScalingAndTokenizerSim.chinchilla_optimal(1e24)  # 10^24 FLOPs
    tax = ScalingAndTokenizerSim.tokenizer_tax(bytes_en=4000, tokens_en=1000, bytes_zh=3000, tokens_zh=1500)
    print(f"1e24 FLOPs Optimal -> N={opt['optimal_params_b']:.1f}B, D={opt['optimal_tokens_t']:.2f}T tokens (D/N={opt['tokens_per_param']:.1f})")
    print(f"Tokenizer Tax      -> EN={tax['en_bytes_per_token']} B/tok, ZH={tax['zh_bytes_per_token']} B/tok (ZH seq tax={tax['zh_relative_sequence_tax']}x)")


def run_s02() -> None:
    print("=== s02: 3D Parallelism (DP/ZeRO + TP + 1F1B PP) ===")
    for z in (0, 1, 3):
        res = Parallelism3DSim.analyze(Cluster3DConfig(params_b=70, dp=8, tp=8, pp=4, microbatches=32, zero_stage=z))
        print(f"ZeRO-{z} (GPUs={res['total_gpus']}) -> static_mem={res['static_mem_per_gpu_gb']} GB/GPU, pp_bubble={res['pp_bubble_ratio']*100:.2f}%")


def run_s03() -> None:
    print("=== s03: Selective Recompute & Context Parallelism ===")
    for mode in ("none", "selective", "full"):
        res = MemoryActivationSim.activation_mem_gb(layers=80, seq_len=131072, batch_micro=1, hidden_dim=8192, tp=8, cp=4, recompute_mode=mode)
        print(f"Recompute={mode:<9} -> act_mem={res['activation_mem_gb']:>6.2f} GB/GPU, eff_seq={res['effective_seq_per_gpu']}, flop_overhead={res['recompute_flop_overhead']*100:.0f}%")


def run_s04() -> None:
    print("=== s04: 4096-GPU Cluster Goodput & Async Checkpointing ===")
    sync_g = StabilityFaultSim.effective_goodput(4096, mtbf_hours_per_gpu=2000, ckpt_interval_min=30, ckpt_sync_stall_min=4.0, restart_recovery_min=8.0, async_ckpt=False)
    async_g = StabilityFaultSim.effective_goodput(4096, mtbf_hours_per_gpu=2000, ckpt_interval_min=30, ckpt_sync_stall_min=4.0, restart_recovery_min=8.0, async_ckpt=True)
    print(f"Cluster MTBF={sync_g['cluster_mtbf_min']} min | Sync Ckpt Goodput={sync_g['goodput_ratio']*100:.1f}% vs Async Ckpt Goodput={async_g['goodput_ratio']*100:.1f}%")


def run_s05() -> None:
    print("=== s05: ViT Patchify & Flow Matching Velocity ===")
    img_toks = DiTAndMultimodalSim.patchify_tokens(1024, 1024, patch_size=16)
    vid_toks = DiTAndMultimodalSim.patchify_tokens(512, 512, patch_size=16, frames=64, temporal_stride=4)
    fm = DiTAndMultimodalSim.flow_matching_step([0.0, 1.0], [2.0, -1.0], t=0.5)
    print(f"1024x1024 image tokens={img_toks}, 64-frame video tokens={vid_toks}")
    print(f"Flow Matching t=0.5 -> xt={fm['xt']}, target_v={fm['target_velocity']}")


def run_s06() -> None:
    print("=== s06: Pretraining Framework Router ===")
    rec = PretrainStackSelector.recommend(num_gpus=2048, model_params_b=70, need_multimodal_dit=False, prefer_pytorch_native=False)
    print(f"Recommended: {rec['stack']} ({rec['reason']})")


STAGES = {"s01": run_s01, "s02": run_s02, "s03": run_s03, "s04": run_s04, "s05": run_s05, "s06": run_s06}


def main() -> int:
    parser = argparse.ArgumentParser(description="nano-pretrain simulator (s01-s06)")
    parser.add_argument("--stage", default="all", choices=[*STAGES.keys(), "all"])
    args = parser.parse_args()
    if args.stage == "all":
        for fn in STAGES.values():
            fn()
    else:
        STAGES[args.stage]()
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
