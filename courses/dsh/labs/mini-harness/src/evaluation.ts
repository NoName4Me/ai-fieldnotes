export interface EvaluationCase<TInput> {
  id: string;
  input: TInput;
  expected?: unknown;
}

export interface EvaluationResult {
  id: string;
  score: number;
  output: unknown;
  error?: string;
}

export interface EvaluationReport {
  total: number;
  averageScore: number;
  passRate: number;
  results: EvaluationResult[];
}

export async function evaluateDataset<TInput>(
  dataset: readonly EvaluationCase<TInput>[],
  run: (input: TInput) => Promise<unknown>,
  score: (input: TInput, output: unknown, expected: unknown) => number,
  passThreshold = 1,
): Promise<EvaluationReport> {
  const results: EvaluationResult[] = [];
  for (const item of dataset) {
    try {
      const output = await run(item.input);
      const rawScore = score(item.input, output, item.expected);
      const normalized = Math.max(0, Math.min(1, rawScore));
      results.push({ id: item.id, output, score: normalized });
    } catch (error) {
      results.push({
        id: item.id,
        output: null,
        score: 0,
        error: error instanceof Error ? error.message : String(error),
      });
    }
  }

  const total = results.length;
  const averageScore = total ? results.reduce((sum, item) => sum + item.score, 0) / total : 0;
  const passRate = total ? results.filter(item => item.score >= passThreshold).length / total : 0;
  return { total, averageScore, passRate, results };
}
