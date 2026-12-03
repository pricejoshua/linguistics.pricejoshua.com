import { useEffect, useRef } from 'react';
import { TUTORIAL_STEPS } from '../../utils/hw-tools/tutorialSteps';

export interface TutorialPanelProps {
  index: number;
  onBack(): void;
  onSkip(): void;
  onNext(): void;
  onExit(): void;
}

export default function TutorialPanel({ index, onBack, onSkip, onNext, onExit }: TutorialPanelProps) {
  const step = TUTORIAL_STEPS[index];
  const last = index === TUTORIAL_STEPS.length - 1;
  const ref = useRef<HTMLElement>(null);

  // The Start button disappears when the tutorial opens; without this a
  // keyboard user's focus would fall back to the top of the document.
  useEffect(() => ref.current?.focus({ preventScroll: true }), []);

  return (
    <aside ref={ref} tabIndex={-1} aria-label="Tutorial" className="panel p-4 lg:sticky lg:top-4">
      <div aria-live="polite">
        <p className="u-label">
          {step.rule} · Step {index + 1} of {TUTORIAL_STEPS.length}
        </p>
        <h2 className="u-display mt-2" style={{ fontSize: '1.1rem' }}>
          {step.title}
        </h2>
        <p className="u-note mt-2" style={{ color: 'var(--ink)' }}>
          {step.body}
        </p>
      </div>
      <div className="flex flex-wrap gap-2 mt-4">
        <button type="button" onClick={onBack} disabled={index === 0} className="btn">
          Back
        </button>
        {!last && (
          <button
            type="button"
            onClick={step.isDone ? onSkip : onNext}
            className={step.isDone ? 'btn' : 'btn btn-primary'}
          >
            {step.isDone ? 'Skip step' : 'Next'}
          </button>
        )}
        <button type="button" onClick={onExit} className={last ? 'btn btn-primary' : 'btn btn-quiet'}>
          Exit tutorial
        </button>
      </div>
    </aside>
  );
}
