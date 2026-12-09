import unittest

from nano_kernel import (
    HARDWARE_CATALOG,
    CollectiveTopologySim,
    PagedKVAllocator,
    QuantizationKernelSim,
    RooflineAnalyzer,
    TiledGEMMSimulator,
    _deterministic_matrix,
    flash_attention_tiled,
    standard_attention,
)


class TestNanoKernel(unittest.TestCase):
    def test_s01_roofline_flips_from_memory_bound_decode_to_compute_bound_prefill(self) -> None:
        analyzer = RooflineAnalyzer(HARDWARE_CATALOG["H100-SXM5"])
        decode = analyzer.analyze_gemm(m_tokens=1, k_in=8192, n_out=28672, phase="decode")
        prefill = analyzer.analyze_gemm(m_tokens=2048, k_in=8192, n_out=28672, phase="prefill")
        self.assertEqual(decode.bottleneck, "MEMORY_BOUND")
        self.assertEqual(prefill.bottleneck, "COMPUTE_BOUND")
        self.assertGreater(prefill.achieved_tflops, decode.achieved_tflops * 100)

    def test_s02_tiling_reduces_hbm_and_padding_removes_bank_conflicts(self) -> None:
        unpadded = TiledGEMMSimulator.simulate(2048, 2048, 2048, smem_stride_elems=64)
        padded = TiledGEMMSimulator.simulate(2048, 2048, 2048, smem_stride_elems=66)
        self.assertGreater(unpadded.hbm_reduction_ratio, 100.0)
        self.assertEqual(unpadded.bank_conflict_ways, 32)
        self.assertEqual(padded.bank_conflict_ways, 1)

    def test_s03_flash_attention_matches_standard_attention_numerically(self) -> None:
        q = _deterministic_matrix(24, 8, 7)
        k = _deterministic_matrix(24, 8, 19)
        v = _deterministic_matrix(24, 8, 31)
        o_std, hbm_std = standard_attention(q, k, v)
        o_flash, hbm_flash = flash_attention_tiled(q, k, v, br=4, bc=6)
        max_diff = max(
            abs(o_std[i][j] - o_flash[i][j])
            for i in range(len(q))
            for j in range(len(q[0]))
        )
        self.assertLess(max_diff, 1e-12)
        self.assertLess(hbm_flash, hbm_std)

    def test_s04_paged_attention_cow_shares_prefix_and_isolates_writes(self) -> None:
        alloc = PagedKVAllocator(num_blocks=32, block_size=16)
        alloc.append_tokens("root", list(range(32)))  # 2 full blocks
        alloc.fork_sequence("root", "child_a")
        alloc.fork_sequence("root", "child_b")
        # Both shared prefix blocks have refcount == 3
        for bid in alloc.page_tables["root"]:
            self.assertEqual(alloc.blocks[bid].refcount, 3)
        # Appending to child_a allocates a new block without mutating root
        alloc.append_tokens("child_a", [999])
        self.assertEqual(len(alloc.page_tables["root"]), 2)
        self.assertEqual(len(alloc.page_tables["child_a"]), 3)
        stats = alloc.stats(max_seq_len_reserved=512)
        self.assertGreater(stats["memory_saving_ratio"], 10.0)

    def test_s05_per_group_int4_beats_per_tensor_under_outlier(self) -> None:
        weights = [((i % 13) - 6) * 0.05 for i in range(256)]
        weights[5] = 7.0
        pt = QuantizationKernelSim.quantize_dequantize(weights, bits=4, group_size=None)
        pg = QuantizationKernelSim.quantize_dequantize(weights, bits=4, group_size=32)
        self.assertGreater(pg.sqnr_db, pt.sqnr_db + 8.0)

    def test_s06_nvlink_preserves_mfu_far_better_than_pcie_for_tp8(self) -> None:
        nvl = CollectiveTopologySim.evaluate_tp_layer("NVLink-4 (H100)", 8, 64.0, 1.2)
        pcie = CollectiveTopologySim.evaluate_tp_layer("PCIe-Gen5", 8, 64.0, 1.2)
        self.assertGreater(nvl.effective_mfu_pct, 40.0)
        self.assertLess(pcie.effective_mfu_pct, 25.0)
        self.assertLess(nvl.comm_ms, pcie.comm_ms / 8.0)


if __name__ == "__main__":
    unittest.main()
