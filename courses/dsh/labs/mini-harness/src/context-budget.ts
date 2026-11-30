export interface ContextSection {
  id: string;
  text: string;
  priority: number;
  required?: boolean;
}

export interface ContextBudgetResult {
  included: ContextSection[];
  omitted: string[];
  usedTokens: number;
  availableTokens: number;
}

export type TokenEstimator = (text: string) => number;

// The default is deliberately approximate; use the target model tokenizer in production.
export const roughTokenEstimate: TokenEstimator = text => Math.ceil(text.length / 4);

export function allocateContext(
  sections: readonly ContextSection[],
  windowTokens: number,
  outputReserve: number,
  estimate: TokenEstimator = roughTokenEstimate,
): ContextBudgetResult {
  const availableTokens = Math.max(0, windowTokens - outputReserve);
  const ranked = sections.map((section, index) => ({ section, index }))
    .sort((a, b) => Number(Boolean(b.section.required)) - Number(Boolean(a.section.required))
      || b.section.priority - a.section.priority
      || a.index - b.index);

  const selected = new Set<number>();
  let usedTokens = 0;
  for (const item of ranked) {
    const cost = Math.max(0, estimate(item.section.text));
    if (usedTokens + cost <= availableTokens) {
      selected.add(item.index);
      usedTokens += cost;
    }
  }

  return {
    included: sections.filter((_, index) => selected.has(index)),
    omitted: sections.filter((_, index) => !selected.has(index)).map(section => section.id),
    usedTokens,
    availableTokens,
  };
}
