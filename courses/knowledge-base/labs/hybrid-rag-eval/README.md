# Lab · 混合检索（BM25 + Dense + RRF）与 ACL 预过滤评测实验

本实验对应 `02 · Knowledge Systems` 第 05、08、11、13、19 章，采用**零第三方依赖的 Python 3 标准库**实现完整的结构感知切分、双路混合召回（BM25 + 概念向量余弦 + RRF 融合）、ACL 预过滤 vs 后过滤对比及离线指标（`Recall@K`、`MRR`、越权泄露数）评测。

## 快速运行

```bash
cd courses/knowledge-base/labs/hybrid-rag-eval
python3 rag_eval.py
python3 -m unittest discover -v
```

## 核心验证结论

1. **为什么必须做 Pre-filter ACL（下推权限过滤）**：当库内存在语义高度相似的高管/机密文档时，`Post-filter` 会让无权文档占满 Top-K 槽位，回表剔除后普通员工拿到空结果（Top-K Starvation）；`Pre-filter` 在候选召回阶段直接屏蔽无权分片，既零泄露又保证满额有效召回。
2. **父标题注入（Structure-Aware Chunking）**：子条款切片保留 `[文档主标题]` 前缀后，即便子段落正文中省略了主语，也能稳定命中跨概念查询。
