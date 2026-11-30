import test from "node:test";
import assert from "node:assert/strict";
import { Agent, InMemorySessionStore, type ModelAdapter, type ModelResponse, type ToolPolicy } from "../src/index.js";

test("runs a tool call and then returns a final answer", async () => {
  const responses: ModelResponse[] = [
    { kind: "tool-calls", calls: [{ id: "call-1", name: "echo", input: { value: "hello" } }] },
    { kind: "final", content: "done" },
  ];
  const model: ModelAdapter = { async complete() { return responses.shift()!; } };
  const policy: ToolPolicy = { async decide() { return "allow"; } };
  const session = new InMemorySessionStore();
  const agent = new Agent({ model, session, policy });
  agent.registerTool({
    name: "echo",
    description: "Return the input value",
    validate(input: unknown): input is { value: string } {
      return typeof input === "object" && input !== null && "value" in input && typeof (input as { value: unknown }).value === "string";
    },
    async execute(input) { return input.value; },
  });

  assert.equal(await agent.run("s-1", "say hello"), "done");
  const events = await session.read("s-1");
  assert.deepEqual(events.map(event => event.type), ["user-message", "tool-call", "tool-result", "assistant-message"]);
  assert.equal(events[2]?.content, "hello");
});

test("denied tools do not execute their side effect", async () => {
  let executed = false;
  const model: ModelAdapter = { async complete() { return { kind: "tool-calls", calls: [{ id: "call-2", name: "danger", input: {} }] }; } };
  const policy: ToolPolicy = { async decide() { return "deny"; } };
  const session = new InMemorySessionStore();
  const agent = new Agent({ model, session, policy, maxSteps: 1 });
  agent.registerTool({
    name: "danger", description: "Dangerous action",
    validate(input: unknown): input is Record<string, never> { return typeof input === "object" && input !== null; },
    async execute() { executed = true; return "unexpected"; },
  });

  await assert.rejects(agent.run("s-2", "do danger"), /maxSteps/);
  assert.equal(executed, false);
  assert.equal((await session.read("s-2"))[2]?.content, "ERROR: Denied by policy");
});
