import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { test } from 'node:test';
import { appendAuditEvent, redactSecrets, writeFileAtomic } from '../src/audit.ts';
import { resolveSafeWorkspacePath } from '../src/boundary.ts';
import { runBoundedLoop } from '../src/loop.ts';

test('runBoundedLoop stops on completion within budget', async () => {
  const outcome = await runBoundedLoop(
    async (turn) => ({ done: turn === 2, tokensUsed: 100, output: `turn-${turn}` }),
    { maxTurns: 5, maxDurationMs: 5000, maxTokens: 1000 },
  );
  assert.equal(outcome.reason, 'completed');
  assert.equal(outcome.turns, 2);
  assert.equal(outcome.totalTokens, 200);
  assert.equal(outcome.lastOutput, 'turn-2');
});

test('runBoundedLoop fails closed on maxTurns', async () => {
  const outcome = await runBoundedLoop(
    async () => ({ done: false, tokensUsed: 10 }),
    { maxTurns: 3, maxDurationMs: 5000, maxTokens: 1000 },
  );
  assert.equal(outcome.reason, 'max_turns_exceeded');
  assert.equal(outcome.turns, 3);
});

test('runBoundedLoop fails closed on token budget', async () => {
  const outcome = await runBoundedLoop(
    async () => ({ done: false, tokensUsed: 600 }),
    { maxTurns: 10, maxDurationMs: 5000, maxTokens: 1000 },
  );
  assert.equal(outcome.reason, 'token_budget_exceeded');
  assert.equal(outcome.turns, 2);
});

test('runBoundedLoop fails closed on timeout using deterministic clock', async () => {
  let fakeNow = 1000;
  const outcome = await runBoundedLoop(
    async () => {
      fakeNow += 300;
      return { done: false, tokensUsed: 10 };
    },
    { maxTurns: 10, maxDurationMs: 500, maxTokens: 1000 },
    () => fakeNow,
  );
  assert.equal(outcome.reason, 'timeout_exceeded');
  assert.equal(outcome.turns, 2);
});

test('resolveSafeWorkspacePath rejects traversal and symlink escapes', () => {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'harness-boundary-'));
  const workspace = path.join(tmp, 'ws');
  const outside = path.join(tmp, 'outside');
  fs.mkdirSync(workspace);
  fs.mkdirSync(outside);
  fs.writeFileSync(path.join(outside, 'secret.txt'), 'nope');
  fs.symlinkSync(outside, path.join(workspace, 'escape-link'));

  assert.throws(() => resolveSafeWorkspacePath(workspace, '../outside/secret.txt'));
  assert.throws(() => resolveSafeWorkspacePath(workspace, 'escape-link/secret.txt'));
  assert.throws(() => resolveSafeWorkspacePath(workspace, 'bad\0file.txt'));

  const ok = resolveSafeWorkspacePath(workspace, 'sub/ok.txt');
  assert.ok(ok.startsWith(fs.realpathSync(workspace)));
});

test('redactSecrets and appendAuditEvent strip credentials', () => {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'harness-audit-'));
  const logFile = path.join(tmp, 'audit.jsonl');

  const raw = 'Failed with api_key=mysecretvalue123 and sk-proj1234567890abcdef';
  const cleaned = redactSecrets(raw);
  assert.ok(!cleaned.includes('mysecretvalue123'));
  assert.ok(!cleaned.includes('sk-proj1234567890abcdef'));

  appendAuditEvent(logFile, { action: 'fetch', status: 'blocked', detail: raw });
  const written = fs.readFileSync(logFile, 'utf8');
  assert.ok(!written.includes('mysecretvalue123'));

  const stateFile = path.join(tmp, 'state.json');
  writeFileAtomic(stateFile, '{"ok":true}');
  assert.equal(fs.readFileSync(stateFile, 'utf8'), '{"ok":true}');
});
