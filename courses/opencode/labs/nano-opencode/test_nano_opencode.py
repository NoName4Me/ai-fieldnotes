import sys as _sys, pathlib as _pl; _sys.path.insert(0, str(_pl.Path(__file__).resolve().parent))
import json
import tempfile
import unittest
from pathlib import Path

from nano_opencode import (
    OpenCodeDaemon,
    build_layered_system,
    progressive_edit_replace,
    prune_old_tool_outputs,
)


class TestNanoOpenCodeStages(unittest.TestCase):
    def test_s02_progressive_replacer_exact_indent_and_block_anchor(self):
        src = "class Svc:\n        def calc(self, x):\n            # long verbose comment v1\n            return x + 1\n"
        # Indentation drift (model writes 0/2 spaces instead of 8/12 spaces) + slightly drifted middle comment
        updated, stage = progressive_edit_replace(
            src,
            "def calc(self, x):\n  # long verbose comment\n  return x + 1",
            "def calc(self, x):\n  return x * 2",
        )
        self.assertEqual(stage, "stage3_block_anchor")
        self.assertIn("        def calc(self, x):\n          return x * 2", updated)

    def test_s01_s03_sse_bus_and_sqlite_reattach_catchup(self):
        with tempfile.TemporaryDirectory() as tmp:
            daemon = OpenCodeDaemon(Path(tmp), lambda _s, _h: {"content": "ok"})
            events = []
            daemon.bus.subscribe(events.append)
            sid = daemon.new_session()
            daemon.process_turn(sid, "first turn")
            daemon.process_turn(sid, "second turn")
            missed = daemon.store.sync_since(sid, last_seq=2)
            self.assertEqual(len(missed), 2)
            self.assertIn("session.busy", [e["type"] for e in events])

    def test_s04_plan_mode_blocks_writes_and_doom_loop_trips(self):
        with tempfile.TemporaryDirectory() as tmp:
            ws = Path(tmp)
            (ws / "a.py").write_text("v = 1\n", encoding="utf-8")
            turns = iter(
                [
                    {"tool_calls": [{"name": "edit", "args": {"path": "a.py", "old": "v = 1", "new": "v = 2"}}]},
                    {"content": "Here is the read-only plan."},
                ]
            )
            daemon = OpenCodeDaemon(ws, lambda _s, _h: next(turns))
            sid = daemon.new_session(mode="plan")
            daemon.process_turn(sid, "change v")
            self.assertEqual((ws / "a.py").read_text(encoding="utf-8"), "v = 1\n")

            # Doom loop: 3 identical grep calls
            doom_daemon = OpenCodeDaemon(
                ws,
                lambda _s, _h: {"tool_calls": [{"name": "grep", "args": {"pattern": "missing_sym"}}]},
            )
            sid2 = doom_daemon.new_session(mode="build")
            out = doom_daemon.process_turn(sid2, "find symbol")
            self.assertIn("DOOM_LOOP_PAUSED", out)

    def test_s05_layered_system_cache_and_pruning(self):
        blocks = build_layered_system("BASE", "AGENTS", ["plugin_hint_1"])
        self.assertEqual(blocks[0]["cache_control"], "ephemeral")
        self.assertIsNone(blocks[1]["cache_control"])
        msgs = [{"role": "tool", "content": "X" * 500}, {"role": "user", "content": "recent"}]
        pruned = prune_old_tool_outputs(msgs, keep_recent=1, max_chars=50)
        self.assertIn("[pruned old tool output]", pruned[0]["content"])

    def test_s06_subagent_isolation_and_acp_jsonrpc(self):
        with tempfile.TemporaryDirectory() as tmp:
            ws = Path(tmp)
            (ws / "mod.py").write_text("PORT = 9090\n", encoding="utf-8")

            def fake_model(_sys, hist):
                last = hist[-1]["content"]
                if "PORT?" in last and hist[-1]["role"] == "user":
                    return {"tool_calls": [{"name": "grep", "args": {"pattern": "PORT"}}]}
                if hist[-1]["tool_name"] == "grep":
                    return {"content": "Found PORT in mod.py:1"}
                if "delegate" in last:
                    return {"tool_calls": [{"name": "task", "args": {"prompt": "Where is PORT?"}}]}
                return {"content": f"Summary: {last}"}

            daemon = OpenCodeDaemon(ws, fake_model)
            r1 = json.loads(daemon.handle_acp_jsonrpc('{"jsonrpc":"2.0","id":1,"method":"session/new","params":{}}'))
            sid = r1["result"]["sessionId"]
            r2 = json.loads(
                daemon.handle_acp_jsonrpc(
                    json.dumps({"jsonrpc": "2.0", "id": 2, "method": "session/prompt", "params": {"sessionId": sid, "prompt": "Please delegate"}})
                )
            )
            self.assertIn("Found PORT in mod.py:1", r2["result"]["reply"])
            # Main session only has 4 rows (user, tool(task), assistant), grep noise stayed in child session!
            main_rows = daemon.store.sync_since(sid, 0)
            self.assertFalse(any(r["tool_name"] == "grep" for r in main_rows))


if __name__ == "__main__":
    unittest.main()
