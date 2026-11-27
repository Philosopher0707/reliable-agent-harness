# Lab 03: Eliminate Fake Evals with Mutation Checks

## Objective
Prove that every safety guard in your test suite is load-bearing and cannot pass silently when disabled.

## Tasks
1. Run `bash test/mutation-check.sh` to see how automated mutation probing tests the boundary guard.
2. Add a second mutation probe for `evaluateChangeGate` (e.g., temporarily disabling the `test_count_regressed` check) and confirm the test suite fails as expected before restoring.
