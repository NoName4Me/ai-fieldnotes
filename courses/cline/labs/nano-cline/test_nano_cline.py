import sys as _sys, pathlib as _pl; _sys.path.insert(0, str(_pl.Path(__file__).resolve().parent))
import tempfile
import unittest
from pathlib import Path

from nano_cline import (
    AutoApprovePolicy,
    DualModelRouter,
    NanoClineTask,
     apply_search_replace_blocks,
)


class TestNanoClineStages(unittest.TestCase):
    def test_s02_multi_block_cursor_advancing_search_replace(self):
        src = "import os\n\ndef a():\n    return 1\n\ndef b():\n    return 1\n"
        diff = (
            "------- SEARCH\nimport os\n=======\nimport os, sys\n+++++++ REPLACE\n"
            "------- SEARCH\ndef b():\n    return 1\n=======\ndef b():\n    return 2\n+++++++ REPLACE"
        )
        out = apply_search_replace_blocks(src, diff)
        self.assertIn("import os, sys", out)
        self.assertIn("def a():\n    return 1", out)
        self.assertIn("def b():\n    return 2", out)

    def test_s01_reject_with_feedback_steers_model(self):
        with tempfile.TemporaryDirectory() as tmp:
            ws = Path(tmp)
            act_turns = iter(
                [
                    {"role": "assistant", "tool_call": {"name": "execute_command", "args": {"cmd": "pip install heavy"}}},
                    {"role": "assistant", "content": "Switched to stdlib per user feedback."},
                ]
            )
            router = DualModelRouter(lambda *_: {}, lambda _s, _m: next(act_turns), initial_mode="act")
            task = NanoClineTask(
                ws,
                router,
                policy=AutoApprovePolicy(allow_commands=False),
                approval_cb=lambda _c: {"approved": False, "feedback": "Use Python stdlib only"},
            )
            res = task.run("implement hash")
            self.assertEqual(res, "Switched to stdlib per user feedback.")
            self.assertIn("Use Python stdlib only", task.messages[2]["content"])

    def test_s03_s04_s05_dual_model_linter_self_heal_and_shadow_restore(self):
        with tempfile.TemporaryDirectory() as tmp:
            ws = Path(tmp)
            # Pre-existing legacy broken file must NOT be reported as a newly introduced error!
            (ws / "legacy.py").write_text("def broken(\n", encoding="utf-8")
            (ws / "app.py").write_text("x = 1\n", encoding="utf-8")

            plan_turns = iter(
                [{"role": "assistant", "tool_call": {"name": "plan_mode_respond", "args": {"plan": "update x"}}}]
            )
            act_turns = iter(
                [
                    {"role": "assistant", "tool_call": {"name": "replace_in_file", "args": {"path": "app.py", "diff": "------- SEARCH\nx = 1\n=======\nx = (1 + 2\n+++++++ REPLACE"}}},
                    {"role": "assistant", "tool_call": {"name": "replace_in_file", "args": {"path": "app.py", "diff": "------- SEARCH\nx = (1 + 2\n=======\nx = (1 + 2)\n+++++++ REPLACE"}}},
                    {"role": "assistant", "content": "All clean"},
                ]
            )
            task = NanoClineTask(ws, DualModelRouter(lambda _s, _m: next(plan_turns), lambda _s, _m: next(act_turns)))
            ans = task.run("update app")
            self.assertEqual(ans, "All clean")
            # Check delta diagnostics caught app.py syntax error while ignoring legacy.py!
            diag_msg = task.messages[4]["content"]
            self.assertIn("app.py", diag_msg)
            self.assertNotIn("legacy.py", diag_msg)

            # Test ShadowCheckpointTracker rollback to initial snapshot
            (ws / "extra_junk.txt").write_text("junk", encoding="utf-8")
            task.checkpoints.restore_workspace("chk_01_initial")
            self.assertEqual((ws / "app.py").read_text(encoding="utf-8"), "x = 1\n")
            self.assertFalse((ws / "extra_junk.txt").exists())

    def test_s06_clinerules_and_progressive_skills(self):
        with tempfile.TemporaryDirectory() as tmp:
            ws = Path(tmp)
            (ws / ".clinerules").mkdir()
            (ws / ".clinerules" / "01-style.md").write_text("Always use type hints.", encoding="utf-8")
            captured_sys = []

            def act_model(sys_p, msgs):
                captured_sys.append(sys_p)
                if len(msgs) == 1:
                    return {"role": "assistant", "tool_call": {"name": "load_skill", "args": {"name": "db_mig"}}}
                return {"role": "assistant", "content": "Migration ready"}

            task = NanoClineTask(ws, DualModelRouter(act_model, act_model, initial_mode="act"))
            task.skills.register("db_mig", "Database migration SOP", "STEP 1: Always add CONCURRENTLY index.")
            task.run("create index")
            self.assertIn("Always use type hints.", captured_sys[0])
            self.assertNotIn("CONCURRENTLY", captured_sys[0])  # Full body hidden until load_skill called!
            self.assertIn("CONCURRENTLY", task.messages[2]["content"])


if __name__ == "__main__":
    unittest.main()
