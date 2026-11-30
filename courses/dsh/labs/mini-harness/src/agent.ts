import type { ChatMessage, ModelAdapter, SessionStore, ToolDefinition, ToolPolicy } from "./types.js";
import { ToolRuntime } from "./tool-runtime.js";

export interface AgentOptions {
  model: ModelAdapter;
  session: SessionStore;
  policy: ToolPolicy;
  maxSteps?: number;
}

export class Agent {
  private readonly tools: ToolRuntime;
  private readonly maxSteps: number;

  constructor(private readonly options: AgentOptions) {
    this.tools = new ToolRuntime(options.policy);
    this.maxSteps = options.maxSteps ?? 8;
  }

  registerTool<TInput>(tool: ToolDefinition<TInput>) {
    return this.tools.register(tool);
  }

  async run(sessionId: string, input: string, signal?: AbortSignal): Promise<string> {
    await this.options.session.append(sessionId, { type: "user-message", content: input });

    for (let step = 0; step < this.maxSteps; step++) {
      if (signal?.aborted) throw new DOMException("Agent run aborted", "AbortError");
      const messages: readonly ChatMessage[] = await this.options.session.messages(sessionId);
      const response = await this.options.model.complete(messages, this.tools.descriptors(), signal);

      if (response.kind === "final") {
        await this.options.session.append(sessionId, { type: "assistant-message", content: response.content });
        return response.content;
      }

      for (const call of response.calls) {
        if (signal?.aborted) throw new DOMException("Agent run aborted", "AbortError");
        await this.options.session.append(sessionId, {
          type: "tool-call",
          content: "",
          toolCallId: call.id,
          toolName: call.name,
          toolCall: call,
        });
        const result = await this.tools.execute(call, { sessionId, signal });
        await this.options.session.append(sessionId, {
          type: "tool-result",
          content: result.ok ? result.content : `ERROR: ${result.error}`,
          toolCallId: call.id,
          toolName: call.name,
        });
      }
    }

    throw new Error(`Agent exceeded maxSteps (${this.maxSteps})`);
  }
}
