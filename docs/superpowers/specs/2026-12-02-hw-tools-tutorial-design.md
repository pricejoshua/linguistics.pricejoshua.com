# hw-tools: guided tutorial, clearer instructions, rename

## Intent
Meeting notes ask for clearer instructions, better tree wording, and a tutorial
covering the tree markings, including that clicking a bottom node fills in the tree.

## Goals
- A "Start tutorial" button on the feature geometry page. No completion tracking.
- Hands-on walkthrough: a step panel beside the real tool; a step advances once
  the student has done it. Back, Skip step and Exit are always available.
- Steps: (1) click a bottom node, which fills in every node above it up to C/V/X;
  (2) click it again to set +/−; (3) add a second tree and build a node in it;
  (4) associate; (5) delink; (6) insert; (7) delete a segment; then a finish step.
- The tutorial runs on its own practice canvas. Exiting restores the student's
  trees, links and mode exactly.
- Wording: "daughter node" for any node under another; "bottom node (feature)"
  instead of "leaf"; no "ancestors"/"descendants" in user-facing text.
- "How this works" on the feature geometry page rewritten with one short entry
  per action. The rule page gets the same kind of section.
- "Rule notation" is renamed "Classical Generative Rule Notation" wherever shown.

## Non-goals
- A tutorial for the rule notation tool.
- Saving progress, auto-starting for first-time visitors, URL changes.

## Anti-goals
- Losing a student's work by starting the tutorial.
- A step that cannot be completed, trapping the student.

## Constraints
No new dependency. Existing visual style. Keyboard usable.

## Approaches
- A, hands-on step panel (chosen): learn by doing; most work.
- B, slideshow: simplest; can be read without trying the tool.
- C, auto-demo: shows real results; passive.

## Left to the builder
Step copy, panel placement and highlighting, how step completion is detected,
code structure. Internal identifiers such as `leaf` need not be renamed.

## Verification
Type check, build, and a browser run through every step, Back, Skip and Exit.
