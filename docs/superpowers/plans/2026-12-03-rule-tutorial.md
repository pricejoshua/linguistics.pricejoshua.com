# Rule Tutorial and Lock Step Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: superpowers:executing-plans. Steps use checkbox syntax.

**Goal:** Add a lock step to the tree tutorial and a tutorial to the rule page.
**Architecture:** Same shape as the tree tutorial: pure step data with a check and a finished result; the route swaps in practice state and restores on exit.
**Tech Stack:** React 19, TypeScript, `vite-node` assert tests.
**Spec:** `docs/superpowers/specs/2026-12-03-rule-tutorial-design.md`

## Global Constraints
No new dependency. No automatic locking. No completion tracking. Same branch (PR #1); leave `features.txt` untracked.

## Review Focus
- Student has their own rule, starts and exits: restored exactly.
- Typing variants (`+ nasal`, `+Nasal`, `α Place`, `[+nasal]`) count; `-nasal` or `α voice` do not.
- Content in the wrong zone does not advance; Skip recovers.
- "Clear everything" mid-tutorial: Skip recovers, Exit restores.
- Tree tutorial: association and delinking still work with tree 1 locked.

### Task 1: Lock step
**Files:** Modify `app/utils/hw-tools/tutorialSteps.ts`; test `tests/hw-tools/tutorialSteps.test.ts`.
- [ ] Add failing assertions: ids contain `'npa-lock'` between `'npa-coronal'` and `'npa-second'`; `TUTORIAL_STEPS[3].isDone` is true only when `trees[0].collapsed`; goals of `npa-second` through `npa-delink` keep `trees[0].collapsed === true`.
- [ ] Run `npx vite-node tests/hw-tools/tutorialSteps.test.ts`; expect FAIL.
- [ ] Implement. Body says: press “Lock” beside tree 1; it shrinks to the nodes you added, making room for the next tree. Move “Add tree” wording stays in `npa-second`. Rerun: PASS. Commit.

### Task 2: Rule tutorial steps
**Files:** Create `app/utils/hw-tools/ruleTutorialSteps.ts`; test `tests/hw-tools/ruleTutorialSteps.test.ts`.
**Produces:** `interface RuleTutorialStep { id: string; rule: string; title: string; body: string; isDone: ((r: Rule) => boolean) | null; goal: () => Rule }`, `RULE_TUTORIAL_STEPS`, `ruleBefore(index: number): Rule` (empty rule at 0, else previous goal).

| id | done when |
|---|---|
| `rtn-symbol` | target has a slot with symbol or value `C` |
| `rtn-target` | target has a matrix, symbol `C`, with feature `+nasal` |
| `rtn-change` | change has a matrix with feature `αplace` |
| `rtn-after` | environmentRight has a matrix, symbol `C`, with feature `αplace` |
| `rtn-result` | `null` |

Features compare with spaces and square brackets removed, lower-cased. Bodies name the real controls: C button, “+ matrix”, “+ Matrix”, “α…” beside the feature row.
- [ ] Failing test: each `goal()` passes its own check and `ruleBefore(i)` fails it; `'+ Nasal'` and `'[+nasal]'` pass, `'-nasal'` fails; `'α Place'` passes, `'α voice'` fails; target content placed in `change` does not pass `rtn-target`.
- [ ] Run, expect FAIL; implement; run, PASS; commit.

### Task 3: Panel and rule page
**Files:** Modify `app/components/hw-tools/TutorialPanel.tsx`, both hw-tools tool routes.
- [ ] `TutorialPanel` takes `step: { rule; title; body; isDone: unknown }`, `index`, `total` plus the existing callbacks, so both pages share it.
- [ ] Rule route: Start button, practice rule, 800 ms auto-advance, Back/Skip load `ruleBefore`/`goal()`, Exit restores; panel placed as on the tree page. Add a “How this works” mention of the tutorial.
- [ ] `npm run typecheck && npm run build`; commit.

### Task 4: Browser check, review, push
- [ ] Walk both tutorials in the temporary headless browser, including Review Focus; one fresh reviewer on the branch changes; fix Important findings.
- [ ] Push to `hw-tools-meeting-notes` and update the PR #1 description.
