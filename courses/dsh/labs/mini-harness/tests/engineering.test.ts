import test from "node:test";
import assert from "node:assert/strict";
import { allocateContext, evaluateDataset, PluginRuntime, TraceRecorder } from "../src/index.js";

test("plugin runtime disposes resources and removes owned services", async () => {
  const runtime = new PluginRuntime();
  const order: string[] = [];
  await runtime.install({
    name: "sample",
    install(context) {
      context.provide("clock", { now: () => 42 });
      context.onDispose(() => { order.push("listener"); });
      return () => { order.push("service"); };
    },
  });
  assert.equal(runtime.get<{ now(): number }>("clock").now(), 42);
  await runtime.uninstall("sample");
  assert.deepEqual(order, ["service", "listener"]);
  assert.throws(() => runtime.get("clock"), /Service not found/);
});

test("context budget prefers required and higher-priority sections", () => {
  const result = allocateContext([
    { id: "history", text: "12345678", priority: 1 },
    { id: "system", text: "12345678", priority: 0, required: true },
    { id: "task", text: "12345678", priority: 10 },
  ], 4, 0, text => text.length / 4);
  assert.deepEqual(result.included.map(item => item.id), ["system", "task"]);
  assert.deepEqual(result.omitted, ["history"]);
});

test("trace recorder captures parent-child spans and terminal status", () => {
  const trace = new TraceRecorder();
  const root = trace.startSpan("agent.turn");
  const child = trace.startSpan("model.request", { parentId: root.id });
  child.end("error", { retryable: true });
  root.end("ok");
  const snapshot = trace.snapshot();
  assert.equal(snapshot.spans[1]?.parentId, root.id);
  assert.equal(snapshot.spans[1]?.status, "error");
});

test("evaluation runner returns per-case results and aggregate scores", async () => {
  const report = await evaluateDataset(
    [{ id: "a", input: 2, expected: 4 }, { id: "b", input: 3, expected: 6 }],
    async input => input * 2,
    (_input, output, expected) => output === expected ? 1 : 0,
  );
  assert.equal(report.total, 2);
  assert.equal(report.averageScore, 1);
  assert.equal(report.passRate, 1);
});
