#!/usr/bin/env python3
"""
nano-goose: Progressive 0->1 implementation of Goose & oi-kit's Yielding State Machine,
Namespaced MCP Router, Host-Supplied Storage, Smart Approval Gate, Pair-Safe Compaction,
and Declarative Parameterized Recipes.
"""
from __future__ import annotations

import copy
import json
from typing import Callable


# === Stage s02: Namespaced MCP Extension Router (server__tool) ===
class McpMeshRouter:
    def __init__(self):
        self.servers: dict[str, dict[str, dict]] = {}

    def mount(self, server_name: str, tools: dict[str, dict]) -> None:
        self.servers[server_name] = tools

    def available_servers(self) -> set[str]:
        return set(self.servers.keys())

    def list_tools(self) -> list[dict]:
        specs = []
        for srv, tools in sorted(self.servers.items()):
            for tname, meta in sorted(tools.items()):
                specs.append(
                    {
                        "name": f"{srv}__{tname}",
                        "read_only": bool(meta.get("read_only", False)),
                        "description": meta.get("description", ""),
                    }
                )
        return specs

    def get_meta(self, full_name: str) -> dict:
        srv, tname = full_name.split("__", 1)
        return self.servers[srv][tname]

    def invoke(self, full_name: str, args: dict) -> str:
        srv, tname = full_name.split("__", 1)
        return self.servers[srv][tname]["handler"](args)


# === Stage s03: Host-Supplied External Storage Protocol ===
class InMemoryHostStorage:
    """Simulates host-owned Postgres/Redis/IndexedDB snapshot store."""

    def __init__(self):
        self._db: dict[str, str] = {}

    def save(self, session_id: str, state: dict) -> None:
        self._db[session_id] = json.dumps(state, ensure_ascii=False)

    def load(self, session_id: str) -> dict:
        return json.loads(self._db[session_id])


# === Stage s04: Smart Approval Operation ===
def evaluate_permission(permission_mode: str, read_only: bool) -> str:
    if permission_mode == "chat_only":
        return "deny"
    if permission_mode == "autonomous":
        return "allow"
    if permission_mode == "manual":
        return "ask"
    # smart_approve: read-only MCP tools run automatically; mutating tools yield for approval
    return "allow" if read_only else "ask"


# === Stage s05: Pair-Safe Watermark Compaction Operation ===
def compact_pair_safe(
    messages: list[dict],
    max_messages: int,
    keep_tail: int,
    summarizer: Callable[[list[dict]], str],
) -> list[dict]:
    if len(messages) <= max_messages:
        return list(messages)
    split_idx = max(0, len(messages) - keep_tail)
    # Slide backward so we NEVER orphan a role=="tool" message from its preceding assistant tool_calls!
    while split_idx > 0 and messages[split_idx].get("role") == "tool":
        split_idx -= 1
    if split_idx <= 1:
        return list(messages)
    older, recent = messages[:split_idx], messages[split_idx:]
    summary_msg = {"role": "user", "content": f"[Compacted Conversation Summary]\n{summarizer(older)}"}
    return [summary_msg] + recent


# === Stage s06: Declarative Recipes (Fail-Fast MCP Check + Parameter Binding) ===
def instantiate_recipe(recipe: dict, params: dict, mounted_servers: set[str]) -> str:
    missing_servers = [s for s in recipe.get("extensions", []) if s not in mounted_servers]
    if missing_servers:
        raise RuntimeError(f"Missing required MCP extensions: {missing_servers}")

    bound: dict[str, str] = {}
    for p in recipe.get("parameters", []):
        key = p["key"]
        if key in params:
            bound[key] = str(params[key])
        elif "default" in p:
            bound[key] = str(p["default"])
        elif p.get("required", False):
            raise ValueError(f"Missing required recipe parameter: {key}")

    rendered = recipe["prompt"]
    for k, v in bound.items():
        rendered = rendered.replace("{{ " + k + " }}", v)
    return rendered


# === Stage s01: Composable Step-by-Step Yielding State Machine (oi-kit style) ===
class OiKitEngine:
    def __init__(
        self,
        router: McpMeshRouter,
        model_fn: Callable[[list[dict], list[dict]], dict],
        summarizer: Callable[[list[dict]], str] | None = None,
        max_messages: int = 16,
    ):
        self.router = router
        self.model_fn = model_fn
        self.summarizer = summarizer or (lambda old: f"Folded {len(old)} historical messages.")
        self.max_messages = max_messages

    @staticmethod
    def new_state(prompt: str, permission_mode: str = "smart_approve") -> dict:
        return {
            "phase": "ready_for_model",
            "permission_mode": permission_mode,
            "messages": [{"role": "user", "content": prompt}],
            "pending_calls": [],
            "approvals": {},
            "final_output": None,
        }

    def step(self, raw_state: dict) -> dict:
        state = copy.deepcopy(raw_state)
        phase = state["phase"]

        if phase == "ready_for_model":
            state["messages"] = compact_pair_safe(
                state["messages"], self.max_messages, keep_tail=4, summarizer=self.summarizer
            )
            reply = self.model_fn(state["messages"], self.router.list_tools())
            state["messages"].append(reply)
            calls = reply.get("tool_calls", [])
            if not calls:
                state["phase"] = "completed"
                state["final_output"] = reply.get("content", "")
            else:
                state["pending_calls"] = calls
                state["phase"] = "evaluate_permissions"
            return state

        if phase == "evaluate_permissions":
            needs_host_approval = False
            for call in state["pending_calls"]:
                cid = call["id"]
                if cid in state["approvals"]:
                    continue
                meta = self.router.get_meta(call["name"])
                verdict = evaluate_permission(state["permission_mode"], bool(meta.get("read_only")))
                if verdict == "allow":
                    state["approvals"][cid] = "approved"
                elif verdict == "deny":
                    state["approvals"][cid] = "denied"
                else:
                    needs_host_approval = True
            state["phase"] = "pending_approval" if needs_host_approval else "ready_for_tools"
            return state

        if phase == "ready_for_tools":
            for call in state["pending_calls"]:
                cid = call["id"]
                if state["approvals"].get(cid) == "approved":
                    out = self.router.invoke(call["name"], call.get("args", {}))
                else:
                    out = f"PERMISSION_DENIED: {call['name']}"
                state["messages"].append({"role": "tool", "tool_call_id": cid, "name": call["name"], "content": out})
            state["pending_calls"] = []
            state["approvals"] = {}
            state["phase"] = "ready_for_model"
            return state

        return state


def run_until_yield(engine: OiKitEngine, storage: InMemoryHostStorage, session_id: str) -> dict:
    state = storage.load(session_id)
    while state["phase"] not in ("completed", "pending_approval"):
        state = engine.step(state)
        storage.save(session_id, state)
    return state


def supply_host_approval(storage: InMemoryHostStorage, session_id: str, call_id: str, approved: bool) -> None:
    state = storage.load(session_id)
    state["approvals"][call_id] = "approved" if approved else "denied"
    if all(c["id"] in state["approvals"] for c in state["pending_calls"]):
        state["phase"] = "ready_for_tools"
    storage.save(session_id, state)


def run_stage_demo(stage: str = "all") -> None:
    router = McpMeshRouter()
    router.mount("prometheus", {"query": {"read_only": True, "description": "Metrics", "handler": lambda a: "ok=99.9%"}})
    router.mount("k8s", {"restart": {"read_only": False, "description": "Restart", "handler": lambda a: "restarted"}})
    if stage in ("s01", "all"):
        eng = OiKitEngine(router, lambda _m, _t: {"role": "assistant", "content": "done"})
        s1 = eng.step(OiKitEngine.new_state("hi"))
        print("[s01] oi-kit single step transition -> phase:", s1["phase"])
    if stage in ("s02", "all"):
        print("[s02] Namespaced MCP tools:", [t["name"] for t in router.list_tools()])
    if stage in ("s03", "all"):
        store = InMemoryHostStorage()
        store.save("sess_1", OiKitEngine.new_state("check"))
        print("[s03] Host-supplied storage roundtrip phase:", store.load("sess_1")["phase"])
    if stage in ("s04", "all"):
        print("[s04] Smart Approve (read_only=True ->", evaluate_permission("smart_approve", True), "| False ->", evaluate_permission("smart_approve", False) + ")")
    if stage in ("s05", "all"):
        msgs = [{"role": "user", "content": "1"}, {"role": "assistant", "tool_calls": [{"id": "c1"}]}, {"role": "tool", "tool_call_id": "c1", "content": "r"}, {"role": "assistant", "content": "end"}]
        comp = compact_pair_safe(msgs, max_messages=2, keep_tail=2, summarizer=lambda o: f"{len(o)}")
        print("[s05] Pair-safe split first kept role:", comp[1]["role"])
    if stage in ("s06", "all"):
        prompt = instantiate_recipe({"extensions": ["prometheus"], "parameters": [{"key": "svc", "required": True}], "prompt": "Inspect {{ svc }}"}, {"svc": "pay"}, router.available_servers())
        print("[s06] Instantiated Recipe prompt:", prompt)


if __name__ == "__main__":
    import argparse
    p = argparse.ArgumentParser(description="nano-goose progressive stage runner")
    p.add_argument("--stage", choices=["s01", "s02", "s03", "s04", "s05", "s06", "all"], default="all")
    run_stage_demo(p.parse_args().stage)
