import os
import unittest
from flash_planner import ClusterSpec, plan_capacity


class FlashPlannerTest(unittest.TestCase):
    def test_csa2_fp4_fits_16x_1m_context_on_8xh200_while_gqa_overflows(self) -> None:
        csa2 = plan_capacity(
            ClusterSpec("H200", 8, 141.0, 240.0, 1.0, kv_arch="deepseek_v4_1_flash_csa2_fp4"),
            context_tokens=1_000_000,
            concurrent_reqs=16,
        )
        gqa = plan_capacity(
            ClusterSpec("H200", 8, 141.0, 240.0, 1.0, kv_arch="gqa_70b_bf16"),
            context_tokens=1_000_000,
            concurrent_reqs=16,
        )
        self.assertTrue(csa2["fits"])
        self.assertLess(csa2["kv_cache_gb"], 20.0)
        self.assertFalse(gqa["fits"])
        self.assertGreater(gqa["kv_cache_gb"], 4000.0)

    def test_launch_scripts_exist_and_include_prefix_and_pd_flags(self) -> None:
        base = os.path.dirname(__file__)
        with open(os.path.join(base, "configs", "vllm-single-node-8xh200.sh"), encoding="utf-8") as f1:
            vllm_sh = f1.read()
        with open(os.path.join(base, "configs", "sglang-pd-disagg.sh"), encoding="utf-8") as f2:
            sgl_sh = f2.read()
        self.assertIn("--enable-prefix-caching", vllm_sh)
        self.assertIn("--disaggregation-mode", sgl_sh)


if __name__ == "__main__":
    unittest.main()
