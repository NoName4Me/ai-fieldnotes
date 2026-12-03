#!/usr/bin/env python3
"""
Hybrid RAG & ACL Pre-filter Evaluation Lab (Zero-dependency Python 3 stdlib).
Compares:
1. Fixed-length chunking vs Markdown heading-aware chunking
2. Lexical BM25 vs Dense Cosine vs Reciprocal Rank Fusion (RRF)
3. Pre-filter ACL (enforced inside candidate generation) vs Post-filter ACL (top-k starvation risk)
"""
from __future__ import annotations
import math
import re
from dataclasses import dataclass
from typing import Callable, Dict, List, Sequence, Set, Tuple


@dataclass(frozen=True)
class RawDocument:
    doc_id: str
    tenant_id: str
    allowed_role: str
    markdown: str


@dataclass(frozen=True)
class Chunk:
    chunk_id: str
    doc_id: str
    tenant_id: str
    allowed_role: str
    text: str


@dataclass(frozen=True)
class EvalQuery:
    query_id: str
    tenant_id: str
    role: str
    text: str
    relevant_doc_ids: Set[str]


TOKEN_RE = re.compile(r"[a-z0-9_]+|[\u4e00-\u9fff]{1,2}", re.I)

SYNONYM_CONCEPTS = {
    "差旅": "concept_travel", "住宿": "concept_travel", "报销": "concept_reimburse", "补贴": "concept_reimburse",
    "travel": "concept_travel", "hotel": "concept_travel", "reimburse": "concept_reimburse",
    "幂等": "concept_idempotent", "重试": "concept_retry", "超时": "concept_timeout",
    "idempotency": "concept_idempotent", "retry": "concept_retry", "timeout": "concept_timeout",
    "显存": "concept_vram", "量化": "concept_quant", "kv": "concept_kv", "fp4": "concept_quant",
}


def tokenize(text: str) -> List[str]:
    return [t.lower() for t in TOKEN_RE.findall(text)]


def chunk_fixed(docs: Sequence[RawDocument], size: int = 90) -> List[Chunk]:
    out: List[Chunk] = []
    for d in docs:
        clean = re.sub(r"\s+", " ", d.markdown).strip()
        for i in range(0, len(clean), size):
            out.append(Chunk(f"{d.doc_id}#f{i // size}", d.doc_id, d.tenant_id, d.allowed_role, clean[i : i + size]))
    return out


def chunk_structure_aware(docs: Sequence[RawDocument]) -> List[Chunk]:
    out: List[Chunk] = []
    for d in docs:
        sections = re.split(r"(?m)^##+\s+", d.markdown)
        title = sections[0].splitlines()[0].lstrip("# ").strip() if sections else d.doc_id
        for idx, sec in enumerate(sections[1:] if len(sections) > 1 else sections):
            sec_clean = sec.strip()
            if not sec_clean:
                continue
            # Prepend parent document title so child section keeps hierarchical context
            enriched = f"[{title}] {sec_clean}"
            out.append(Chunk(f"{d.doc_id}#s{idx}", d.doc_id, d.tenant_id, d.allowed_role, enriched))
    return out


def embed_concept_vector(text: str, dims: int = 32) -> List[float]:
    vec = [0.0] * dims
    for tok in tokenize(text):
        key = SYNONYM_CONCEPTS.get(tok, tok)
        bucket = sum(ord(c) * (i + 1) for i, c in enumerate(key)) % dims
        vec[bucket] += 1.5 if key.startswith("concept_") else 0.5
    norm = math.sqrt(sum(v * v for v in vec)) or 1.0
    return [v / norm for v in vec]


def cosine(a: Sequence[float], b: Sequence[float]) -> float:
    return sum(x * y for x, y in zip(a, b))


class HybridIndex:
    def __init__(self, chunks: Sequence[Chunk]) -> None:
        self.chunks = list(chunks)
        self.tokens = [tokenize(c.text) for c in self.chunks]
        self.vecs = [embed_concept_vector(c.text) for c in self.chunks]
        self.avgdl = (sum(len(t) for t in self.tokens) / len(self.tokens)) if self.tokens else 1.0
        self.df: Dict[str, int] = {}
        for toks in self.tokens:
            for term in set(toks):
                self.df[term] = self.df.get(term, 0) + 1

    def _acl_ok(self, c: Chunk, tenant_id: str, role: str) -> bool:
        return c.tenant_id == tenant_id and (c.allowed_role in ("public", role) or role == "admin")

    def _bm25(self, q_toks: Sequence[str], idx: int, k1: float = 1.5, b: float = 0.75) -> float:
        doc_toks = self.tokens[idx]
        dl = len(doc_toks) or 1
        score = 0.0
        n_docs = len(self.chunks)
        for term in q_toks:
            tf = doc_toks.count(term)
            if tf == 0:
                continue
            df = self.df.get(term, 0)
            idf = math.log(1.0 + (n_docs - df + 0.5) / (df + 0.5))
            score += idf * (tf * (k1 + 1.0)) / (tf + k1 * (1.0 - b + b * dl / self.avgdl))
        return score

    def search(
        self,
        query: str,
        tenant_id: str,
        role: str,
        top_k: int = 3,
        mode: str = "hybrid_rrf",
        acl_stage: str = "pre",
    ) -> List[Chunk]:
        q_toks = tokenize(query)
        q_vec = embed_concept_vector(query)

        candidate_ids = [
            i for i, c in enumerate(self.chunks)
            if (self._acl_ok(c, tenant_id, role) if acl_stage == "pre" else True)
        ]

        bm25_ranked = sorted(candidate_ids, key=lambda i: self._bm25(q_toks, i), reverse=True)
        dense_ranked = sorted(candidate_ids, key=lambda i: cosine(q_vec, self.vecs[i]), reverse=True)

        if mode == "bm25":
            ordered = bm25_ranked[:top_k]
        elif mode == "dense":
            ordered = dense_ranked[:top_k]
        else:
            rrf_k = 60
            scores: Dict[int, float] = {i: 0.0 for i in candidate_ids}
            for rank, i in enumerate(bm25_ranked):
                scores[i] += 1.0 / (rrf_k + rank + 1)
            for rank, i in enumerate(dense_ranked):
                scores[i] += 1.0 / (rrf_k + rank + 1)
            ordered = sorted(candidate_ids, key=lambda i: scores[i], reverse=True)[:top_k]

        results = [self.chunks[i] for i in ordered]
        if acl_stage == "post":
            results = [c for c in results if self._acl_ok(c, tenant_id, role)]
        return results


def evaluate(index: HybridIndex, queries: Sequence[EvalQuery], top_k: int = 2, mode: str = "hybrid_rrf", acl_stage: str = "pre") -> Dict[str, float]:
    recalls: List[float] = []
    mrrs: List[float] = []
    leaks = 0
    for q in queries:
        hits = index.search(q.text, q.tenant_id, q.role, top_k=top_k, mode=mode, acl_stage=acl_stage)
        for h in hits:
            if not index._acl_ok(h, q.tenant_id, q.role):
                leaks += 1
        seen_docs = []
        for h in hits:
            if h.doc_id not in seen_docs:
                seen_docs.append(h.doc_id)
        matched = sum(1 for d in q.relevant_doc_ids if d in seen_docs)
        recalls.append(matched / max(1, len(q.relevant_doc_ids)))
        rr = 0.0
        for rank, d in enumerate(seen_docs, start=1):
            if d in q.relevant_doc_ids:
                rr = 1.0 / rank
                break
        mrrs.append(rr)
    return {
        "recall_at_k": round(sum(recalls) / len(recalls), 4),
        "mrr": round(sum(mrrs) / len(mrrs), 4),
        "acl_leaks": float(leaks),
    }


SAMPLE_DOCS = [
    RawDocument("doc-travel", "t1", "employee", "# 2026 差旅管理制度\n## 一线城市住宿标准\n北上广深员工酒店报销上限为每晚 650 元。\n## 餐饮补贴\n出差期间每日餐饮补贴 150 元。"),
    RawDocument("doc-exec-secret", "t1", "executive", "# 高管专项差旅细则\n## 海外住宿与头等舱\n高管海外差旅住宿上限 2500 元，普通员工无权查看。"),
    RawDocument("doc-exec-secret-2", "t1", "executive", "# 董事会差旅补充规定\n## 专车与酒店报销\n专项差旅酒店与行程安排。"),
    RawDocument("doc-tool-retry", "t1", "employee", "# Agent 工具幂等规范\n## 写操作超时处置\n外部写工具调用必须携带 idempotency_key，发生 timeout 时严禁盲目重试。"),
    RawDocument("doc-flash-kv", "t1", "employee", "# DeepSeek Flash 部署手册\n## CSA2 与 FP4 显存压缩\n通过 4-bit KV 量化将每 Token 显存降至约 890 Bytes。"),
]

SAMPLE_QUERIES = [
    EvalQuery("q1", "t1", "employee", "出差住酒店怎么报销", {"doc-travel"}),
    EvalQuery("q2", "t1", "employee", "接口 timeout 后如何保证 retry 幂等", {"doc-tool-retry"}),
    EvalQuery("q3", "t1", "employee", "KV 量化怎么省显存", {"doc-flash-kv"}),
]


if __name__ == "__main__":
    fixed_idx = HybridIndex(chunk_fixed(SAMPLE_DOCS, size=42))
    struct_idx = HybridIndex(chunk_structure_aware(SAMPLE_DOCS))
    for label, idx, mode, acl in [
        ("Fixed Chunk + BM25 Only (Pre-ACL)", fixed_idx, "bm25", "pre"),
        ("Structure Chunk + Hybrid RRF (Post-ACL, k=2)", struct_idx, "hybrid_rrf", "post"),
        ("Structure Chunk + Hybrid RRF (Pre-ACL, k=2)", struct_idx, "hybrid_rrf", "pre"),
    ]:
        m = evaluate(idx, SAMPLE_QUERIES, top_k=2, mode=mode, acl_stage=acl)
        print(f"{label:46s} -> Recall@2={m['recall_at_k']:.2f} | MRR={m['mrr']:.2f} | Leaks={int(m['acl_leaks'])}")
