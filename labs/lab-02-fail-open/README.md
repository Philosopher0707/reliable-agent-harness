# Lab 02: Harden a Fail-Open Boundary

## Objective
Prevent path traversal, null-byte injection, symlink escapes, and untracked-directory collapsing in git-based evaluation gates.

## Tasks
1. Inspect `src/boundary.ts` and `src/evaluate.ts`.
2. Notice why `listChangedPaths` passes `--untracked-files=all` to `git status --short`: without it, a newly created `.github/workflows/ci.yml` collapses to `.github/`, which can bypass naive exact-file checks.
3. Add an adversarial test in `test/evaluate.test.ts` simulating a hidden workflow file inside a new `.github/` folder and verify `evaluateChangeGate` rejects it.
