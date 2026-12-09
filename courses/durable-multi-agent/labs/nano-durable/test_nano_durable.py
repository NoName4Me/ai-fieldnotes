import unittest
from nano_durable import (
    AgentCard,
    CheckpointedGraph,
    DurableWorkflowEngine,
    FinOpsGateway,
    IdempotentSagaCoordinator,
    MultiAgentSupervisor,
    delegate_a2a_task,
)


class TestNanoDurable(unittest.TestCase):
    def test_s01_deterministic_replay_skips_completed_activities(self) -> None:
        engine = DurableWorkflowEngine()
        calls = {"s1": 0, "s2": 0}

        def run_wf(crash: bool) -> str:
            engine.run_activity("step1", lambda: (calls.__setitem__("s1", calls["s1"] + 1), "ok1")[1])
            if crash:
                raise RuntimeError("crash")
            return engine.run_activity("step2", lambda: (calls.__setitem__("s2", calls["s2"] + 1), "ok2")[1])

        with self.assertRaises(RuntimeError):
            run_wf(crash=True)
        res = run_wf(crash=False)
        self.assertEqual(res, "ok2")
        self.assertEqual(calls["s1"], 1)  # Replayed from history, not re-executed
        self.assertEqual(calls["s2"], 1)

    def test_s02_checkpointer_interrupts_and_resumes_with_human_approval(self) -> None:
        g = CheckpointedGraph()
        p = g.run("t1", {"svc": "payments"})
        self.assertEqual(p.interrupted_for, "human_approval_required")
        still_paused = g.run("t1")
        self.assertEqual(still_paused.interrupted_for, "human_approval_required")
        done = g.run("t1", approval={"approved": True, "reviewer": "bob"})
        self.assertTrue(done.state["deployed"])
        self.assertIsNone(done.interrupted_for)

    def test_s03_supervisor_detects_ping_pong_cycle(self) -> None:
        sup = MultiAgentSupervisor(max_hops=10, cycle_window=4)
        res = sup.execute([("a", "b"), ("b", "a"), ("a", "b"), ("b", "a")])
        self.assertEqual(res["status"], "tripped_ping_pong_cycle")

    def test_s04_a2a_attenuates_permissions_and_compresses_context(self) -> None:
        card = AgentCard("auditor", ["scan"], {"repo:read"})
        res = delegate_a2a_task({"repo:read", "repo:write"}, {"repo:read", "prod:admin"}, card, 20000, "Clean scan")
        self.assertEqual(res["effective_scopes"], ["repo:read"])
        self.assertIn("prod:admin", res["denied_scopes"])
        self.assertGreater(res["context_saved_pct"], 95.0)

    def test_s05_idempotency_and_lifo_saga_compensation(self) -> None:
        coord = IdempotentSagaCoordinator()
        count = {"n": 0}
        for _ in range(4):
            coord.execute_idempotent("k1", lambda: (count.__setitem__("n", count["n"] + 1), "done")[1])
        self.assertEqual(count["n"], 1)

        saga = coord.run_saga([
            ("s1", lambda: None, lambda: None),
            ("s2", lambda: None, lambda: None),
            ("s3", lambda: (_ for _ in ()).throw(RuntimeError("boom")), lambda: None),
        ])
        self.assertEqual(saga["status"], "rolled_back")
        self.assertEqual(saga["compensated"], ["s2", "s1"])

    def test_s06_finops_cache_routing_and_budget_breaker(self) -> None:
        gw = FinOpsGateway(max_task_budget_usd=0.02)
        c1 = gw.route_and_call("hello", complexity=0.1, tokens=1000)
        c2 = gw.route_and_call("HELLO ", complexity=0.1, tokens=1000)
        c3 = gw.route_and_call("huge task", complexity=0.9, tokens=5000)
        self.assertEqual(c1["model"], "small-fast")
        self.assertEqual(c2["decision"], "cache_hit")
        self.assertEqual(c3["decision"], "circuit_breaker_open")


if __name__ == "__main__":
    unittest.main()
