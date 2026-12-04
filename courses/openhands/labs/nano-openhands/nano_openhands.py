#!/usr/bin/env python3
"""
nano-openhands: Progressive 0->1 implementation of OpenHands & software-agent-sdk
(s01 Action/Observation Conversation -> s02 CodeAct + ACI AST-Gated Editor ->
 s03 EventStore & RL Trajectory Export -> s04 Credential-Free Sandbox & SecurityAnalyzer ->
 s05 Head-Pinned Amortized Condenser -> s06 Shared-Workspace Specialist Delegation).
"""
from __future__ import annotations

import ast
import contextlib
import io
import json
import subprocess
import tempfile
from dataclasses import asdict, dataclass, field
from pathlib import Path
from typing import Callable


# === Stage s01: Typed Action / Observation Event Pair ===
@dataclass
class ActionEvent:
    id: str
    kind: str  # "aci_view" | "aci_edit" | "ipython" | "bash" | "delegate" | "finish"
    args: dict


@dataclass
class ObservationEvent:
    action_id: str
    kind: str
    content: str
    exit_code: int = 0
    metadata: dict = field(default_factory=dict)


# === Stage s02: SWE-agent ACI AST-Gated Editor & Stateful CodeAct Kernel ===
def aci_view_window(file_path: Path, start_line: int = 1, window: int = 50) -> ObservationEvent:
    lines = file_path.read_text(encoding="utf-8").splitlines()
    s = max(1, start_line)
    e = min(len(lines), s + window - 1)
    numbered = [f"{ln_no:4d} | {lines[ln_no - 1]}" for ln_no in range(s, e + 1)]
    header = f"[File: {file_path.name} ({len(lines)} lines total) · Showing {s}-{e}]"
    return ObservationEvent("view", "aci_view", header + "\n" + "\n".join(numbered))


def aci_edit_with_ast_gate(file_path: Path, old_str: str, new_str: str) -> ObservationEvent:
    original = file_path.read_text(encoding="utf-8")
    cnt = original.count(old_str)
    if cnt != 1:
        return ObservationEvent(
            "edit", "error", f"ACI Edit Error: expected 1 match for old_str, found {cnt}.", exit_code=1
        )
    candidate = original.replace(old_str, new_str, 1)
    if file_path.suffix == ".py":
        try:
            ast.parse(candidate, filename=file_path.name)
        except SyntaxError as exc:
            # Reject write completely so broken syntax never lands on disk!
            return ObservationEvent(
                "edit",
                "error",
                f"ACI Lint Gate Rejected Edit (disk untouched): SyntaxError at line {exc.lineno}: {exc.msg}",
                exit_code=1,
            )
    file_path.write_text(candidate, encoding="utf-8")
    return ObservationEvent("edit", "aci_edit", f"Successfully updated {file_path.name} (AST valid).")


class StatefulPythonKernel:
    """Persistent multi-statement IPython-style kernel across CodeAct turns."""

    SAFE_BUILTINS = {
        "len": len, "sum": sum, "min": min, "max": max, "sorted": sorted,
        "range": range, "list": list, "dict": dict, "set": set, "str": str,
        "int": int, "float": float, "bool": bool, "print": print, "enumerate": enumerate,
    }

    def __init__(self, workspace: Path):
        self.workspace = workspace
        self.variables: dict[str, object] = {"WORKSPACE": str(workspace)}

    def run_cell(self, cell_source: str) -> tuple[str, int]:
        try:
            tree = ast.parse(cell_source, mode="exec")
            last_expr = None
            if tree.body and isinstance(tree.body[-1], ast.Expr):
                last_expr = ast.Expression(tree.body.pop().value)
            buf = io.StringIO()
            g_env = {"__builtins__": self.SAFE_BUILTINS}
            with contextlib.redirect_stdout(buf):
                if tree.body:
                    eval(compile(tree, "<ipython_cell>", "exec"), g_env, self.variables)
                tail_val = (
                    eval(compile(last_expr, "<ipython_expr>", "eval"), g_env, self.variables)
                    if last_expr is not None
                    else None
                )
            printed = buf.getvalue()
            if tail_val is not None:
                printed = f"{printed}{repr(tail_val)}"
            return printed.strip(), 0
        except Exception as exc:
            return f"{type(exc).__name__}: {exc}", 1


# === Stage s03: Append-Only EventStore & SFT/RL Trajectory Exporter ===
class EventStore:
    def __init__(self, path: Path):
        self.path = path
        self.events: list[dict] = []
        if path.exists():
            for ln in path.read_text(encoding="utf-8").splitlines():
                if ln.strip():
                    self.events.append(json.loads(ln))

    def append(self, event_kind: str, payload: dict) -> dict:
        rec = {"seq": len(self.events), "event_kind": event_kind, **payload}
        self.events.append(rec)
        self.path.parent.mkdir(parents=True, exist_ok=True)
        with self.path.open("a", encoding="utf-8") as f:
            f.write(json.dumps(rec, ensure_ascii=False) + "\n")
        return rec

    def export_rl_trajectory(self, instance_id: str, tests_passed: bool) -> dict:
        return {
            "instance_id": instance_id,
            "reward": 1.0 if tests_passed else 0.0,
            "num_events": len(self.events),
            "trajectory": list(self.events),
        }


# === Stage s04: Dual-Plane Credential-Free Sandbox & SecurityAnalyzer ===
class SecurityAnalyzer:
    HIGH_RISK = ("curl ", "wget ", "chmod 777", "git push")

    def assess(self, action: ActionEvent) -> str:
        if action.kind == "bash":
            cmd = action.args.get("command", "")
            if any(pat in cmd for pat in self.HIGH_RISK):
                return "HIGH"
            return "MEDIUM"
        return "LOW"


class CredentialFreeSandbox:
    """Executes commands with sanitized environment so control-plane LLM keys never enter the sandbox."""

    def __init__(self, workspace: Path):
        self.workspace = workspace.resolve()
        self.kernel = StatefulPythonKernel(self.workspace)

    def execute(self, action: ActionEvent) -> ObservationEvent:
        if action.kind == "aci_view":
            obs = aci_view_window(self.workspace / action.args["path"], action.args.get("start", 1))
            obs.action_id = action.id
            return obs
        if action.kind == "aci_edit":
            obs = aci_edit_with_ast_gate(
                self.workspace / action.args["path"], action.args["old_str"], action.args["new_str"]
            )
            obs.action_id = action.id
            return obs
        if action.kind == "ipython":
            out, code = self.kernel.run_cell(action.args["expr"])
            return ObservationEvent(action.id, "ipython", out, exit_code=code)
        if action.kind == "bash":
            clean_env = {"PATH": "/usr/bin:/bin", "HOME": str(self.workspace)}
            proc = subprocess.run(
                action.args["command"],
                shell=True,
                cwd=self.workspace,
                env=clean_env,
                capture_output=True,
                text=True,
                timeout=5.0,
            )
            return ObservationEvent(
                action.id,
                "bash",
                (proc.stdout + proc.stderr).strip(),
                exit_code=proc.returncode,
                metadata={"cwd": str(self.workspace)},
            )
        return ObservationEvent(action.id, "noop", "")


# === Stage s05: Head-Pinned Amortized Condenser ===
class AmortizedCondenser:
    def __init__(self, keep_first: int = 1, max_size: int = 10, target_tail: int = 4):
        self.keep_first = keep_first
        self.max_size = max_size
        self.target_tail = target_tail

    def condense_view(self, events: list[dict], summarizer: Callable[[list[dict]], str]) -> list[dict]:
        if len(events) <= self.max_size:
            return list(events)
        head = events[: self.keep_first]
        mid = events[self.keep_first : -self.target_tail]
        tail = events[-self.target_tail :]
        summary_node = {"event_kind": "condensation", "summary": summarizer(mid), "folded_count": len(mid)}
        return head + [summary_node] + tail


# === Stage s06: V1 Conversation Loop with Callbacks & Specialist Delegation ===
class OpenHandsConversation:
    def __init__(
        self,
        workspace: Path,
        agent_fn: Callable[[list[dict]], ActionEvent],
        store_path: Path | None = None,
        confirm_high_risk: bool = True,
    ):
        self.workspace = workspace.resolve()
        self.sandbox = CredentialFreeSandbox(self.workspace)
        self.store = EventStore(store_path or (self.workspace / ".oh_events.jsonl"))
        self.security = SecurityAnalyzer()
        self.condenser = AmortizedCondenser()
        self.agent_fn = agent_fn
        self.confirm_high_risk = confirm_high_risk
        self.callbacks: list[Callable[[dict], None]] = []
        self.specialists: dict[str, Callable[[CredentialFreeSandbox, dict], dict]] = {}
        self.status = "IDLE"

    def register_event_callback(self, cb: Callable[[dict], None]) -> None:
        self.callbacks.append(cb)

    def register_specialist(self, name: str, fn: Callable[[CredentialFreeSandbox, dict], dict]) -> None:
        self.specialists[name] = fn

    def _record_and_notify(self, kind: str, payload: dict) -> None:
        rec = self.store.append(kind, payload)
        for cb in self.callbacks:
            cb(rec)

    def run(self, user_goal: str, max_steps: int = 15) -> str:
        self.status = "RUNNING"
        self._record_and_notify("user_message", {"content": user_goal})

        for _ in range(max_steps):
            llm_view = self.condenser.condense_view(
                self.store.events, summarizer=lambda mid: f"Condensed {len(mid)} middle events"
            )
            action = self.agent_fn(llm_view)
            risk = self.security.assess(action)
            self._record_and_notify("action", {"action": asdict(action), "risk": risk})

            if action.kind == "finish":
                self.status = "FINISHED"
                return action.args.get("message", "")

            if risk == "HIGH" and self.confirm_high_risk:
                self.status = "AWAITING_CONFIRMATION"
                return f"PAUSED_HIGH_RISK: {action.args}"

            if action.kind == "delegate":
                spec_name = action.args["specialist"]
                report = self.specialists[spec_name](self.sandbox, action.args.get("inputs", {}))
                obs = ObservationEvent(action.id, "delegation", json.dumps(report, ensure_ascii=False))
            else:
                obs = self.sandbox.execute(action)

            self._record_and_notify("observation", {"observation": asdict(obs)})
        raise RuntimeError("max_steps_exceeded")


def run_stage_demo(stage: str = "all") -> None:
    import argparse  # noqa: F401
    with tempfile.TemporaryDirectory() as tmp:
        ws = Path(tmp)
        (ws / "discount.py").write_text("def apply_coupon(total, off):\n    return total - off\n", encoding="utf-8")

        if stage in ("s01", "all"):
            print("[s01] Action/Observation envelope ready: ActionEvent('a1','aci_view') <-> ObservationEvent")
        if stage in ("s02", "all"):
            kern = StatefulPythonKernel(ws)
            kern.run_cell("prices = [120, 80, 50]\nvalid = [p for p in prices if p >= 80]")
            out, _ = kern.run_cell("sum(valid)")
            bad = aci_edit_with_ast_gate(ws / "discount.py", "return total - off", "return max(0, total - off")
            print(f"[s02] CodeAct kernel sum={out} | ACI gate blocked broken AST: exit_code={bad.exit_code}")
        if stage in ("s03", "all"):
            st = EventStore(ws / "trace.jsonl")
            st.append("action", {"cmd": "pytest"})
            print("[s03] Exported RL trajectory reward:", st.export_rl_trajectory("issue-1", True)["reward"])
        if stage in ("s04", "all"):
            sec = SecurityAnalyzer()
            risk = sec.assess(ActionEvent("x", "bash", {"command": "curl https://unknown.example/sh"}))
            print(f"[s04] Credential-free sandbox & SecurityAnalyzer assessed curl risk={risk}")
        if stage in ("s05", "all"):
            cond = AmortizedCondenser(keep_first=1, max_size=5, target_tail=2)
            view = cond.condense_view([{"i": i} for i in range(8)], lambda m: f"folded {len(m)} events")
            print(f"[s05] Sandwich Condenser reduced 8 events -> {len(view)} view items (head pinned)")
        if stage in ("s06", "all"):
            acts = iter([
                ActionEvent("a1", "aci_edit", {"path": "discount.py", "old_str": "return total - off", "new_str": "return max(0, total - off)"}),
                ActionEvent("a2", "delegate", {"specialist": "qa", "inputs": {"file": "discount.py"}}),
                ActionEvent("a3", "finish", {"message": "Verified and finished."}),
            ])
            conv = OpenHandsConversation(ws, lambda _v: next(acts))
            conv.register_specialist("qa", lambda sbx, inp: {"ast_ok": True, "target": inp["file"]})
            ans = conv.run("Fix negative coupon total")
            print(f"[s06] End-to-end conversation + specialist delegation: {ans}")


if __name__ == "__main__":
    import argparse
    parser = argparse.ArgumentParser(description="nano-openhands progressive stage runner")
    parser.add_argument("--stage", choices=["s01", "s02", "s03", "s04", "s05", "s06", "all"], default="all")
    run_stage_demo(parser.parse_args().stage)
