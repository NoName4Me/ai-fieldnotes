import type { ChatMessage, SessionEvent, SessionStore } from "./types.js";

export class InMemorySessionStore implements SessionStore {
  private readonly events = new Map<string, SessionEvent[]>();

  async append(sessionId: string, event: Omit<SessionEvent, "sequence" | "timestamp">): Promise<SessionEvent> {
    const stream = this.events.get(sessionId) ?? [];
    const committed: SessionEvent = {
      ...event,
      sequence: (stream.at(-1)?.sequence ?? 0) + 1,
      timestamp: Date.now(),
    };
    stream.push(committed);
    this.events.set(sessionId, stream);
    return committed;
  }

  async read(sessionId: string): Promise<readonly SessionEvent[]> {
    return [...(this.events.get(sessionId) ?? [])];
  }

  async messages(sessionId: string): Promise<readonly ChatMessage[]> {
    return (this.events.get(sessionId) ?? []).flatMap((event): ChatMessage[] => {
      switch (event.type) {
        case "user-message":
          return [{ role: "user", content: event.content }];
        case "assistant-message":
          return [{ role: "assistant", content: event.content }];
        case "tool-result":
          return [{ role: "tool", content: event.content, toolCallId: event.toolCallId }];
        case "tool-call":
          return event.toolCall ? [{ role: "assistant", content: "", toolCalls: [event.toolCall] }] : [];
      }
    });
  }
}
