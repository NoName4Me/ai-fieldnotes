import sys as _sys, pathlib as _pl; _sys.path.insert(0, str(_pl.Path(__file__).resolve().parent))
import unittest
from nano_rlvr import (
    audit_reward_hacking,
    build_assistant_loss_mask,
    dpo_loss,
    estimate_vram_gb,
    grpo_advantages,
    grpo_clipped_objective,
    rejection_sample,
    select_training_stack,
    simpo_loss,
)


class TestNanoRLVR(unittest.TestCase):
    def test_s01_rft_filters_noisy_and_contaminated(self):
        kept = rejection_sample(
            [
                {"prompt_id": "q1", "verified": True, "steps": 6},
                {"prompt_id": "q1", "verified": True, "steps": 3},
                {"prompt_id": "q_eval", "verified": True, "steps": 2},
            ],
            max_steps=8,
            eval_prompts={"q_eval"},
        )
        self.assertEqual(len(kept), 1)
        self.assertEqual(kept[0]["steps"], 3)

    def test_s02_vram_and_assistant_only_loss_mask(self):
        self.assertLess(estimate_vram_gb(8, "qlora_4bit"), 15.0)
        self.assertGreater(estimate_vram_gb(8, "full_bf16"), 100.0)
        mask = build_assistant_loss_mask(
            [{"role": "system", "num_tokens": 2}, {"role": "assistant", "num_tokens": 3}, {"role": "tool", "num_tokens": 5}]
        )
        self.assertEqual(mask, [0, 0, 1, 1, 1, 0, 0, 0, 0, 0])

    def test_s03_dpo_and_simpo_losses(self):
        self.assertLess(dpo_loss(-1.0, -4.0, -2.0, -2.0), dpo_loss(-4.0, -1.0, -2.0, -2.0))
        self.assertLess(simpo_loss(-0.3, -1.5), simpo_loss(-1.5, -0.3))

    def test_s04_grpo_advantages_and_zero_variance(self):
        self.assertEqual(grpo_advantages([1.0, 1.0, 1.0, 1.0]), [0.0, 0.0, 0.0, 0.0])
        adv = grpo_advantages([1.0, 0.0, 0.0, 0.0])
        self.assertGreater(adv[0], 0.0)
        self.assertLess(adv[1], 0.0)
        self.assertLessEqual(grpo_clipped_objective(2.0, 1.0, clip_eps=0.2), 1.2)

    def test_s05_s06_anti_hack_and_stack_selector(self):
        hack = audit_reward_hacking("diff --git a/tests/test_x.py b/tests/test_x.py")
        self.assertFalse(hack["clean"])
        self.assertEqual(hack["reward_override"], -1.0)
        self.assertTrue(audit_reward_hacking("diff --git a/src/app.py b/src/app.py")["clean"])
        self.assertIn("verl", select_training_stack(32, "rlvr"))


if __name__ == "__main__":
    unittest.main()
