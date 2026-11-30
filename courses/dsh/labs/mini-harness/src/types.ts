export type Role = "user" | "assistant" | "tool";

export interface ToolCall {
  id: string;
  name: string;
  input: unknown;
}

export interface ChatMessage {
  role: Role;
  content: string;
  toolCallId?: string;
  toolCalls?: ToolCall[];
}

export type ModelResponse =
  | { kind: "final"; content: string }
  | { kind: "tool-calls"; calls: ToolCall[] };

export interface ModelAdapter {
  complete(messages: readonly ChatMessage[], tools: readonly ToolDescriptor[], signal?: AbortSignal): Promise<ModelResponse>;
}

export interface ToolDescriptor {
  name: string;
  description: string;
}

export interface ToolDefinition<TInput = unknown> extends ToolDescriptor {
  validate(input: unknown): input is TInput;
  execute(input: TInput, context: ToolContext): Promise<string>;
}

export interface ToolContext {
  sessionId: string;
  signal?: AbortSignal;
}

export type PolicyDecision = "allow" | "deny" | "require-approval";

export interface ToolPolicy {
  decide(tool: ToolDescriptor, input: unknown, context: ToolContext): Promise<PolicyDecision>;
  approve?(tool: ToolDescriptor, input: unknown, context: ToolContext): Promise<boolean>;
}

export interface SessionEvent {
  sequence: number;
  timestamp: number;
  type: "user-message" | "assistant-message" | "tool-call" | "tool-result";
  content: string;
  toolCallId?: string;
  toolName?: string;
  toolCall?: ToolCall;
}

export interface SessionStore {
  append(sessionId: string, event: Omit<SessionEvent, "sequence" | "timestamp">): Promise<SessionEvent>;
  read(sessionId: string): Promise<readonly SessionEvent[]>;
  messages(sessionId: string): Promise<readonly ChatMessage[]>;
}
