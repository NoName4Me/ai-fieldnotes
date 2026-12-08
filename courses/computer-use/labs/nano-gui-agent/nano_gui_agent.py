#!/usr/bin/env python3
"""
nano-gui-agent: Zero-dependency progressive 0->1 Multimodal GUI Computer-Use Engine
(s01 AXTree + SoM Grounding -> s02 0-1000 Normalized Actuation -> s03 Visual Context GC ->
 s04 High-Risk Click & Human Takeover Guard -> s05 Loop Circuit Breaker -> s06 Stack Router).
"""
from __future__ import annotations

import argparse
import hashlib


# === Stage s01: Hybrid AXTree Pruning & Set-of-Mark (SoM) Grounding ===
INTERACTIVE_ROLES = {"button", "link", "textbox", "checkbox", "combobox", "menuitem"}


def extract_som_elements(nodes: list[dict]) -> list[dict]:
    visible = [
        n
        for n in nodes
        if n.get("role") in INTERACTIVE_ROLES and n.get("visible", False) and not n.get("occluded", False)
    ]
    return [{"som_id": idx + 1, **node} for idx, node in enumerate(visible)]


# === Stage s02: Resolution-Independent [0..1000] Coordinate Mapper ===
def denormalize_point(nx: int, ny: int, logical_w: int, logical_h: int) -> tuple[int, int]:
    cx = max(0, min(1000, nx))
    cy = max(0, min(1000, ny))
    return round((cx / 1000.0) * logical_w), round((cy / 1000.0) * logical_h)


# === Stage s03: Sliding-Window Visual Context Pruner (Screenshot GC) ===
def prune_visual_history(turns: list[dict], keep_last_images: int = 2) -> list[dict]:
    cutoff = max(0, len(turns) - keep_last_images)
    pruned: list[dict] = []
    for idx, t in enumerate(turns):
        if idx < cutoff and t.get("image_tokens", 0) > 0:
            pruned.append({**t, "image_tokens": 0, "summary": f"[pruned screenshot #{idx + 1}: {t.get('action', 'step')}]"})
        else:
            pruned.append(dict(t))
    return pruned


# === Stage s04: Pre-Actuation High-Risk Action & Human Takeover Guard ===
TAKEOVER_KEYWORDS = ("captcha", "2fa", "mfa", "login", "sign in", "password", "验证码", "登录")
IRREVERSIBLE_KEYWORDS = ("pay", "checkout", "place order", "delete", "terminate", "transfer", "付款", "下单", "删除")


def guard_gui_action(action: str, target_label: str, url: str) -> str:
    combined = f"{target_label} {url}".lower()
    if any(k in combined for k in TAKEOVER_KEYWORDS):
        return "PAUSE_HUMAN_TAKEOVER"
    if action in ("click", "submit") and any(k in combined for k in IRREVERSIBLE_KEYWORDS):
        return "REQUIRE_USER_APPROVAL"
    return "ALLOW"


# === Stage s05: State-Fingerprint Visual Loop Circuit Breaker ===
class VisualLoopBreaker:
    def __init__(self, max_stagnant: int = 3):
        self.max_stagnant = max_stagnant
        self.fingerprints: list[str] = []

    def observe(self, url: str, visible_labels: list[str]) -> str:
        raw = f"{url}|{'|'.join(sorted(visible_labels))}".encode("utf-8")
        fp = hashlib.sha256(raw).hexdigest()[:12]
        self.fingerprints.append(fp)
        if len(self.fingerprints) >= self.max_stagnant and len(set(self.fingerprints[-self.max_stagnant :])) == 1:
            return "TRIP_STUCK_BREAKER"
        return "OK"


# === Stage s06: Multimodal Modality & Stack Router ===
def select_computer_use_stack(has_api: bool, is_browser: bool, needs_visual_canvas: bool) -> str:
    if has_api:
        return "Headless API / CLI (skip GUI completely)"
    if is_browser and not needs_visual_canvas:
        return "Playwright MCP (AXTree-first, minimal tokens)"
    if is_browser:
        return "Browser-Use (DOM + Set-of-Mark hybrid)"
    return "UI-TARS + OSWorld isolated VM sandbox"


def run_stage_demo(stage: str = "all") -> None:
    if stage in ("s01", "all"):
        som = extract_som_elements(
            [
                {"role": "div", "label": "bg", "visible": True},
                {"role": "button", "label": "Search", "visible": True, "occluded": False},
                {"role": "button", "label": "Hidden Behind Modal", "visible": True, "occluded": True},
            ]
        )
        print("[s01] SoM grounded elements:", som)
    if stage in ("s02", "all"):
        print("[s02] (500, 350) on 1440x900 Retina logical px:", denormalize_point(500, 350, 1440, 900))
    if stage in ("s03", "all"):
        turns = [{"action": f"step{i}", "image_tokens": 1200} for i in range(5)]
        pruned = prune_visual_history(turns, keep_last_images=2)
        print("[s03] Total vision tokens after GC:", sum(t["image_tokens"] for t in pruned), "vs naive 6000")
    if stage in ("s04", "all"):
        print(
            "[s04] Safety guards:",
            guard_gui_action("click", "Search Flights", "https://travel.example"),
            "|",
            guard_gui_action("click", "Place Order & Pay", "https://travel.example/checkout"),
            "|",
            guard_gui_action("click", "Verify CAPTCHA", "https://travel.example/login"),
        )
    if stage in ("s05", "all"):
        br = VisualLoopBreaker(max_stagnant=3)
        states = [br.observe("https://app.example", ["Modal", "Close"]) for _ in range(3)]
        print("[s05] Loop breaker sequence:", states)
    if stage in ("s06", "all"):
        print("[s06] Native desktop stack:", select_computer_use_stack(False, False, True))


if __name__ == "__main__":
    p = argparse.ArgumentParser(description="nano-gui-agent progressive stage runner")
    p.add_argument("--stage", choices=["s01", "s02", "s03", "s04", "s05", "s06", "all"], default="all")
    run_stage_demo(p.parse_args().stage)
