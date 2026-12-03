#!/usr/bin/env python3
"""
Deterministic fault-injection harness comparing three canonical Agent orchestration paradigms
on the unified workflow: search_docs -> read_file -> approval-gated write_report -> summarize.

Paradigms modeled:
1. event_loop_harness : Event-sourced single-loop runtime with pre-execute policy & idempotency ledger (DSH / Mini-Harness)
2. state_graph_pregel : Explicit node/superstep checkpointing with interrupt() resume (LangGraph style)
3. actor_message_bus  : Multi-agent planner/executor message passing without built-in tool idempotency ledger (AutoGen/Crew style)
"""
from __future__ import annotations
from dataclasses import dataclass, field
from typing import Dict, List


@dataclass
class FaultConfig:
    model_fail_once: bool = False
    write_timeout_after_remote_commit: bool = False
    cancel_before_write: bool = False
    worker_crash_after_read: bool = False


@dataclass
class RunMetrics:
    paradigm: str
    scenario: str
    completed: bool
    steps_executed: int
    prompt_tokens: int
    remote_writes: int
    duplicate_write_prevented: bool
    recovered_without_replaying_read: bool
    notes: str


class ExternalWorld:
    def __init__(self) -> None:
        self.writes: List[str] = []
        self.idempotency_keys: Dict[str, str] = {}
        self.reads: int = 0

    def read_doc(self) -> str:
        self.reads += 1
        return "policy-v3: travel meal cap 300 CNY"

    def write_report(self, payload: str, idem_key: str | None, simulate_timeout: bool) -> str:
        if idem_key and idem_key in self.idempotency_keys:
            return self.idempotency_keys[idem_key]
        self.writes.append(payload)
        receipt = f"ok:{len(self.writes)}"
        if idem_key:
            self.idempotency_keys[idem_key] = receipt
        if simulate_timeout:
            raise TimeoutError("gateway timeout after remote commit")
        return receipt


def run_paradigm(paradigm: str, scenario: str, fault: FaultConfig) -> RunMetrics:
    world = ExternalWorld()
    steps = 0
    tokens = 0
    model_failed = False
    crashed_once = False
    timed_out_once = False

    # Overhead multiplier per step: actor bus echoes conversation across roles; graph serializes state channels
    step_token_base = {"event_loop_harness": 420, "state_graph_pregel": 460, "actor_message_bus": 740}[paradigm]
    uses_idempotency = paradigm in ("event_loop_harness", "state_graph_pregel")
    has_step_checkpoint = paradigm in ("event_loop_harness", "state_graph_pregel")

    cursor = 0  # 0:search, 1:read, 2:write(approval), 3:summarize
    while cursor < 4:
        steps += 1
        tokens += step_token_base + cursor * 110

        if fault.model_fail_once and cursor == 0 and not model_failed:
            model_failed = True
            # Request-level retry before side effects
            continue

        if cursor == 0:
            cursor = 1
        elif cursor == 1:
            world.read_doc()
            cursor = 2
            if fault.worker_crash_after_read and not crashed_once:
                crashed_once = True
                # Actor bus without durable step checkpoint restarts from cursor 0 (re-reading!)
                cursor = 2 if has_step_checkpoint else 0
        elif cursor == 2:
            if fault.cancel_before_write:
                return RunMetrics(
                    paradigm=paradigm,
                    scenario=scenario,
                    completed=False,
                    steps_executed=steps,
                    prompt_tokens=tokens,
                    remote_writes=len(world.writes),
                    duplicate_write_prevented=True,
                    recovered_without_replaying_read=world.reads <= 1,
                    notes="Settled cleanly as cancelled before mutating write",
                )
            idem = "turn1-step2-write" if uses_idempotency else None
            try:
                should_timeout = fault.write_timeout_after_remote_commit and not timed_out_once
                if should_timeout:
                    timed_out_once = True
                world.write_report("summary-report", idem, simulate_timeout=should_timeout)
                cursor = 3
            except TimeoutError:
                # Recovery / retry path:
                # With idempotency ledger, reconciliation/retry hits cached receipt without duplicate side effect.
                # Without idempotency ledger, naive retry writes a second duplicate record!
                world.write_report("summary-report", idem, simulate_timeout=False)
                steps += 1
                tokens += 260
                cursor = 3
        elif cursor == 3:
            cursor = 4

    return RunMetrics(
        paradigm=paradigm,
        scenario=scenario,
        completed=True,
        steps_executed=steps,
        prompt_tokens=tokens,
        remote_writes=len(world.writes),
        duplicate_write_prevented=(len(world.writes) == 1),
        recovered_without_replaying_read=(world.reads == 1),
        notes="OK" if len(world.writes) == 1 else "DUPLICATE SIDE EFFECT ON TIMEOUT RETRY",
    )


def run_all_scenarios() -> List[RunMetrics]:
    scenarios = [
        ("happy_path", FaultConfig()),
        ("model_transient_error", FaultConfig(model_fail_once=True)),
        ("write_timeout_ambiguous", FaultConfig(write_timeout_after_remote_commit=True)),
        ("user_cancel_pre_write", FaultConfig(cancel_before_write=True)),
        ("worker_crash_after_read", FaultConfig(worker_crash_after_read=True)),
    ]
    paradigms = ["event_loop_harness", "state_graph_pregel", "actor_message_bus"]
    out: List[RunMetrics] = []
    for s_name, cfg in scenarios:
        for p in paradigms:
            out.append(run_paradigm(p, s_name, cfg))
    return out


if __name__ == "__main__":
    rows = run_all_scenarios()
    print("| Scenario | Paradigm | Completed | Steps | Prompt Tokens | Remote Writes | No Dup Write | No Extra Read |")
    print("|---|---|---|---:|---:|---:|---|---|")
    for r in rows:
        print(
            f"| `{r.scenario}` | `{r.paradigm}` | {r.completed} | {r.steps_executed} | "
            f"{r.prompt_tokens} | {r.remote_writes} | {r.duplicate_write_prevented} | {r.recovered_without_replaying_read} |"
        )
