import assert from 'node:assert/strict';
import { RULE_TUTORIAL_STEPS as STEPS, ruleBefore } from '../../app/utils/hw-tools/ruleTutorialSteps';
import { emptyRule, type Rule } from '../../app/utils/hw-tools/ruleLayout';

assert.deepEqual(STEPS.map((s) => s.id), ['rtn-symbol', 'rtn-target', 'rtn-change', 'rtn-after', 'rtn-result']);
STEPS.forEach((s, i) => {
  if (!s.isDone) return;
  assert.equal(s.isDone(ruleBefore(i)), false, `${s.id} must not start completed`);
  assert.equal(s.isDone(s.goal()), true, `${s.id} goal passes`);
  assert.equal(s.isDone(emptyRule()), false);
});
assert.deepEqual(ruleBefore(0), emptyRule());

const target = (f: string): Rule => ({ ...emptyRule(), target: [{ kind: 'matrix', symbol: 'C', values: [f] }] });
for (const f of ['+nasal', '+ Nasal', '[+nasal]']) assert.equal(STEPS[1].isDone!(target(f)), true, f);
assert.equal(STEPS[1].isDone!(target('-nasal')), false);
const change = (f: string): Rule => ({ ...emptyRule(), change: [{ kind: 'matrix', values: [f] }] });
assert.equal(STEPS[2].isDone!(change('α Place')), true);
assert.equal(STEPS[2].isDone!(change('α voice')), false);
// Right content, wrong zone.
assert.equal(STEPS[1].isDone!({ ...emptyRule(), change: target('+nasal').target }), false);
console.log('ruleTutorialSteps: ok');
