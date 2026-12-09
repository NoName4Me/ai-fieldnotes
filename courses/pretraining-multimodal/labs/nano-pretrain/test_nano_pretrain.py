import unittest

from nano_pretrain import (
    Cluster3DConfig,
    DiTAndMultimodalSim,
    MemoryActivationSim,
    Parallelism3DSim,
    PretrainStackSelector,
    ScalingAndTokenizerSim,
    StabilityFaultSim,
)


class TestNanoPretrain(unittest.TestCase):
    def test_s01_chinchilla_ratio_and_tokenizer_tax(self) -> None:
        opt = ScalingAndTokenizerSim.chinchilla_optimal(1.2e23)
        self.assertAlmostEqual(opt["tokens_per_param"], 20.0, places=5)
        tax = ScalingAndTokenizerSim.tokenizer_tax(4000, 1000, 3000, 1500)
        self.assertEqual(tax["zh_relative_sequence_tax"], 2.0)

    def test_s02_zero3_cuts_static_memory_and_more_microbatches_shrink_bubble(self) -> None:
        z0 = Parallelism3DSim.analyze(Cluster3DConfig(params_b=70, dp=8, tp=8, pp=4, microbatches=8, zero_stage=0))
        z3 = Parallelism3DSim.analyze(Cluster3DConfig(params_b=70, dp=8, tp=8, pp=4, microbatches=64, zero_stage=3))
        self.assertLess(z3["static_mem_per_gpu_gb"], z0["static_mem_per_gpu_gb"] / 4.0)
        self.assertLess(z3["pp_bubble_ratio"], z0["pp_bubble_ratio"])

    def test_s03_selective_recompute_slashes_activation_memory(self) -> None:
        raw = MemoryActivationSim.activation_mem_gb(80, 131072, 1, 8192, tp=8, cp=4, recompute_mode="none")
        sel = MemoryActivationSim.activation_mem_gb(80, 131072, 1, 8192, tp=8, cp=4, recompute_mode="selective")
        self.assertLess(sel["activation_mem_gb"], raw["activation_mem_gb"] * 0.35)
        self.assertEqual(sel["effective_seq_per_gpu"], 4096)

    def test_s04_async_checkpointing_improves_cluster_goodput(self) -> None:
        sync_g = StabilityFaultSim.effective_goodput(4096, 2000, 30, 4.5, 8.0, async_ckpt=False)
        async_g = StabilityFaultSim.effective_goodput(4096, 2000, 30, 4.5, 8.0, async_ckpt=True)
        self.assertGreater(async_g["goodput_ratio"], sync_g["goodput_ratio"])

    def test_s05_patchify_and_flow_matching_velocity(self) -> None:
        self.assertEqual(DiTAndMultimodalSim.patchify_tokens(1024, 1024, 16), 4096)
        fm = DiTAndMultimodalSim.flow_matching_step([1.0, -2.0], [5.0, 2.0], 0.25)
        self.assertEqual(fm["xt"], [2.0, -1.0])
        self.assertEqual(fm["target_velocity"], [4.0, 4.0])

    def test_s06_stack_router_picks_megatron_at_scale(self) -> None:
        rec = PretrainStackSelector.recommend(2048, 70, False, False)
        self.assertIn("Megatron-Core", rec["stack"])


if __name__ == "__main__":
    unittest.main()
