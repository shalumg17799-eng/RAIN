import { ArrowRight, ExternalLink, Sparkles } from 'lucide-react';
import { ChannelBadges } from '@/components/workforce-training/shared/TrainingBits';
import { openOverlay } from '@/components/workforce-training/shared/overlayStore';
import { pctWidth } from '@/components/workforce-training/shared/widths';
import { CERT_RENEWAL, daysFromToday } from '@/data/corven/_shared/constants';
import { CHANNEL_LABELS, TRAINING_IDS, isOverdue, type TrainingItem } from '@/data/corven/_shared/training';

type RowTone = 'bad' | 'warn' | 'info' | 'neutral' | 'muted';

const PILL: Record<RowTone, string> = {
  bad: 'border-critical/30 bg-critical/[0.07] text-critical',
  warn: 'border-warning/35 bg-warning/[0.09] text-warning',
  info: 'border-brand/25 bg-brand/[0.07] text-brand',
  neutral: 'border-border bg-surface-2 text-text',
  muted: 'border-border bg-surface-2 text-text-muted',
};

/**
 * The row action. The three of them are the only things on this page a learner
 * can actually press, so they are sized and weighted identically and read as
 * one set down the right-hand edge. Filled against tinted is the only thing
 * separating "do this first" from the two behind it: the secondary tone is the
 * brand at low tint rather than a grey outline, because an outline on a white
 * card reads as a container, not as something to press.
 */
const ACTION_BASE =
  'group/act inline-flex min-h-[40px] w-full cursor-pointer items-center justify-center gap-1.5 whitespace-nowrap rounded-lg px-4 py-2.5 text-[13.5px] font-semibold transition-[background-color,border-color,box-shadow] duration-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand md:w-auto';

const ACTION_TONES: Record<'primary' | 'secondary', string> = {
  primary:
    'bg-brand text-white shadow-[0_6px_16px_-8px_var(--color-brand-ring)] hover:bg-brand-hover hover:shadow-[0_9px_22px_-8px_var(--color-brand-ring)]',
  secondary: 'border border-brand/30 bg-brand/[0.06] text-brand hover:border-brand/50 hover:bg-brand/[0.1]',
};

/** How far through its window an item is, for the thin countdown bar. */
const HORIZON_DAYS = 60;

interface RowTiming {
  pill: string;
  tone: RowTone;
  main: string | undefined;
  sub: string;
  subTone: string;
  bar: { pct: number; tone: string } | null;
}

/** Everything a row says about timing, worked out from the item and the demo date. */
function timing(item: TrainingItem): RowTiming {
  const days = item.due ? daysFromToday(item.due) : null;
  // An undated item counts as due today (what `-null` and `null / n` gave before typing).
  const d = days ?? 0;
  if (item.status === 'superseded') {
    return { pill: 'Clears itself', tone: 'muted', main: item.dueLabel, sub: `${-d} days overdue`, subTone: 'text-text-muted', bar: null };
  }
  if (isOverdue(item)) {
    return { pill: `Overdue ${-d} days`, tone: 'bad', main: item.dueLabel, sub: `${-d} days overdue`, subTone: 'text-critical', bar: { pct: 100, tone: 'bg-critical' } };
  }
  const used = Math.max(4, Math.min(100, Math.round((1 - d / HORIZON_DAYS) * 100)));
  if (item.id === TRAINING_IDS.renewal) {
    const scheduled = item.status === 'scheduled';
    return {
      pill: scheduled ? `Scheduled, starts ${CERT_RENEWAL.lessons[0].date}` : `${days} days left`,
      tone: scheduled ? 'info' : 'neutral',
      main: `Expires ${item.dueLabel}`,
      sub: `${days} days left`,
      subTone: 'text-text',
      bar: { pct: used, tone: 'bg-brand' },
    };
  }
  return {
    pill: item.status === 'in-progress' ? `In progress, due in ${days} days` : `Due in ${days} days`,
    tone: 'warn',
    main: item.dueLabel,
    sub: `${days} days left`,
    subTone: 'text-warning',
    bar: { pct: used, tone: 'bg-warning' },
  };
}

/**
 * One training item: status, title and type, duration, due and days left, the
 * reason, the channels it is available in, and one primary action.
 */
export interface TrainingRowProps {
  item: TrainingItem;
  /** Position in the recommended order; null when sorted by due date. */
  order: number | null;
  first: boolean;
  /** The lesson he is on (0 before he starts), for the Resume label. */
  lesson: number;
  onChip: (chip: string) => void;
}

export function TrainingRow({ item, order, first, lesson, onChip }: TrainingRowProps) {
  const t = timing(item);
  const muted = item.status === 'superseded';
  const action = actionFor(item, lesson);

  return (
    <li
      className={`rounded-xl border bg-surface px-4 py-3.5 ${first ? 'border-brand/40 shadow-[0_1px_0_0_var(--color-brand-ring)]' : 'border-border'} ${
        muted ? 'opacity-75' : ''
      }`}
    >
      <div className="grid items-center gap-x-6 gap-y-2.5 md:grid-cols-[minmax(0,1fr)_5rem_10rem_12rem]">
        {/* Status, title, type */}
        <div className="min-w-0">
          <div className="mb-1.5 flex flex-wrap items-center gap-1.5">
            {order != null && (
              <span
                className={`flex h-5 w-5 flex-shrink-0 items-center justify-center rounded-full text-[11px] font-bold tabular-nums ${
                  first ? 'bg-brand text-white' : 'bg-surface-2 text-text-muted'
                }`}
              >
                {order}
              </span>
            )}
            {first && (
              <span className="text-[11px] font-bold uppercase tracking-[0.07em] text-brand">
                {item.id === TRAINING_IDS.pc9 ? 'Do this first' : 'Next'}
              </span>
            )}
            {/* What is new today, separated from what has been sitting here.
                "What's overdue / what's new / what's due" only reads if the
                new thing says so. */}
            {item.assignedToday && item.status !== 'completed' && (
              <span className="inline-flex items-center whitespace-nowrap rounded-full border border-brand/30 bg-brand/[0.1] px-2 py-0.5 text-[11px] font-bold uppercase tracking-[0.06em] text-brand">
                New
              </span>
            )}
            <span className={`inline-flex items-center whitespace-nowrap rounded-full border px-2 py-0.5 text-[11px] font-semibold ${PILL[t.tone]}`}>
              {t.pill}
            </span>
          </div>
          <p className={`text-[15.5px] font-semibold leading-snug ${muted ? 'text-text-muted' : 'text-text'}`}>{item.title}</p>
          <p className="mt-0.5 flex items-center gap-1 text-[12px] text-text-muted">
            {item.generated && <Sparkles className="h-3 w-3 text-brand" aria-hidden="true" />}
            {item.type}
          </p>
          {item.assignedToday && item.status !== 'completed' && item.origin && (
            <p className="mt-0.5 text-[12px] leading-snug text-text-muted">{item.origin}</p>
          )}
        </div>

        {/* Duration */}
        <div className="md:text-right">
          <p className="text-[10.5px] font-semibold uppercase tracking-[0.06em] text-text-subtle md:hidden">Takes</p>
          <p className={`text-[22px] font-semibold leading-none tabular-nums ${muted ? 'text-text-muted line-through decoration-text-subtle' : 'text-text'}`}>
            {item.minutes} <span className="text-[14px]">min</span>
          </p>
        </div>

        {/* Due and days left */}
        <div>
          <p className="text-[10.5px] font-semibold uppercase tracking-[0.06em] text-text-subtle md:hidden">Due</p>
          <p className={`text-[13px] font-medium leading-tight ${muted ? 'text-text-muted' : 'text-text'}`}>{t.main}</p>
          <p className={`whitespace-nowrap text-[20px] font-semibold leading-tight tabular-nums ${t.subTone}`}>{t.sub}</p>
          {t.bar && (
            <div className="mt-1.5 h-1 w-full overflow-hidden rounded-full bg-surface-2" aria-hidden="true">
              <div className={`h-full rounded-full ${t.bar.tone}`} style={pctWidth(t.bar.pct)} />
            </div>
          )}
        </div>

        {/* One primary action */}
        <div className="md:text-right">
          {action ? (
            <button
              type="button"
              onClick={() => (action.chip ? onChip(action.chip) : action.run?.())}
              className={`${ACTION_BASE} ${first ? ACTION_TONES.primary : ACTION_TONES.secondary}`}
            >
              {action.label}
              {action.external ? (
                <ExternalLink
                  className="h-3.5 w-3.5 transition-transform duration-200 group-hover/act:-translate-y-0.5 group-hover/act:translate-x-0.5"
                  aria-hidden="true"
                />
              ) : (
                <ArrowRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover/act:translate-x-0.5" aria-hidden="true" />
              )}
            </button>
          ) : (
            <p className="text-[12px] text-text-muted">Nothing to do</p>
          )}
        </div>

        {/* The reason, always visible, and the channels it is available in */}
        <div className="flex flex-wrap items-start justify-between gap-x-4 gap-y-2 border-t border-border-subtle pt-2.5 md:col-span-4">
          <p className="min-w-0 flex-1 basis-64 text-[12.5px] leading-relaxed text-text">
            <button
              type="button"
              onClick={() => onChip('Why was this assigned to me?')}
              className="mr-1 cursor-pointer font-semibold text-brand underline decoration-brand/30 underline-offset-2 hover:decoration-brand"
            >
              Why this matters
            </button>
            <span className={muted ? 'text-text-muted' : ''}>{item.why}</span>
          </p>
          <ChannelBadges channels={item.channels} labels={CHANNEL_LABELS} className="flex-none" />
        </div>
      </div>
    </li>
  );
}

interface RowAction {
  label: string;
  /** A routed chip label: the row's action is a turn in the conversation. */
  chip?: string;
  /** Opens something outside the conversation. */
  run?: () => void;
  external?: boolean;
}

function actionFor(item: TrainingItem, lesson: number): RowAction | null {
  switch (item.id) {
    case TRAINING_IDS.pc9:
      return {
        label: item.status === 'in-progress' && lesson > 0 ? `Resume, lesson ${lesson}` : `Start, ${item.minutes} min`,
        chip: 'Start my PC-9 lockout module',
      };
    case TRAINING_IDS.renewal:
      return { label: 'See my renewal plan', chip: 'Renew my high-pressure cert' };
    case TRAINING_IDS.hand:
      return { label: 'Open in the LMS', external: true, run: () => openOverlay('lms', { view: 'learner' }) };
    default:
      return null;
  }
}
