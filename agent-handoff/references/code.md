# Code profile

## Evidence to collect

- `git diff <base>...HEAD`, or a file list in `manifest.md` when there is no git.
- Repro command, test command, and expected output.
- `result/` for build artifacts.

## Acceptance checklist

Merge these into `acceptance.md`:

1. The diff touches only files listed in `task.md`.
2. The repro command runs from a clean state and exits 0.
3. Tests pass; new behavior has at least one test, unless `task.md` says no tests.
4. No new dependency, secret, network call, or destructive command unless approved.
5. Validation exists only at system boundaries; internal calls are trusted.
6. Reviewer names at least 2 failure paths not covered by tests.

## Reviewer constraints

- Review the diff and acceptance only; ignore the author's rationale.
- Run commands when the environment allows; otherwise mark `UNVERIFIABLE`.
- Do not refactor or edit code.
