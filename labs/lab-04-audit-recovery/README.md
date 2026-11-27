# Lab 04: Atomic State, Secret Redaction & Crash Recovery

## Objective
Ensure an agent crash mid-run never leaves corrupted state files or leaks credentials into logs.

## Tasks
1. Inspect `writeFileAtomic`, `redactSecrets`, and `appendAuditEvent` in `src/audit.ts`.
2. Extend `redactSecrets` to mask Bearer tokens with custom schemes or Indian PAN/bank-style identifiers if logged accidentally, and add a corresponding unit test in `test/harness.test.ts`.
