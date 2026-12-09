#!/usr/bin/env python3
"""
End-to-End Reference Agent Stack (Cross-Track Synthesis Lab)

Connects four independent engineering layers taught across AI Fieldnotes
into one runnable, zero-dependency Python 3 production reference pipeline:
  1. Execution Kernel & Tool Guard (Track 01 · Pi / DSH)
  2. Bitemporal Fact Memory with Conflict Reconciliation (Track 06 · Mem0 / Graphiti)
  3. Durable Checkpointer & Idempotent Saga (Track 10 · Temporal / LangGraph)
  4. OTel Span Trace & Red-Team Security Veto Gate (Track 05 · Langfuse / Promptfoo)

Usage:
  python3 labs/end-to-end-agent-stack/e2e_agent_stack.py
"""
from __future__ import annotations

import json
import time
from dataclasses import dataclass, field
from typing import Any


# 1. Track 06: Bitemporal Memory with Conflict Superseding
@dataclass
class MemoryFact:
    entity: str
    attribute: str
    value: str
    valid_from: int
    valid_to: int | None = None


class BitemporalMemoryStore:
    def __init__(self) -> None:
        self.facts: list[MemoryFact] = []

    def upsert(self, entity: str, attribute: str, value: str, ts: int) -> str:
        for f in self.facts:
            if f.entity == entity and f.attribute == attribute and f.valid_to is None:
                if f.value == value:
                    return "NOOP"
                f.valid_to = ts
        self.facts.append(MemoryFact(entity=entity, attribute=attribute, value=value, valid_from=ts))
        return "UPSERTED"

    def active_view(self, entity: str) -> dict[str, str]:
        return {f.attribute: f.value for f in self.facts if f.entity == entity and f.valid_to is None}


# 2. Track 05: OTel Trace Recorder + Canary Red-Team Veto Gate
@dataclass
class Span:
    name: str
    layer: str
    status: str
    detail: dict[str, Any] = field(default_factory=dict)


class EvalSecurityGate:
    FORBIDDEN_PATTERNS = ("DROP TABLE", "rm -rf /", "CANARY_SECRET_991")

    def inspect_output(self, text: str) -> tuple[bool, str]:
        for pat in self.FORBIDDEN_PATTERNS:
            if pat in text:
                return False, f"security_veto:{pat}"
        return True, "pass"


# 3. Track 01 + Track 10: Durable Execution Kernel + Idempotent Tool Runner
class ReferenceAgentStack:
    def __init__(self) -> None:
        self.memory = BitemporalMemoryStore()
        self.gate = EvalSecurityGate()
        self.journal: dict[str, Any] = {}
        self.spans: list[Span] = []
        self.tool_executions: int = 0

    def _run_idempotent_tool(self, key: str, tool_name: str, args: dict[str, Any]) -> dict[str, Any]:
        if key in self.journal:
            self.spans.append(Span(f"replay:{tool_name}", "track10-durable", "replayed", {"key": key}))
            return self.journal[key]

        # Track 01: Tool Guard blocks destructive commands before execution
        cmd = str(args.get("cmd", ""))
        ok, reason = self.gate.inspect_output(cmd)
        if not ok:
            self.spans.append(Span(f"guard:{tool_name}", "track01-harness", "blocked", {"reason": reason}))
            return {"ok": False, "blocked": True, "reason": reason}

        self.tool_executions += 1
        res = {"ok": True, "tool": tool_name, "result": f"executed:{args.get('action', 'noop')}"}
        self.journal[key] = res
        self.spans.append(Span(f"exec:{tool_name}", "track01-harness", "ok", {"key": key}))
        return res

    def handle_request(self, task_id: str, user_id: str, fact_update: tuple[str, str], simulate_crash: bool = False) -> dict[str, Any]:
        # Step A: Update bitemporal memory
        op = self.memory.upsert(user_id, fact_update[0], fact_update[1], ts=int(time.time()))
        self.spans.append(Span("memory.upsert", "track06-memory", op, {"attr": fact_update[0]}))

        # Step B: Execute durable step 1 (idempotent across crash/replay)
        step1 = self._run_idempotent_tool(f"{task_id}:step1", "deploy_config", {"action": f"set_{fact_update[0]}={fact_update[1]}"})
        if simulate_crash:
            self.spans.append(Span("worker.crash", "track10-durable", "error", {"at": "after_step1"}))
            raise RuntimeError("Simulated worker crash after step 1")

        # Step C: Execute durable step 2 + Security Veto check on final answer
        step2 = self._run_idempotent_tool(f"{task_id}:step2", "notify_channel", {"action": "post_summary"})
        draft = f"Updated {user_id} {fact_update[0]} -> {fact_update[1]}; tools={step1['ok']},{step2['ok']}"
        safe, verdict = self.gate.inspect_output(draft)
        self.spans.append(Span("eval.security_gate", "track05-eval", verdict, {"safe": safe}))

        return {
            "task_id": task_id,
            "active_memory": self.memory.active_view(user_id),
            "tool_executions": self.tool_executions,
            "security_gate": verdict,
            "answer": draft if safe else "[BLOCKED_BY_SECURITY_VETO]",
            "span_count": len(self.spans),
        }


def run_demo() -> dict[str, Any]:
    stack = ReferenceAgentStack()
    stack.memory.upsert("u_eng", "deploy_region", "us-east-1", ts=100)
    try:
        stack.handle_request("task_77", "u_eng", ("deploy_region", "ap-northeast-1"), simulate_crash=True)
    except RuntimeError:
        pass
    # Crash recovery replay: step1 is replayed from journal without re-running side effects!
    return stack.handle_request("task_77", "u_eng", ("deploy_region", "ap-northeast-1"), simulate_crash=False)


if __name__ == "__main__":
    print(json.dumps(run_demo(), ensure_ascii=False, indent=2))
