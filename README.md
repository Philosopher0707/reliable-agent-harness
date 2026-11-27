# Reliable Agent Harness

A dependency-free Node 22 TypeScript reference architecture for building **bounded, fail-closed, and adversarially verified AI agent systems**.

Most agent demos fail in production because they lack hard execution bounds, trust-boundary enforcement, and deterministic verification. This repository isolates those four core primitives into clean, testable modules and progressive hands-on labs.

## Architecture

- **`src/loop.ts`** — Bounded execution loop (`maxTurns`, `maxDurationMs`, `maxTokens`) with deterministic abort reasons.
- **`src/boundary.ts`** — Fail-closed workspace path & symlink boundary guard (rejects traversal, null bytes, and escapes).
- **`src/audit.ts`** — Append-only JSONL audit logger with automatic secret redaction and atomic file writes.
- **`test/harness.test.ts`** — Hermetic unit and adversarial tests covering boundary escapes, budget exhaustion, and redaction.
- **`labs/`** — Progressive 4-week engineering labs designed for hands-on systems mastery.

## Quickstart

Requires **Node.js >= 22.6** (native TypeScript type stripping, zero `npm install` needed):

```bash
npm test
```

## 4-Week Systems Curriculum

| Week | Module | Core Engineering Focus |
| :--- | :--- | :--- |
| **1** | `labs/lab-01-runaway-loop` | Bounded loops, token/time budgets, and clean abort semantics |
| **2** | `labs/lab-02-fail-open` | Trust boundaries, path/symlink sandboxing, fail-closed defaults |
| **3** | `labs/lab-03-fake-eval` | Adversarial tests, contract witnesses, and mutation checks |
| **4** | `labs/lab-04-audit-recovery` | Atomic state persistence, secret redaction, crash recovery |
