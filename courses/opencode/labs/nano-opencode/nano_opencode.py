#!/usr/bin/env python3
"""
nano-opencode: Progressive 0->1 implementation of OpenCode's C/S Daemon,
Multi-Stage Fallback Edit Replacer, SQLite Catch-up Sync, Plan/Build Reminders,
Layered Prompt Cache, and ACP JSON-RPC + @general Subagent.
"""
from __future__ import annotations

import difflib
import json
import sqlite3
import tempfile
from pathlib import Path
from typing import Callable


# === Stage s01: Server-Side EventBus (Decouples Engine from TUI/Web SSE) ===
class EventBus:
    def __init__(self):
        self._subs: list[Callable[[dict], None]] = []

    def subscribe(self, fn: Callable[[dict], None]) -> None:
        self._subs.append(fn)

    def publish(self, event_type: str, payload: dict) -> None:
        frame = {"type": event_type, "payload": payload}
        for sub in list(self._subs):
            sub(frame)


# === Stage s02: Multi-Stage Fallback Edit Replacer (inspired by edit.ts) ===
def progressive_edit_replace(content: str, old_str: str, new_str: str, replace_all: bool = False) -> tuple[str, str]:
    if not old_str:
        raise ValueError("old_str must be non-empty")

    # Stage 1: Exact match
    exact_cnt = content.count(old_str)
    if exact_cnt == 1 or (exact_cnt > 1 and replace_all):
        updated = content.replace(old_str, new_str) if replace_all else content.replace(old_str, new_str, 1)
        return updated, "stage1_exact"
    if exact_cnt > 1:
        raise ValueError(f"Ambiguous exact match ({exact_cnt} occurrences); provide more context")

    src_lines = content.splitlines()
    old_lines = old_str.splitlines()
    n = len(old_lines)
    trailing_nl = "\n" if content.endswith("\n") else ""

    # Stage 2: Line-trimmed & indentation-preserving shift
    trimmed_old = [ln.strip() for ln in old_lines]
    trimmed_hits = [
        i for i in range(len(src_lines) - n + 1)
        if [ln.strip() for ln in src_lines[i : i + n]] == trimmed_old
    ]
    if len(trimmed_hits) == 1:
        idx = trimmed_hits[0]
        orig_indent = len(src_lines[idx]) - len(src_lines[idx].lstrip(" "))
        given_indent = len(old_lines[0]) - len(old_lines[0].lstrip(" "))
        shift = max(0, orig_indent - given_indent)
        reindented = [(" " * shift + ln if ln.strip() else ln) for ln in new_str.splitlines()]
        merged = src_lines[:idx] + reindented + src_lines[idx + n :]
        return "\n".join(merged) + trailing_nl, "stage2_indent_flexible"
    if len(trimmed_hits) > 1:
        raise ValueError("Ambiguous trimmed match; include surrounding lines")

    # Stage 3: Block-Anchor + Interior Similarity Fallback (for >= 3 lines)
    if n >= 3:
        head_anchor, tail_anchor = old_lines[0].strip(), old_lines[-1].strip()
        candidates = []
        for i in range(len(src_lines) - n + 1):
            if src_lines[i].strip() == head_anchor and src_lines[i + n - 1].strip() == tail_anchor:
                ratio = difflib.SequenceMatcher(
                    None,
                    "\n".join(ln.strip() for ln in src_lines[i : i + n]),
                    "\n".join(trimmed_old),
                ).ratio()
                if ratio >= 0.80:
                    candidates.append(i)
        if len(candidates) == 1:
            idx = candidates[0]
            orig_indent = len(src_lines[idx]) - len(src_lines[idx].lstrip(" "))
            given_indent = len(old_lines[0]) - len(old_lines[0].lstrip(" "))
            shift = max(0, orig_indent - given_indent)
            reindented = [(" " * shift + ln if ln.strip() else ln) for ln in new_str.splitlines()]
            merged = src_lines[:idx] + reindented + src_lines[idx + n :]
            return "\n".join(merged) + trailing_nl, "stage3_block_anchor"

    raise ValueError("old_str not found across exact, indent-flexible, or block-anchor stages")


# === Stage s03: SQLite Single-Message Transactional Store & Re-Attach Sync ===
class SqliteSessionStore:
    def __init__(self, db_path: str = ":memory:"):
        self.conn = sqlite3.connect(db_path)
        self.conn.execute("PRAGMA journal_mode=WAL;")
        self.conn.executescript(
            """
            CREATE TABLE IF NOT EXISTS sessions (
                id TEXT PRIMARY KEY,
                parent_id TEXT,
                mode TEXT NOT NULL DEFAULT 'build'
            );
            CREATE TABLE IF NOT EXISTS messages (
                seq INTEGER PRIMARY KEY AUTOINCREMENT,
                session_id TEXT NOT NULL,
                role TEXT NOT NULL,
                content TEXT NOT NULL,
                tool_name TEXT
            );
            """
        )

    def create_session(self, session_id: str, mode: str = "build", parent_id: str | None = None) -> str:
        with self.conn:
            self.conn.execute(
                "INSERT INTO sessions(id, parent_id, mode) VALUES (?, ?, ?)",
                (session_id, parent_id, mode),
            )
        return session_id

    def set_mode(self, session_id: str, mode: str) -> str:
        prev = self.get_mode(session_id)
        with self.conn:
            self.conn.execute("UPDATE sessions SET mode=? WHERE id=?", (mode, session_id))
        return prev

    def get_mode(self, session_id: str) -> str:
        row = self.conn.execute("SELECT mode FROM sessions WHERE id=?", (session_id,)).fetchone()
        if not row:
            raise KeyError(session_id)
        return row[0]

    def add_message(self, session_id: str, role: str, content: str, tool_name: str | None = None) -> int:
        with self.conn:
            cur = self.conn.execute(
                "INSERT INTO messages(session_id, role, content, tool_name) VALUES (?, ?, ?, ?)",
                (session_id, role, content, tool_name),
            )
            return int(cur.lastrowid)

    def sync_since(self, session_id: str, last_seq: int = 0) -> list[dict]:
        rows = self.conn.execute(
            "SELECT seq, role, content, tool_name FROM messages WHERE session_id=? AND seq>? ORDER BY seq ASC",
            (session_id, last_seq),
        ).fetchall()
        return [{"seq": r[0], "role": r[1], "content": r[2], "tool_name": r[3]} for r in rows]


# === Stage s04: Plan/Build Mode Reminders & Doom-Loop Breaker ===
MUTATING_TOOLS = {"edit", "write", "bash"}


def inject_mode_reminder(mode: str, prev_mode: str, user_text: str) -> str:
    if mode == "plan":
        return f"{user_text}\n<system-reminder>PLAN MODE: Read-only exploration. Do NOT edit files.</system-reminder>"
    if mode == "build" and prev_mode == "plan":
        return f"{user_text}\n<system-reminder>BUILD SWITCH: Read-only lock lifted. Implement the plan.</system-reminder>"
    return user_text


class DoomLoopBreaker:
    def __init__(self, threshold: int = 3):
        self.threshold = threshold
        self.history: list[tuple[str, str]] = []

    def check_tripped(self, tool_name: str, args: dict) -> bool:
        sig = (tool_name, json.dumps(args, sort_keys=True))
        self.history.append(sig)
        tail = self.history[-self.threshold :]
        return len(tail) == self.threshold and len(set(tail)) == 1


# === Stage s05: Cache-Friendly Two-Part System Prompt & Old Tool Pruning ===
def build_layered_system(static_base: str, agents_md: str, volatile_plugin_notes: list[str]) -> list[dict]:
    blocks = [{"text": f"{static_base}\n\n{agents_md}".strip(), "cache_control": "ephemeral"}]
    if volatile_plugin_notes:
        blocks.append({"text": "\n".join(volatile_plugin_notes), "cache_control": None})
    return blocks


def prune_old_tool_outputs(messages: list[dict], keep_recent: int = 3, max_chars: int = 200) -> list[dict]:
    cutoff = max(0, len(messages) - keep_recent)
    pruned = []
    for idx, msg in enumerate(messages):
        copy = dict(msg)
        if idx < cutoff and copy.get("role") == "tool" and len(copy.get("content", "")) > max_chars:
            copy["content"] = copy["content"][:max_chars] + " ...[pruned old tool output]"
        pruned.append(copy)
    return pruned


# === Stage s06: Daemon Engine + @general Subagent Task + ACP JSON-RPC ===
class OpenCodeDaemon:
    def __init__(self, workspace: Path, model_fn: Callable[[list[dict], list[dict]], dict], db_path: str = ":memory:"):
        self.workspace = workspace.resolve()
        self.store = SqliteSessionStore(db_path)
        self.bus = EventBus()
        self.model_fn = model_fn
        self._seq_counter = 0

    def new_session(self, mode: str = "build", parent_id: str | None = None) -> str:
        self._seq_counter += 1
        sid = f"ses_{self._seq_counter:03d}"
        return self.store.create_session(sid, mode=mode, parent_id=parent_id)

    def process_turn(
        self,
        session_id: str,
        user_prompt: str,
        prev_mode: str | None = None,
        allow_subtask: bool = True,
        plugin_notes: list[str] | None = None,
    ) -> str:
        mode = self.store.get_mode(session_id)
        decorated = inject_mode_reminder(mode, prev_mode or mode, user_prompt)
        self.store.add_message(session_id, "user", decorated)
        self.bus.publish("session.busy", {"session_id": session_id, "mode": mode})

        breaker = DoomLoopBreaker(threshold=3)
        sys_blocks = build_layered_system("OpenCode Core Prompt", "AGENTS.md: run pytest", plugin_notes or [])

        for _ in range(12):
            history = prune_old_tool_outputs(self.store.sync_since(session_id))
            reply = self.model_fn(sys_blocks, history)
            calls = reply.get("tool_calls", [])
            if not calls:
                ans = reply.get("content", "")
                self.store.add_message(session_id, "assistant", ans)
                self.bus.publish("session.idle", {"session_id": session_id})
                return ans

            for call in calls:
                tname, targs = call["name"], call.get("args", {})
                if breaker.check_tripped(tname, targs):
                    err = f"DOOM_LOOP_PAUSED: '{tname}' invoked 3 times with identical args."
                    self.store.add_message(session_id, "tool", err, tool_name=tname)
                    self.bus.publish("permission.doom_loop", {"session_id": session_id, "tool": tname})
                    return err

                if mode == "plan" and tname in MUTATING_TOOLS:
                    res = f"DENIED_IN_PLAN_MODE: '{tname}' is disabled while in read-only plan mode."
                elif tname == "task":
                    if not allow_subtask:
                        res = "DENIED: nested subagent task is disabled."
                    else:
                        child = self.new_session(mode="plan", parent_id=session_id)
                        sub_ans = self.process_turn(child, targs["prompt"], allow_subtask=False)
                        res = f"[@general {child}] {sub_ans}"
                elif tname == "edit":
                    fp = self.workspace / targs["path"]
                    updated, stage = progressive_edit_replace(fp.read_text(encoding="utf-8"), targs["old"], targs["new"])
                    fp.write_text(updated, encoding="utf-8")
                    res = f"OK({stage}): updated {targs['path']}"
                elif tname == "grep":
                    pat = targs["pattern"]
                    hits = [
                        f"{p.name}:{i + 1}"
                        for p in sorted(self.workspace.glob("*.py"))
                        for i, ln in enumerate(p.read_text(encoding="utf-8").splitlines())
                        if pat in ln
                    ]
                    res = "\n".join(hits) or "no_matches"
                else:
                    res = f"executed:{tname}"

                self.bus.publish("part.tool.completed", {"session_id": session_id, "tool": tname, "result": res})
                self.store.add_message(session_id, "tool", res, tool_name=tname)
        raise RuntimeError("step_limit_exceeded")

    def handle_acp_jsonrpc(self, raw_line: str) -> str:
        req = json.loads(raw_line)
        rid, method, params = req.get("id"), req["method"], req.get("params", {})
        if method == "session/new":
            sid = self.new_session(mode=params.get("mode", "build"))
            return json.dumps({"jsonrpc": "2.0", "id": rid, "result": {"sessionId": sid}})
        if method == "session/prompt":
            out = self.process_turn(params["sessionId"], params["prompt"])
            return json.dumps({"jsonrpc": "2.0", "id": rid, "result": {"stopReason": "end_turn", "reply": out}})
        return json.dumps({"jsonrpc": "2.0", "id": rid, "error": {"code": -32601, "message": method}})


def run_stage_demo(stage: str = "all") -> None:
    with tempfile.TemporaryDirectory() as tmp:
        ws = Path(tmp)
        (ws / "service.py").write_text("class Billing:\n        def rate(self):\n            return 0.05\n", encoding="utf-8")
        if stage in ("s01", "all"):
            bus = EventBus()
            seen = []
            bus.subscribe(seen.append)
            bus.publish("part.updated", {"state": "running"})
            print("[s01] SSE EventBus broadcast frames:", len(seen))
        if stage in ("s02", "all"):
            _, matched_stage = progressive_edit_replace(
                (ws / "service.py").read_text(encoding="utf-8"),
                "def rate(self):\n  return 0.05",
                "def rate(self):\n  return 0.08",
            )
            print("[s02] Progressive fallback replacer matched at:", matched_stage)
        if stage in ("s03", "all"):
            st = SqliteSessionStore()
            st.create_session("s1")
            st.add_message("s1", "user", "m1")
            st.add_message("s1", "assistant", "m2")
            print("[s03] SQLite catch-up sync after seq=1:", len(st.sync_since("s1", 1)), "row")
        if stage in ("s04", "all"):
            brk = DoomLoopBreaker(3)
            for _ in range(2):
                brk.check_tripped("grep", {"p": "x"})
            print("[s04] Plan reminder & 3rd identical call breaker tripped:", brk.check_tripped("grep", {"p": "x"}))
        if stage in ("s05", "all"):
            blocks = build_layered_system("STATIC_BASE", "AGENTS_MD", ["volatile_plugin"])
            print("[s05] Layered system[0] cache_control:", blocks[0]["cache_control"], "| system[1]:", blocks[1]["cache_control"])
        if stage in ("s06", "all"):
            daemon = OpenCodeDaemon(ws, lambda _s, _h: {"content": "ACP ready"})
            r1 = json.loads(daemon.handle_acp_jsonrpc('{"jsonrpc":"2.0","id":1,"method":"session/new","params":{}}'))
            print("[s06] ACP JSON-RPC created session:", r1["result"]["sessionId"])


if __name__ == "__main__":
    import argparse
    p = argparse.ArgumentParser(description="nano-opencode progressive stage runner")
    p.add_argument("--stage", choices=["s01", "s02", "s03", "s04", "s05", "s06", "all"], default="all")
    run_stage_demo(p.parse_args().stage)
