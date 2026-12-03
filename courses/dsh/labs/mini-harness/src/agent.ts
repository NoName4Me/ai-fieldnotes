import type { ChatMessage, ModelAdapter, SessionStore, ToolDefinition, ToolPolicy } from "./types.js";
import { allocateContext, type ContextSection, type TokenEstimator } from "./context-budget.js";
import type { TraceRecorder } from "./observability.js";
import type { PluginRuntime } from "./plugin-runtime.js";
import { ToolRuntime } from "./tool-runtime.js";

export interface ContextBudgetOptions {
  windowTokens: number;
  outputReserve: number;
  systemPrompt?: string;
  estimate?: TokenEstimator;
}

export interface AgentOptions {
  model: ModelAdapter;
  session: SessionStore;
  policy: ToolPolicy;
  maxSteps?: number;
  trace?: TraceRecorder;
  contextBudget?: ContextBudgetOptions;
}

export class Agent {
  private readonly tools: ToolRuntime;
  private readonly maxSteps: number;

  constructor(private readonly options: AgentOptions) {
    this.tools = new ToolRuntime(options.policy);
    this.maxSteps = options.maxSteps ?? 8;
  }

  static fromPluginRuntime(
    runtime: PluginRuntime,
    overrides: Partial<Omit<AgentOptions, "model" | "session" | "policy">> & {
      model?: ModelAdapter;
      session?: SessionStore;
      policy?: ToolPolicy;
      tools?: readonly ToolDefinition<any>[];
    } = {},
  ): Agent {
    const agent = new Agent({
      model: overrides.model ?? runtime.get<ModelAdapter>("model"),
      session: overrides.session ?? runtime.get<SessionStore>("session"),
      policy: overrides.policy ?? runtime.get<ToolPolicy>("policy"),
      maxSteps: overrides.maxSteps,
      trace: overrides.trace,
      contextBudget: overrides.contextBudget,
    });
    for (const tool of overrides.tools ?? []) agent.registerTool(tool);
    return agent;
  }

  registerTool<TInput>(tool: ToolDefinition<TInput>) {
    return this.tools.register(tool);
  }

  private applyContextBudget(messages: readonly ChatMessage[], parentSpanId?: string): readonly ChatMessage[] {
    const budget = this.options.contextBudget;
    if (!budget) return messages;

    const span = this.options.trace?.startSpan("context.budget", { parentId: parentSpanId });
    const sections: ContextSection[] = [];
    if (budget.systemPrompt) {
      sections.push({ id: "system", text: budget.systemPrompt, priority: 1000, required: true });
    }
    messages.forEach((msg, idx) => {
      const isLatest = idx === messages.length - 1;
      sections.push({
        id: `msg-${idx}`,
        text: msg.content || JSON.stringify(msg.toolCalls ?? ""),
        priority: isLatest ? 900 : idx + 1,
        required: isLatest,
      });
    });

    const allocated = allocateContext(sections, budget.windowTokens, budget.outputReserve, budget.estimate);
    const includedIds = new Set(allocated.included.map(s => s.id));
    const filtered = messages.filter((_, idx) => includedIds.has(`msg-${idx}`));
    const finalMessages: ChatMessage[] = budget.systemPrompt
      ? [{ role: "user", content: budget.systemPrompt }, ...filtered]
      : filtered;

    span?.end("ok", {
      usedTokens: allocated.usedTokens,
      availableTokens: allocated.availableTokens,
      omittedCount: allocated.omitted.length,
    });
    return finalMessages;
  }

  async run(sessionId: string, input: string, signal?: AbortSignal): Promise<string> {
    const turnSpan = this.options.trace?.startSpan("agent.turn", { attributes: { sessionId } });
    try {
      await this.options.session.append(sessionId, { type: "user-message", content: input });

      for (let step = 0; step < this.maxSteps; step++) {
        if (signal?.aborted) throw new DOMException("Agent run aborted", "AbortError");
        const rawMessages = await this.options.session.messages(sessionId);
        const messages = this.applyContextBudget(rawMessages, turnSpan?.id);

        const modelSpan = this.options.trace?.startSpan("model.request", {
          parentId: turnSpan?.id,
          attributes: { step, messageCount: messages.length },
        });
        let response;
        try {
          response = await this.options.model.complete(messages, this.tools.descriptors(), signal);
          modelSpan?.end("ok", { kind: response.kind });
        } catch (err) {
          modelSpan?.end("error", { aborted: Boolean(signal?.aborted) });
          throw err;
        }

        if (response.kind === "final") {
          await this.options.session.append(sessionId, { type: "assistant-message", content: response.content });
          turnSpan?.end("ok", { steps: step + 1 });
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
          const toolSpan = this.options.trace?.startSpan("tool.execute", {
            parentId: turnSpan?.id,
            attributes: { toolName: call.name, toolCallId: call.id },
          });
          const result = await this.tools.execute(call, { sessionId, signal });
          toolSpan?.end(result.ok ? "ok" : "error");
          await this.options.session.append(sessionId, {
            type: "tool-result",
            content: result.ok ? result.content : `ERROR: ${result.error}`,
            toolCallId: call.id,
            toolName: call.name,
          });
        }
      }

      throw new Error(`Agent exceeded maxSteps (${this.maxSteps})`);
    } catch (err) {
      turnSpan?.end("error", { aborted: Boolean(signal?.aborted) });
      throw err;
    }
  }
}
