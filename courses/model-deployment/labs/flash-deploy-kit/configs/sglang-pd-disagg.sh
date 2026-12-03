#!/usr/bin/env bash
# Reference Production Launch Template: SGLang Prefill-Decode (PD) Disaggregated Node
# Set ROLE=prefill on Prefill nodes and ROLE=decode on Decode nodes; pair with Mooncake / RDMA KV transfer.
set -euo pipefail

ROLE="${ROLE:-prefill}" # prefill | decode
MODEL_PATH="${MODEL_PATH:-/models/DeepSeek-V4.1-Flash-FP8}"
BOOTSTRAP_PORT="${BOOTSTRAP_PORT:-8998}"

COMMON_ARGS=(
  --model-path "${MODEL_PATH}"
  --tp-size 8
  --ep-size 8
  --context-length 1048576
  --mem-fraction-static 0.88
  --disaggregation-mode "${ROLE}"
  --disaggregation-bootstrap-port "${BOOTSTRAP_PORT}"
)

if [[ "${ROLE}" == "prefill" ]]; then
  exec python3 -m sglang.launch_server "${COMMON_ARGS[@]}" --host 0.0.0.0 --port 30001 --chunked-prefill-size 16384
else
  exec python3 -m sglang.launch_server "${COMMON_ARGS[@]}" --host 0.0.0.0 --port 30002 --max-running-requests 128
fi
