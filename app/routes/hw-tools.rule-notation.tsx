import { useEffect, useRef, useState } from 'react';
import RuleBuilder from '../components/hw-tools/RuleBuilder';
import RuleDiagram from '../components/hw-tools/RuleDiagram';
import ExportControls from '../components/hw-tools/ExportControls';
import TutorialPanel from '../components/hw-tools/TutorialPanel';
import { RULE_TUTORIAL_STEPS, ruleBefore } from '../utils/hw-tools/ruleTutorialSteps';
import { emptyRule, type Rule, type RuleSlot } from '../utils/hw-tools/ruleLayout';

function slotHasContent(slot: RuleSlot): boolean {
  return slot.kind === 'text' ? slot.value.trim() !== '' : slot.values.some((v) => v.trim() !== '');
}

/** True if at least one zone has a slot with real (non-whitespace) content, not just an empty placeholder. */
function hasContent(rule: Rule): boolean {
  return [...rule.target, ...rule.change, ...rule.environmentLeft, ...rule.environmentRight].some(slotHasContent);
}

/** The full reference behind "How this works": one entry per action. */
const HELP: [string, string][] = [
  ['Zones', 'Target is what changes, Change is what it becomes, and Before and After are the environment on either side of the blank.'],
  ['Symbols', 'Use the C, V, X, Ø and # buttons, or “+ Symbol” to type your own.'],
  ['Feature matrices', '“+ Matrix” adds a bracketed list of features. “+ matrix” beside a symbol puts one under it. “+ Feature” adds a row and ✕ removes one. Removing the only row leaves the bare symbol, if there is one.'],
  ['Special characters', 'The α… button inserts α, β, γ, δ, ε or Ø. Beside a feature row it adds the character in front of the feature.'],
  ['Arrange', '( ) marks an item optional, ← → move it, and the ✕ under it removes it.'],
  ['Tutorial', '“Start tutorial” walks you through writing an assimilation rule. Your own rule comes back when you exit.'],
  ['Export', '“Copy as PNG” or “Download SVG” takes the rule into your assignment. Nothing is saved when you leave the page.'],
];

/** How long a completed step stays on screen before the next one. */
const ADVANCE_DELAY_MS = 800;

export default function RuleNotationTool() {
  const [rule, setRule] = useState<Rule>(emptyRule());
  const exportRef = useRef<SVGSVGElement>(null);
  const filled = hasContent(rule);
  /** While the tutorial runs, the student's own rule is parked in `saved`. */
  const [tutorial, setTutorial] = useState<{ index: number; saved: Rule } | null>(null);

  const goToStep = (index: number, next: Rule) => {
    setTutorial((t) => t && { ...t, index });
    setRule(next);
  };

  const startTutorial = () => {
    setTutorial({ index: 0, saved: rule });
    setRule(ruleBefore(0));
  };

  const exitTutorial = () => {
    if (!tutorial) return;
    setRule(tutorial.saved);
    setTutorial(null);
  };

  const stepIndex = tutorial?.index ?? null;
  const stepDone = stepIndex !== null && (RULE_TUTORIAL_STEPS[stepIndex].isDone?.(rule) ?? false);

  // The student keeps what they built; the cleanup cancels the pause on undo, Back, Skip or Exit.
  useEffect(() => {
    if (stepIndex === null || !stepDone) return;
    const timer = setTimeout(() => setTutorial((t) => t && { ...t, index: stepIndex + 1 }), ADVANCE_DELAY_MS);
    return () => clearTimeout(timer);
  }, [stepIndex, stepDone]);

  return (
    <main className={`${tutorial ? 'max-w-[96rem]' : 'max-w-6xl'} mx-auto px-5 py-8`}>
      <header className="mb-6 max-w-2xl">
        <h1 className="u-display" style={{ fontSize: '1.6rem' }}>
          Classical Generative Rule Notation
        </h1>
        <p className="u-note mt-2">
          Fill in the four zones of the rule. The arrow, slash and blank are already in place — the
          editor below is laid out in the shape of the rule you are writing.
        </p>
        <details className="mt-3">
          <summary
            className="u-note cursor-pointer inline-flex items-center gap-1.5 select-none"
            style={{ color: 'var(--ditto)' }}
          >
            How this works
          </summary>
          <dl className="u-note mt-3 space-y-2 panel p-4">
            {HELP.map(([term, text]) => (
              <div key={term}>
                <dt className="inline font-semibold" style={{ color: 'var(--ink)' }}>
                  {term}.
                </dt>{' '}
                <dd className="inline">{text}</dd>
              </div>
            ))}
          </dl>
        </details>
        {!tutorial && (
          <button type="button" onClick={startTutorial} className="btn btn-primary mt-3">
            Start tutorial
          </button>
        )}
      </header>

      <div className={tutorial ? 'grid gap-4 lg:grid-cols-[minmax(0,1fr)_18rem] items-start' : undefined}>
      {tutorial && (
        <div className="lg:order-last lg:self-stretch">
          <TutorialPanel
            step={RULE_TUTORIAL_STEPS[tutorial.index]}
            index={tutorial.index}
            total={RULE_TUTORIAL_STEPS.length}
            onBack={() => goToStep(tutorial.index - 1, ruleBefore(tutorial.index - 1))}
            onSkip={() => goToStep(tutorial.index + 1, RULE_TUTORIAL_STEPS[tutorial.index].goal())}
            onNext={() => goToStep(tutorial.index + 1, ruleBefore(tutorial.index + 1))}
            onExit={exitTutorial}
          />
        </div>
      )}
      <div>
      {/*
        Output first. The rendered rule is the thing being made, so it sits at
        the top where the eye lands and stays visible while the zones below are
        edited. It is pinned white in both themes because it is a preview of
        the document page it is headed for.
      */}
      <section className="mb-5">
        <h2 className="u-label mb-2">Your rule</h2>
        <div className="canvas canvas-framed p-6 flex items-center min-h-24">
          {/* Always mounted so the export ref is populated whenever the export
              buttons are live. An empty rule simply draws nothing. */}
          <RuleDiagram ref={exportRef} rule={rule} label="Classical Generative Rule Notation preview" />
          {!filled && (
            <p className="u-note">
              Nothing yet. Add a symbol or a feature matrix to a zone below and it appears here.
            </p>
          )}
        </div>
      </section>

      <RuleBuilder rule={rule} onChange={setRule} />
      </div>
      </div>

      <div className="flex flex-wrap items-center gap-2 mt-5">
        <ExportControls svgRef={exportRef} disabled={!filled} filenameBase="rule-notation" />
        <button type="button" onClick={() => setRule(emptyRule())} className="btn btn-danger ml-auto">
          Clear everything
        </button>
      </div>

      <p className="u-note mt-2">
        Nothing here is saved. Copy or download your work before you leave the page.
      </p>
    </main>
  );
}
