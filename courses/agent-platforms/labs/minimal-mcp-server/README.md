# Lab · 最小 MCP（Model Context Protocol）Server 与沙箱边界拦截实验

本实验对应 `03 · 智能体平台架构与生态` 第 03 章（MCP / Skills / A2A 协议）与第 04 章（代码执行与安全沙箱架构），使用零第三方依赖的 Python 3 标准库实现完整的 JSON-RPC 2.0 MCP 服务端契约（`initialize`、`tools/list`、`resources/list`、`tools/call`）与沙箱策略守卫。

## 快速运行

```bash
cd courses/agent-platforms/labs/minimal-mcp-server
python3 mcp_stdio_lab.py
python3 -m unittest discover -v
```

## 核心设计要点

1. **工具错误归一化（`isError: true`）**：当发生目录穿越（`../../../etc/passwd`）或云厂商内网元数据 SSRF 探测（`169.254.169.254`）时，MCP 协议层不直接使宿主进程崩溃，而是返回结构化 `isError: true` 策略拒绝消息供编排层审计与降级。
2. **最小权限工作区锚定**：所有文件访问强制经过 `os.path.normpath` 前缀边界核验，杜绝符号链接或相对路径逃逸。
