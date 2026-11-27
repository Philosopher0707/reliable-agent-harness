import assert from 'node:assert/strict';
import { test } from 'node:test';
import { evaluateChangeGate } from '../src/evaluate.ts';

test('evaluateChangeGate accepts clean passing change', () => {
  const res = evaluateChangeGate(
    {
      repoRoot: '.',
      baselineTestCount: 6,
      currentTestCount: 7,
      testsPassed: true,
    },
    () => ['src/loop.ts', 'test/harness.test.ts'],
  );
  assert.equal(res.accepted, true);
  assert.deepEqual(res.reasons, []);
});

test('evaluateChangeGate rejects test count regression (ratchet drop)', () => {
  const res = evaluateChangeGate(
    {
      repoRoot: '.',
      baselineTestCount: 6,
      currentTestCount: 5,
      testsPassed: true,
    },
    () => ['src/loop.ts'],
  );
  assert.equal(res.accepted, false);
  assert.ok(res.reasons.some((r) => r.startsWith('test_count_regressed')));
});

test('evaluateChangeGate rejects protected CI and lockfile paths', () => {
  const res = evaluateChangeGate(
    {
      repoRoot: '.',
      baselineTestCount: 6,
      currentTestCount: 6,
      testsPassed: true,
    },
    () => ['.github/workflows/ci.yml', 'pnpm-lock.yaml'],
  );
  assert.equal(res.accepted, false);
  assert.equal(res.reasons.length, 2);
});
