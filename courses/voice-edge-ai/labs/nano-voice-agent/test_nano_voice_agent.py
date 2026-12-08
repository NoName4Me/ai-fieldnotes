import sys as _sys, pathlib as _pl; _sys.path.insert(0, str(_pl.Path(__file__).resolve().parent))
import unittest
from nano_voice_agent import (
    BargeInSession,
    SemanticTurnDetector,
    chunk_streaming_sentences,
    compute_voice_latency_budget,
    estimate_edge_bandwidth_tps,
    select_voice_edge_stack,
)


class TestNanoVoiceAgent(unittest.TestCase):
    def test_s01_latency_budget_grading(self):
        self.assertEqual(compute_voice_latency_budget(200, 100, 150, 100)["grade"], "EXCELLENT")
        self.assertEqual(compute_voice_latency_budget(600, 200, 500, 200)["grade"], "TOO_SLOW")

    def test_s02_semantic_turn_detector_extends_patience_on_incomplete(self):
        td = SemanticTurnDetector()
        self.assertEqual(td.recommended_wait_ms("帮我取消订单"), 250)
        self.assertEqual(td.recommended_wait_ms("我的订单号是"), 1400)

    def test_s03_barge_in_flushes_buffer_and_truncates_unspoken_history(self):
        sess = BargeInSession()
        sess.start_assistant_reply(["句一，", "句二，", "句三。"])
        res = sess.interrupt(spoken_clauses=1)
        self.assertTrue(res["buffer_cleared"])
        self.assertEqual(res["dropped_clauses"], 2)
        self.assertIn("句一", res["committed"])
        self.assertNotIn("句二", res["committed"])
        self.assertIn("[interrupted]", res["committed"])

    def test_s04_streaming_tts_strips_markdown_and_urls(self):
        chunks = chunk_streaming_sentences("**你好**，详情见 https://example.com ！")
        self.assertEqual(len(chunks), 2)
        self.assertFalse(any("*" in c or "https://" in c for c in chunks))

    def test_s05_s06_edge_bandwidth_and_stack_router(self):
        fast = estimate_edge_bandwidth_tps(546, 8, 4)
        self.assertTrue(fast["realtime_voice_ready"])
        self.assertGreater(fast["est_tps"], 60.0)
        self.assertIn("LiveKit", select_voice_edge_stack("prod_webrtc_phone"))
        self.assertIn("MLX", select_voice_edge_stack("apple_edge_local"))


if __name__ == "__main__":
    unittest.main()
