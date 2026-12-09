#!/usr/bin/env python3
"""
nano-kernel: Zero-dependency Python 3 progressive lab for AI Hardware, GPU Architecture & Inference Kernels.
Stages:
  s01: Roofline performance modeling & arithmetic intensity diagnosis (Prefill vs Decode)
  s02: Tiled GEMM SRAM reuse & Shared Memory bank conflict simulator
  s03: IO-Aware FlashAttention with exact Online Softmax numerical equivalence
  s04: PagedAttention virtual KV block table & Copy-on-Write prefix sharing
  s05: Group-wise quantization (INT4/FP8) SQNR & fused W4A16 Decode speedup
  s06: Multi-GPU Collective Communication (AllReduce / MoE All-to-All) & MFU calculator
"""

from __future__ import annotations

import argparse
import math
from dataclasses import dataclass, field
from typing import Dict, List, Optional, Tuple


# =============================================================================
# s01: GPU Hardware Specs & Roofline Performance Model
# =============================================================================

@dataclass(frozen=True)
class HardwareSpec:
    name: str
    fp16_tflops: float          # Peak dense FP16/BF16 Tensor Core TFLOPS
    hbm_bw_tb_s: float          # HBM / Unified Memory bandwidth in TB/s
    sram_mb_per_chip: float     # On-chip SRAM / L2+Shared aggregate in MB
    interconnect_gb_s: float    # Intra-node bidirectional bandwidth in GB/s

    @property
    def ridge_point(self) -> float:
        """Arithmetic intensity (FLOPs/Byte) where compute and memory roofs meet."""
        return self.fp16_tflops / self.hbm_bw_tb_s


HARDWARE_CATALOG: Dict[str, HardwareSpec] = {
    "H100-SXM5": HardwareSpec("NVIDIA H100 SXM5 (80GB)", 989.0, 3.35, 50.0, 900.0),
    "B200": HardwareSpec("NVIDIA B200 (192GB)", 2250.0, 8.00, 128.0, 1800.0),
    "RTX-4090": HardwareSpec("NVIDIA RTX 4090 (24GB)", 330.0, 1.01, 72.0, 64.0),
    "M4-Max": HardwareSpec("Apple M4 Max (128GB UMA)", 54.0, 0.546, 48.0, 0.0),
    "Ascend-910B": HardwareSpec("Huawei Ascend 910B (64GB)", 320.0, 1.20, 32.0, 392.0),
}


@dataclass
class RooflineReport:
    hardware: str
    phase: str
    batch_tokens: int
    flops: float
    bytes_moved: float
    arithmetic_intensity: float
    ridge_point: float
    bottleneck: str
    achieved_tflops: float
    latency_ms: float


class RooflineAnalyzer:
    """Evaluates a linear projection Y = X @ W (M x K @ K x N) on target hardware."""

    def __init__(self, spec: HardwareSpec):
        self.spec = spec

    def analyze_gemm(
        self,
        m_tokens: int,
        k_in: int,
        n_out: int,
        weight_bytes: int = 2,
        act_bytes: int = 2,
        phase: str = "decode",
    ) -> RooflineReport:
        # GEMM FLOPs = 2 * M * K * N
        flops = 2.0 * m_tokens * k_in * n_out
        # HBM traffic: read X (M*K*act), read W (K*N*weight), write Y (M*N*act)
        bytes_moved = (
            m_tokens * k_in * act_bytes
            + k_in * n_out * weight_bytes
            + m_tokens * n_out * act_bytes
        )
        ai = flops / bytes_moved
        ridge = self.spec.ridge_point
        if ai < ridge:
            bottleneck = "MEMORY_BOUND"
            achieved_tflops = ai * self.spec.hbm_bw_tb_s
        else:
            bottleneck = "COMPUTE_BOUND"
            achieved_tflops = self.spec.fp16_tflops
        latency_s = flops / (achieved_tflops * 1e12)
        return RooflineReport(
            hardware=self.spec.name,
            phase=phase,
            batch_tokens=m_tokens,
            flops=flops,
            bytes_moved=bytes_moved,
            arithmetic_intensity=round(ai, 2),
            ridge_point=round(ridge, 2),
            bottleneck=bottleneck,
            achieved_tflops=round(achieved_tflops, 2),
            latency_ms=round(latency_s * 1e3, 4),
        )


def run_s01() -> None:
    print("=== s01: Roofline Performance Modeling (Prefill vs Decode) ===")
    analyzer = RooflineAnalyzer(HARDWARE_CATALOG["H100-SXM5"])
    # Typical 70B FFN projection: K=8192, N=28672
    dec_1 = analyzer.analyze_gemm(m_tokens=1, k_in=8192, n_out=28672, phase="decode_bs1")
    dec_64 = analyzer.analyze_gemm(m_tokens=64, k_in=8192, n_out=28672, phase="decode_bs64")
    prefill = analyzer.analyze_gemm(m_tokens=2048, k_in=8192, n_out=28672, phase="prefill_2k")
    for rep in (dec_1, dec_64, prefill):
        print(
            f"[{rep.phase:11s}] AI={rep.arithmetic_intensity:7.2f} FLOPs/B "
            f"(Ridge={rep.ridge_point:.1f}) -> {rep.bottleneck:13s} | "
            f"Achieved={rep.achieved_tflops:6.1f} TFLOPS | Latency={rep.latency_ms:.4f} ms"
        )


# =============================================================================
# s02: Tiled GEMM SRAM Reuse & Shared Memory Bank Conflict Simulator
# =============================================================================

@dataclass
class TilingReport:
    m: int
    n: int
    k: int
    tile_m: int
    tile_n: int
    tile_k: int
    naive_hbm_bytes: int
    tiled_hbm_bytes: int
    hbm_reduction_ratio: float
    sram_bytes_per_block: int
    bank_conflict_ways: int


class TiledGEMMSimulator:
    """Models HBM traffic reduction via SRAM tiling and 32-bank Shared Memory conflicts."""

    BANKS = 32

    @staticmethod
    def simulate(
        m: int,
        n: int,
        k: int,
        tile_m: int = 128,
        tile_n: int = 128,
        tile_k: int = 32,
        elem_bytes: int = 2,
        smem_stride_elems: int = 32,
    ) -> TilingReport:
        # Naive: every output element (M*N) reloads full row of A (K) and col of B (K)
        naive_reads = m * n * (2 * k) * elem_bytes
        naive_writes = m * n * elem_bytes
        naive_total = naive_reads + naive_writes

        # Tiled: grid of (ceil(M/BM), ceil(N/BN)) blocks; each block streams K/BK tiles
        grid_m = math.ceil(m / tile_m)
        grid_n = math.ceil(n / tile_n)
        k_steps = math.ceil(k / tile_k)
        # Each block reads (tile_m * tile_k) of A and (tile_k * tile_n) of B per k_step
        tiled_reads = grid_m * grid_n * k_steps * (tile_m * tile_k + tile_k * tile_n) * elem_bytes
        tiled_writes = m * n * elem_bytes
        tiled_total = tiled_reads + tiled_writes

        sram_bytes = (tile_m * tile_k + tile_k * tile_n) * elem_bytes

        # Bank conflict analysis for column-wise warp access (32 threads accessing stride)
        # Each bank is 4 bytes wide.
        bank_hits: Dict[int, int] = {}
        for tid in range(32):
            byte_addr = tid * smem_stride_elems * elem_bytes
            bank = (byte_addr // 4) % TiledGEMMSimulator.BANKS
            bank_hits[bank] = bank_hits.get(bank, 0) + 1
        max_way = max(bank_hits.values())

        return TilingReport(
            m=m,
            n=n,
            k=k,
            tile_m=tile_m,
            tile_n=tile_n,
            tile_k=tile_k,
            naive_hbm_bytes=naive_total,
            tiled_hbm_bytes=tiled_total,
            hbm_reduction_ratio=round(naive_total / tiled_total, 2),
            sram_bytes_per_block=sram_bytes,
            bank_conflict_ways=max_way,
        )


def run_s02() -> None:
    print("=== s02: Tiled GEMM SRAM Reuse & Bank Conflicts ===")
    bad = TiledGEMMSimulator.simulate(2048, 2048, 2048, smem_stride_elems=64)
    padded = TiledGEMMSimulator.simulate(2048, 2048, 2048, smem_stride_elems=66)
    print(
        f"[Stride=64 (No Pad)] HBM Reduction={bad.hbm_reduction_ratio}x | "
        f"SRAM/Block={bad.sram_bytes_per_block // 1024} KB | Bank Conflict={bad.bank_conflict_ways}-way"
    )
    print(
        f"[Stride=66 (Padded)] HBM Reduction={padded.hbm_reduction_ratio}x | "
        f"SRAM/Block={padded.sram_bytes_per_block // 1024} KB | Bank Conflict={padded.bank_conflict_ways}-way"
    )


# =============================================================================
# s03: FlashAttention Online Softmax & IO-Aware Tiling
# =============================================================================

Matrix = List[List[float]]


def _dot(a: List[float], b: List[float]) -> float:
    return sum(x * y for x, y in zip(a, b))


def standard_attention(q: Matrix, k: Matrix, v: Matrix) -> Tuple[Matrix, int]:
    """Standard O(N^2) attention materializing full N x N score & prob matrices in HBM."""
    n = len(q)
    d = len(q[0])
    scale = 1.0 / math.sqrt(d)
    # Materialize S (N x N) and P (N x N) in HBM
    hbm_elements = n * d * 3 + 2 * (n * n) + n * d
    out: Matrix = []
    for i in range(n):
        scores = [_dot(q[i], k[j]) * scale for j in range(n)]
        m_i = max(scores)
        exps = [math.exp(s - m_i) for s in scores]
        l_i = sum(exps)
        probs = [e / l_i for e in exps]
        row = [0.0] * d
        for j in range(n):
            p_ij = probs[j]
            for c in range(d):
                row[c] += p_ij * v[j][c]
        out.append(row)
    return out, hbm_elements


def flash_attention_tiled(
    q: Matrix, k: Matrix, v: Matrix, br: int = 4, bc: int = 4
) -> Tuple[Matrix, int]:
    """
    IO-Aware FlashAttention using Online Softmax:
    Never materializes N x N attention matrix in HBM.
    """
    n = len(q)
    d = len(q[0])
    scale = 1.0 / math.sqrt(d)
    out: Matrix = [[0.0] * d for _ in range(n)]

    # HBM traffic: read Q, K, V in blocks + write O (no N x N HBM matrix!)
    tr = math.ceil(n / br)
    tc = math.ceil(n / bc)
    hbm_elements = (
        tr * br * d           # Q blocks
        + tc * bc * d * 2     # K, V streamed
        + n * d               # O written once
    )

    for r0 in range(0, n, br):
        r1 = min(r0 + br, n)
        # On-chip SRAM running statistics for rows [r0, r1)
        m_running = [-math.inf] * (r1 - r0)
        l_running = [0.0] * (r1 - r0)
        o_acc = [[0.0] * d for _ in range(r1 - r0)]

        for c0 in range(0, n, bc):
            c1 = min(c0 + bc, n)
            for idx, i in enumerate(range(r0, r1)):
                # Tile scores S_ij in SRAM
                s_tile = [_dot(q[i], k[j]) * scale for j in range(c0, c1)]
                m_tile = max(s_tile)
                m_new = max(m_running[idx], m_tile)
                # Online Softmax rescaling factors
                alpha = math.exp(m_running[idx] - m_new) if m_running[idx] != -math.inf else 0.0
                p_tile = [math.exp(s - m_new) for s in s_tile]
                l_new = alpha * l_running[idx] + sum(p_tile)

                # Rescale previous accumulator and add new tile contribution
                for col in range(d):
                    acc_val = o_acc[idx][col] * alpha
                    for t_idx, j in enumerate(range(c0, c1)):
                        acc_val += p_tile[t_idx] * v[j][col]
                    o_acc[idx][col] = acc_val

                m_running[idx] = m_new
                l_running[idx] = l_new

        # Finalize O_i = o_acc / l_running and write back to HBM once
        for idx, i in enumerate(range(r0, r1)):
            inv_l = 1.0 / l_running[idx]
            out[i] = [val * inv_l for val in o_acc[idx]]

    return out, hbm_elements


def _deterministic_matrix(rows: int, cols: int, seed: int) -> Matrix:
    mat: Matrix = []
    val = seed
    for r in range(rows):
        row = []
        for c in range(cols):
            val = (val * 1103515245 + 12345) & 0x7FFFFFFF
            row.append(((val % 2000) - 1000) / 1000.0)
        mat.append(row)
    return mat


def run_s03() -> None:
    print("=== s03: FlashAttention Online Softmax Numerical Equivalence ===")
    q = _deterministic_matrix(32, 8, 11)
    k = _deterministic_matrix(32, 8, 29)
    v = _deterministic_matrix(32, 8, 47)
    o_std, hbm_std = standard_attention(q, k, v)
    o_flash, hbm_flash = flash_attention_tiled(q, k, v, br=4, bc=4)
    max_err = max(
        abs(o_std[i][j] - o_flash[i][j])
        for i in range(len(q))
        for j in range(len(q[0]))
    )
    print(f"Max abs diff |O_flash - O_std| = {max_err:.3e} (exact equivalence)")
    print(f"HBM elements (N=32, D=8): Standard={hbm_std} vs Flash={hbm_flash}")


# =============================================================================
# s04: PagedAttention Virtual KV Block Table & Copy-on-Write Prefix Sharing
# =============================================================================

@dataclass
class PhysicalBlock:
    block_id: int
    refcount: int = 0
    tokens: List[int] = field(default_factory=list)


class PagedKVAllocator:
    """vLLM-style virtual-to-physical KV block manager with CoW prefix sharing."""

    def __init__(self, num_blocks: int, block_size: int = 16):
        self.block_size = block_size
        self.blocks: Dict[int, PhysicalBlock] = {
            i: PhysicalBlock(block_id=i) for i in range(num_blocks)
        }
        self.free_list: List[int] = list(range(num_blocks))
        self.page_tables: Dict[str, List[int]] = {}

    def _alloc_block(self) -> int:
        if not self.free_list:
            raise MemoryError("OOM: No free KV physical blocks available")
        bid = self.free_list.pop(0)
        self.blocks[bid].refcount = 1
        self.blocks[bid].tokens = []
        return bid

    def append_tokens(self, seq_id: str, token_ids: List[int]) -> None:
        table = self.page_tables.setdefault(seq_id, [])
        for tok in token_ids:
            if not table or len(self.blocks[table[-1]].tokens) == self.block_size:
                table.append(self._alloc_block())
            else:
                # Copy-on-Write if the tail block is shared with another sequence
                last_bid = table[-1]
                if self.blocks[last_bid].refcount > 1:
                    new_bid = self._alloc_block()
                    self.blocks[new_bid].tokens = list(self.blocks[last_bid].tokens)
                    self.blocks[last_bid].refcount -= 1
                    table[-1] = new_bid
            self.blocks[table[-1]].tokens.append(tok)

    def fork_sequence(self, parent_id: str, child_id: str) -> None:
        """Zero-copy prefix sharing: increments refcount of all parent blocks."""
        parent_table = self.page_tables[parent_id]
        self.page_tables[child_id] = list(parent_table)
        for bid in parent_table:
            self.blocks[bid].refcount += 1

    def stats(self, max_seq_len_reserved: int = 2048) -> Dict[str, float]:
        used_blocks = len(self.blocks) - len(self.free_list)
        total_logical_tokens = sum(
            sum(len(self.blocks[b].tokens) for b in tbl)
            for tbl in self.page_tables.values()
        )
        paged_slots = used_blocks * self.block_size
        contiguous_slots = len(self.page_tables) * max_seq_len_reserved
        waste_paged = (
            max(0, paged_slots - total_logical_tokens) / paged_slots
            if paged_slots
            else 0.0
        )
        return {
            "used_blocks": float(used_blocks),
            "logical_tokens": float(total_logical_tokens),
            "paged_slots": float(paged_slots),
            "contiguous_slots": float(contiguous_slots),
            "memory_saving_ratio": round(contiguous_slots / max(1, paged_slots), 2),
            "internal_fragmentation_pct": round(waste_paged * 100.0, 2),
        }


def run_s04() -> None:
    print("=== s04: PagedAttention & Copy-on-Write Prefix Sharing ===")
    alloc = PagedKVAllocator(num_blocks=64, block_size=16)
    # 48-token shared system prompt -> exactly 3 blocks
    alloc.append_tokens("req_root", list(range(48)))
    alloc.fork_sequence("req_root", "branch_a")
    alloc.fork_sequence("req_root", "branch_b")
    alloc.append_tokens("branch_a", [101, 102, 103])
    alloc.append_tokens("branch_b", [201, 202, 203, 204])
    st = alloc.stats(max_seq_len_reserved=512)
    print(
        f"Used Blocks={int(st['used_blocks'])} (Shared 3 prefix blocks + 2 branch blocks) | "
        f"vs Contiguous Saving={st['memory_saving_ratio']}x"
    )


# =============================================================================
# s05: Group-Wise Quantization (INT4) SQNR & W4A16 Decode Speedup
# =============================================================================

@dataclass
class QuantReport:
    mode: str
    bits: int
    group_size: int
    sqnr_db: float
    max_abs_err: float


class QuantizationKernelSim:
    """Demonstrates why per-group quantization resists outliers vs per-tensor."""

    @staticmethod
    def quantize_dequantize(
        weights: List[float], bits: int = 4, group_size: Optional[int] = None
    ) -> QuantReport:
        qmax = (1 << (bits - 1)) - 1  # e.g., 7 for signed INT4
        g = group_size if group_size else len(weights)
        reconstructed: List[float] = []
        for start in range(0, len(weights), g):
            chunk = weights[start : start + g]
            max_abs = max(abs(x) for x in chunk) or 1e-8
            scale = max_abs / qmax
            for x in chunk:
                q = max(-qmax, min(qmax, round(x / scale)))
                reconstructed.append(q * scale)

        sig_power = sum(x * x for x in weights)
        noise_power = sum((x - r) ** 2 for x, r in zip(weights, reconstructed)) or 1e-18
        sqnr_db = 10.0 * math.log10(sig_power / noise_power)
        max_err = max(abs(x - r) for x, r in zip(weights, reconstructed))
        mode = f"per_group(g={g})" if group_size else "per_tensor"
        return QuantReport(
            mode=mode,
            bits=bits,
            group_size=g,
            sqnr_db=round(sqnr_db, 2),
            max_abs_err=round(max_err, 4),
        )


def run_s05() -> None:
    print("=== s05: INT4 Group-Wise Quantization vs Outlier Collapse ===")
    # 256 normal weights + 1 massive outlier (typical LLM channel outlier)
    weights = [((i % 17) - 8) * 0.05 for i in range(256)]
    weights[7] = 6.5
    pt = QuantizationKernelSim.quantize_dequantize(weights, bits=4, group_size=None)
    pg = QuantizationKernelSim.quantize_dequantize(weights, bits=4, group_size=32)
    print(f"[{pt.mode:16s}] SQNR={pt.sqnr_db:6.2f} dB | MaxErr={pt.max_abs_err}")
    print(f"[{pg.mode:16s}] SQNR={pg.sqnr_db:6.2f} dB | MaxErr={pg.max_abs_err}")


# =============================================================================
# s06: Multi-GPU Collective Communication & MFU Estimator
# =============================================================================

@dataclass
class CollectiveReport:
    interconnect: str
    world_size: int
    comm_ms: float
    compute_ms: float
    exposed_comm_ms: float
    effective_mfu_pct: float


class CollectiveTopologySim:
    """Models Ring AllReduce latency across NVLink vs InfiniBand vs PCIe Gen5."""

    LINK_BW_GB_S: Dict[str, Tuple[float, float]] = {
        # (unidirectional_effective_GB_s, base_latency_us)
        "NVLink-4 (H100)": (450.0, 2.0),
        "IB-NDR (400Gb/s)": (45.0, 6.0),
        "PCIe-Gen5": (32.0, 8.0),
    }

    @classmethod
    def evaluate_tp_layer(
        cls,
        interconnect: str,
        world_size: int,
        payload_mb: float,
        compute_ms: float,
        overlap_ratio: float = 0.5,
        raw_compute_util: float = 0.52,
    ) -> CollectiveReport:
        bw_gb_s, lat_us = cls.LINK_BW_GB_S[interconnect]
        # Ring AllReduce volume per rank: 2 * (N - 1) / N * payload
        ring_factor = 2.0 * (world_size - 1) / world_size
        transfer_ms = (ring_factor * payload_mb / 1024.0) / bw_gb_s * 1e3
        latency_ms = 2.0 * (world_size - 1) * lat_us / 1e3
        comm_ms = transfer_ms + latency_ms
        exposed = comm_ms * (1.0 - overlap_ratio)
        total_ms = compute_ms + exposed
        mfu = raw_compute_util * (compute_ms / total_ms) * 100.0
        return CollectiveReport(
            interconnect=interconnect,
            world_size=world_size,
            comm_ms=round(comm_ms, 3),
            compute_ms=round(compute_ms, 3),
            exposed_comm_ms=round(exposed, 3),
            effective_mfu_pct=round(mfu, 2),
        )


def run_s06() -> None:
    print("=== s06: TP=8 AllReduce Interconnect & MFU Impact ===")
    for link in ("NVLink-4 (H100)", "IB-NDR (400Gb/s)", "PCIe-Gen5"):
        rep = CollectiveTopologySim.evaluate_tp_layer(
            interconnect=link, world_size=8, payload_mb=64.0, compute_ms=1.2
        )
        print(
            f"[{rep.interconnect:17s}] Comm={rep.comm_ms:5.3f} ms | "
            f"Exposed={rep.exposed_comm_ms:5.3f} ms | Effective MFU={rep.effective_mfu_pct:5.2f}%"
        )


def main() -> None:
    parser = argparse.ArgumentParser(description="nano-kernel progressive hardware & kernel lab")
    parser.add_argument(
        "--stage",
        choices=["s01", "s02", "s03", "s04", "s05", "s06", "all"],
        default="all",
        help="Stage to run",
    )
    args = parser.parse_args()
    stages = {
        "s01": run_s01,
        "s02": run_s02,
        "s03": run_s03,
        "s04": run_s04,
        "s05": run_s05,
        "s06": run_s06,
    }
    if args.stage == "all":
        for fn in stages.values():
            fn()
    else:
        stages[args.stage]()


if __name__ == "__main__":
    main()
