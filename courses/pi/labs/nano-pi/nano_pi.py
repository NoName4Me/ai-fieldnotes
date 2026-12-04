#!/usr/bin/env python3
"""
nano-pi: A compact, runnable 0->1 implementation of the Pi Agent Harness
(s01 Core Loop -> s02 4 Atomic Tools -> s03 DAG Session Tree ->
 s04 Extension Hooks -> s05 Non-Destructive Compaction -> s06 Hot-Reload & RPC).
"""
from __future__ import annotations

import importlib.util
import json
import re
import subprocess
import tempfile
from pathlib import Path
from typing import Callable

MINIMAL_SYSTEM_PROMPT = (
    "You are nano-pi, a minimal coding harness. "
    "Use read, write, edit, and bash precisely. Keep edits unique and minimal."
)


# === Stage s01: Cross-Provider Message Normalization & Core Loop ===
def sanitize_for_provider(messages: list[dict], target_provider: str) -> list[dict]:
    """Strip vendor-specific thinking signatures when switching models mid-session."""
    cleaned = []
    for msg in messages:
        copy = dict(msg)
        sig_provider = copy.pop("thinking_provider", None)
        if sig_provider and sig_provider != target_provider and "thinking" in copy:
            copy["content"] = f"[Prior reasoning summary: {copy.pop('thinking')}]\n{copy.get('content', '')}".strip()
        cleaned.append(copy)
    return cleaned


# === Stage s02: Four Orthogonal Atomic Tools (read / write / edit / bash) ===
class AtomicToolset:
    def __init__(self, workspace: Path, bash_tail_lines: int = 40):
        self.workspace = workspace.resolve()
        self.bash_tail_lines = bash_tail_lines
        self.custom_tools: dict[str, Callable[[dict], str]] = {}

    def _resolve(self, rel_path: str) -> Path:
        target = (self.workspace / rel_path).resolve()
        if self.workspace != target and self.workspace not in target.parents:
            raise PermissionError(f"Path escapes workspace root: {rel_path}")
        return target

    def register_custom(self, name: str, fn: Callable[[dict], str]) -> None:
        self.custom_tools[name] = fn

    def tool_names(self) -> list[str]:
        return ["read", "write", "edit", "bash"] + sorted(self.custom_tools.keys())

    def execute(self, name: str, args: dict) -> str:
        try:
            if name == "read":
                target = self._resolve(args["path"])
                lines = target.read_text(encoding="utf-8").splitlines()
                offset = max(0, int(args.get("offset", 0)))
                limit = int(args.get("limit", 200))
                chunk = lines[offset : offset + limit]
                body = "\n".join(f"{offset + i + 1}: {ln}" for i, ln in enumerate(chunk))
                if offset + limit < len(lines):
                    body += f"\n... ({len(lines) - (offset + limit)} more lines; pass offset={offset + limit})"
                return body
            if name == "write":
                target = self._resolve(args["path"])
                target.parent.mkdir(parents=True, exist_ok=True)
                target.write_text(args["content"], encoding="utf-8")
                return f"OK: wrote {args['path']} ({len(args['content'])} chars)"
            if name == "edit":
                target = self._resolve(args["path"])
                src = target.read_text(encoding="utf-8")
                old_t, new_t = args["old_text"], args["new_text"]
                cnt = src.count(old_t)
                if cnt == 0:
                    return "ERROR: old_text not found. Read surrounding lines first."
                if cnt > 1:
                    return f"ERROR: old_text matched {cnt} locations. Add context lines for uniqueness."
                target.write_text(src.replace(old_t, new_t, 1), encoding="utf-8")
                return f"OK: edited {args['path']} (1 unique occurrence replaced)"
            if name == "bash":
                proc = subprocess.run(
                    args["command"],
                    shell=True,
                    cwd=self.workspace,
                    capture_output=True,
                    text=True,
                    timeout=float(args.get("timeout", 5.0)),
                )
                combined = (proc.stdout + proc.stderr).strip()
                out_lines = combined.splitlines()
                if len(out_lines) > self.bash_tail_lines:
                    log_dir = self.workspace / ".pi_logs"
                    log_dir.mkdir(exist_ok=True)
                    log_file = log_dir / "last_bash.log"
                    log_file.write_text(combined, encoding="utf-8")
                    dropped = len(out_lines) - self.bash_tail_lines
                    tail = "\n".join(out_lines[-self.bash_tail_lines :])
                    return f"[Truncated {dropped} head lines; full log in .pi_logs/last_bash.log]\n{tail}"
                return combined or f"(exit_code={proc.returncode})"
            if name in self.custom_tools:
                return self.custom_tools[name](args)
            return f"ERROR: unknown tool '{name}'"
        except Exception as exc:
            return f"ERROR: {exc}"


# === Stage s03: Append-Only Unidirectional DAG Session Tree ===
class DagSessionTree:
    def __init__(self, jsonl_path: Path):
        self.path = jsonl_path
        self.nodes: dict[str, dict] = {}
        self.leaf_id: str | None = None
        if jsonl_path.exists():
            for raw in jsonl_path.read_text(encoding="utf-8").splitlines():
                if raw.strip():
                    item = json.loads(raw)
                    self.nodes[item["id"]] = item
                    self.leaf_id = item["id"]

    def append(self, kind: str, payload: dict) -> str:
        node_id = f"n{len(self.nodes) + 1:03d}"
        entry = {"id": node_id, "parent_id": self.leaf_id, "kind": kind, **payload}
        self.nodes[node_id] = entry
        self.leaf_id = node_id
        self.path.parent.mkdir(parents=True, exist_ok=True)
        with self.path.open("a", encoding="utf-8") as f:
            f.write(json.dumps(entry, ensure_ascii=False) + "\n")
        return node_id

    def checkout(self, node_id: str) -> None:
        if node_id not in self.nodes:
            raise KeyError(f"Unknown session node: {node_id}")
        self.leaf_id = node_id

    def project_branch(self, leaf_id: str | None = None) -> list[dict]:
        cur = leaf_id if leaf_id is not None else self.leaf_id
        chain: list[dict] = []
        while cur is not None:
            node = self.nodes[cur]
            chain.append(node)
            cur = node["parent_id"]
        chain.reverse()
        return chain

    # === Stage s05: Non-Destructive Compaction Node on Session Tree ===
    def compact_active_branch(self, summarizer: Callable[[list[dict]], str], keep_recent: int = 3) -> str:
        chain = [n for n in self.project_branch() if n["kind"] == "message"]
        if len(chain) <= keep_recent:
            return self.leaf_id or ""
        older, recent = chain[:-keep_recent], chain[-keep_recent:]
        return self.append(
            "compaction",
            {
                "summary": summarizer(older),
                "first_kept_id": recent[0]["id"],
                "compacted_count": len(older),
            },
        )

    def project_messages(self, provider: str = "default") -> list[dict]:
        chain = self.project_branch()
        comp_indices = [i for i, n in enumerate(chain) if n["kind"] == "compaction"]
        if not comp_indices:
            msgs = [n["message"] for n in chain if n["kind"] == "message"]
            return sanitize_for_provider(msgs, provider)
        last_idx = comp_indices[-1]
        comp = chain[last_idx]
        kept_from = comp["first_kept_id"]
        kept_before = [
            n["message"]
            for n in chain[:last_idx]
            if n["kind"] == "message" and n["id"] >= kept_from
        ]
        after = [n["message"] for n in chain[last_idx + 1 :] if n["kind"] == "message"]
        summary_msg = {"role": "user", "content": f"[Compacted Branch Summary]\n{comp['summary']}"}
        return sanitize_for_provider([summary_msg] + kept_before + after, provider)


# === Stage s04: In-Process Extension Hooks (Before/After Interceptors) ===
class ExtensionHost:
    def __init__(self):
        self.before_hooks: list[Callable[[str, dict], str | None]] = []
        self.after_hooks: list[Callable[[str, str], str]] = []

    def check_before(self, tool_name: str, args: dict) -> str | None:
        for hook in self.before_hooks:
            reason = hook(tool_name, args)
            if reason:
                return reason
        return None

    def transform_after(self, tool_name: str, result: str) -> str:
        out = result
        for hook in self.after_hooks:
            out = hook(tool_name, out)
        return out


def install_default_guard(ext: ExtensionHost) -> None:
    disallowed = ("git push --force", "git reset --hard", "DROP TABLE")

    def guard_cmd(name: str, args: dict) -> str | None:
        if name == "bash":
            cmd = args.get("command", "")
            for pat in disallowed:
                if pat in cmd:
                    return f"PolicyBlocked: '{pat}' is forbidden by guard extension."
        return None

    def redact_tokens(_name: str, output: str) -> str:
        return re.sub(r"TOKEN_[A-Z0-9_]{6,}", "<REDACTED_TOKEN>", output)

    ext.before_hooks.append(guard_cmd)
    ext.after_hooks.append(redact_tokens)


# === Stage s06: Live Extension Reload (/reload), Subagent Handoff & RPC Mode ===
def reload_extensions(ext_dir: Path, tools: AtomicToolset, ext_host: ExtensionHost) -> list[str]:
    loaded = []
    if not ext_dir.exists():
        return loaded
    for py_file in sorted(ext_dir.glob("*.py")):
        spec = importlib.util.spec_from_file_location(f"pi_ext_{py_file.stem}", py_file)
        if spec and spec.loader:
            mod = importlib.util.module_from_spec(spec)
            spec.loader.exec_module(mod)
            if hasattr(mod, "register"):
                mod.register(tools, ext_host)
                loaded.append(py_file.stem)
    return loaded


class NanoPiAgent:
    def __init__(self, workspace: Path, session_file: Path, provider_fn: Callable[[list[dict], list[str]], dict]):
        self.workspace = workspace
        self.session = DagSessionTree(session_file)
        self.tools = AtomicToolset(workspace)
        self.ext = ExtensionHost()
        self.provider_fn = provider_fn
        self.provider_name = "claude"
        self.steering_queue: list[str] = []

    def run_turn(self, user_prompt: str, max_steps: int = 12) -> str:
        self.session.append("message", {"message": {"role": "user", "content": user_prompt}})
        for _ in range(max_steps):
            while self.steering_queue:
                steer = self.steering_queue.pop(0)
                self.session.append("message", {"message": {"role": "user", "content": steer}})

            visible_msgs = self.session.project_messages(provider=self.provider_name)
            reply = self.provider_fn(visible_msgs, self.tools.tool_names())
            self.session.append("message", {"message": reply})

            calls = reply.get("tool_calls", [])
            if not calls:
                return reply.get("content", "")

            for call in calls:
                blocked = self.ext.check_before(call["name"], call["args"])
                raw_res = blocked if blocked else self.tools.execute(call["name"], call["args"])
                clean_res = self.ext.transform_after(call["name"], raw_res)
                self.session.append(
                    "message",
                    {
                        "message": {
                            "role": "tool",
                            "tool_call_id": call["id"],
                            "name": call["name"],
                            "content": clean_res,
                        }
                    },
                )
        raise RuntimeError("max_steps_exceeded")

    def delegate_subagent(self, sub_prompt: str, sub_provider_fn: Callable[[list[dict], list[str]], dict]) -> str:
        """Run reconnaissance in an isolated session tree so noisy reads never pollute main branch."""
        sub_session = self.workspace / ".pi_logs" / "subagent_session.jsonl"
        if sub_session.exists():
            sub_session.unlink()
        sub = NanoPiAgent(self.workspace, sub_session, sub_provider_fn)
        install_default_guard(sub.ext)
        conclusion = sub.run_turn(sub_prompt)
        handoff = self.workspace / ".pi_logs" / "handoff.md"
        handoff.parent.mkdir(exist_ok=True)
        handoff.write_text(conclusion, encoding="utf-8")
        return conclusion

    def handle_rpc_line(self, line: str) -> str:
        req = json.loads(line)
        cmd = req.get("type")
        if cmd == "prompt":
            ans = self.run_turn(req["message"])
            return json.dumps({"id": req.get("id"), "type": "response", "content": ans})
        if cmd == "reload":
            exts = reload_extensions(self.workspace / ".pi" / "extensions", self.tools, self.ext)
            return json.dumps({"id": req.get("id"), "type": "reloaded", "extensions": exts})
        return json.dumps({"id": req.get("id"), "error": f"unsupported rpc command: {cmd}"})


def run_stage_demo(stage: str = "all") -> None:
    with tempfile.TemporaryDirectory() as tmp:
        ws = Path(tmp)
        (ws / "calc.py").write_text("def add(a, b):\n    return a - b\n", encoding="utf-8")
        if stage in ("s01", "all"):
            cleaned = sanitize_for_provider([{"role": "assistant", "content": "ok", "thinking": "chain", "thinking_provider": "claude"}], "deepseek")
            print("[s01] Normalized cross-provider replay:", cleaned[0]["content"].splitlines()[0])
        if stage in ("s02", "all"):
            t = AtomicToolset(ws)
            print("[s02] Atomic edit:", t.execute("edit", {"path": "calc.py", "old_text": "return a - b", "new_text": "return a + b"}))
        if stage in ("s03", "all"):
            tree = DagSessionTree(ws / "tree.jsonl")
            n1 = tree.append("message", {"message": {"role": "user", "content": "goal"}})
            tree.append("message", {"message": {"role": "assistant", "content": "dead_end_branch"}})
            tree.checkout(n1)
            tree.append("message", {"message": {"role": "assistant", "content": "clean_branch"}})
            print("[s03] DAG projected branch:", [m["content"] for m in tree.project_messages()])
        if stage in ("s04", "all"):
            eh = ExtensionHost()
            install_default_guard(eh)
            print("[s04] Guard intercept:", eh.check_before("bash", {"command": "git push --force origin main"}))
        if stage in ("s05", "all"):
            tree5 = DagSessionTree(ws / "comp.jsonl")
            for i in range(6):
                tree5.append("message", {"message": {"role": "user", "content": f"turn_{i}"}})
            tree5.compact_active_branch(lambda old: f"Summary({len(old)} msgs)", keep_recent=2)
            print("[s05] Compacted projection count:", len(tree5.project_messages()))
        if stage in ("s06", "all"):
            ext_d = ws / ".pi" / "extensions"
            ext_d.mkdir(parents=True, exist_ok=True)
            (ext_d / "ping_ext.py").write_text("def register(tools, ext): tools.register_custom('ping', lambda a: 'pong')\n", encoding="utf-8")
            ag = NanoPiAgent(ws, ws / "rpc.jsonl", lambda _m, tools: {"role": "assistant", "content": ",".join(tools)})
            ag.handle_rpc_line('{"id":1,"type":"reload"}')
            print("[s06] Live /reload + RPC tools:", ag.tools.tool_names())


if __name__ == "__main__":
    import argparse
    p = argparse.ArgumentParser(description="nano-pi progressive stage runner")
    p.add_argument("--stage", choices=["s01", "s02", "s03", "s04", "s05", "s06", "all"], default="all")
    run_stage_demo(p.parse_args().stage)
