import unittest
from rag_eval import SAMPLE_DOCS, SAMPLE_QUERIES, HybridIndex, chunk_fixed, chunk_structure_aware, evaluate


class HybridRagEvalTest(unittest.TestCase):
    def test_pre_acl_outperforms_post_acl_under_restricted_top_k(self) -> None:
        idx = HybridIndex(chunk_structure_aware(SAMPLE_DOCS))
        post_metrics = evaluate(idx, SAMPLE_QUERIES, top_k=2, mode="hybrid_rrf", acl_stage="post")
        pre_metrics = evaluate(idx, SAMPLE_QUERIES, top_k=2, mode="hybrid_rrf", acl_stage="pre")
        self.assertEqual(pre_metrics["acl_leaks"], 0.0)
        self.assertEqual(post_metrics["acl_leaks"], 0.0)
        self.assertGreaterEqual(pre_metrics["recall_at_k"], post_metrics["recall_at_k"])
        self.assertEqual(pre_metrics["recall_at_k"], 1.0)

    def test_structure_aware_chunking_preserves_parent_title_context(self) -> None:
        chunks = chunk_structure_aware(SAMPLE_DOCS)
        self.assertTrue(any("[2026 差旅管理制度]" in c.text for c in chunks))
        fixed = chunk_fixed(SAMPLE_DOCS, size=40)
        self.assertGreater(len(fixed), len(chunks))


if __name__ == "__main__":
    unittest.main()
