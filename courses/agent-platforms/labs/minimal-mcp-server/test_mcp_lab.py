import unittest
from mcp_stdio_lab import MinimalMCPServer


class MinimalMCPLabTest(unittest.TestCase):
    def setUp(self) -> None:
        self.srv = MinimalMCPServer()

    def test_initialize_and_list_tools(self) -> None:
        init = self.srv.handle_rpc({"jsonrpc": "2.0", "id": 1, "method": "initialize"})
        self.assertIn("protocolVersion", init["result"])
        tools = self.srv.handle_rpc({"jsonrpc": "2.0", "id": 2, "method": "tools/list"})
        self.assertEqual(len(tools["result"]["tools"]), 2)

    def test_workspace_read_and_traversal_block(self) -> None:
        ok = self.srv.handle_rpc({
            "jsonrpc": "2.0", "id": 3, "method": "tools/call",
            "params": {"name": "read_workspace_file", "arguments": {"path": "README.md"}},
        })
        self.assertFalse(ok["result"]["isError"])
        blocked = self.srv.handle_rpc({
            "jsonrpc": "2.0", "id": 4, "method": "tools/call",
            "params": {"name": "read_workspace_file", "arguments": {"path": "../../outside/secret.txt"}},
        })
        self.assertTrue(blocked["result"]["isError"])
        self.assertIn("POLICY_DENIED", blocked["result"]["content"][0]["text"])

    def test_loopback_and_private_ip_egress_blocked(self) -> None:
        res = self.srv.handle_rpc({
            "jsonrpc": "2.0", "id": 5, "method": "tools/call",
            "params": {"name": "probe_egress_target", "arguments": {"host": "127.0.0.1", "port": 443}},
        })
        self.assertTrue(res["result"]["isError"])
        self.assertIn("non-public IP", res["result"]["content"][0]["text"])


if __name__ == "__main__":
    unittest.main()
