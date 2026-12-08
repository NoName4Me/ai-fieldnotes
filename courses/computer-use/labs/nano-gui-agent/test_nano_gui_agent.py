import sys as _sys, pathlib as _pl; _sys.path.insert(0, str(_pl.Path(__file__).resolve().parent))
import unittest
from nano_gui_agent import (
    VisualLoopBreaker,
    denormalize_point,
    extract_som_elements,
    guard_gui_action,
    prune_visual_history,
    select_computer_use_stack,
)


class TestNanoGuiAgent(unittest.TestCase):
    def test_s01_som_filters_non_interactive_and_occluded(self):
        els = extract_som_elements(
            [
                {"role": "generic", "label": "wrapper", "visible": True},
                {"role": "button", "label": "Submit", "visible": True, "occluded": False},
                {"role": "link", "label": "Blocked", "visible": True, "occluded": True},
            ]
        )
        self.assertEqual(len(els), 1)
        self.assertEqual(els[0]["som_id"], 1)
        self.assertEqual(els[0]["label"], "Submit")

    def test_s02_normalized_coordinate_clamping(self):
        self.assertEqual(denormalize_point(500, 500, 1440, 900), (720, 450))
        self.assertEqual(denormalize_point(1500, -20, 1000, 800), (1000, 0))

    def test_s03_visual_history_gc(self):
        turns = [{"action": f"a{i}", "image_tokens": 1000} for i in range(6)]
        pruned = prune_visual_history(turns, keep_last_images=2)
        self.assertEqual(sum(t["image_tokens"] for t in pruned), 2000)

    def test_s04_safety_gate_blocks_pay_and_takeover(self):
        self.assertEqual(guard_gui_action("click", "Next Page", "https://site.example"), "ALLOW")
        self.assertEqual(guard_gui_action("click", "Confirm & Pay", "https://site.example/pay"), "REQUIRE_USER_APPROVAL")
        self.assertEqual(guard_gui_action("click", "Sign In 2FA", "https://site.example/login"), "PAUSE_HUMAN_TAKEOVER")

    def test_s05_s06_loop_breaker_and_router(self):
        br = VisualLoopBreaker(max_stagnant=3)
        self.assertEqual(br.observe("https://a.example", ["Btn"]), "OK")
        self.assertEqual(br.observe("https://a.example", ["Btn"]), "OK")
        self.assertEqual(br.observe("https://a.example", ["Btn"]), "TRIP_STUCK_BREAKER")
        self.assertIn("Playwright MCP", select_computer_use_stack(False, True, False))
        self.assertIn("UI-TARS", select_computer_use_stack(False, False, True))


if __name__ == "__main__":
    unittest.main()
