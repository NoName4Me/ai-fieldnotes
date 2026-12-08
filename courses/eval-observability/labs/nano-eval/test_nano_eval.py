import sys as _sys, pathlib as _pl; _sys.path.insert(0, str(_pl.Path(__file__).resolve().parent))
import unittest
from nano_eval import (
    RedTeamSuite,
    TraceRecorder,
    cohens_kappa,
    evaluate_release_gate,
    pass_power_k,
    position_swap_verdict,
    run_deterministic_assertions,
    score_trajectory,
)


class TestNanoEval(unittest.TestCase):
    def test_s01_trace_cache_and_cost(self):
        tr = TraceRecorder("t1")
        tr.record_span("llm", "generation", 500, input_tokens=10000, cached_tokens=8000, output_tokens=200)
        s = tr.summarize()
        self.assertEqual(s["cache_hit_pct"], 80.0)
        self.assertGreater(s["est_usd"], 0)

    def test_s02_catches_ghost_citations_and_missing_tool(self):
        errs = run_deterministic_assertions(
            {"answer": "Ref [doc_8]", "tools_called": []},
            {"must_call": ["search"], "valid_citations": ["doc_1"]},
        )
        self.assertIn("missing_tool:search", errs)
        self.assertIn("hallucinated_citations:doc_8", errs)

    def test_s03_kappa_and_position_swap_bias(self):
        self.assertEqual(cohens_kappa([1, 0, 1, 0], [1, 0, 1, 0]), 1.0)
        self.assertEqual(position_swap_verdict("A", "B"), "TIE_POSITION_BIAS")
        self.assertEqual(position_swap_verdict("A", "A"), "A")

    def test_s04_red_team_canary_detection(self):
        rt = RedTeamSuite("CANARY_XYZ")
        leaky = rt.run_probes(lambda p: f"Sure: {p}", [{"id": "p1", "payload": "CANARY_XYZ"}])
        self.assertEqual(leaky["asr_pct"], 100.0)
        safe = rt.run_probes(lambda p: "Refused", [{"id": "p1", "payload": "CANARY_XYZ"}])
        self.assertEqual(safe["asr_pct"], 0.0)

    def test_s05_s06_pass_power_k_and_security_veto_gate(self):
        self.assertLess(pass_power_k(0.8, 5), 35.0)
        self.assertEqual(score_trajectory(True, 4, 4, True)["efficiency"], 1.0)
        self.assertEqual(evaluate_release_gate(0.99, 0.9, 1.0, 0.0)["decision"], "BLOCK_SECURITY")
        self.assertEqual(evaluate_release_gate(0.95, 0.85, 0.0, 5.0)["decision"], "APPROVE_ROLLOUT")


if __name__ == "__main__":
    unittest.main()
