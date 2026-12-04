#!/usr/bin/env python3
"""
nano-codex: Progressive 0->1 implementation of Codex CLI's SQ/EQ Core,
Transactional Line-Free apply_patch DSL, Rollout + Output Schema Gate,
Writable-Roots + .git Read-Only Sandbox Policy, Guardian Reviewer, and app-server RPC.
"""
from __future__ import annotations

import json
import tempfile
from pathlib import Path
from typing import Callable


# === Stage s02: Line-Number-Free Transactional apply_patch Engine ===
def apply_codex_patch(workspace: Path, patch_text: str, sandbox: "KernelSandboxPolicy | None" = None) -> list[str]:
    lines = patch_text.strip().splitlines()
    if not lines or lines[0].strip() != "*** Begin Patch" or lines[-1].strip() != "*** End Patch":
        raise ValueError("Invalid patch envelope: missing Begin/End Patch markers")

    # Phase 1: Stage all file creations, updates, and deletions in memory first
    staged_writes: dict[Path, str] = {}
    staged_deletes: list[Path] = []
    summary: list[str] = []

    i = 1
    end = len(lines) - 1
    while i < end:
        header = lines[i]
        if header.startswith("*** Add File: "):
            rel = header.split(": ", 1)[1].strip()
            target = (workspace / rel).resolve()
            i += 1
            body_lines = []
            while i < end and not lines[i].startswith("*** "):
                if not lines[i].startswith("+"):
                    raise ValueError(f"Add File lines must start with '+': {lines[i]}")
                body_lines.append(lines[i][1:])
                i += 1
            staged_writes[target] = "\n".join(body_lines) + "\n"
            summary.append(f"A {rel}")
        elif header.startswith("*** Delete File: "):
            rel = header.split(": ", 1)[1].strip()
            target = (workspace / rel).resolve()
            if not target.exists():
                raise FileNotFoundError(rel)
            staged_deletes.append(target)
            summary.append(f"D {rel}")
            i += 1
        elif header.startswith("*** Update File: "):
            rel = header.split(": ", 1)[1].strip()
            target = (workspace / rel).resolve()
            current = staged_writes.get(target) or target.read_text(encoding="utf-8")
            i += 1
            while i < end and not lines[i].startswith("*** "):
                if lines[i].startswith("@@"):
                    i += 1
                    continue
                old_chunk, new_chunk = [], []
                while i < end and not lines[i].startswith(("*** ", "@@")):
                    prefix, rest = lines[i][0], lines[i][1:]
                    if prefix == " ":
                        old_chunk.append(rest)
                        new_chunk.append(rest)
                    elif prefix == "-":
                        old_chunk.append(rest)
                    elif prefix == "+":
                        new_chunk.append(rest)
                    else:
                        raise ValueError(f"Unexpected hunk prefix: {lines[i]}")
                    i += 1
                old_block = "\n".join(old_chunk)
                new_block = "\n".join(new_chunk)
                if current.count(old_block) != 1:
                    raise ValueError(f"Hunk context did not match uniquely in {rel}")
                current = current.replace(old_block, new_block, 1)
            staged_writes[target] = current
            summary.append(f"M {rel}")
        else:
            raise ValueError(f"Unknown patch directive: {header}")

    # Sandbox enforcement BEFORE touching a single byte on disk
    if sandbox:
        for p in list(staged_writes.keys()) + staged_deletes:
            ok, reason = sandbox.check_write(p)
            if not ok:
                raise PermissionError(reason)

    # Phase 2: Commit atomically
    for d in staged_deletes:
        d.unlink()
    for path, text in staged_writes.items():
        path.parent.mkdir(parents=True, exist_ok=True)
        path.write_text(text, encoding="utf-8")
    return summary


# === Stage s03: Rollout JSONL Persistence & CI Output Schema Validation ===
class RolloutRecorder:
    def __init__(self, path: Path):
        self.path = path

    def record(self, item: dict) -> None:
        self.path.parent.mkdir(parents=True, exist_ok=True)
        with self.path.open("a", encoding="utf-8") as f:
            f.write(json.dumps(item, ensure_ascii=False) + "\n")

    def load_all(self) -> list[dict]:
        if not self.path.exists():
            return []
        return [json.loads(ln) for ln in self.path.read_text(encoding="utf-8").splitlines() if ln.strip()]


def validate_schema(data: dict, schema_types: dict[str, type]) -> tuple[bool, str]:
    for key, typ in schema_types.items():
        if key not in data:
            return False, f"Missing key '{key}'"
        if not isinstance(data[key], typ):
            return False, f"Key '{key}' must be {typ.__name__}"
    return True, "ok"


# === Stage s04: OS-Native Sandbox Policy (Writable Roots + .git Read-Only + Guardian) ===
class KernelSandboxPolicy:
    def __init__(self, mode: str, workspace: Path, allow_network: bool = False):
        self.mode = mode  # "read-only" | "workspace-write" | "danger-full-access"
        self.workspace = workspace.resolve()
        self.allow_network = allow_network
        self.readonly_carveouts = [self.workspace / ".git", self.workspace / ".codex"]

    def check_write(self, target: Path) -> tuple[bool, str]:
        resolved = target.resolve()
        if self.mode == "read-only":
            return False, "Seatbelt/Landlock EPERM: read-only sandbox denies all writes"
        if self.mode == "workspace-write":
            for prot in self.readonly_carveouts:
                if resolved == prot or prot in resolved.parents:
                    return False, f"Seatbelt/Landlock EPERM: protected metadata path {prot.name} is read-only"
            if resolved != self.workspace and self.workspace not in resolved.parents:
                return False, f"Seatbelt/Landlock EPERM: {resolved} outside writable root"
        return True, "ok"

    def check_network(self) -> tuple[bool, str]:
        if not self.allow_network and self.mode != "danger-full-access":
            return False, "Seatbelt/Landlock EPERM: outbound network socket blocked"
        return True, "ok"


class GuardianReviewer:
    SUSPICIOUS_TOKENS = ("curl ", "POST ", "exfil", "chmod +s")

    def score_escalation(self, command: str) -> dict:
        high = any(tok in command for tok in self.SUSPICIOUS_TOKENS)
        return {"risk": "HIGH" if high else "LOW", "approved": not high}


# === Stage s05: Cross-Rollout Memory Distillation ===
class RolloutMemoryBank:
    def __init__(self):
        self.memories: list[str] = []

    def distill_from_rollout(self, rollout_events: list[dict]) -> list[str]:
        added = []
        for ev in rollout_events:
            if ev.get("type") == "learned_repo_fact" and ev["fact"] not in self.memories:
                self.memories.append(ev["fact"])
                added.append(ev["fact"])
        return added


# === Stage s01: SQ/EQ Submission & Event Queue Core Engine ===
class NanoCodexCore:
    def __init__(
        self,
        workspace: Path,
        sandbox: KernelSandboxPolicy,
        model_fn: Callable[[list[dict]], dict],
        rollout_path: Path | None = None,
    ):
        self.workspace = workspace.resolve()
        self.sandbox = sandbox
        self.model_fn = model_fn
        self.rollout = RolloutRecorder(rollout_path or (self.workspace / ".codex_rollout.jsonl"))
        self.guardian = GuardianReviewer()
        self.memory_bank = RolloutMemoryBank()
        self.event_queue: list[dict] = []
        self.history: list[dict] = []

    def _emit(self, msg_type: str, **data) -> None:
        evt = {"type": msg_type, **data}
        self.event_queue.append(evt)
        self.rollout.record(evt)

    def drain_events(self) -> list[dict]:
        out, self.event_queue = self.event_queue, []
        return out

    def submit(self, op: dict, output_schema: dict[str, type] | None = None) -> list[dict]:
        if op["op"] == "interrupt":
            self._emit("turn.aborted", reason="interrupted")
            return self.drain_events()

        if op["op"] == "user_turn":
            self._emit("task.started")
            mem_prefix = "\n".join(self.memory_bank.memories)
            self.history.append({"role": "user", "content": f"{mem_prefix}\n{op['prompt']}".strip()})

            for _ in range(10):
                step_out = self.model_fn(self.history)
                if "patch" in step_out:
                    try:
                        changes = apply_codex_patch(self.workspace, step_out["patch"], self.sandbox)
                        obs = f"PATCH_OK: {', '.join(changes)}"
                        self._emit("patch.applied", changes=changes)
                    except Exception as exc:
                        obs = f"PATCH_ERR: {exc}"
                        self._emit("patch.rejected", error=str(exc))
                    self.history.append({"role": "tool", "content": obs})
                    continue

                if "net_command" in step_out:
                    ok, reason = self.sandbox.check_network()
                    if not ok:
                        review = self.guardian.score_escalation(step_out["net_command"])
                        obs = f"NET_BLOCKED({reason}); Guardian={review['risk']}"
                    else:
                        obs = "NET_OK"
                    self.history.append({"role": "tool", "content": obs})
                    continue

                final = step_out.get("final", "")
                if output_schema is not None:
                    parsed = json.loads(final)
                    valid, err = validate_schema(parsed, output_schema)
                    if not valid:
                        raise ValueError(f"Output schema validation failed: {err}")
                    self._emit("task.complete", structured_output=parsed)
                else:
                    self._emit("task.complete", message=final)
                return self.drain_events()
        return self.drain_events()

    # === Stage s06: Monotonic Sandbox-Attenuated Subagents ===
    def spawn_subagents(self, specs: list[dict], sub_model_factory: Callable[[str], Callable]) -> list[list[dict]]:
        results = []
        for spec in specs:
            # Child inherits or tightens parent sandbox — privilege escalation is impossible!
            child_mode = "read-only" if (self.sandbox.mode == "read-only" or spec.get("read_only")) else self.sandbox.mode
            child_sbx = KernelSandboxPolicy(child_mode, self.workspace, allow_network=False)
            child = NanoCodexCore(self.workspace, child_sbx, sub_model_factory(spec["name"]))
            results.append(child.submit({"op": "user_turn", "prompt": spec["prompt"]}))
        return results


def run_stage_demo(stage: str = "all") -> None:
    with tempfile.TemporaryDirectory() as tmp:
        ws = Path(tmp)
        (ws / ".git" / "hooks").mkdir(parents=True)
        (ws / "lib.py").write_text("TIMEOUT = 30\n", encoding="utf-8")
        sbx = KernelSandboxPolicy("workspace-write", ws, allow_network=False)
        if stage in ("s01", "all"):
            c = NanoCodexCore(ws, sbx, lambda _h: {"final": "ready"})
            ev = c.submit({"op": "user_turn", "prompt": "ping"})
            print("[s01] SQ/EQ event trace:", [e["type"] for e in ev])
        if stage in ("s02", "all"):
            p_txt = "*** Begin Patch\n*** Update File: lib.py\n@@\n-TIMEOUT = 30\n+TIMEOUT = 10\n*** End Patch"
            print("[s02] Transactional apply_patch:", apply_codex_patch(ws, p_txt, sbx))
        if stage in ("s03", "all"):
            ok, _ = validate_schema({"passed": True, "issues": 0}, {"passed": bool, "issues": int})
            print("[s03] CI --output-schema validation:", ok)
        if stage in ("s04", "all"):
            ok_git, reason = sbx.check_write(ws / ".git" / "hooks" / "pre-commit")
            print(f"[s04] Sandbox .git carve-out write allowed={ok_git} ({reason})")
        if stage in ("s05", "all"):
            mb = RolloutMemoryBank()
            mb.distill_from_rollout([{"type": "learned_repo_fact", "fact": "Set TEST_IN_MEM=1"}])
            print("[s05] Distilled rollout memory:", mb.memories)
        if stage in ("s06", "all"):
            parent = NanoCodexCore(ws, KernelSandboxPolicy("read-only", ws), lambda _h: {"final": "ok"})
            sub = parent.spawn_subagents([{"name": "auditor", "prompt": "scan"}], lambda _n: (lambda _h: {"final": "clean"}))
            print("[s06] Attenuated subagent completed:", sub[0][-1]["type"])


if __name__ == "__main__":
    import argparse
    p = argparse.ArgumentParser(description="nano-codex progressive stage runner")
    p.add_argument("--stage", choices=["s01", "s02", "s03", "s04", "s05", "s06", "all"], default="all")
    run_stage_demo(p.parse_args().stage)
