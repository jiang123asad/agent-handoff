---
name: agent-handoff
description: Set up a blind, evidence-based handoff of a task to another AI tool or agent for independent review. Use when the user wants to hand work to another AI (Qoder/Codex/WorkBuddy/etc.), create an acceptance checklist, prepare a review package, split build and review between agents, or mentions 交接 / 验收单 / 盲审 / 交叉检查 / 让另一个 AI 检查.
argument-hint: "[paper|code|cad|doc|generic] [project-root]"
---

# Agent Handoff

## Overview

Create a shared `_handoff/` folder that lets one AI execute and another AI verify without sharing reasoning. It defines two gates: a cheap plan gate before execution and an evidence-based result gate after. The folder is the message bus; the human sets acceptance criteria and decides ties.

## When to use

- Work will be checked by a different AI, a different vendor, or a fresh session.
- The deliverable can be inspected: paper, code, CAD model, or document.
- Do not use for one-line questions, trivial edits, or same-context self-review.

## Workflow

1. Pick a profile: `paper`, `code`, `cad`, `doc`, or `generic`. If unclear, ask one question.
2. Scaffold:
   ```bash
   node <skill-dir>/scripts/init-handoff.mjs --type <profile> --root <project>
   ```
   Defaults: type `generic`, root is the current directory.
3. Fill `_handoff/task.md` with the requester's original wording. Record absolute input paths, constraints, out-of-scope items, and deliverable format.
4. Read `references/<profile>.md`, then fill `_handoff/acceptance.md`. Every row must be checkable from a file, command, or readback. Never write "quality is good".
5. Plan gate, before execution:
   - Executor writes `_handoff/plan.md`: approach, key assumptions, the 3 most likely failure points, verification, deliverables. No execution log.
   - Set `state.md` to `stage: plan-review`, `owner: reviewer`.
   - Reviewer runs `_handoff/handoff.ps1 -Stage plan`, reads only task, acceptance, and plan, then writes `review/plan-r<N>.md`: coverage mapping, failure triggers, at most 3 required changes, PASS/FAIL.
   - FAIL: revise `plan.md`, increment `plan_round`, max 2 plan rounds, then the human decides.
   - PASS: set `stage: build`, `owner: builder`.
6. Execute. Before delivery, fill `_handoff/manifest.md` with facts only: artifact paths, reproduction command, self-checks, known risks. Set `state.md` to `stage: review`, `owner: reviewer`.
7. Result gate: run `_handoff/handoff.ps1` (defaults to `-Stage result`). It copies `review_prompt.txt` with `{ROOT}` and `{ROUND}` resolved. Paste it into the other tool and point it at the project folder.
8. Reviewer writes `review/r<N>.md` in the required table format and changes nothing else. Fix only FAIL items. Max 2 result rounds; the human decides round 3.

## Hard rules

- Blind handoff: never paste the executor's chat or explanations to the reviewer. At the plan gate, `plan.md` is the only reasoning artifact the reviewer sees; at the result gate, `manifest.md` is a file map, not a defense.
- The plan gate is required except for a single trivial edit. `plan.md` is an approach, not a task log.
- `acceptance.md` is frozen during a round; only the human edits it.
- Reviewer is read-only on artifacts and writes only under `review/`.
- Every verdict needs evidence: file plus page/line, numeric readback, command output, or screenshot path. If evidence is missing, write `UNVERIFIABLE`; never guess.
- One slice per handoff. If the review needs more than one screen, split the task.
- Cross-vendor beats same-model: when available, the reviewer should use a different model family.

## Folder layout

```
<project>/
  _handoff/
    task.md
    acceptance.md
    plan.md             # plan gate: approach, assumptions, failure points
    state.md
    manifest.md
    builder_prompt.txt
    review_prompt.txt
    plan_review_prompt.txt
    handoff.ps1         # -Stage plan | -Stage result
    claims.csv          # paper only
    numbers.csv         # paper only
  sources/          # paper/doc only: PDFs, notes, raw data
  result/           # artifacts (cad: readback.txt seed)
  review/           # plan-r1.md, r1.md, r2.md
```

## Profiles

| Profile | Evidence | Reviewer must |
|---|---|---|
| paper | `sources/`, `claims.csv`, `numbers.csv` | match quotes and recompute numbers |
| code | `git diff`, tests | run repro/tests, list failure paths |
| cad | model, `readback.txt`, screenshot | reopen and read geometry |
| doc | raw data, tables | recompute and cross-check |
| generic | deliverable plus manifest | map requirements 1:1 |

Read only the matching `references/<profile>.md`.

## Resources

- `scripts/init-handoff.mjs` — scaffold a project (idempotent; `--force` overwrites).
- `assets/templates/` — task, acceptance, plan, state, manifest, both review prompts, and `handoff.ps1`.
- `references/` — per-profile acceptance checklists.
