# Lab 01: Fix the Runaway Agent Loop

## Objective
Learn why unbounded `while(true)` loops fail in production and implement deterministic turn, time, and token ceilings.

## Scenario
An agent step function occasionally stalls or loops indefinitely when a tool returns ambiguous errors.

## Tasks
1. Inspect `src/loop.ts` and `test/harness.test.ts`.
2. Add a test in `test/harness.test.ts` where `step()` throws an unexpected error on turn 2—ensure the caller receives a structured failure or clean propagation without leaking partial state.
3. Run `npm test` and verify all assertions pass.
