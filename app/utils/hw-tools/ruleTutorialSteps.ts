import { emptyRule, type Rule, type RuleSlot } from './ruleLayout';

export interface RuleTutorialStep {
  id: string;
  rule: string;
  title: string;
  body: string;
  /** `null` marks an explanatory step. */
  isDone: ((r: Rule) => boolean) | null;
  /** The finished rule for this step. Fresh objects on every call. */
  goal: () => Rule;
}

const NPA = 'Nasal place assimilation';

/** Compares what was typed loosely: spacing, case and typed brackets do not matter. */
const plain = (text: string) => text.replace(/[\s[\]]/g, '').toLowerCase();

const hasMatrix = (slots: RuleSlot[], feature: string, symbol?: string) =>
  slots.some(
    (s) =>
      s.kind === 'matrix' &&
      (symbol === undefined || plain(s.symbol ?? '') === plain(symbol)) &&
      s.values.some((v) => plain(v) === plain(feature)),
  );

const symbolOnly = (): Rule => ({ ...emptyRule(), target: [{ kind: 'text', value: 'C' }] });
const withTarget = (): Rule => ({ ...emptyRule(), target: [{ kind: 'matrix', symbol: 'C', values: ['+nasal'] }] });
const withChange = (): Rule => ({ ...withTarget(), change: [{ kind: 'matrix', values: ['α place'] }] });
const withAfter = (): Rule => ({ ...withChange(), environmentRight: [{ kind: 'matrix', symbol: 'C', values: ['α place'] }] });

export const RULE_TUTORIAL_STEPS: RuleTutorialStep[] = [
  {
    id: 'rtn-symbol',
    rule: NPA,
    title: 'Name what changes',
    body: 'We will write the rule for a nasal taking the place of the consonant after it. The Target is what changes: press the C button in the Target zone.',
    isDone: (r) => r.target.some((s) => plain((s.kind === 'text' ? s.value : s.symbol) ?? '') === 'c'),
    goal: symbolOnly,
  },
  {
    id: 'rtn-target',
    rule: NPA,
    title: 'Make it a nasal',
    body: 'Only nasal consonants change. Press the small “+ matrix” beside your C’s box (not “+ Matrix” in the row of buttons), then type +nasal in the row under it.',
    isDone: (r) => hasMatrix(r.target, '+nasal', 'C'),
    goal: withTarget,
  },
  {
    id: 'rtn-change',
    rule: NPA,
    title: 'Say what it becomes',
    body: 'The nasal takes some place of articulation, written with a variable. In Change, press “+ Matrix”. Use the α… button beside the row to insert α, then type place after it.',
    isDone: (r) => hasMatrix(r.change, 'α place'),
    goal: withChange,
  },
  {
    id: 'rtn-after',
    rule: NPA,
    title: 'Give the condition',
    body: 'The place comes from the following consonant. In After, press C, then the small “+ matrix” beside its box, and give it α place too. The same α means the two places must match.',
    isDone: (r) => hasMatrix(r.environmentRight, 'α place', 'C'),
    goal: withAfter,
  },
  {
    id: 'rtn-result',
    rule: NPA,
    title: 'Your rule',
    body: 'Read it back: a nasal consonant takes the place of articulation of the consonant that follows it. So /n/ becomes [m] before /p/. Exit to get your own rule back.',
    isDone: null,
    goal: withAfter,
  },
];

export function ruleBefore(index: number): Rule {
  return index === 0 ? emptyRule() : RULE_TUTORIAL_STEPS[index - 1].goal();
}
