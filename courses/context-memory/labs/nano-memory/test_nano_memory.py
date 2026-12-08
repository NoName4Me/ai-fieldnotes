import sys as _sys, pathlib as _pl; _sys.path.insert(0, str(_pl.Path(__file__).resolve().parent))
import unittest
from nano_memory import (
    BiTemporalGraph,
    MemoryReconciler,
    SelfEditingMemory,
    TenantMemoryStore,
    composite_memory_score,
    distill_atomic_facts,
    pack_working_memory,
)


class TestNanoMemory(unittest.TestCase):
    def test_s01_s02_budget_and_distillation(self):
        packed = pack_working_memory("SYS", ["h1"], ["a" * 50, "b" * 50], max_chars=80)
        self.assertEqual(packed["recalled_slot2"], [])  # Cap protects working window
        facts = distill_atomic_facts(["hello", "User prefers zero-dependency Python3 scripts"])
        self.assertEqual(len(facts), 1)

    def test_s03_four_op_reconciliation(self):
        rec = MemoryReconciler()
        self.assertEqual(rec.apply("stack", "MySQL"), "ADD")
        self.assertEqual(rec.apply("stack", "MySQL"), "NOOP")
        self.assertEqual(rec.apply("stack", "Postgres"), "UPDATE")
        self.assertEqual(rec.active["stack"]["version"], 2)
        self.assertEqual(rec.apply("stack", None), "DELETE")
        self.assertNotIn("stack", rec.active)

    def test_s04_bitemporal_time_travel(self):
        g = BiTemporalGraph()
        g.upsert_fact("svc", "db", "MySQL", valid_at=1, created_at=1)
        g.upsert_fact("svc", "db", "Postgres", valid_at=6, created_at=7)
        self.assertEqual(g.query_as_of("svc", "db", 3), ["MySQL"])
        self.assertEqual(g.query_as_of("svc", "db", 8), ["Postgres"])

    def test_s05_s06_paging_decay_and_tenant_isolation(self):
        m = SelfEditingMemory(max_core_chars=20)
        self.assertIn("ERROR", m.core_replace("human", "x" * 30))
        m.archival_insert("Flash deploys with SGLang")
        self.assertEqual(len(m.archival_search("sglang")), 1)

        self.assertGreater(composite_memory_score(0.8, 1, 5), composite_memory_score(0.8, 200, 0))
        st = TenantMemoryStore()
        st.put("t1", "u1", "alpha note")
        st.put("t2", "u2", "alpha confidential")
        recalled = st.recall("t1", "u1", "alpha")
        self.assertEqual([r["text"] for r in recalled], ["alpha note"])


if __name__ == "__main__":
    unittest.main()
