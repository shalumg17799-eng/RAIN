import type { CourseStep } from '@/data/corven/_shared/courses/types';
import { revealStyle } from './courseStage';

interface SlideStepLineProps {
  step: CourseStep;
  /** Reveal order. */
  i: number;
  /** Greyed out until the step before it is done. */
  dim?: boolean;
}

/** One numbered line of a step list on a slide. */
export default function SlideStepLine({ step, i, dim }: SlideStepLineProps) {
  return (
    <li className={`cv-step ${step.tone && step.tone !== 'plain' ? step.tone : ''}${dim ? ' dim' : ''}`} style={revealStyle(i)}>
      {step.n != null && <span className="n">{step.n}</span>}
      <span>{step.text}</span>
      {step.note && <span className="note">{step.note}</span>}
    </li>
  );
}
