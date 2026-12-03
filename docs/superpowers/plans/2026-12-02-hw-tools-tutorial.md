# hw-tools Tutorial, Instructions and Rename Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** A hands-on tutorial on the feature geometry page, clearer instructions on both hw-tools pages, and the rename to "Classical Generative Rule Notation".

**Architecture:** Tutorial steps are pure data in one module: each has a completion check and a canonical finished canvas. The route swaps in a practice canvas, advances when the check passes, and restores the saved canvas on exit. Back and Skip load canonical canvases, so no history is kept and no student mistake can block progress.

**Tech Stack:** React 19, React Router 7 (SPA), TypeScript. Tests are `node:assert` scripts run with the already-installed `vite-node`.

**Spec:** `docs/superpowers/specs/2026-12-02-hw-tools-tutorial-design.md`

## Global Constraints

- No new dependency. Existing visual style (`panel`, `btn`, `u-note`, `u-label`). Keyboard usable.
- No completion tracking, no auto-start, no URL changes, no rule-tool tutorial.
- User-facing text says "daughter node" for any node under another and "bottom node (feature)" instead of "leaf"; never "ancestors" or "descendants". Internal identifiers stay.
- "Rule notation" becomes "Classical Generative Rule Notation" wherever shown.
- Work on branch `hw-tools-meeting-notes`. Leave `features.txt` untracked. Do not push.

## Review Focus

- Starting with existing work (locked tree, links, active mode) and exiting: trees, links and mode come back exactly.
- "Clear everything" or removing trees mid-tutorial: Skip still recovers, Exit still restores the original work.
- A wrong association (wrong nodes): step does not advance; removing the line and redoing it works.
- A marking mode left on when a step advances: it is switched off, so the next click does what the step says.
- Keyboard only: every step, including association and delinking, can be passed (Skip at minimum; report any action with no keyboard route, such as clicking an edge).

---

### Task 1: Tutorial step data

**Files:**
- Create: `app/utils/hw-tools/tutorialSteps.ts`
- Test: `tests/hw-tools/tutorialSteps.test.ts`

**Interfaces:**
- Consumes: `TreeInstance`, `TreeLink`, `emptyTreeInstance` (`treeLinks.ts`); `toggleNode`, `cycleLeafValue` (`treeBuilderState.ts`).
- Produces:
  - `interface TutorialCanvas { trees: TreeInstance[]; links: TreeLink[] }`
  - `interface TutorialStep { id: string; rule: string; title: string; body: string; isDone: ((c: TutorialCanvas) => boolean) | null; goal: () => TutorialCanvas }` (`isDone: null` means an explanatory step advanced with Next)
  - `const TUTORIAL_STEPS: TutorialStep[]`
  - `function canvasBefore(index: number): TutorialCanvas`: for the first step of a rule, one empty tree and no links; otherwise `TUTORIAL_STEPS[index - 1].goal()`.

Steps, in order. Trees are addressed by position (`trees[0]` is the first), never by id, in `isDone`. Canonical trees use ids `tutorial-1`, `tutorial-2`.

| id | rule | done when |
|---|---|---|
| `npa-bottom` | Nasal place assimilation | tree 1 `nasal` active |
| `npa-values` | | tree 1 `nasal` value `+` and `cvx` value `C` |
| `npa-coronal` | | tree 1 `coronal` active |
| `npa-second` | | tree 2 `labial` active and `cvx` value `C` |
| `npa-associate` | | a link joins tree 2 `place` and tree 1 `supralaryngeal`, either direction |
| `npa-delink` | | tree 1 `delinkedEdges` has `place` |
| `npa-result` | | `null` |
| `del-segment` | Deletion | tree 1 `cvx` value `C` |
| `del-boundary` | | tree 1 `position === 'word-final'` |
| `del-mark` | | boundary still word-final and tree 1 `deleted` |
| `ins-segment` | Insertion | tree 1 `cvx` value `C` |
| `ins-mark` | | tree 1 `insertedNodes` has `cvx` |
| `finish` | Done | `null` |

Copy requirements for `body`: plain language, says what to click and what it means phonologically. `npa-bottom` states that clicking a bottom node fills in every node above it, up to C/V/X, and that it starts at `+`. `npa-values` states that C/V/X cycles on click. `npa-second` says to press "Add tree" and that this is /p/, the following sound that conditions the change. `npa-associate` names the Associate button and says clicking a wrong line removes it. `npa-result` reads the finished rule: /n/ becomes [m] before /p/. `finish`'s goal keeps the insertion result.

- [ ] **Step 1: Write the failing test**

```ts
import assert from 'node:assert/strict';
import { TUTORIAL_STEPS, canvasBefore } from '../../app/utils/hw-tools/tutorialSteps';

assert.deepEqual(TUTORIAL_STEPS.map((s) => s.id), [
  'npa-bottom', 'npa-values', 'npa-coronal', 'npa-second', 'npa-associate', 'npa-delink', 'npa-result',
  'del-segment', 'del-boundary', 'del-mark', 'ins-segment', 'ins-mark', 'finish',
]);

TUTORIAL_STEPS.forEach((step, i) => {
  if (!step.isDone) return;
  assert.equal(step.isDone(canvasBefore(i)), false, `${step.id} must not start completed`);
  assert.equal(step.isDone(step.goal()), true, `${step.id} goal must satisfy it`);
  assert.equal(step.isDone({ trees: [], links: [] }), false, `${step.id} tolerates no trees`);
});

// Clicking a bottom node fills in the path above it.
const filled = TUTORIAL_STEPS[0].goal().trees[0].state;
for (const id of ['nasal', 'supralaryngeal', 'root', 'cvx'] as const) assert.equal(filled.get(id)?.active, true);

// A wrong association does not count.
const assoc = TUTORIAL_STEPS[4];
const wrong = assoc.goal();
wrong.links = [{ ...wrong.links[0], to: { ...wrong.links[0].to, nodeId: 'root' }, from: { ...wrong.links[0].from, nodeId: 'supralaryngeal' } }];
assert.equal(assoc.isDone!(wrong), false);

// Direction of the association does not matter.
const flipped = assoc.goal();
flipped.links = flipped.links.map((l) => ({ ...l, from: l.to, to: l.from }));
assert.equal(assoc.isDone!(flipped), true);

// Each new rule starts on a clean canvas.
for (const id of ['npa-bottom', 'del-segment', 'ins-segment']) {
  const c = canvasBefore(TUTORIAL_STEPS.findIndex((s) => s.id === id));
  assert.equal(c.trees.length, 1);
  assert.equal(c.trees[0].state.size, 0);
  assert.equal(c.links.length, 0);
}
console.log('tutorialSteps: ok');
```

- [ ] **Step 2: Run it, expect failure** — `npx vite-node tests/hw-tools/tutorialSteps.test.ts` fails to resolve `tutorialSteps`.
- [ ] **Step 3: Implement the module.** Build goals cumulatively with `toggleNode` / `cycleLeafValue`; every `goal()` call returns fresh objects.
- [ ] **Step 4: Run** the test (expect `tutorialSteps: ok`) and `npm run typecheck` (exit 0).
- [ ] **Step 5: Commit** — `feat(hw-tools): add tutorial step definitions`

### Task 2: Tutorial panel and practice canvas

**Files:**
- Create: `app/components/hw-tools/TutorialPanel.tsx`
- Modify: `app/routes/hw-tools.feature-geometry.tsx`

**Interfaces:**
- Consumes: Task 1.
- Produces: `TutorialPanel` with props `{ index: number; onBack(): void; onSkip(): void; onNext(): void; onExit(): void }`.

- [ ] **Step 1: Panel.** Shows rule name, "Step N of 13", title, body (`aria-live="polite"`). Buttons: Back (disabled on step 1), "Skip step" when `isDone` exists, otherwise "Next", and "Exit tutorial". On `finish` the primary button is Exit.
- [ ] **Step 2: Route state.** `tutorial: null | { index: number; saved: { trees; links; mode } }`. A "Start tutorial" button sits in the page header and is hidden while running. Start saves, loads `canvasBefore(0)`. Back loads `canvasBefore(index - 1)`. Skip loads the current step's `goal()` and moves on. Next from an explanatory step loads `canvasBefore(index + 1)`. When the student satisfies `isDone`, advance and keep their canvas, except that entering a new rule loads `canvasBefore`. Pause about 800 ms before auto-advancing so the result is seen; cancel the timer if the check stops passing, or on Back, Skip or Exit. Every step change sets mode `none`, clears `pendingLinkStart` and `linkError`. Exit restores `saved`.
- [ ] **Step 3: Layout.** On `lg` and wider the panel is a sticky column beside the canvas; narrower, it sits directly above it.
- [ ] **Step 4: Verify** — `npm run typecheck` and `npm run build` exit 0.
- [ ] **Step 5: Commit** — `feat(hw-tools): hands-on feature geometry tutorial`

### Task 3: Wording, instructions, rename

**Files:**
- Modify: `app/routes/hw-tools.feature-geometry.tsx`, `app/routes/hw-tools.rule-notation.tsx`, `app/routes/hw-tools.overview.tsx`, `app/routes/hw-tools.layout.tsx`

- [ ] **Step 1: Base hint** becomes exactly: `Click a node to add it, along with every node above it. Click it again to remove it and its daughter nodes. Click a bottom node (feature) to cycle its value: + → − → removed. Drag a node sideways, or focus it and press ← →, to swap it with its sister.`
- [ ] **Step 2: "How this works"** (feature geometry): a list with one short entry each for Build, Set values, Reorder, Add tree, Boundary, Lock, Associate, Insert, Delink, Delete, Export. Check each against the handlers in the route.
- [ ] **Step 3: Rule page** gets a `<details>` "How this works" with entries for the four zones, symbols, feature matrices, optional slots, special characters, export. Read `RuleBuilder.tsx` and `SlotZoneEditor.tsx` first and describe only controls that exist.
- [ ] **Step 4: Rename** the tab, overview card heading, page `<h1>` and `aria-label`s.
- [ ] **Step 5: Verify** — `grep -rniE "rule notation|\bleaf\b|ancestor|descendant" app/routes/hw-tools*` shows no user-facing old wording; typecheck and build exit 0.
- [ ] **Step 6: Commit** — `feat(hw-tools): clearer instructions and rename rule tool`

### Task 4: Browser verification

- [ ] **Step 1:** Run `npm run dev` in the background. Drive it with the installed `playwright` package from a script in the session scratchpad.
- [ ] **Step 2:** Complete all 13 steps by real clicks; then separately exercise Back, Skip and each Review Focus line. Screenshot at wide and narrow widths and look at them. No console errors.
- [ ] **Step 3:** Fix what fails, rerun Task 1's test, typecheck and build, and commit. Stop the dev server.
