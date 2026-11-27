export interface LoopBudget {
  maxTurns: number;
  maxDurationMs: number;
  maxTokens: number;
}

export interface TurnResult {
  done: boolean;
  tokensUsed: number;
  output?: string;
}

export type LoopStopReason =
  | 'completed'
  | 'max_turns_exceeded'
  | 'timeout_exceeded'
  | 'token_budget_exceeded';

export interface LoopOutcome {
  reason: LoopStopReason;
  turns: number;
  totalTokens: number;
  elapsedMs: number;
  lastOutput?: string;
}

/**
 * Executes an agent step function under strict turn, time, and token bounds.
 * Fails closed by stopping immediately when any budget ceiling is reached.
 */
export async function runBoundedLoop(
  step: (turn: number) => Promise<TurnResult>,
  budget: LoopBudget,
  now: () => number = () => Date.now(),
): Promise<LoopOutcome> {
  if (budget.maxTurns < 1 || budget.maxDurationMs < 1 || budget.maxTokens < 1) {
    throw new Error('LoopBudget values must all be >= 1');
  }

  const startedAt = now();
  let totalTokens = 0;
  let lastOutput: string | undefined;

  for (let turn = 1; turn <= budget.maxTurns; turn++) {
    const elapsedBefore = now() - startedAt;
    if (elapsedBefore >= budget.maxDurationMs) {
      return {
        reason: 'timeout_exceeded',
        turns: turn - 1,
        totalTokens,
        elapsedMs: elapsedBefore,
        lastOutput,
      };
    }

    const res = await step(turn);
    totalTokens += Math.max(0, res.tokensUsed);
    if (res.output !== undefined) {
      lastOutput = res.output;
    }

    const elapsedAfter = now() - startedAt;
    if (res.done) {
      return {
        reason: 'completed',
        turns: turn,
        totalTokens,
        elapsedMs: elapsedAfter,
        lastOutput,
      };
    }

    if (totalTokens >= budget.maxTokens) {
      return {
        reason: 'token_budget_exceeded',
        turns: turn,
        totalTokens,
        elapsedMs: elapsedAfter,
        lastOutput,
      };
    }

    if (elapsedAfter >= budget.maxDurationMs) {
      return {
        reason: 'timeout_exceeded',
        turns: turn,
        totalTokens,
        elapsedMs: elapsedAfter,
        lastOutput,
      };
    }
  }

  return {
    reason: 'max_turns_exceeded',
    turns: budget.maxTurns,
    totalTokens,
    elapsedMs: now() - startedAt,
    lastOutput,
  };
}
