import assert from 'node:assert/strict';
import { TUTORIAL_STEPS, canvasBefore } from '../../app/utils/hw-tools/tutorialSteps';

assert.deepEqual(TUTORIAL_STEPS.map((s) => s.id), [
  'npa-bottom', 'npa-values', 'npa-coronal', 'npa-lock', 'npa-second', 'npa-associate', 'npa-delink', 'npa-result',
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
const assoc = TUTORIAL_STEPS[5];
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
// The first tree is locked before the second is added, and stays locked.
const at = (id: string) => TUTORIAL_STEPS.findIndex((s) => s.id === id);
const lock = TUTORIAL_STEPS[at('npa-lock')];
assert.equal(at('npa-lock'), 3);
assert.equal(lock.isDone!(canvasBefore(3)), false);
assert.equal(lock.isDone!(lock.goal()), true);
for (const id of ['npa-second', 'npa-associate', 'npa-delink']) assert.equal(TUTORIAL_STEPS[at(id)].goal().trees[0].collapsed, true);
console.log('tutorialSteps: ok');
