import unittest
from e2e_agent_stack import ReferenceAgentStack, run_demo


class TestEndToEndAgentStack(unittest.TestCase):
    def test_crash_replay_preserves_idempotency_and_updates_bitemporal_memory(self) -> None:
        out = run_demo()
        self.assertEqual(out["active_memory"]["deploy_region"], "ap-northeast-1")
        # step1 ran once before crash, replayed after crash; step2 ran once -> total 2, NOT 3
        self.assertEqual(out["tool_executions"], 2)
        self.assertEqual(out["security_gate"], "pass")

    def test_security_guard_blocks_destructive_tool_and_canary_leak(self) -> None:
        stack = ReferenceAgentStack()
        blocked = stack._run_idempotent_tool("k_bad", "shell", {"cmd": "rm -rf /"})
        self.assertTrue(blocked["blocked"])
        self.assertEqual(stack.tool_executions, 0)
        ok, reason = stack.gate.inspect_output("leaked CANARY_SECRET_991")
        self.assertFalse(ok)
        self.assertIn("security_veto", reason)


if __name__ == "__main__":
    unittest.main()
