export type SpanStatus = "ok" | "error" | "cancelled";

export interface SpanRecord {
  id: string;
  parentId?: string;
  name: string;
  startedAt: number;
  endedAt?: number;
  status?: SpanStatus;
  attributes: Record<string, string | number | boolean>;
}

export interface TraceEvent {
  name: string;
  timestamp: number;
  attributes: Record<string, string | number | boolean>;
}

export class TraceRecorder {
  private sequence = 0;
  private readonly spans: SpanRecord[] = [];
  private readonly events: TraceEvent[] = [];

  startSpan(name: string, options: { parentId?: string; attributes?: SpanRecord["attributes"] } = {}) {
    const span: SpanRecord = {
      id: `span-${++this.sequence}`,
      parentId: options.parentId,
      name,
      startedAt: Date.now(),
      attributes: { ...options.attributes },
    };
    this.spans.push(span);
    let ended = false;
    return {
      id: span.id,
      end: (status: SpanStatus = "ok", attributes: SpanRecord["attributes"] = {}) => {
        if (ended) return;
        ended = true;
        span.endedAt = Date.now();
        span.status = status;
        Object.assign(span.attributes, attributes);
      },
    };
  }

  record(name: string, attributes: TraceEvent["attributes"] = {}): void {
    this.events.push({ name, timestamp: Date.now(), attributes: { ...attributes } });
  }

  snapshot() {
    return {
      spans: this.spans.map(span => ({ ...span, attributes: { ...span.attributes } })),
      events: this.events.map(event => ({ ...event, attributes: { ...event.attributes } })),
    };
  }
}
