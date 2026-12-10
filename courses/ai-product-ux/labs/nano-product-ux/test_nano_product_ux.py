import unittest

import nano_product_ux as ux


class TestNanoProductUX(unittest.TestCase):
    def test_s01_streaming_reduces_perceived_latency(self) -> None:
        prof = ux.StreamProfile(ttft_ms=600, itl_ms=30, output_tokens=200, skeleton_ms=80, tool_preflight_ms=1000)
        res = ux.simulate_streaming_ux(prof)
        self.assertTrue(res["doherty_compliant"])
        self.assertGreater(res["perceived_reduction_pct"], 50.0)
        self.assertLess(res["perceived_streaming_ms"], res["blocking_ttfmp_ms"])

    def test_s02_generative_ui_router_validates_and_falls_back(self) -> None:
        valid = ux.route_generative_ui({
            "component": "diff_card",
            "props": {"file_path": "app.py", "hunks": ["+x=1"], "reversible": True},
        })
        self.assertTrue(valid["valid"])
        self.assertEqual(valid["rendered_component"], "diff_card")

        invalid = ux.route_generative_ui({
            "component": "comparison_table",
            "props": {"columns": ["A", "B"], "rows": [["only_one"]]},
            "fallback_text": "safe",
        })
        self.assertFalse(invalid["valid"])
        self.assertEqual(invalid["rendered_component"], "markdown_fallback")
        self.assertIn("row_column_arity_mismatch", invalid["reason"])

    def test_s03_risk_gate_batching_reduces_fatigue(self) -> None:
        actions = [{"type": "read", "reversible": True, "external": False}] * 10 + [
            {"type": "send_email", "reversible": False, "external": True}
        ] * 9
        unbatched = ux.simulate_approval_fatigue(actions, session_hours=0.5, batch_tier2=False)
        batched = ux.simulate_approval_fatigue(actions, session_hours=0.5, batch_tier2=True)
        self.assertEqual(unbatched["health"], "fatigued")
        self.assertEqual(batched["health"], "healthy")
        self.assertLess(batched["rubber_stamp_risk"], unbatched["rubber_stamp_risk"])

    def test_s04_design_token_linter_catches_slop_and_contrast(self) -> None:
        self.assertGreaterEqual(ux.wcag_contrast_ratio("#0f172a", "#f5f7fa"), 15.0)
        self.assertLess(ux.wcag_contrast_ratio("#94a3b8", "#f5f7fa"), 4.5)
        res = ux.lint_design_tokens(
            html_snippet='<div style="background:linear-gradient(90deg,#8b5cf6,#ec4899)">🔥 AI</div>',
            used_colors=["#8b5cf6"],
            allowed_palette={"#0f172a", "#f5f7fa"},
            fg_bg_pairs=[("#94a3b8", "#f5f7fa")],
            font_weights=[300, 400, 500, 700],
        )
        self.assertFalse(res["passed"])
        self.assertIn("decorative_emoji_detected", res["violations"])
        self.assertIn("generic_purple_gradient_slop", res["violations"])

    def test_s05_visual_layout_taste_scorer(self) -> None:
        good = ux.score_visual_layout({
            "horizontal_overflow_px": 0,
            "min_hit_target_px": 48,
            "whitespace_ratio": 0.40,
            "grid_alignment_drift_px": 0,
            "heading_body_ratio": 2.0,
        })
        bad = ux.score_visual_layout({
            "horizontal_overflow_px": 24,
            "min_hit_target_px": 28,
            "whitespace_ratio": 0.15,
            "grid_alignment_drift_px": 8,
            "heading_body_ratio": 1.1,
        })
        self.assertEqual(good["grade"], "A")
        self.assertEqual(bad["grade"], "C")
        self.assertGreater(good["taste_score"], bad["taste_score"] + 40)

    def test_s06_trust_calibration_detects_overconfidence(self) -> None:
        overconf = ux.evaluate_trust_calibration([
            {"confidence": 0.95, "correct": False, "accepted": True, "reverted": True, "edit_ratio": 0.7},
            {"confidence": 0.90, "correct": False, "accepted": True, "reverted": True, "edit_ratio": 0.6},
        ])
        self.assertEqual(overconf["diagnosis"], "overconfident_trust_erosion")
        self.assertGreater(overconf["ece"], 0.8)
        self.assertEqual(overconf["accept_then_revert_rate"], 1.0)


if __name__ == "__main__":
    unittest.main()
