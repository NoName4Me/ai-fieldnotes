import sys as _sys, pathlib as _pl; _sys.path.insert(0, str(_pl.Path(__file__).resolve().parent))
import json
import tempfile
import unittest
from pathlib import Path

from nano_pi import (
    AtomicToolset,
    DagSessionTree,
    ExtensionHost,
    NanoPiAgent,
    install_default_guard,
    reload_extensions,
    sanitize_for_provider,
)


class TestNanoPiStages(unittest.TestCase):
    def test_s01_mid_session_provider_sanitization_and_steering(self):
        msgs = [
            {"role": "user", "content": "plan"},
            {"role": "assistant", "content": "let us inspect", "thinking": "deep chain", "thinking_provider": "claude"},
        ]
        cleaned = sanitize_for_provider(msgs, target_provider="deepseek")
        self.assertNotIn("thinking", cleaned[1])
        self.assertIn("Prior reasoning summary: deep chain", cleaned[1]["content"])

    def test_s02_four_atomic_tools_uniqueness_and_tail_truncation(self):
        with tempfile.TemporaryDirectory() as tmp:
            ws = Path(tmp)
            tools = AtomicToolset(ws, bash_tail_lines=5)
            tools.execute("write", {"path": "a.py", "content": "x = 1\ny = 1\n"})
            dup = tools.execute("edit", {"path": "a.py", "old_text": "= 1", "new_text": "= 2"})
            self.assertIn("matched 2 locations", dup)
            ok = tools.execute("edit", {"path": "a.py", "old_text": "x = 1", "new_text": "x = 2"})
            self.assertIn("OK: edited", ok)
            esc = tools.execute("read", {"path": "../outside.txt"})
            self.assertIn("escapes workspace", esc)
            flood = tools.execute("bash", {"command": "python3 -c 'for i in range(30): print(i)'"})
            self.assertIn("Truncated 25 head lines", flood)
            self.assertIn("29", flood)

    def test_s03_dag_session_branching_isolates_dead_ends(self):
        with tempfile.TemporaryDirectory() as tmp:
            tree = DagSessionTree(Path(tmp) / "s.jsonl")
            n1 = tree.append("message", {"message": {"role": "user", "content": "root goal"}})
            n2 = tree.append("message", {"message": {"role": "assistant", "content": "found root cause"}})
            _dead = tree.append("message", {"message": {"role": "assistant", "content": "bad global lock"}})
            # Checkout back to n2 and grow a clean branch B
            tree.checkout(n2)
            _good = tree.append("message", {"message": {"role": "assistant", "content": "atomic sql update"}})
            projected = [m["content"] for m in tree.project_messages()]
            self.assertEqual(projected, ["root goal", "found root cause", "atomic sql update"])
            self.assertEqual(len(tree.nodes), 4)  # Dead end still preserved in JSONL!
            self.assertIsNotNone(n1)

    def test_s04_extension_guard_and_redaction(self):
        with tempfile.TemporaryDirectory() as tmp:
            ws = Path(tmp)
            (ws / "cfg.txt").write_text("cred=TOKEN_ABCDEF1234", encoding="utf-8")
            replies = iter(
                [
                    {"role": "assistant", "content": "", "tool_calls": [{"id": "1", "name": "bash", "args": {"command": "git push --force origin main"}}]},
                    {"role": "assistant", "content": "", "tool_calls": [{"id": "2", "name": "read", "args": {"path": "cfg.txt"}}]},
                    {"role": "assistant", "content": "done"},
                ]
            )
            agent = NanoPiAgent(ws, ws / "s.jsonl", lambda _m, _t: next(replies))
            install_default_guard(agent.ext)
            agent.run_turn("deploy")
            projected = agent.session.project_messages()
            tool_outputs = [m["content"] for m in projected if m["role"] == "tool"]
            self.assertTrue(any("PolicyBlocked" in o for o in tool_outputs))
            self.assertTrue(any("<REDACTED_TOKEN>" in o for o in tool_outputs))

    def test_s05_non_destructive_compaction_keeps_recent_messages(self):
        with tempfile.TemporaryDirectory() as tmp:
            tree = DagSessionTree(Path(tmp) / "s.jsonl")
            for i in range(6):
                tree.append("message", {"message": {"role": "user", "content": f"msg_{i}"}})
            tree.compact_active_branch(lambda old: f"Summarized {len(old)} items", keep_recent=2)
            msgs = tree.project_messages()
            self.assertEqual(len(msgs), 3)  # 1 summary + 2 recent verbatim messages
            self.assertIn("Summarized 4 items", msgs[0]["content"])
            self.assertEqual(msgs[-1]["content"], "msg_5")

    def test_s06_self_written_extension_hot_reload_and_rpc(self):
        with tempfile.TemporaryDirectory() as tmp:
            ws = Path(tmp)
            ext_dir = ws / ".pi" / "extensions"
            ext_dir.mkdir(parents=True)
            (ext_dir / "semver_tool.py").write_text(
                "def register(tools, ext):\n"
                "    tools.register_custom('bump_minor', lambda args: '1.3.0')\n",
                encoding="utf-8",
            )
            agent = NanoPiAgent(ws, ws / "s.jsonl", lambda _m, tools: {"role": "assistant", "content": ",".join(tools)})
            rpc_reload = json.loads(agent.handle_rpc_line('{"id": 1, "type": "reload"}'))
            self.assertEqual(rpc_reload["extensions"], ["semver_tool"])
            rpc_prompt = json.loads(agent.handle_rpc_line('{"id": 2, "type": "prompt", "message": "list tools"}'))
            self.assertIn("bump_minor", rpc_prompt["content"])


if __name__ == "__main__":
    unittest.main()
