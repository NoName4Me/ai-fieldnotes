#!/usr/bin/env bash
# Reference Production Launch Template: Single-Node 8×H200 (141GB) Colocated Serving
# Adjust MODEL_PATH and TP/EP flags according to actual upstream release checkpoint metadata.
set -euo pipefail

MODEL_PATH="${MODEL_PATH:-/models/DeepSeek-V4.1-Flash-FP8}"
PORT="${PORT:-8000}"

exec vllm serve "${MODEL_PATH}" \
  --host 0.0.0.0 \
  --port "${PORT}" \
  --tensor-parallel-size 8 \
  --enable-expert-parallel \
  --quantization fp8 \
  --max-model-len 1048576 \
  --enable-prefix-caching \
  --enable-chunked-prefill \
  --max-num-batched-tokens 16384 \
  --gpu-memory-utilization 0.90
