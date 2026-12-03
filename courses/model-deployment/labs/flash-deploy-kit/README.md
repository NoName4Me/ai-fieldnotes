# Lab · DeepSeek Flash 显存算卡器与 vLLM / SGLang 生产部署套件

本实验对应 `04 · DeepSeek Flash 原理与工程部署实战` 第 01、03、04、06 章，包含零依赖 Python 显存与拓扑规划脚本 `flash_planner.py`、单机 `8×H200` `vLLM` 启动模板以及多机 `SGLang` Prefill-Decode（PD）分离启动模板。

## 快速运行

```bash
cd courses/model-deployment/labs/flash-deploy-kit
python3 flash_planner.py
python3 -m unittest discover -v
bash -n configs/vllm-single-node-8xh200.sh configs/sglang-pd-disagg.sh
```

## 目录内容

- `flash_planner.py`：对比传统 GQA BF16、MLA BF16 与 CSA2 + FP4（`~890 B/tok`）在百万上下文高并发下的显存账本与推荐集群拓扑。
- `configs/vllm-single-node-8xh200.sh`：单机 8 卡开启 FP8、Chunked Prefill 与 Prefix Caching 的参考配置。
- `configs/sglang-pd-disagg.sh`：多机 Prefill / Decode 分离角色启动模板。
