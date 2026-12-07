import type { ReactNode } from 'react';
import { AlertTriangle, CheckCircle2, Circle, XCircle } from 'lucide-react';
import TrainingCard from '@/components/workforce-training/shared/TrainingCard';
import { Pill } from '@/components/workforce-training/shared/TrainingBits';
import { useTechState, answer, correctCount } from './techState';
import { KNOWLEDGE_CHECK, PASS_MARK } from '@/data/corven/_shared/constants';

/**
 * Three questions with instant feedback. A wrong pick explains itself and can
 * be changed, so the check teaches as it goes.
 *
 * It does not report a pass by itself. Submitting resolves to the passed turn
 * only when every answer is right (the manifest's `resolveFlowKey`); otherwise
 * the thread shows this card again as `variant="retry"`, with the count and
 * the questions that are still open or wrong marked.
 *
 * NOTHING HERE MAY CHANGE HEIGHT WHEN YOU PICK AN ANSWER. This is the defect
 * the October 14 review saw: the feedback line and the retry outline were
 * rendered only once a question had been answered, so the first pick on
 * question 1 grew its block by 26px and pushed questions 2 and 3 down most of
 * an option row (they are 37px apart). The thread then auto-scrolled under
 * that growth, and the presenter's next click — aimed at the option they
 * could see — landed on its neighbour. It looked like the check was selecting
 * the wrong answers, because it was.
 *
 * So every mutable piece sits in a `StableSlot`, which reserves the height of
 * its tallest state up front, and in retry mode the outline is drawn around
 * every question rather than appearing when one goes wrong. The course
 * player's own quiz slides never had the bug because they always render their
 * feedback line; this is the same discipline applied to the inline card.
 */

/**
 * Stacks the live content over an invisible copy of the tallest state in one
 * grid cell, so the container is always as tall as its worst case and picking
 * an answer cannot move anything below it.
 *
 * A reserved COPY rather than a `min-h-*`, because the text wraps to two lines
 * on a desktop card and five on a phone — any fixed height is wrong at one of
 * those widths, and this is right at both. The copy is `aria-hidden`, so it
 * is invisible to assistive technology as well as to the eye; it is marked
 * `data-reserve` so the component's tests can exclude it and its subtree from
 * text queries and still assert that exactly one copy is really on screen.
 */
interface StableSlotProps {
  /** The tallest state this slot ever shows; rendered invisibly to reserve its height. */
  tallest: ReactNode;
  children?: ReactNode;
  className?: string;
}

function StableSlot({ tallest, children, className = '' }: StableSlotProps) {
  return (
    <div className={`grid ${className}`}>
      <div className="invisible col-start-1 row-start-1" aria-hidden="true" data-reserve="true">
        {tallest}
      </div>
      <div className="col-start-1 row-start-1">{children}</div>
    </div>
  );
}
export interface KnowledgeCheckCardProps {
  /** `retry` once a submit came back short: the count banner and every question outlined. */
  variant?: 'check' | 'retry';
}

export function KnowledgeCheckCard({ variant = 'check' }: KnowledgeCheckCardProps) {
  const state = useTechState();
  const { answers } = state;
  const correct = correctCount(state);
  const total = KNOWLEDGE_CHECK.length;
  const retry = variant === 'retry';
  const done = correct === total;
  return (
    <TrainingCard
      eyebrow={`Knowledge check · ${correct} of ${total} correct`}
      source="Generated from lessons 1 to 5"
      illustrative={false}
    >
      {retry && (
        <div
          className={`mb-3 flex items-start gap-2 rounded-lg border px-3 py-2.5 text-[13px] leading-relaxed ${
            done ? 'border-success/30 bg-success/[0.07] text-text' : 'border-warning/35 bg-warning/[0.08] text-text'
          }`}
          role="status"
        >
          {done ? (
            <CheckCircle2 className="mt-0.5 h-4 w-4 flex-shrink-0 text-success" aria-hidden="true" />
          ) : (
            <AlertTriangle className="mt-0.5 h-4 w-4 flex-shrink-0 text-warning" aria-hidden="true" />
          )}
          {/* The "all three are right" wording is shorter than the "not yet"
              wording, so the banner is sized by the longer one: fixing the
              last wrong answer must not lift the questions off the cursor. */}
          <StableSlot
            className="min-w-0 flex-1"
            tallest={
              <span>
                <span className="font-semibold">
                  {correct} of {total} so far.
                </span>{' '}
                The pass mark is {PASS_MARK.correct} of {PASS_MARK.of}, with as many tries as you need. The questions marked
                below are still open or wrong.
              </span>
            }
          >
            <span>
              {done ? (
                <>
                  <span className="font-semibold">
                    {correct} of {total}.
                  </span>{' '}
                  All three are right. Submit again to record it.
                </>
              ) : (
                <>
                  <span className="font-semibold">
                    {correct} of {total} so far.
                  </span>{' '}
                  The pass mark is {PASS_MARK.correct} of {PASS_MARK.of}, with as many tries as you need. The questions
                  marked below are still open or wrong.
                </>
              )}
            </span>
          </StableSlot>
        </div>
      )}
      <ol className="space-y-3">
        {KNOWLEDGE_CHECK.map((q, qi) => {
          const picked = answers[qi];
          const answered = picked !== undefined;
          const right = picked === q.answer;
          const needsWork = retry && !right;
          return (
            <li
              key={q.q}
              // In retry mode EVERY question keeps the outline, so a question
              // going from wrong to right recolours its box instead of
              // removing it and reflowing the two below.
              className={
                retry
                  ? `rounded-lg border p-2.5 ${needsWork ? 'border-warning/35 bg-warning/[0.04]' : 'border-success/30 bg-success/[0.05]'}`
                  : ''
              }
            >
              <p className="mb-1.5 flex flex-wrap items-center gap-2 text-[13px] font-semibold leading-snug text-text">
                <span>
                  {qi + 1}. {q.q}
                </span>
                {retry && (
                  <Pill tone={needsWork ? 'warn' : 'good'}>
                    {needsWork ? (answered ? 'Wrong answer' : 'Not answered') : 'Correct'}
                  </Pill>
                )}
              </p>
              <div className="space-y-1" role="radiogroup" aria-label={`Question ${qi + 1}`}>
                {q.options.map((opt, oi) => {
                  const selected = picked === oi;
                  const cls = selected
                    ? right
                      ? 'border-success/40 bg-success/[0.08] text-text'
                      : 'border-critical/35 bg-critical/[0.06] text-text'
                    : 'border-border-subtle bg-surface hover:bg-surface-2 text-text';
                  return (
                    <button
                      key={opt}
                      type="button"
                      role="radio"
                      aria-checked={selected}
                      onClick={() => answer(qi, oi)}
                      className={`flex w-full cursor-pointer items-center gap-2 rounded-lg border px-3 py-1.5 text-left text-[12.5px] ${cls}`}
                    >
                      {selected ? (
                        right ? (
                          <CheckCircle2 className="h-4 w-4 flex-shrink-0 text-success" aria-hidden="true" />
                        ) : (
                          <XCircle className="h-4 w-4 flex-shrink-0 text-critical" aria-hidden="true" />
                        )
                      ) : (
                        <Circle className="h-4 w-4 flex-shrink-0 text-text-subtle" aria-hidden="true" />
                      )}
                      {opt}
                    </button>
                  );
                })}
              </div>
              {/* The explanation is the tallest thing this slot ever holds,
                  so it reserves the space whether or not anything is picked. */}
              <StableSlot
                className="mt-1.5 text-[12px] leading-relaxed"
                tallest={<p>{q.why}</p>}
              >
                {answered && (
                  <p className={right ? 'text-text-muted' : 'text-critical'}>
                    {right ? q.why : 'Not quite. Have another look and pick again.'}
                  </p>
                )}
              </StableSlot>
            </li>
          );
        })}
      </ol>
    </TrainingCard>
  );
}
