#!/usr/bin/env python3
"""
nano-durable: Zero-dependency Python 3 progressive implementation of a
Durable Execution & Multi-Agent Orchestration Engine (s01 -> s06).

Stages:
  s01: Event-Sourced Deterministic Replay (Workflow vs Activity boundary)
  s02: State Graph Checkpointer & Human-in-the-Loop Interrupt / Resume
  s03: Multi-Agent Supervisor, Handoff Routing & Cycle/Deadlock Detector
  s04: A2A Task Delegation with Permission Attenuation & Summary Return
  s05: Idempotency Keys, Lease Locks & Saga Compensation Rollback
  s06: FinOps Tiered Model Router, Semantic Cache & Cost Circuit Breaker

Usage:
  python3 nano_durable.py --stage all
  python3 nano_durable.py --stage s01
"""
from __future__ import annotations

import argparse
import hashlib
import json
from dataclasses import dataclass, field
from typing import Any, Callable


# =============================================================================
# s01: Event-Sourced Deterministic Replay (Temporal / Restate Core)
# =============================================================================
@dataclass
class HistoryEvent:
    seq: int
    kind: str  # ACTIVITY_COMPLETED | TIMER_FIRED | SIGNAL_RECEIVED
    key: str
    payload: Any


class DurableWorkflowEngine:
    """Replays completed Activities from append-only Event History on crash recovery."""

    def __init__(self) -> None:
        self.history: list[HistoryEvent] = []
        self.live_invocations: int = 0

    def _find_cached(self, key: str) -> HistoryEvent | None:
        for ev in self.history:
            if ev.kind == "ACTIVITY_COMPLETED" and ev.key == key:
                return ev
        return None

    def run_activity(self, key: str, fn: Callable[[], Any]) -> Any:
        cached = self._find_cached(key)
        if cached is not None:
            return cached.payload  # Deterministic replay: zero re-execution!
        self.live_invocations += 1
        result = fn()
        self.history.append(
            HistoryEvent(seq=len(self.history) + 1, kind="ACTIVITY_COMPLETED", key=key, payload=result)
        )
        return result


def demo_s01() -> dict[str, Any]:
    engine = DurableWorkflowEngine()

    def workflow(fail_at_step_2: bool) -> dict[str, Any]:
        plan = engine.run_activity("step1_plan", lambda: {"tasks": ["patch_auth", "run_ci"]})
        if fail_at_step_2:
            raise RuntimeError("Worker OOM killed before step 2 finished")
        pr = engine.run_activity("step2_open_pr", lambda: {"pr_id": 402, "status": "open"})
        return {"plan": plan, "pr": pr}

    crashed = False
    try:
        workflow(fail_at_step_2=True)
    except RuntimeError:
        crashed = True

    # Worker restarts and replays from the same event history
    output = workflow(fail_at_step_2=False)
    return {
        "stage": "s01",
        "crashed_once": crashed,
        "history_len": len(engine.history),
        "live_activity_invocations": engine.live_invocations,  # Must be 2, NOT 3!
        "output": output,
    }


# =============================================================================
# s02: State Graph Checkpointer & Human-in-the-Loop Interrupt / Resume
# =============================================================================
@dataclass
class Checkpoint:
    thread_id: str
    step: int
    next_node: str
    state: dict[str, Any]
    interrupted_for: str | None = None


class CheckpointedGraph:
    """Supports multi-day human approval pause and time-travel state resume."""

    def __init__(self) -> None:
        self.checkpoints: dict[str, list[Checkpoint]] = {}

    def run(
        self,
        thread_id: str,
        initial_state: dict[str, Any] | None = None,
        approval: dict[str, Any] | None = None,
    ) -> Checkpoint:
        stack = self.checkpoints.setdefault(thread_id, [])
        if not stack:
            state = dict(initial_state or {})
            state["diff_ready"] = True
            cp = Checkpoint(
                thread_id=thread_id,
                step=1,
                next_node="deploy_prod",
                state=state,
                interrupted_for="human_approval_required",
            )
            stack.append(cp)
            return cp

        last = stack[-1]
        if last.interrupted_for and approval is None:
            return last  # Still paused waiting for human signal

        state = dict(last.state)
        if approval and approval.get("approved"):
            state["approved_by"] = approval.get("reviewer", "unknown")
            state["deployed"] = True
            nxt = "END"
        else:
            state["deployed"] = False
            state["rejected_reason"] = (approval or {}).get("reason", "denied")
            nxt = "END"

        cp = Checkpoint(thread_id=thread_id, step=last.step + 1, next_node=nxt, state=state, interrupted_for=None)
        stack.append(cp)
        return cp


def demo_s02() -> dict[str, Any]:
    graph = CheckpointedGraph()
    paused = graph.run("thr_prod_09", {"service": "billing-api", "version": "v2.4.1"})
    resumed = graph.run("thr_prod_09", approval={"approved": True, "reviewer": "alice@eng"})
    return {
        "stage": "s02",
        "paused_node": paused.next_node,
        "interrupted_for": paused.interrupted_for,
        "resumed_deployed": resumed.state["deployed"],
        "checkpoint_count": len(graph.checkpoints["thr_prod_09"]),
    }


# =============================================================================
# s03: Multi-Agent Topology Router & Cycle/Deadlock Detector
# =============================================================================
class MultiAgentSupervisor:
    """Routes work across specialist agents while tripping on ping-pong cycles."""

    def __init__(self, max_hops: int = 8, cycle_window: int = 4) -> None:
        self.max_hops = max_hops
        self.cycle_window = cycle_window

    def execute(self, handoff_trace: list[tuple[str, str]]) -> dict[str, Any]:
        visited: list[tuple[str, str]] = []
        for idx, edge in enumerate(handoff_trace, 1):
            visited.append(edge)
            if idx > self.max_hops:
                return {"status": "aborted_max_hops", "hops": idx, "trace": visited}
            if len(visited) >= self.cycle_window:
                tail = visited[-self.cycle_window :]
                if tail[0] == tail[2] and tail[1] == tail[3]:
                    return {"status": "tripped_ping_pong_cycle", "hops": idx, "cycle": [tail[0], tail[1]]}
        return {"status": "completed", "hops": len(visited), "trace": visited}


def demo_s03() -> dict[str, Any]:
    sup = MultiAgentSupervisor(max_hops=8, cycle_window=4)
    ping_pong = [
        ("coder", "reviewer"),
        ("reviewer", "coder"),
        ("coder", "reviewer"),
        ("reviewer", "coder"),
    ]
    clean_dag = [("planner", "coder"), ("coder", "tester"), ("tester", "publisher")]
    return {
        "stage": "s03",
        "ping_pong_result": sup.execute(ping_pong),
        "clean_dag_result": sup.execute(clean_dag),
    }


# =============================================================================
# s04: A2A Task Delegation with Permission Attenuation & Summary Compression
# =============================================================================
@dataclass
class AgentCard:
    agent_id: str
    capabilities: list[str]
    max_scopes: set[str]


def delegate_a2a_task(
    parent_scopes: set[str],
    requested_scopes: set[str],
    remote_card: AgentCard,
    raw_trace_tokens: int,
    summary: str,
) -> dict[str, Any]:
    """Never escalate privileges beyond intersection(parent, requested, remote)."""
    effective_scopes = sorted(parent_scopes & requested_scopes & remote_card.max_scopes)
    denied_scopes = sorted(requested_scopes - set(effective_scopes))
    summary_tokens = max(1, len(summary.split()) * 2)
    return {
        "remote_agent": remote_card.agent_id,
        "effective_scopes": effective_scopes,
        "denied_scopes": denied_scopes,
        "raw_trace_tokens": raw_trace_tokens,
        "returned_summary_tokens": summary_tokens,
        "context_saved_pct": round((1 - summary_tokens / max(1, raw_trace_tokens)) * 100, 1),
    }


def demo_s04() -> dict[str, Any]:
    card = AgentCard("sec-auditor", ["sast_scan", "dep_audit"], {"repo:read", "ci:read"})
    res = delegate_a2a_task(
        parent_scopes={"repo:read", "repo:write"},
        requested_scopes={"repo:read", "repo:write", "prod:deploy"},
        remote_card=card,
        raw_trace_tokens=24000,
        summary="Found 1 medium SSRF risk in proxy.py line 88; patched test suggested.",
    )
    return {"stage": "s04", **res}


# =============================================================================
# s05: Idempotency Keys & Saga Compensation Rollback
# =============================================================================
class IdempotentSagaCoordinator:
    """Ensures at-most-once side effects and LIFO compensation on downstream failure."""

    def __init__(self) -> None:
        self.idempotency_store: dict[str, Any] = {}
        self.compensated: list[str] = []
        self.charge_executions: int = 0

    def execute_idempotent(self, idempotency_key: str, fn: Callable[[], Any]) -> Any:
        if idempotency_key in self.idempotency_store:
            return self.idempotency_store[idempotency_key]
        res = fn()
        self.idempotency_store[idempotency_key] = res
        return res

    def run_saga(self, steps: list[tuple[str, Callable[[], Any], Callable[[], None]]]) -> dict[str, Any]:
        completed: list[tuple[str, Callable[[], None]]] = []
        try:
            for name, action, compensate in steps:
                action()
                completed.append((name, compensate))
            return {"status": "committed", "compensated": []}
        except RuntimeError as exc:
            for name, compensate in reversed(completed):
                compensate()
                self.compensated.append(name)
            return {"status": "rolled_back", "error": str(exc), "compensated": list(self.compensated)}


def demo_s05() -> dict[str, Any]:
    coord = IdempotentSagaCoordinator()

    def charge_once() -> str:
        coord.charge_executions += 1
        return "txn_8841"

    # Retrying the same idempotency key 3 times only executes once
    r1 = coord.execute_idempotent("order-42-charge", charge_once)
    r2 = coord.execute_idempotent("order-42-charge", charge_once)
    r3 = coord.execute_idempotent("order-42-charge", charge_once)

    # Saga fails at step 3 -> compensates step 2 then step 1 in LIFO order
    def fail_ship() -> None:
        raise RuntimeError("Carrier API 503 unavailable")

    saga_res = coord.run_saga([
        ("reserve_inventory", lambda: "res_1", lambda: None),
        ("hold_funds", lambda: "hold_1", lambda: None),
        ("book_shipment", fail_ship, lambda: None),
    ])
    return {
        "stage": "s05",
        "idempotent_results_equal": (r1 == r2 == r3 == "txn_8841"),
        "charge_executions": coord.charge_executions,
        "saga": saga_res,
    }


# =============================================================================
# s06: FinOps Tiered Model Router, Semantic Cache & Cost Circuit Breaker
# =============================================================================
class FinOpsGateway:
    """Routes simple tasks to cheap models, caches repeats, and trips on budget breach."""

    PRICES_PER_1K = {"small-fast": 0.0002, "frontier-pro": 0.006}

    def __init__(self, max_task_budget_usd: float = 0.05) -> None:
        self.max_task_budget_usd = max_task_budget_usd
        self.spent_usd = 0.0
        self.cache: dict[str, str] = {}

    def route_and_call(self, prompt: str, complexity: float, tokens: int) -> dict[str, Any]:
        norm_key = hashlib.sha256(prompt.strip().lower().encode()).hexdigest()[:16]
        if norm_key in self.cache:
            return {"decision": "cache_hit", "model": "semantic-cache", "cost_usd": 0.0, "total_spent": round(self.spent_usd, 6)}

        model = "frontier-pro" if complexity >= 0.7 else "small-fast"
        est_cost = (tokens / 1000.0) * self.PRICES_PER_1K[model]
        if self.spent_usd + est_cost > self.max_task_budget_usd:
            return {
                "decision": "circuit_breaker_open",
                "model": model,
                "rejected_cost_usd": round(est_cost, 6),
                "total_spent": round(self.spent_usd, 6),
            }

        self.spent_usd += est_cost
        self.cache[norm_key] = f"cached:{model}"
        return {
            "decision": "routed",
            "model": model,
            "cost_usd": round(est_cost, 6),
            "total_spent": round(self.spent_usd, 6),
        }


def demo_s06() -> dict[str, Any]:
    gw = FinOpsGateway(max_task_budget_usd=0.05)
    c1 = gw.route_and_call("Classify ticket intent", complexity=0.2, tokens=1500)
    c2 = gw.route_and_call("classify ticket intent ", complexity=0.2, tokens=1500)  # cache hit
    c3 = gw.route_and_call("Design distributed lock", complexity=0.9, tokens=4000)
    c4 = gw.route_and_call("Run runaway loop", complexity=0.95, tokens=10000)  # exceeds $0.05 budget
    return {"stage": "s06", "calls": [c1, c2, c3, c4]}


STAGES: dict[str, Callable[[], dict[str, Any]]] = {
    "s01": demo_s01,
    "s02": demo_s02,
    "s03": demo_s03,
    "s04": demo_s04,
    "s05": demo_s05,
    "s06": demo_s06,
}


def main() -> int:
    parser = argparse.ArgumentParser(description="nano-durable s01->s06 progressive runner")
    parser.add_argument("--stage", choices=[*STAGES.keys(), "all"], default="all")
    args = parser.parse_args()
    keys = list(STAGES.keys()) if args.stage == "all" else [args.stage]
    out = [STAGES[k]() for k in keys]
    print(json.dumps(out if len(out) > 1 else out[0], ensure_ascii=False, indent=2))
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
