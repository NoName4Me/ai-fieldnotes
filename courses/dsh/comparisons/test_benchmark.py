import unittest
from benchmark_fault_matrix import run_all_scenarios, run_paradigm, FaultConfig


class BenchmarkFaultMatrixTest(unittest.TestCase):
    def test_all_scenarios_matrix(self) -> None:
        results = run_all_scenarios()
        self.assertEqual(len(results), 15)

    def test_idempotency_prevents_duplicate_write_on_timeout(self) -> None:
        dsh = run_paradigm("event_loop_harness", "timeout", FaultConfig(write_timeout_after_remote_commit=True))
        actor = run_paradigm("actor_message_bus", "timeout", FaultConfig(write_timeout_after_remote_commit=True))
        self.assertEqual(dsh.remote_writes, 1)
        self.assertTrue(dsh.duplicate_write_prevented)
        self.assertEqual(actor.remote_writes, 2)
        self.assertFalse(actor.duplicate_write_prevented)

    def test_checkpoint_avoids_replaying_completed_reads_after_crash(self) -> None:
        graph = run_paradigm("state_graph_pregel", "crash", FaultConfig(worker_crash_after_read=True))
        actor = run_paradigm("actor_message_bus", "crash", FaultConfig(worker_crash_after_read=True))
        self.assertTrue(graph.recovered_without_replaying_read)
        self.assertFalse(actor.recovered_without_replaying_read)
        self.assertLess(graph.prompt_tokens, actor.prompt_tokens)


if __name__ == "__main__":
    unittest.main()
