import { useState } from 'react';
import { ChevronLeft, ChevronRight, MessageSquare, MonitorPlay, Smartphone, Check, type LucideIcon } from 'lucide-react';
import TrainingCard from '@/components/workforce-training/shared/TrainingCard';
import { openOverlay, sendToConversation } from '@/components/workforce-training/shared/overlayStore';
import { pctWidth } from '@/components/workforce-training/shared/widths';
import { useTechState, setSlide } from './techState';
import { LessonBody } from './LessonContent';
import { APPROVAL_TIMELINE, MODULE_LESSONS, MODULE_MINUTES, MODULE_SKIPPED, SOP, SOP_CHANGE } from '@/data/corven/_shared/constants';
import { firstSlideOfLesson, lessonOfSlide } from '@/data/corven/_shared/courses/pc9LockoutTech';

/**
 * The generated 12-minute module, taken right in the conversation.
 *
 * A normal wide card: the lesson list on the left, the lesson on the right at
 * a comfortable reading width. No device frame. The baseline drew a phone
 * inside a desktop conversation (and, at phone width, a phone inside a phone);
 * the device rule in the spec removes both. A phone appears only on the phone
 * stage, where it is the only thing on screen.
 *
 * A clickable lesson rather than a screenshot, because "built for his exact
 * pump, front-loads the step he got wrong" is only convincing if the presenter
 * can step into lesson 1 and show it. His place is the shared slide position,
 * so the full course and the phone open where he left off here.
 *
 * REVIEWER MODE (`reviewer`) is the same card read by Priya before anyone is
 * assigned it, on her beat 5. It is opt-in and changes nothing for Marcus:
 * without the prop every line below behaves exactly as it did. What it does
 * change is where the position lives — a reviewer paging through the lessons
 * must not write to `techState`, or Priya's read-through would show up as
 * Marcus's progress on a dashboard she never opened — and it drops the two
 * controls that belong to a learner: the format switcher and the button into
 * the knowledge check.
 */

interface Format {
  id: 'here' | 'course' | 'phone';
  label: string;
  icon: LucideIcon;
  /** The routed chip that switches to this format; absent for the one already showing. */
  chip?: string;
}

const FORMATS: readonly Format[] = [
  { id: 'here', label: 'Here', icon: MessageSquare },
  { id: 'course', label: 'Full course', icon: MonitorPlay, chip: 'Open it as a full course' },
  { id: 'phone', label: 'Phone', icon: Smartphone, chip: 'Show it on my phone' },
];

export interface MicroModuleCardProps {
  /** Priya's read-only preview: position kept locally, learner controls hidden. */
  reviewer?: boolean;
}

export default function MicroModuleCard({ reviewer = false }: MicroModuleCardProps) {
  const { slide, furthest } = useTechState();
  // A reviewer's position is her own: local state, never the learner's store.
  const [reviewSlide, setReviewSlide] = useState(0);
  const at = reviewer ? reviewSlide : slide;
  const lesson = lessonOfSlide(at); // 0 = cover, 1..6
  const last = MODULE_LESSONS.length;
  const reached = lessonOfSlide(reviewer ? reviewSlide : furthest);
  const commit = reviewer ? setReviewSlide : setSlide;
  const go = (n: number) => commit(firstSlideOfLesson(Math.max(0, Math.min(last, n))));
  const current = lesson > 0 ? MODULE_LESSONS[lesson - 1] : null;

  return (
    <TrainingCard
      eyebrow={
        reviewer
          ? `Reviewer preview · read only · ${SOP.id} rev ${SOP.nextRev}`
          : `Generated for Marcus Bell · ${SOP.id} rev ${SOP.nextRev}`
      }
      source="SOP and Equipment Document Library · HSE and Operations Systems · Competency and Skills Matrix"
      freshness={reviewer ? `Generated today, ${APPROVAL_TIMELINE.generated}` : `Regenerated today, ${SOP_CHANGE.regeneratedAt}`}
    >
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <p className="text-[13px] text-text-muted">
          <span className="text-[20px] font-semibold tabular-nums text-text">{MODULE_MINUTES} min</span>
          <span className="mx-1.5 text-text-subtle" aria-hidden="true">
            ·
          </span>
          {last} lessons
        </p>
        {reviewer && (
          // The whole course as the learners will see it, read only: nothing
          // the reviewer does there is recorded against a learner.
          <button
            type="button"
            onClick={() => openOverlay('course', { mode: 'review' })}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-brand px-3.5 py-2 text-[13px] font-semibold text-white hover:bg-brand-hover focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
          >
            <MonitorPlay className="h-4 w-4" aria-hidden="true" />
            Open the full course as the reviewer
          </button>
        )}
        <div
          className={`${reviewer ? 'hidden' : 'inline-flex'} rounded-lg border border-border bg-surface-2 p-0.5`}
          role="group"
          aria-label="Format"
        >
          {FORMATS.map(({ id, label, icon: Icon, chip }) => {
            const active = id === 'here';
            return (
              <button
                key={id}
                type="button"
                aria-pressed={active}
                onClick={chip ? () => sendToConversation(chip) : undefined}
                className={`flex items-center gap-1.5 rounded-md px-2.5 py-1 text-[12px] font-medium ${
                  active ? 'bg-surface text-brand shadow-sm' : 'cursor-pointer text-text-muted hover:text-text'
                }`}
              >
                <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                {label}
              </button>
            );
          })}
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-[15rem_minmax(0,1fr)]">
        {/* Lesson list */}
        <div className="min-w-0 space-y-3">
          <ol className="space-y-0.5">
            {MODULE_LESSONS.map((l, i) => {
              const n = i + 1;
              const isCurrent = lesson === n;
              const done = reached > n;
              return (
                <li key={l.title}>
                  <button
                    type="button"
                    onClick={() => go(n)}
                    aria-current={isCurrent ? 'step' : undefined}
                    className={`flex w-full cursor-pointer items-center gap-2 rounded-md px-2.5 py-2 text-left text-[13px] ${
                      isCurrent ? 'bg-brand/10 font-semibold text-brand' : 'text-text hover:bg-surface-2'
                    }`}
                  >
                    <span
                      className={`flex h-5 w-5 flex-shrink-0 items-center justify-center rounded-full text-[10.5px] font-semibold tabular-nums ${
                        done ? 'bg-success/15 text-success' : isCurrent ? 'bg-brand text-white' : 'bg-surface-2 text-text-muted'
                      }`}
                    >
                      {done ? <Check className="h-3 w-3" aria-hidden="true" /> : n}
                    </span>
                    <span className="min-w-0 flex-1 leading-snug">{l.title}</span>
                    <span className="flex-shrink-0 text-[11.5px] font-normal tabular-nums text-text-muted">{l.minutes} min</span>
                  </button>
                </li>
              );
            })}
          </ol>
          <div className="rounded-lg border border-border-subtle bg-surface-2 px-3 py-2.5">
            <p className="mb-1 text-[10.5px] font-semibold uppercase tracking-[0.06em] text-text-muted">Skipped, already rated</p>
            {MODULE_SKIPPED.map((s) => (
              <p key={s.title} className="text-[12px] leading-relaxed text-text-muted">
                <span className="text-text line-through decoration-text-subtle">{s.title}</span> · {s.minutes} min · {s.basis}
              </p>
            ))}
          </div>
        </div>

        {/* The lesson */}
        <div className="flex min-w-0 flex-col rounded-lg border border-border-subtle">
          <div className="flex items-center justify-between gap-3 border-b border-border-subtle px-4 py-2">
            <p className="text-[11.5px] font-semibold uppercase tracking-[0.06em] text-text-muted">
              {current ? `Lesson ${lesson} of ${last}` : 'Overview'}
            </p>
            {current && <p className="text-[11.5px] tabular-nums text-text-muted">{current.minutes} min</p>}
          </div>
          <div className="h-1 bg-surface-2" aria-hidden="true">
            <div className="h-full bg-brand transition-all" style={pctWidth((lesson / last) * 100)} />
          </div>
          <div className="min-h-[19rem] flex-1 px-4 py-4">
            <div className="max-w-[34rem]">
              <LessonBody lesson={lesson} size="md" />
              {current && <p className="mt-3 text-[11px] text-text-subtle">Source: {current.source}</p>}
            </div>
          </div>
          <div className="flex items-center justify-between gap-2 border-t border-border-subtle px-3 py-2.5">
            <button
              type="button"
              onClick={() => go(lesson - 1)}
              disabled={lesson === 0}
              className="flex cursor-pointer items-center gap-1 rounded-lg px-3 py-2 text-[13px] font-medium text-text-muted hover:bg-surface-2 disabled:cursor-default disabled:opacity-30"
            >
              <ChevronLeft className="h-4 w-4" aria-hidden="true" />
              Back
            </button>
            {lesson === last ? (
              reviewer ? (
                // The reviewer reads the questions below this card, with the
                // answers marked. She does not sit the check.
                <span className="px-1 text-[12.5px] text-text-muted">Last lesson. The knowledge check, with its answers, is below.</span>
              ) : (
                <button
                  type="button"
                  onClick={() => sendToConversation('Take the knowledge check')}
                  className="flex cursor-pointer items-center gap-1 rounded-lg bg-brand px-3.5 py-2 text-[13px] font-semibold text-white hover:bg-brand-hover"
                >
                  Take the knowledge check
                  <ChevronRight className="h-4 w-4" aria-hidden="true" />
                </button>
              )
            ) : (
              <button
                type="button"
                onClick={() => go(lesson + 1)}
                className="flex cursor-pointer items-center gap-1 rounded-lg bg-brand px-3.5 py-2 text-[13px] font-semibold text-white hover:bg-brand-hover"
              >
                {lesson === 0 ? 'Begin' : 'Continue'}
                <ChevronRight className="h-4 w-4" aria-hidden="true" />
              </button>
            )}
          </div>
        </div>
      </div>
    </TrainingCard>
  );
}
