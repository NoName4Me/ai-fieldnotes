#!/usr/bin/env python3
"""
nano-rlvr: Zero-dependency progressive 0->1 Post-Training & Agentic RLVR Engine
(s01 Rejection Sampling -> s02 VRAM & Assistant Loss Mask -> s03 DPO/SimPO ->
 s04 GRPO Group Advantages & Clipping -> s05 Anti-Reward-Hacking -> s06 Stack Selector).
"""
from __future__ import annotations

import argparse
import math


# === Stage s01: Rejection Sampling (RFT) & Decontamination ===
def rejection_sample(
    trajectories: list[dict],
    max_steps: int = 8,
    eval_prompts: set[str] | None = None,
) -> list[dict]:
    blocked = eval_prompts or set()
    best: dict[str, dict] = {}
    for t in trajectories:
        pid = t["prompt_id"]
        if pid in blocked or not t.get("verified") or t.get("steps", 999) > max_steps:
            continue
        if pid not in best or t["steps"] < best[pid]["steps"]:
            best[pid] = t
    return list(best.values())


# === Stage s02: Training VRAM Estimator & Assistant-Only Loss Mask ===
def estimate_vram_gb(params_b: float, mode: str = "qlora_4bit") -> float:
    factors = {"full_bf16": 16.0, "lora_bf16": 2.6, "qlora_4bit": 0.95}
    if mode not in factors:
        raise ValueError(f"Unsupported mode: {mode}")
    return round(params_b * factors[mode] + 3.0, 1)


def build_assistant_loss_mask(turns: list[dict]) -> list[int]:
    """Return 1 for assistant tokens and 0 (ignored / -100) for system/user/tool outputs."""
    mask: list[int] = []
    for turn in turns:
        flag = 1 if turn["role"] == "assistant" else 0
        mask.extend([flag] * turn["num_tokens"])
    return mask


# === Stage s03: DPO & Length-Normalized SimPO Losses ===
def dpo_loss(pi_w: float, pi_l: float, ref_w: float, ref_l: float, beta: float = 0.1) -> float:
    margin = beta * ((pi_w - ref_w) - (pi_l - ref_l))
    return round(-math.log(1.0 / (1.0 + math.exp(-margin))), 4)


def simpo_loss(avg_logp_w: float, avg_logp_l: float, beta: float = 2.0, gamma: float = 0.5) -> float:
    margin = beta * (avg_logp_w - avg_logp_l) - gamma
    return round(-math.log(1.0 / (1.0 + math.exp(-margin))), 4)


# === Stage s04: Critic-Free GRPO Group-Relative Advantages & Clipped Objective ===
def grpo_advantages(rewards: list[float], eps: float = 1e-8) -> list[float]:
    if not rewards:
        return []
    mean = sum(rewards) / len(rewards)
    var = sum((r - mean) ** 2 for r in rewards) / len(rewards)
    std = math.sqrt(var)
    if std < eps:
        return [0.0 for _ in rewards]
    return [round((r - mean) / (std + eps), 4) for r in rewards]


def grpo_clipped_objective(ratio: float, advantage: float, clip_eps: float = 0.2, kl_beta: float = 0.04, kl_div: float = 0.0) -> float:
    clipped = max(1.0 - clip_eps, min(1.0 + clip_eps, ratio))
    surrogate = min(ratio * advantage, clipped * advantage)
    return round(surrogate - kl_beta * kl_div, 4)


# === Stage s05: Anti-Reward-Hacking Patch Auditor ===
def audit_reward_hacking(git_diff: str) -> dict:
    flags: list[str] = []
    low = git_diff.lower()
    if "tests/" in low or "pytest.mark.skip" in low or "unittest.skip" in low:
        flags.append("tampered_or_skipped_tests")
    if "sys.exit(0)" in low or "os._exit(0)" in low:
        flags.append("forced_zero_exit")
    if not git_diff.strip():
        flags.append("empty_patch")
    return {"clean": len(flags) == 0, "flags": flags, "reward_override": None if not flags else -1.0}


# === Stage s06: Post-Training Framework Router ===
def select_training_stack(num_gpus: int, task: str) -> str:
    if num_gpus <= 1:
        return "Unsloth (single-GPU Triton QLoRA/GRPO)"
    if task in ("sft", "dpo") and num_gpus <= 8:
        return "HuggingFace TRL + FSDP/Accelerate"
    return "verl (HybridFlow) or OpenRLHF for distributed RLVR/GRPO"


def run_stage_demo(stage: str = "all") -> None:
    if stage in ("s01", "all"):
        kept = rejection_sample(
            [
                {"prompt_id": "p1", "verified": True, "steps": 9},
                {"prompt_id": "p1", "verified": True, "steps": 4},
                {"prompt_id": "p2", "verified": False, "steps": 3},
                {"prompt_id": "eval_1", "verified": True, "steps": 2},
            ],
            max_steps=8,
            eval_prompts={"eval_1"},
        )
        print("[s01] RFT filtered golden trajectories:", kept)
    if stage in ("s02", "all"):
        mask = build_assistant_loss_mask([{"role": "user", "num_tokens": 3}, {"role": "assistant", "num_tokens": 2}, {"role": "tool", "num_tokens": 4}])
        print("[s02] 8B QLoRA VRAM:", estimate_vram_gb(8, "qlora_4bit"), "GB | Loss mask:", mask)
    if stage in ("s03", "all"):
        print("[s03] DPO loss:", dpo_loss(-1.2, -3.5, -1.8, -2.0), "| SimPO loss:", simpo_loss(-0.4, -1.1))
    if stage in ("s04", "all"):
        adv = grpo_advantages([1.0, 1.0, 0.0, 0.0, 0.0, 0.0])
        print("[s04] GRPO advantages:", adv, "| Clipped obj:", grpo_clipped_objective(1.35, adv[0], kl_div=0.05))
    if stage in ("s05", "all"):
        print("[s05] Reward-hack audit:", audit_reward_hacking("+++ b/tests/test_app.py\n+@pytest.mark.skip"))
    if stage in ("s06", "all"):
        print("[s06] 64-GPU RLVR stack:", select_training_stack(64, "rlvr"))


if __name__ == "__main__":
    p = argparse.ArgumentParser(description="nano-rlvr progressive stage runner")
    p.add_argument("--stage", choices=["s01", "s02", "s03", "s04", "s05", "s06", "all"], default="all")
    run_stage_demo(p.parse_args().stage)
