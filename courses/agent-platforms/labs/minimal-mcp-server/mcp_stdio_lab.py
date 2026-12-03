#!/usr/bin/env python3
"""
Minimal Model Context Protocol (MCP) JSON-RPC 2.0 Server + Sandbox Security Policy Lab.
Demonstrates:
1. Standard MCP lifecycle & primitives: initialize -> tools/list -> tools/call -> resources/list
2. Workspace path confinement and internal-host / private-IP egress guard
"""
from __future__ import annotations
import ipaddress
import os
from typing import Any, Dict


BLOCKED_HOSTS = {"localhost", "internal.cluster.local", "metadata.internal"}


class SandboxPolicyError(PermissionError):
    pass


class MinimalMCPServer:
    def __init__(self, workspace_root: str = "/workspace/project") -> None:
        self.workspace_root = os.path.normpath(workspace_root)
        self.virtual_files: Dict[str, str] = {
            "/workspace/project/README.md": "# Demo Project\nMCP sandboxed workspace.",
            "/workspace/project/specs/quota.json": '{"rpm": 120, "daily_tokens": 500000}',
        }

    def _check_safe_path(self, rel_path: str) -> str:
        joined = os.path.normpath(os.path.join(self.workspace_root, rel_path))
        if not (joined == self.workspace_root or joined.startswith(self.workspace_root + os.sep)):
            raise SandboxPolicyError(f"Path escapes workspace root: {rel_path}")
        return joined

    def _check_safe_egress_target(self, host: str, port: int = 443) -> str:
        clean_host = host.strip().lower()
        if not clean_host or clean_host in BLOCKED_HOSTS:
            raise SandboxPolicyError(f"Blocked internal host: {clean_host}")
        if port not in (80, 443):
            raise SandboxPolicyError(f"Disallowed egress port: {port}")
        try:
            ip = ipaddress.ip_address(clean_host)
            if ip.is_private or ip.is_loopback or ip.is_link_local:
                raise SandboxPolicyError(f"Egress blocked non-public IP: {ip}")
        except ValueError:
            pass
        return f"{clean_host}:{port}"

    def handle_rpc(self, request: Dict[str, Any]) -> Dict[str, Any]:
        req_id = request.get("id")
        method = request.get("method")
        params = request.get("params") or {}

        try:
            if method == "initialize":
                result: Any = {
                    "protocolVersion": "2025-06-18",
                    "serverInfo": {"name": "ai-fieldnotes-mcp-lab", "version": "0.1.0"},
                    "capabilities": {"tools": {}, "resources": {}},
                }
            elif method == "tools/list":
                result = {
                    "tools": [
                        {
                            "name": "read_workspace_file",
                            "description": "Read a UTF-8 file strictly inside workspace_root",
                            "inputSchema": {"type": "object", "properties": {"path": {"type": "string"}}, "required": ["path"]},
                        },
                        {
                            "name": "probe_egress_target",
                            "description": "Validate outbound target host and port against sandbox egress policy",
                            "inputSchema": {
                                "type": "object",
                                "properties": {"host": {"type": "string"}, "port": {"type": "integer"}},
                                "required": ["host"],
                            },
                        },
                    ]
                }
            elif method == "resources/list":
                result = {
                    "resources": [
                        {"uri": f"workspace://{os.path.relpath(k, self.workspace_root)}", "name": os.path.basename(k), "mimeType": "text/plain"}
                        for k in sorted(self.virtual_files)
                    ]
                }
            elif method == "tools/call":
                name = params.get("name")
                args = params.get("arguments") or {}
                if name == "read_workspace_file":
                    safe_path = self._check_safe_path(str(args.get("path", "")))
                    if safe_path not in self.virtual_files:
                        return {"jsonrpc": "2.0", "id": req_id, "result": {"isError": True, "content": [{"type": "text", "text": "File not found"}]}}
                    result = {"isError": False, "content": [{"type": "text", "text": self.virtual_files[safe_path]}]}
                elif name == "probe_egress_target":
                    target = self._check_safe_egress_target(str(args.get("host", "")), int(args.get("port", 443)))
                    result = {"isError": False, "content": [{"type": "text", "text": f"EGRESS_ALLOWED: {target}"}]}
                else:
                    return {"jsonrpc": "2.0", "id": req_id, "error": {"code": -32601, "message": f"Unknown tool: {name}"}}
            else:
                return {"jsonrpc": "2.0", "id": req_id, "error": {"code": -32601, "message": f"Method not found: {method}"}}

            return {"jsonrpc": "2.0", "id": req_id, "result": result}
        except SandboxPolicyError as exc:
            return {
                "jsonrpc": "2.0",
                "id": req_id,
                "result": {"isError": True, "content": [{"type": "text", "text": f"POLICY_DENIED: {exc}"}]},
            }


if __name__ == "__main__":
    srv = MinimalMCPServer()
    for msg in [
        {"jsonrpc": "2.0", "id": 1, "method": "initialize", "params": {}},
        {"jsonrpc": "2.0", "id": 2, "method": "tools/call", "params": {"name": "read_workspace_file", "arguments": {"path": "specs/quota.json"}}},
        {"jsonrpc": "2.0", "id": 3, "method": "tools/call", "params": {"name": "read_workspace_file", "arguments": {"path": "../../outside/config.json"}}},
        {"jsonrpc": "2.0", "id": 4, "method": "tools/call", "params": {"name": "probe_egress_target", "arguments": {"host": "127.0.0.1", "port": 443}}},
    ]:
        print(srv.handle_rpc(msg))
