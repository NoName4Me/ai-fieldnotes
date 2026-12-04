#!/usr/bin/env python3
"""
nano-cline: Progressive 0->1 implementation of Cline's Approval/Feedback Loop,
Multi-Block SEARCH/REPLACE Diffs, Heterogeneous Plan/Act Models, Shadow Workspace
Checkpoints, Inline Delta Linter Self-Healing, and On-Demand Skills.
"""
from __future__ import annotations

import ast
import re
import tempfile
from pathlib import Path
from typing import Callable


# === Stage s01: Auto-Approve Policy & Reject-with-Feedback Human Bridge ===
class AutoApprovePolicy:
    def __init__(self, allow_reads: bool = True, allow_edits: bool = True, allow_commands: bool = False):
        self.allow_reads = allow_reads
        self.allow_edits = allow_edits
        self.allow_commands = allow_commands

    def is_auto_approved(self, tool_name: str) -> bool:
        if tool_name in ("read_file", "load_skill", "plan_mode_respond"):
            return self.allow_reads
        if tool_name == "replace_in_file":
            return self.allow_edits
        if tool_name == "execute_command":
            return self.allow_commands
        return False


# === Stage s02: Ordered Cursor-Advancing SEARCH/REPLACE Diff Engine ===
SEARCH_REPLACE_RE = re.compile(
    r"------- SEARCH\n(.*?)\n=======\n(.*?)\n\+\+\+\+\+\+\+ REPLACE",
    re.DOTALL,
)


def apply_search_replace_blocks(original: str, diff_spec: str) -> str:
    blocks = SEARCH_REPLACE_RE.findall(diff_spec)
    if not blocks:
        raise ValueError("No valid SEARCH/REPLACE blocks found")
    cursor = 0
    chunks: list[str] = []
    for search_part, replace_part in blocks:
        pos = original.find(search_part, cursor)
        if pos == -1:
            raise ValueError(f"SEARCH block not matched after offset {cursor} (check order & exact lines)")
        chunks.append(original[cursor:pos])
        chunks.append(replace_part)
        cursor = pos + len(search_part)
    chunks.append(original[cursor:])
    return "".join(chunks)


# === Stage s03: Heterogeneous Dual-Model Plan / Act Router ===
class DualModelRouter:
    def __init__(self, plan_model_fn: Callable, act_model_fn: Callable, initial_mode: str = "plan"):
        self.models = {"plan": plan_model_fn, "act": act_model_fn}
        self.mode = initial_mode

    def switch_mode(self, target_mode: str) -> None:
        if target_mode not in ("plan", "act"):
            raise ValueError(target_mode)
        self.mode = target_mode

    def complete(self, system_prompt: str, messages: list[dict]) -> dict:
        return self.models[self.mode](system_prompt, messages)


# === Stage s04: Out-of-Tree Shadow Workspace Checkpoint Tracker ===
class ShadowCheckpointTracker:
    def __init__(self, workspace: Path):
        self.workspace = workspace.resolve()
        self.snapshots: dict[str, dict[str, bytes]] = {}
        self.order: list[str] = []

    def capture(self, step_tag: str) -> str:
        chk_id = f"chk_{len(self.order) + 1:02d}_{step_tag}"
        state: dict[str, bytes] = {}
        for p in sorted(self.workspace.rglob("*")):
            if p.is_file() and ".git" not in p.parts and ".clinerules" not in p.parts:
                state[str(p.relative_to(self.workspace))] = p.read_bytes()
        self.snapshots[chk_id] = state
        self.order.append(chk_id)
        return chk_id

    def diff_against_current(self, chk_id: str) -> dict[str, str]:
        old = self.snapshots[chk_id]
        cur_files = {
            str(p.relative_to(self.workspace)): p.read_bytes()
            for p in self.workspace.rglob("*")
            if p.is_file() and ".git" not in p.parts and ".clinerules" not in p.parts
        }
        changes: dict[str, str] = {}
        for path in sorted(set(old) | set(cur_files)):
            if path not in old:
                changes[path] = "added"
            elif path not in cur_files:
                changes[path] = "deleted"
            elif old[path] != cur_files[path]:
                changes[path] = "modified"
        return changes

    def restore_workspace(self, chk_id: str) -> None:
        snap = self.snapshots[chk_id]
        for p in list(self.workspace.rglob("*")):
            if p.is_file() and ".git" not in p.parts and ".clinerules" not in p.parts:
                rel = str(p.relative_to(self.workspace))
                if rel not in snap:
                    p.unlink()
        for rel, content in snap.items():
            dest = self.workspace / rel
            dest.parent.mkdir(parents=True, exist_ok=True)
            dest.write_bytes(content)


# === Stage s05: Real-Time Delta Workspace Diagnostics (After - Before) ===
def collect_workspace_diagnostics(workspace: Path) -> set[str]:
    problems: set[str] = set()
    for py in sorted(workspace.rglob("*.py")):
        rel = str(py.relative_to(workspace))
        try:
            ast.parse(py.read_text(encoding="utf-8"), filename=rel)
        except SyntaxError as exc:
            problems.add(f"{rel}:{exc.lineno}: SyntaxError: {exc.msg}")
    return problems


# === Stage s06: .clinerules & Progressive Disclosure Skills ===
def load_clinerules(workspace: Path) -> str:
    rules_dir = workspace / ".clinerules"
    if not rules_dir.exists():
        return ""
    parts = [p.read_text(encoding="utf-8").strip() for p in sorted(rules_dir.glob("*.md"))]
    return "\n".join(parts)


class SkillRegistry:
    def __init__(self):
        self._skills: dict[str, tuple[str, str]] = {}

    def register(self, name: str, summary: str, full_markdown: str) -> None:
        self._skills[name] = (summary, full_markdown)

    def compact_catalog(self) -> str:
        if not self._skills:
            return ""
        rows = [f"- {name}: {desc}" for name, (desc, _) in sorted(self._skills.items())]
        return "Skills (call load_skill to expand full SOP):\n" + "\n".join(rows)

    def expand(self, name: str) -> str:
        if name not in self._skills:
            return f"ERROR: skill '{name}' not found"
        return f"<skill name='{name}'>\n{self._skills[name][1]}\n</skill>"


class NanoClineTask:
    def __init__(
        self,
        workspace: Path,
        router: DualModelRouter,
        policy: AutoApprovePolicy | None = None,
        approval_cb: Callable[[dict], dict] | None = None,
    ):
        self.workspace = workspace.resolve()
        self.router = router
        self.policy = policy or AutoApprovePolicy()
        self.approval_cb = approval_cb or (lambda _call: {"approved": True, "feedback": ""})
        self.checkpoints = ShadowCheckpointTracker(self.workspace)
        self.skills = SkillRegistry()
        self.messages: list[dict] = []

    def run(self, goal: str, max_steps: int = 12) -> str:
        self.checkpoints.capture("initial")
        self.messages.append({"role": "user", "content": goal})

        for step_no in range(1, max_steps + 1):
            sys_prompt = "\n\n".join(
                filter(None, [f"MODE={self.router.mode.upper()}", load_clinerules(self.workspace), self.skills.compact_catalog()])
            )
            reply = self.router.complete(sys_prompt, self.messages)
            self.messages.append(reply)
            call = reply.get("tool_call")
            if not call:
                return reply.get("content", "")

            name, args = call["name"], call.get("args", {})
            if self.router.mode == "plan" and name in ("replace_in_file", "execute_command"):
                obs = "ERROR: write/command tools are locked in PLAN mode. Use plan_mode_respond first."
            elif not self.policy.is_auto_approved(name):
                decision = self.approval_cb(call)
                if not decision.get("approved", False):
                    obs = f"REJECTED_BY_USER: {decision.get('feedback', 'Action denied')}"
                else:
                    obs = self._execute_tool(name, args, step_no)
            else:
                obs = self._execute_tool(name, args, step_no)

            self.messages.append({"role": "tool", "name": name, "content": obs})
        raise RuntimeError("max_steps_exceeded")

    def _execute_tool(self, name: str, args: dict, step_no: int) -> str:
        if name == "plan_mode_respond":
            self.router.switch_mode("act")
            return f"PLAN_APPROVED -> Switched to ACT mode. Blueprint: {args.get('plan', '')}"
        if name == "load_skill":
            return self.skills.expand(args["name"])
        if name == "read_file":
            return (self.workspace / args["path"]).read_text(encoding="utf-8")
        if name == "replace_in_file":
            fp = self.workspace / args["path"]
            before_diags = collect_workspace_diagnostics(self.workspace)
            updated = apply_search_replace_blocks(fp.read_text(encoding="utf-8"), args["diff"])
            fp.write_text(updated, encoding="utf-8")
            chk = self.checkpoints.capture(f"step{step_no}")
            after_diags = collect_workspace_diagnostics(self.workspace)
            new_errors = sorted(after_diags - before_diags)
            if new_errors:
                joined = "\n".join(new_errors)
                return f"Saved ({chk}), but introduced compiler errors:\n<new_problems_introduced>\n{joined}\n</new_problems_introduced>"
            return f"Saved ({chk}) cleanly with 0 new diagnostics."
        return f"Executed {name}"


def run_stage_demo(stage: str = "all") -> None:
    with tempfile.TemporaryDirectory() as tmp:
        ws = Path(tmp)
        (ws / "math_util.py").write_text("def double(x):\n    return x * 2\n", encoding="utf-8")
        if stage in ("s01", "all"):
            pol = AutoApprovePolicy(allow_reads=True, allow_commands=False)
            print("[s01] AutoApprove read_file:", pol.is_auto_approved("read_file"), "| execute_command:", pol.is_auto_approved("execute_command"))
        if stage in ("s02", "all"):
            res = apply_search_replace_blocks("a = 1\nb = 2\n", "------- SEARCH\nb = 2\n=======\nb = 20\n+++++++ REPLACE")
            print("[s02] Multi-block SEARCH/REPLACE applied:", res.splitlines())
        if stage in ("s03", "all"):
            rt = DualModelRouter(lambda *_: {"m": "architect"}, lambda *_: {"m": "coder"}, "plan")
            m_plan = rt.complete("", [])["m"]
            rt.switch_mode("act")
            print(f"[s03] Dual-model routing: plan={m_plan} -> act={rt.complete('', [])['m']}")
        if stage in ("s04", "all"):
            trk = ShadowCheckpointTracker(ws)
            c1 = trk.capture("before")
            (ws / "temp.txt").write_text("dirty", encoding="utf-8")
            trk.restore_workspace(c1)
            print("[s04] Shadow checkpoint restored cleanly; temp.txt exists:", (ws / "temp.txt").exists())
        if stage in ("s05", "all"):
            (ws / "bad.py").write_text("def f(:\n", encoding="utf-8")
            diags = collect_workspace_diagnostics(ws)
            (ws / "bad.py").unlink()
            print("[s05] Delta AST diagnostics captured:", sorted(diags))
        if stage in ("s06", "all"):
            sk = SkillRegistry()
            sk.register("release", "Release SOP", "1. Run changelog check")
            print("[s06] Compact skill index:", sk.compact_catalog().splitlines()[-1])


if __name__ == "__main__":
    import argparse
    p = argparse.ArgumentParser(description="nano-cline progressive stage runner")
    p.add_argument("--stage", choices=["s01", "s02", "s03", "s04", "s05", "s06", "all"], default="all")
    run_stage_demo(p.parse_args().stage)
