#!/usr/bin/env python3
"""
nano-memory: Zero-dependency progressive 0->1 Long-Term Memory Engine
combining Mem0 reconciliation, Graphiti bi-temporal edges, Letta core/archival paging,
and forgetting-curve decay with strict multi-tenant isolation.
"""
from __future__ import annotations

import argparse
import math


# === Stage s01: Cache-Safe Working Memory Budget Allocator ===
def pack_working_memory(static_system: str, recent_history: list[str], recalled_facts: list[str], max_chars: int) -> dict:
    remaining = max(0, max_chars - len(static_system))
    mem_cap = remaining // 4
    kept_mem: list[str] = []
    used = 0
    for f in recalled_facts:
        if used + len(f) <= mem_cap:
            kept_mem.append(f)
            used += len(f)
    return {"system_slot0": static_system, "history_slot1": recent_history, "recalled_slot2": kept_mem}


# === Stage s02: Atomic Fact Distillation (Noise Filter) ===
EPHEMERAL_HINTS = ("thanks", "hello", "weather", "谢谢", "你好", "天气")


def distill_atomic_facts(utterances: list[str]) -> list[str]:
    out = []
    for u in utterances:
        clean = u.strip()
        low = clean.lower()
        if len(clean) >= 10 and not any(h in low for h in EPHEMERAL_HINTS):
            out.append(clean)
    return out


# === Stage s03: Mem0-Style Four-Op Conflict Resolver (ADD/UPDATE/DELETE/NOOP) ===
class MemoryReconciler:
    def __init__(self):
        self.active: dict[str, dict] = {}
        self.archive: list[dict] = []

    def apply(self, key: str, value: str | None) -> str:
        if value is None:
            if key in self.active:
                self.archive.append({"key": key, **self.active.pop(key), "op": "DELETE"})
                return "DELETE"
            return "NOOP"
        if key not in self.active:
            self.active[key] = {"value": value, "version": 1}
            return "ADD"
        if self.active[key]["value"] == value:
            return "NOOP"
        self.archive.append({"key": key, **self.active[key], "op": "SUPERSEDED"})
        self.active[key] = {"value": value, "version": self.active[key]["version"] + 1}
        return "UPDATE"


# === Stage s04: Graphiti-Style Bi-Temporal Knowledge Graph ===
class BiTemporalGraph:
    def __init__(self):
        self.edges: list[dict] = []

    def upsert_fact(self, src: str, rel: str, target: str, valid_at: int, created_at: int) -> None:
        # Close any currently active edge for the same single-valued (src, rel)
        for e in self.edges:
            if e["src"] == src and e["rel"] == rel and e["invalid_at"] is None:
                e["invalid_at"] = valid_at
        self.edges.append(
            {"src": src, "rel": rel, "target": target, "valid_at": valid_at, "invalid_at": None, "created_at": created_at}
        )

    def query_as_of(self, src: str, rel: str, as_of: int) -> list[str]:
        return [
            e["target"]
            for e in self.edges
            if e["src"] == src
            and e["rel"] == rel
            and e["valid_at"] <= as_of
            and (e["invalid_at"] is None or as_of < e["invalid_at"])
        ]


# === Stage s05: Letta/MemGPT Self-Editing Core & Archival Paging ===
class SelfEditingMemory:
    def __init__(self, max_core_chars: int = 300):
        self.max_core_chars = max_core_chars
        self.core: dict[str, str] = {"human": "", "project": ""}
        self.archival: list[str] = []

    def core_replace(self, block: str, new_text: str) -> str:
        if len(new_text) > self.max_core_chars:
            return f"ERROR: core[{block}] exceeds max_core_chars={self.max_core_chars}"
        self.core[block] = new_text
        return f"OK: core[{block}] updated"

    def archival_insert(self, text: str) -> int:
        self.archival.append(text)
        return len(self.archival)

    def archival_search(self, keyword: str) -> list[str]:
        kw = keyword.lower()
        return [item for item in self.archival if kw in item.lower()]


# === Stage s06: Forgetting-Curve Decay Scorer & Multi-Tenant Hard Isolation ===
def composite_memory_score(similarity: float, age_days: float, hits: int, half_life_days: float = 30.0) -> float:
    recency = 0.5 ** (age_days / half_life_days)
    freq = min(1.0, math.log1p(hits) / 3.0)
    return round(0.55 * similarity + 0.30 * recency + 0.15 * freq, 4)


class TenantMemoryStore:
    def __init__(self):
        self._records: list[dict] = []

    def put(self, tenant_id: str, user_id: str, text: str, age_days: float = 0.0, hits: int = 0) -> None:
        if not tenant_id or not user_id:
            raise ValueError("tenant_id and user_id are mandatory for isolation")
        self._records.append({"tenant_id": tenant_id, "user_id": user_id, "text": text, "age_days": age_days, "hits": hits})

    def recall(self, tenant_id: str, user_id: str, query: str) -> list[dict]:
        q_words = set(query.lower().split())
        scoped = [r for r in self._records if r["tenant_id"] == tenant_id and r["user_id"] == user_id]
        scored = []
        for r in scoped:
            r_words = set(r["text"].lower().split())
            sim = len(q_words & r_words) / max(1, len(q_words))
            sc = composite_memory_score(sim, r["age_days"], r["hits"])
            scored.append({**r, "score": sc})
        return sorted(scored, key=lambda x: x["score"], reverse=True)


def run_stage_demo(stage: str = "all") -> None:
    if stage in ("s01", "all"):
        packed = pack_working_memory("STATIC_SYS", ["turn1"], ["fact_a", "fact_b"], max_chars=40)
        print("[s01] Packed memory slots:", {k: len(v) for k, v in packed.items()})
    if stage in ("s02", "all"):
        print("[s02] Distilled facts:", distill_atomic_facts(["Thanks!", "User runs macOS ARM64 with Python3"]))
    if stage in ("s03", "all"):
        rec = MemoryReconciler()
        ops = [rec.apply("db", "MySQL"), rec.apply("db", "MySQL"), rec.apply("db", "Postgres16")]
        print("[s03] Reconciliation ops:", ops, "-> active:", rec.active["db"])
    if stage in ("s04", "all"):
        g = BiTemporalGraph()
        g.upsert_fact("app", "uses_db", "MySQL", valid_at=1, created_at=1)
        g.upsert_fact("app", "uses_db", "Postgres", valid_at=6, created_at=6)
        print("[s04] Time-travel M3:", g.query_as_of("app", "uses_db", 3), "| M9:", g.query_as_of("app", "uses_db", 9))
    if stage in ("s05", "all"):
        mem = SelfEditingMemory(max_core_chars=80)
        mem.core_replace("project", "Building AI Fieldnotes")
        mem.archival_insert("Benchmark: CSA2 uses ~890 bytes per token")
        print("[s05] Letta archival search:", mem.archival_search("CSA2"))
    if stage in ("s06", "all"):
        st = TenantMemoryStore()
        st.put("org_a", "u1", "postgres migration guide", age_days=2, hits=5)
        st.put("org_b", "u2", "postgres secret key", age_days=0, hits=10)
        print("[s06] Tenant-isolated recall for org_a/u1:", [r["text"] for r in st.recall("org_a", "u1", "postgres")])


if __name__ == "__main__":
    p = argparse.ArgumentParser(description="nano-memory progressive stage runner")
    p.add_argument("--stage", choices=["s01", "s02", "s03", "s04", "s05", "s06", "all"], default="all")
    run_stage_demo(p.parse_args().stage)
