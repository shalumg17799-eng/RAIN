import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ChevronDown, ExternalLink, GraduationCap } from 'lucide-react';
import IllustrativeDataChip from '@/components/common/IllustrativeDataChip';
import { openOverlay, registerSender } from '@/components/workforce-training/shared/overlayStore';
import { useTechState, resetTechState, progressOf } from './techState';
import { SummaryTile } from './SummaryTile';
import { TrainingRow } from './TrainingRow';
import { DEMO_TODAY_LABEL, MARCUS } from '@/data/corven/_shared/constants';
import { LMS, byDueDate, marcusSummary, marcusTraining, untailoredMinutes } from '@/data/corven/_shared/training';
import { lessonOfSlide } from '@/data/corven/_shared/courses/pc9LockoutTech';

/**
 * Marcus's home view: My Training.
 *
 * THE TEST. Someone who has used any LMS recognises this as their required
 * training within three seconds. So it borrows what a mainstream LMS does
 * (required learning first, the due date on the item, an explicit Overdue
 * status, outstanding and completed as separate groups) and adds the two
 * things an LMS does not have: a recommended order, and a reason on every row.
 *
 * THE NUMBERS A LEARNER ACTUALLY NEEDS ARE THE BIG ONES. The review's note was
 * that "12 min" and "due" were small print. Here the duration and the days
 * remaining are the largest text on a row after the title, and each summary
 * tile is its numeral.
 *
 * Mounted through the manifest's `signalsComponent` slot, which stays mounted
 * for the whole time this persona is on screen. Two things lean on that:
 *   - it registers the workspace's chip handler, so the overlays can advance
 *     the conversation whichever chips are showing;
 *   - it resets his progress when it unmounts. Leaving the persona (or the
 *     page) is what starts a clean run. "Back to briefing" does not unmount
 *     it, which is why the home view can show the work he has just done.
 *
 * Every figure comes from `marcusSummary()` and `marcusTraining()`.
 */
/**
 * The persona's `signalsComponent` slot. The workspace also passes `signals`,
 * `onInsightClick` and `onViewFullBriefing`; this view uses none of them.
 */
export interface MyTrainingDashboardProps {
  visible?: boolean;
  onSignalClick?: (chip: string) => void;
  [prop: string]: unknown;
}

type SortOrder = 'recommended' | 'due';

const SORTS: { id: SortOrder; label: string }[] = [
  { id: 'recommended', label: 'Recommended order' },
  { id: 'due', label: 'Due date' },
];

export default function MyTrainingDashboard({ visible, onSignalClick }: MyTrainingDashboardProps) {
  const state = useTechState();
  const [sort, setSort] = useState<SortOrder>('recommended');
  const [showCompleted, setShowCompleted] = useState(false);

  useEffect(() => (onSignalClick ? registerSender(onSignalClick) : undefined), [onSignalClick]);
  useEffect(() => resetTechState, []);

  const progress = progressOf(state);
  const { required, completed } = marcusTraining(progress);
  const summary = marcusSummary(progress);
  const rows = sort === 'due' ? byDueDate(required) : required;
  const send = (chip: string) => onSignalClick?.(chip);

  return (
    <AnimatePresence>
      {visible && (
        <motion.section
          initial={false}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0, height: 0, marginBottom: 0, overflow: 'hidden' }}
          transition={{ duration: 0.3, ease: 'easeInOut' }}
          className="mb-4"
          aria-label="My Training"
        >
          <div className="mb-3 flex flex-wrap items-end justify-between gap-2">
            <div>
              <h3 className="text-[19px] font-bold leading-tight tracking-tight text-text">My Training</h3>
              <p className="text-[12.5px] text-text-muted">{DEMO_TODAY_LABEL}</p>
            </div>
            <IllustrativeDataChip
              size="sm"
              note="Illustrative. Corven Energy is a fictional composite and every figure is authored for this demo."
            />
          </div>

          {/* Summary tiles: the numeral is the tile. */}
          <div className="mb-4 grid grid-cols-2 gap-2.5 lg:grid-cols-4">
            <SummaryTile
              value={summary.overdue}
              label="Overdue"
              sub={summary.overdue ? `oldest ${summary.oldestOverdueDays} days` : 'nothing overdue'}
              tone={summary.overdue ? 'bad' : 'good'}
            />
            <SummaryTile
              value={summary.dueThisWeek}
              label="Due this week"
              sub={summary.dueThisWeek ? 'PC-9 lockout, June 22' : 'nothing due in the next 7 days'}
              tone={summary.dueThisWeek ? 'warn' : 'default'}
            />
            <SummaryTile value={summary.certDaysLeft} unit="days" label="Certification expires in" sub={`High-Pressure, ${MARCUS.certExpires}`} />
            <SummaryTile
              value={summary.completed}
              unit={`of ${summary.total}`}
              label="Completed"
              sub="last 12 months"
              ring={summary.completedPct}
            />
          </div>

          {/* Required for you */}
          <div className="mb-2 flex flex-wrap items-end justify-between gap-2">
            <div>
              <h4 className="text-[14px] font-semibold text-text">Required for you</h4>
              <p className="text-[12.5px] text-text-muted">
                {summary.outstanding} {summary.outstanding === 1 ? 'item' : 'items'} ·{' '}
                <span className="font-semibold text-text">{summary.minutesToClear} minutes</span> to clear everything
                {!state.passed && <>, down from {untailoredMinutes()} untailored</>}
              </p>
            </div>
            <div className="inline-flex rounded-lg border border-border bg-surface-2 p-0.5" role="group" aria-label="Sort required items">
              {SORTS.map((o) => (
                <button
                  key={o.id}
                  type="button"
                  aria-pressed={sort === o.id}
                  onClick={() => setSort(o.id)}
                  className={`cursor-pointer rounded-md px-2.5 py-1 text-[11.5px] font-medium ${
                    sort === o.id ? 'bg-surface text-brand shadow-sm' : 'text-text-muted hover:text-text'
                  }`}
                >
                  {o.label}
                </button>
              ))}
            </div>
          </div>

          <ol className="space-y-2">
            {rows.map((item, i) => (
              <TrainingRow
                key={item.id}
                item={item}
                order={sort === 'recommended' ? i + 1 : null}
                first={sort === 'recommended' && i === 0}
                lesson={lessonOfSlide(state.slide)}
                onChip={send}
              />
            ))}
          </ol>

          {/* Completed */}
          <div className="mt-3 rounded-xl border border-border bg-surface">
            <button
              type="button"
              onClick={() => setShowCompleted((v) => !v)}
              aria-expanded={showCompleted}
              className="flex w-full cursor-pointer items-center justify-between gap-3 px-4 py-2.5 text-left"
            >
              <span className="text-[13.5px] font-semibold text-text">
                Completed <span className="font-normal text-text-muted">· {completed.length} in the last 12 months</span>
              </span>
              <ChevronDown className={`h-4 w-4 text-text-muted transition-transform ${showCompleted ? 'rotate-180' : ''}`} aria-hidden="true" />
            </button>
            {showCompleted && (
              <div className="border-t border-border-subtle px-4 pb-3 pt-2">
                <ul className="divide-y divide-border-subtle">
                  {completed.map((c) => (
                    <li key={c.id} className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-0.5 py-2">
                      <div className="min-w-0">
                        <p className="text-[13px] font-medium text-text">{c.title}</p>
                        {c.outcome && <p className="text-[12px] font-medium text-success">{c.outcome}</p>}
                      </div>
                      <p className="text-[12px] tabular-nums text-text-muted">
                        {c.minutes} min · {c.completedLabel}
                      </p>
                    </li>
                  ))}
                </ul>
                <button
                  type="button"
                  onClick={() => openOverlay('lms', { view: 'learner', page: 'transcript' })}
                  className="mt-2 inline-flex cursor-pointer items-center gap-1 text-[12.5px] font-semibold text-brand hover:underline"
                >
                  View my transcript in the LMS
                  <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </div>
            )}
          </div>

          {/* Corven Learning */}
          <div className="mt-2 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-border bg-surface-2 px-4 py-2.5">
            <p className="flex min-w-0 items-center gap-2 text-[12.5px] text-text-muted">
              <GraduationCap className="h-4 w-4 flex-shrink-0 text-text-subtle" aria-hidden="true" />
              <span>
                <span className="font-semibold text-text">{LMS.name}.</span> Everything here is tracked on your LMS transcript too.
              </span>
            </p>
            <button
              type="button"
              onClick={() => openOverlay('lms', { view: 'learner' })}
              className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-border bg-surface px-3 py-1.5 text-[12.5px] font-semibold text-text hover:border-brand/40 hover:text-brand"
            >
              Open my LMS
              <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
        </motion.section>
      )}
    </AnimatePresence>
  );
}

/** The generic stat row has nothing to add to this home view. */
export function NoStatTiles(): null {
  return null;
}
