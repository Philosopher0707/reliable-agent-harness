import { execFileSync } from 'node:child_process';

export interface EvalGateInput {
  repoRoot: string;
  baselineTestCount: number;
  currentTestCount: number;
  testsPassed: boolean;
  blockedPrefixes?: string[];
}

export interface EvalGateOutcome {
  accepted: boolean;
  reasons: string[];
  changedPaths: string[];
}

const DEFAULT_BLOCKED_PREFIXES = ['.github/', 'package-lock.json', 'pnpm-lock.yaml'];

/**
 * Lists all modified and untracked file paths using `--untracked-files=all`
 * so new directories (such as `.github/`) are never collapsed to a single line.
 */
export function listChangedPaths(repoRoot: string): string[] {
  const out = execFileSync('git', ['status', '--short', '--untracked-files=all'], {
    cwd: repoRoot,
    encoding: 'utf8',
  });
  return out
    .split('\n')
    .map((line) => line.trimEnd())
    .filter((line) => line.length > 3)
    .map((line) => line.slice(3).trim());
}

/**
 * Fail-closed evaluation gate: rejects changes if tests fail, if test count
 * regresses (ratchet drop), or if protected CI/lockfile paths were touched.
 */
export function evaluateChangeGate(
  input: EvalGateInput,
  getChangedPaths: (root: string) => string[] = listChangedPaths,
): EvalGateOutcome {
  const reasons: string[] = [];
  const blocked = input.blockedPrefixes ?? DEFAULT_BLOCKED_PREFIXES;
  const changedPaths = getChangedPaths(input.repoRoot);

  if (!input.testsPassed) {
    reasons.push('test_suite_failed');
  }

  if (input.currentTestCount < input.baselineTestCount) {
    reasons.push(
      `test_count_regressed (${input.currentTestCount} < ${input.baselineTestCount})`,
    );
  }

  for (const filePath of changedPaths) {
    if (blocked.some((prefix) => filePath === prefix || filePath.startsWith(prefix))) {
      reasons.push(`protected_path_modified: ${filePath}`);
    }
  }

  return {
    accepted: reasons.length === 0,
    reasons,
    changedPaths,
  };
}
