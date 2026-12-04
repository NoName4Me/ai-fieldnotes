import sys as _sys, pathlib as _pl; _sys.path.insert(0, str(_pl.Path(__file__).resolve().parent))
import unittest

from nano_goose import (
    InMemoryHostStorage,
    McpMeshRouter,
    OiKitEngine,
    compact_pair_safe,
    instantiate_recipe,
    run_until_yield,
    supply_host_approval,
)


class TestNanoGooseStages(unittest.TestCase):
    def setUp(self):
        self.router = McpMeshRouter()
        self.router.mount("github", {"search": {"read_only": True, "handler": lambda a: f"gh:{a['q']}"}})
        self.router.mount("jira", {"search": {"read_only": True, "handler": lambda a: f"jira:{a['q']}"}})
        self.router.mount("deploy", {"rollout": {"read_only": False, "handler": lambda a: f"rolled:{a['env']}"}})

    def test_s02_mcp_namespace_prevents_collision(self):
        self.assertEqual(self.router.invoke("github__search", {"q": "bug"}), "gh:bug")
        self.assertEqual(self.router.invoke("jira__search", {"q": "bug"}), "jira:bug")

    def test_s01_s03_s04_yield_persist_and_cross_worker_resume(self):
        storage = InMemoryHostStorage()
        storage.save("job1", OiKitEngine.new_state("ship prod", permission_mode="smart_approve"))

        w1_engine = OiKitEngine(
            self.router,
            lambda _m, _t: {
                "role": "assistant",
                "tool_calls": [
                    {"id": "r1", "name": "github__search", "args": {"q": "open"}},
                    {"id": "m1", "name": "deploy__rollout", "args": {"env": "prod"}},
                ],
            },
        )
        paused = run_until_yield(w1_engine, storage, "job1")
        self.assertEqual(paused["phase"], "pending_approval")
        self.assertEqual(paused["approvals"].get("r1"), "approved")  # Read-only auto-approved!
        self.assertNotIn("m1", paused["approvals"])  # Mutating call yielded!

        # Resume on completely separate engine instance w2_engine after approval
        supply_host_approval(storage, "job1", "m1", approved=True)
        w2_engine = OiKitEngine(self.router, lambda _m, _t: {"role": "assistant", "content": "Deployment complete"})
        finished = run_until_yield(w2_engine, storage, "job1")
        self.assertEqual(finished["phase"], "completed")
        self.assertEqual(finished["final_output"], "Deployment complete")

    def test_s05_pair_safe_compaction_never_orphans_tool_results(self):
        msgs = [
            {"role": "user", "content": "start"},
            {"role": "assistant", "content": "ok"},
            {"role": "user", "content": "run two tools"},
            {"role": "assistant", "tool_calls": [{"id": "c1"}, {"id": "c2"}]},
            {"role": "tool", "tool_call_id": "c1", "content": "res1"},
            {"role": "tool", "tool_call_id": "c2", "content": "res2"},
            {"role": "assistant", "content": "all done"},
        ]
        # Naive keep_tail=3 would slice at index 4 (an orphan tool result!). Pair-safe slides back to index 3!
        compacted = compact_pair_safe(msgs, max_messages=4, keep_tail=3, summarizer=lambda old: f"{len(old)} msgs")
        self.assertNotEqual(compacted[1]["role"], "tool")
        self.assertEqual(compacted[1]["role"], "assistant")
        self.assertIn("tool_calls", compacted[1])

    def test_s06_recipe_fail_fast_extension_and_param_validation(self):
        recipe = {
            "extensions": ["github", "missing_ext"],
            "parameters": [{"key": "repo", "required": True}],
            "prompt": "Triage {{ repo }}",
        }
        with self.assertRaises(RuntimeError):
            instantiate_recipe(recipe, {"repo": "core"}, self.router.available_servers())

        valid_recipe = {
            "extensions": ["github"],
            "parameters": [{"key": "repo", "required": True}, {"key": "limit", "default": 5}],
            "prompt": "Triage {{ repo }} top {{ limit }}",
        }
        self.assertEqual(
            instantiate_recipe(valid_recipe, {"repo": "goose"}, self.router.available_servers()),
            "Triage goose top 5",
        )


if __name__ == "__main__":
    unittest.main()
