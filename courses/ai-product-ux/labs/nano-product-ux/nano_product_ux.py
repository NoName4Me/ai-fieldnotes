#!/usr/bin/env python3
"""
nano-product-ux: Six-stage zero-dependency engineering simulator for Track 13
(AI-Native Product Design, Generative UI & High-Taste Interaction Engineering).

Stages:
  s01: Streaming Perceived Latency & Skeleton Feedback Scheduler
  s02: Generative UI Schema Router & Graceful Fallback Validator
  s03: 3-Tier Risk Gate & Approval Fatigue Simulator
  s04: Design Token & Anti-AI-Slop Constraint Linter (WCAG Contrast + Palette Gate)
  s05: Visual Verification & Layout Taste Regression Scorer
  s06: AI Product Metrics & Trust Calibration (ECE / Accept-Then-Revert / EDR)
"""
from __future__ import annotations

import argparse
import math
import re
from dataclasses import dataclass
from typing import Any


# ---------------------------------------------------------------------------
# s01: Streaming Perceived Latency & Skeleton Scheduler
# ---------------------------------------------------------------------------

@dataclass(frozen=True)
class StreamProfile:
    ttft_ms: float
    itl_ms: float
    output_tokens: int
    skeleton_ms: float = 80.0
    tool_preflight_ms: float = 0.0


def simulate_streaming_ux(profile: StreamProfile) -> dict[str, Any]:
    """Compare blocking render vs progressive streaming + optimistic skeleton."""
    generation_ms = profile.ttft_ms + profile.itl_ms * max(0, profile.output_tokens - 1)
    blocking_ttfmp_ms = profile.tool_preflight_ms + generation_ms
    streaming_first_signal_ms = min(profile.skeleton_ms, profile.tool_preflight_ms + profile.ttft_ms)
    streaming_first_token_ms = profile.tool_preflight_ms + profile.ttft_ms

    # Perceived wait model: immediate skeleton reduces psychological wait by ~45% during preflight/TTFT
    # and streaming tokens allow reading concurrently (weighted effective wait).
    reading_ms_per_token = 180.0  # ~330 tokens/min comfortable reading speed
    read_lag_ms = max(0.0, profile.itl_ms - reading_ms_per_token) * max(0, profile.output_tokens - 1)
    perceived_streaming_ms = streaming_first_signal_ms + 0.55 * max(0.0, streaming_first_token_ms - streaming_first_signal_ms) + read_lag_ms
    reduction_pct = (1.0 - perceived_streaming_ms / max(1.0, blocking_ttfmp_ms)) * 100.0
    doherty_compliant = streaming_first_signal_ms <= 400.0

    return {
        "blocking_ttfmp_ms": round(blocking_ttfmp_ms, 1),
        "streaming_first_signal_ms": round(streaming_first_signal_ms, 1),
        "streaming_first_token_ms": round(streaming_first_token_ms, 1),
        "perceived_streaming_ms": round(perceived_streaming_ms, 1),
        "perceived_reduction_pct": round(reduction_pct, 1),
        "doherty_compliant": doherty_compliant,
        "recommended_pattern": (
            "optimistic-skeleton + token-stream" if doherty_compliant else "edge-ack-required"
        ),
    }


def run_s01() -> None:
    print("=== s01 · Streaming Perceived Latency & Skeleton Scheduler ===")
    cases = [
        ("Fast Chat (no tools)", StreamProfile(ttft_ms=320, itl_ms=28, output_tokens=180, skeleton_ms=60)),
        ("Agent Tool + Synthesis", StreamProfile(ttft_ms=680, itl_ms=35, output_tokens=260, skeleton_ms=90, tool_preflight_ms=1400)),
        ("Slow Reasoning Model", StreamProfile(ttft_ms=2800, itl_ms=42, output_tokens=320, skeleton_ms=110, tool_preflight_ms=600)),
    ]
    for name, prof in cases:
        res = simulate_streaming_ux(prof)
        print(
            f"  [{name}] blocking={res['blocking_ttfmp_ms']}ms | "
            f"first_signal={res['streaming_first_signal_ms']}ms | "
            f"perceived={res['perceived_streaming_ms']}ms (-{res['perceived_reduction_pct']}%) | "
            f"doherty<=400ms={res['doherty_compliant']}"
        )


# ---------------------------------------------------------------------------
# s02: Generative UI Schema Router & Graceful Fallback Validator
# ---------------------------------------------------------------------------

COMPONENT_SCHEMAS: dict[str, dict[str, tuple[type, ...]]] = {
    "metric_grid": {"title": (str,), "items": (list,)},
    "comparison_table": {"columns": (list,), "rows": (list,)},
    "diff_card": {"file_path": (str,), "hunks": (list,), "reversible": (bool,)},
    "action_confirmation": {"action": (str,), "risk_tier": (int,), "summary": (str,)},
}


def route_generative_ui(payload: dict[str, Any]) -> dict[str, Any]:
    """Validate structured UI component payload; fall back safely to markdown card on mismatch."""
    comp = payload.get("component")
    props = payload.get("props")
    if not isinstance(comp, str) or comp not in COMPONENT_SCHEMAS or not isinstance(props, dict):
        return {
            "rendered_component": "markdown_fallback",
            "valid": False,
            "reason": f"unknown_or_malformed_component:{comp}",
            "safe_text": str(payload.get("fallback_text", "")),
        }

    schema = COMPONENT_SCHEMAS[comp]
    errors: list[str] = []
    for field, allowed_types in schema.items():
        if field not in props:
            errors.append(f"missing:{field}")
        elif not isinstance(props[field], allowed_types):
            errors.append(f"type_mismatch:{field}")
        elif isinstance(props[field], list) and len(props[field]) == 0:
            errors.append(f"empty_list:{field}")

    if comp == "comparison_table" and not errors:
        col_count = len(props["columns"])
        if col_count > 6:
            errors.append("too_many_columns:>6")
        if any(not isinstance(r, list) or len(r) != col_count for r in props["rows"]):
            errors.append("row_column_arity_mismatch")

    if comp == "action_confirmation" and not errors:
        if props["risk_tier"] not in (0, 1, 2):
            errors.append("invalid_risk_tier")

    if errors:
        return {
            "rendered_component": "markdown_fallback",
            "valid": False,
            "reason": ",".join(errors),
            "safe_text": str(payload.get("fallback_text", "")),
        }

    return {
        "rendered_component": comp,
        "valid": True,
        "reason": "ok",
        "props_keys": sorted(props.keys()),
    }


def run_s02() -> None:
    print("=== s02 · Generative UI Schema Router & Graceful Fallback ===")
    samples = [
        {
            "component": "comparison_table",
            "props": {"columns": ["Model", "TTFT", "Cost"], "rows": [["Flash", "220ms", "$0.15"], ["Pro", "680ms", "$1.25"]]},
            "fallback_text": "Model comparison table",
        },
        {
            "component": "diff_card",
            "props": {"file_path": "src/theme.css", "hunks": ["-color: #8b5cf6", "+color: #1e3a5f"], "reversible": True},
            "fallback_text": "Theme token diff",
        },
        {
            "component": "comparison_table",
            "props": {"columns": ["A", "B"], "rows": [["only_one_cell"]]},
            "fallback_text": "Malformed table degraded to markdown",
        },
    ]
    for idx, sample in enumerate(samples, 1):
        out = route_generative_ui(sample)
        print(f"  [case {idx}] requested={sample['component']} -> rendered={out['rendered_component']} valid={out['valid']} ({out['reason']})")


# ---------------------------------------------------------------------------
# s03: 3-Tier Risk Gate & Approval Fatigue Simulator
# ---------------------------------------------------------------------------

def classify_action_tier(action_type: str, reversible: bool, external_side_effect: bool) -> int:
    """
    Tier 0: Read-only / pure computation -> auto-execute silently
    Tier 1: Local reversible write -> auto-execute + undo toast
    Tier 2: Irreversible or external side effect -> blocking confirmation card
    """
    if action_type in {"read", "search", "inspect", "lint"} and not external_side_effect:
        return 0
    if reversible and not external_side_effect:
        return 1
    return 2


def simulate_approval_fatigue(actions: list[dict[str, Any]], session_hours: float = 1.0, batch_tier2: bool = False) -> dict[str, Any]:
    counts = {0: 0, 1: 0, 2: 0}
    for act in actions:
        t = classify_action_tier(act["type"], act.get("reversible", True), act.get("external", False))
        counts[t] += 1

    raw_prompts = counts[2]
    effective_prompts = math.ceil(raw_prompts / 3) if (batch_tier2 and raw_prompts > 0) else raw_prompts
    interrupts_per_hour = effective_prompts / max(0.1, session_hours)

    # Empirical fatigue curve: >12 blocking prompts/hour drives rapid rubber-stamping
    rubber_stamp_prob = min(0.85, max(0.03, 0.03 + 0.055 * max(0.0, interrupts_per_hour - 4.0)))
    return {
        "tier_counts": counts,
        "blocking_prompts": effective_prompts,
        "interrupts_per_hour": round(interrupts_per_hour, 1),
        "rubber_stamp_risk": round(rubber_stamp_prob, 3),
        "health": "healthy" if interrupts_per_hour <= 8 else ("warning" if interrupts_per_hour <= 14 else "fatigued"),
    }


def run_s03() -> None:
    print("=== s03 · 3-Tier Risk Gate & Approval Fatigue Simulator ===")
    workflow = (
        [{"type": "read", "reversible": True, "external": False}] * 18
        + [{"type": "edit_file", "reversible": True, "external": False}] * 9
        + [{"type": "send_email", "reversible": False, "external": True}] * 6
        + [{"type": "deploy_prod", "reversible": False, "external": True}] * 3
    )
    unbatched = simulate_approval_fatigue(workflow, session_hours=0.5, batch_tier2=False)
    batched = simulate_approval_fatigue(workflow, session_hours=0.5, batch_tier2=True)
    print(f"  [unbatched 30m] tiers={unbatched['tier_counts']} prompts/hr={unbatched['interrupts_per_hour']} rubber_stamp={unbatched['rubber_stamp_risk']} ({unbatched['health']})")
    print(f"  [batched   30m] tiers={batched['tier_counts']} prompts/hr={batched['interrupts_per_hour']} rubber_stamp={batched['rubber_stamp_risk']} ({batched['health']})")


# ---------------------------------------------------------------------------
# s04: Design Token & Anti-AI-Slop Constraint Linter
# ---------------------------------------------------------------------------

def _hex_to_rgb(hex_color: str) -> tuple[float, float, float]:
    h = hex_color.lstrip("#")
    if len(h) == 3:
        h = "".join(c * 2 for c in h)
    r, g, b = int(h[0:2], 16) / 255.0, int(h[2:4], 16) / 255.0, int(h[4:6], 16) / 255.0
    return r, g, b


def wcag_contrast_ratio(fg_hex: str, bg_hex: str) -> float:
    """Compute exact WCAG 2.1 contrast ratio between two hex colors."""
    def rel_lum(rgb: tuple[float, float, float]) -> float:
        def lin(c: float) -> float:
            return c / 12.92 if c <= 0.03928 else ((c + 0.055) / 1.055) ** 2.4
        r, g, b = (lin(v) for v in rgb)
        return 0.2126 * r + 0.7152 * g + 0.0722 * b

    l1 = rel_lum(_hex_to_rgb(fg_hex))
    l2 = rel_lum(_hex_to_rgb(bg_hex))
    hi, lo = max(l1, l2), min(l1, l2)
    return round((hi + 0.05) / (lo + 0.05), 2)


EMOJI_RE = re.compile(r"[\U0001F300-\U0001FAFF\u2600-\u27BF]")
SLOP_GRADIENT_RE = re.compile(r"linear-gradient\([^)]*(#8b5cf6|#a855f7|#ec4899|purple|violet)", re.IGNORECASE)


def lint_design_tokens(
    html_snippet: str,
    used_colors: list[str],
    allowed_palette: set[str],
    fg_bg_pairs: list[tuple[str, str]],
    font_weights: list[int],
) -> dict[str, Any]:
    violations: list[str] = []
    allowed_norm = {c.lower() for c in allowed_palette}

    for color in used_colors:
        if color.lower() not in allowed_norm:
            violations.append(f"off_palette_color:{color}")

    min_contrast = 21.0
    for fg, bg in fg_bg_pairs:
        ratio = wcag_contrast_ratio(fg, bg)
        min_contrast = min(min_contrast, ratio)
        if ratio < 4.5:
            violations.append(f"wcag_aa_fail:{fg}_on_{bg}={ratio}")

    if EMOJI_RE.search(html_snippet):
        violations.append("decorative_emoji_detected")

    if SLOP_GRADIENT_RE.search(html_snippet):
        violations.append("generic_purple_gradient_slop")

    if len(set(font_weights)) > 3:
        violations.append(f"excessive_font_weights:{len(set(font_weights))}")

    return {
        "passed": len(violations) == 0,
        "min_contrast": round(min_contrast, 2),
        "violations": violations,
    }


def run_s04() -> None:
    print("=== s04 · Design Token & Anti-AI-Slop Constraint Linter ===")
    kyoto_palette = {"#f5f7fa", "#ffffff", "#0f172a", "#475569", "#1d4ed8", "#cbd5e1"}
    good = lint_design_tokens(
        html_snippet='<section class="card"><h2>System Blueprint</h2></section>',
        used_colors=["#f5f7fa", "#0f172a", "#1d4ed8"],
        allowed_palette=kyoto_palette,
        fg_bg_pairs=[("#0f172a", "#f5f7fa"), ("#1d4ed8", "#ffffff")],
        font_weights=[400, 600, 700],
    )
    slop = lint_design_tokens(
        html_snippet='<div style="background:linear-gradient(90deg,#8b5cf6,#ec4899)">🚀 Super AI!</div>',
        used_colors=["#8b5cf6", "#94a3b8", "#f5f7fa"],
        allowed_palette=kyoto_palette,
        fg_bg_pairs=[("#94a3b8", "#f5f7fa")],
        font_weights=[300, 400, 500, 700],
    )
    print(f"  [kyoto_clean] passed={good['passed']} min_contrast={good['min_contrast']} violations={good['violations']}")
    print(f"  [ai_slop]     passed={slop['passed']} min_contrast={slop['min_contrast']} violations={slop['violations']}")


# ---------------------------------------------------------------------------
# s05: Visual Verification & Layout Taste Regression Scorer
# ---------------------------------------------------------------------------

def score_visual_layout(metrics: dict[str, float]) -> dict[str, Any]:
    """
    Score a rendered page snapshot from DOM/layout telemetry (0-100):
      - horizontal_overflow_px (must be 0)
      - min_hit_target_px (ideal >= 44)
      - whitespace_ratio (ideal 0.30..0.55)
      - grid_alignment_drift_px (ideal <= 2)
      - heading_body_ratio (H1/body ideal 1.75..2.8)
    """
    score = 100.0
    notes: list[str] = []

    if metrics.get("horizontal_overflow_px", 0) > 0:
        score -= 25.0
        notes.append("horizontal_overflow")

    hit = metrics.get("min_hit_target_px", 44)
    if hit < 44:
        score -= min(20.0, (44 - hit) * 1.2)
        notes.append(f"small_hit_target:{hit}px")

    ws = metrics.get("whitespace_ratio", 0.42)
    if ws < 0.25 or ws > 0.65:
        score -= 15.0
        notes.append(f"whitespace_out_of_band:{ws}")

    drift = metrics.get("grid_alignment_drift_px", 0)
    if drift > 2:
        score -= min(18.0, (drift - 2) * 3.0)
        notes.append(f"grid_drift:{drift}px")

    ratio = metrics.get("heading_body_ratio", 2.0)
    if ratio < 1.5 or ratio > 3.2:
        score -= 12.0
        notes.append(f"weak_type_hierarchy:{ratio}")

    score = max(0.0, round(score, 1))
    grade = "A" if score >= 90 else ("B" if score >= 75 else "C")
    return {"taste_score": score, "grade": grade, "issues": notes}


def run_s05() -> None:
    print("=== s05 · Visual Verification & Layout Taste Regression Scorer ===")
    baseline = score_visual_layout({
        "horizontal_overflow_px": 0,
        "min_hit_target_px": 44,
        "whitespace_ratio": 0.42,
        "grid_alignment_drift_px": 1,
        "heading_body_ratio": 2.1,
    })
    regressed = score_visual_layout({
        "horizontal_overflow_px": 18,
        "min_hit_target_px": 30,
        "whitespace_ratio": 0.19,
        "grid_alignment_drift_px": 6,
        "heading_body_ratio": 1.25,
    })
    print(f"  [baseline]  score={baseline['taste_score']} grade={baseline['grade']} issues={baseline['issues']}")
    print(f"  [regressed] score={regressed['taste_score']} grade={regressed['grade']} issues={regressed['issues']}")


# ---------------------------------------------------------------------------
# s06: AI Product Metrics & Trust Calibration (ECE / ATR / EDR)
# ---------------------------------------------------------------------------

def evaluate_trust_calibration(events: list[dict[str, Any]], bins: int = 5) -> dict[str, Any]:
    """
    Each event: {confidence: float [0,1], correct: bool, accepted: bool, reverted: bool, edit_ratio: float [0,1]}
    """
    n = max(1, len(events))
    # Expected Calibration Error (ECE)
    ece = 0.0
    for b in range(bins):
        lo, hi = b / bins, (b + 1) / bins
        bucket = [e for e in events if (lo <= e["confidence"] < hi) or (b == bins - 1 and e["confidence"] == 1.0)]
        if not bucket:
            continue
        avg_conf = sum(e["confidence"] for e in bucket) / len(bucket)
        avg_acc = sum(1.0 for e in bucket if e["correct"]) / len(bucket)
        ece += (len(bucket) / n) * abs(avg_conf - avg_acc)

    accepted = [e for e in events if e.get("accepted")]
    accept_rate = len(accepted) / n
    atr_rate = sum(1 for e in accepted if e.get("reverted")) / max(1, len(accepted))
    avg_edr = sum(e.get("edit_ratio", 0.0) for e in accepted) / max(1, len(accepted))

    diagnosis = "calibrated"
    if ece > 0.12 or atr_rate > 0.25:
        diagnosis = "overconfident_trust_erosion"
    elif accept_rate < 0.35:
        diagnosis = "high_friction_underadopted"

    return {
        "ece": round(ece, 4),
        "accept_rate": round(accept_rate, 3),
        "accept_then_revert_rate": round(atr_rate, 3),
        "avg_edit_distance_ratio": round(avg_edr, 3),
        "diagnosis": diagnosis,
    }


def run_s06() -> None:
    print("=== s06 · AI Product Metrics & Trust Calibration (ECE / ATR / EDR) ===")
    calibrated_events = [
        {"confidence": 0.92, "correct": True, "accepted": True, "reverted": False, "edit_ratio": 0.05},
        {"confidence": 0.88, "correct": True, "accepted": True, "reverted": False, "edit_ratio": 0.08},
        {"confidence": 0.85, "correct": True, "accepted": True, "reverted": False, "edit_ratio": 0.06},
        {"confidence": 0.55, "correct": True, "accepted": True, "reverted": False, "edit_ratio": 0.18},
        {"confidence": 0.45, "correct": False, "accepted": False, "reverted": False, "edit_ratio": 0.0},
        {"confidence": 0.12, "correct": False, "accepted": False, "reverted": False, "edit_ratio": 0.0},
    ]
    overconfident_events = [
        {"confidence": 0.95, "correct": False, "accepted": True, "reverted": True, "edit_ratio": 0.72},
        {"confidence": 0.92, "correct": False, "accepted": True, "reverted": True, "edit_ratio": 0.65},
        {"confidence": 0.90, "correct": True, "accepted": True, "reverted": False, "edit_ratio": 0.10},
        {"confidence": 0.85, "correct": False, "accepted": True, "reverted": True, "edit_ratio": 0.58},
    ]
    c1 = evaluate_trust_calibration(calibrated_events)
    c2 = evaluate_trust_calibration(overconfident_events)
    print(f"  [calibrated]    ECE={c1['ece']} accept={c1['accept_rate']} ATR={c1['accept_then_revert_rate']} EDR={c1['avg_edit_distance_ratio']} -> {c1['diagnosis']}")
    print(f"  [overconfident] ECE={c2['ece']} accept={c2['accept_rate']} ATR={c2['accept_then_revert_rate']} EDR={c2['avg_edit_distance_ratio']} -> {c2['diagnosis']}")


STAGES = {
    "s01": run_s01,
    "s02": run_s02,
    "s03": run_s03,
    "s04": run_s04,
    "s05": run_s05,
    "s06": run_s06,
}


def main() -> int:
    parser = argparse.ArgumentParser(description="nano-product-ux six-stage AI UX engineering simulator")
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
