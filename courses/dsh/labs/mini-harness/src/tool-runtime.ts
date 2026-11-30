import type { PolicyDecision, ToolCall, ToolContext, ToolDefinition, ToolPolicy } from "./types.js";

export type ToolResult =
  | { ok: true; callId: string; name: string; content: string }
  | { ok: false; callId: string; name: string; error: string };

export class ToolRuntime {
  private readonly registry = new Map<string, ToolDefinition<any>>();

  constructor(private readonly policy: ToolPolicy) {}

  register<TInput>(tool: ToolDefinition<TInput>): () => void {
    if (this.registry.has(tool.name)) throw new Error(`Tool already registered: ${tool.name}`);
    this.registry.set(tool.name, tool as ToolDefinition<any>);
    return () => {
      if (this.registry.get(tool.name) === tool) this.registry.delete(tool.name);
    };
  }

  descriptors() {
    return [...this.registry.values()].map(({ name, description }) => ({ name, description }));
  }

  async execute(call: ToolCall, context: ToolContext): Promise<ToolResult> {
    const tool = this.registry.get(call.name);
    if (!tool) return { ok: false, callId: call.id, name: call.name, error: "Unknown tool" };
    if (!tool.validate(call.input)) return { ok: false, callId: call.id, name: call.name, error: "Invalid tool input" };

    const decision: PolicyDecision = await this.policy.decide(tool, call.input, context);
    if (decision === "deny") return { ok: false, callId: call.id, name: call.name, error: "Denied by policy" };
    if (decision === "require-approval") {
      const approved = await this.policy.approve?.(tool, call.input, context);
      if (!approved) return { ok: false, callId: call.id, name: call.name, error: "Approval denied or unavailable" };
    }

    try {
      const content = await tool.execute(call.input, context);
      return { ok: true, callId: call.id, name: call.name, content };
    } catch (error) {
      return { ok: false, callId: call.id, name: call.name, error: error instanceof Error ? error.message : String(error) };
    }
  }
}
