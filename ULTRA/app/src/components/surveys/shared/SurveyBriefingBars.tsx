import OpenSignalsRow from '@/components/briefing/OpenSignalsRow';
import type { OpenSignalsRowProps } from '@/components/briefing/OpenSignalsRow';
import type { StatTile } from '@core/types';
import DataOverviewBar from '@/components/cards/DataOverviewBar';
import { useAuthorState } from './authorState';
import { useAdminState } from './adminState';
import { APPROVAL_QUEUE, isQuestionComplete } from '@/data/doit/_shared/constants';

/**
 * The briefing's two card rows, told what has already been done.
 *
 * The greeting message was the only part of the briefing that knew about the
 * session's progress. The Priority Signals row and the KPI tiles above it read
 * from static JSON and a static manifest array, so after finishing both tasks
 * the prose said "nothing needs you" while the cards directly above it still
 * showed two open items and a red "1 draft pending".
 *
 * A finished signal is REMOVED rather than greyed. It is not a signal any more —
 * leaving it in the row and styling it differently keeps asking the reader to
 * decide whether it needs them.
 */

/** One signal as the row draws it. */
type Signal = NonNullable<OpenSignalsRowProps['signals']>[number];

/** A signal row's props; the rest of the briefing's props pass through. */
export interface SignalsBarProps {
  signals?: Signal[];
  visible?: boolean;
  [rest: string]: unknown;
}

/** A KPI row's props; the rest of the briefing's props pass through. */
export interface StatsBarProps {
  stats?: StatTile[];
  visible?: boolean;
  onStatClick?: (chip: string) => void;
  [rest: string]: unknown;
}

/** What the signal row says once every narrated signal is done. */
const ALL_DONE = 'Nothing is waiting on you. Everything that needed your attention today is done.';

/** The Survey Author's signal row. */
export function AuthorSignalsBar({ signals = [], ...rest }: SignalsBarProps) {
  const { done, draftQuestions } = useAuthorState();
  const doneIds = new Set([
    ...(done.results ? ['SIG-DOIT-AUTH-001'] : []),
    ...(done.draft ? ['SIG-DOIT-AUTH-002'] : []),
  ]);

  // The draft card's count is derived, not read from the signal's JSON. The
  // author can add and remove questions now, so a stored "6 of 9" goes stale the
  // moment they do — and this card sits directly above a panel that recomputes
  // the same figure from the questions themselves.
  const complete = draftQuestions.filter(isQuestionComplete).length;
  const blocked = draftQuestions.length - complete;
  const live = signals.map((signal) =>
    signal.id === 'SIG-DOIT-AUTH-002'
      ? {
          ...signal,
          metric_text: `${complete} of ${draftQuestions.length} questions · ${blocked} blocker${blocked === 1 ? '' : 's'}`,
        }
      : signal,
  );

  return <OpenSignalsRow allDoneText={ALL_DONE} signals={live} doneIds={doneIds} {...rest} />;
}

/** The Survey Author's KPI tiles, recounted against what is finished. */
export function AuthorStatsBar({ stats = [], ...rest }: StatsBarProps) {
  const { done, draftQuestions } = useAuthorState();
  const next = stats.map((stat) => {
    if (stat.id === 'drafts') {
      return done.draft
        ? { ...stat, value: '0', trend: 'sent for approval', positive: true, chipText: null }
        : { ...stat, trend: `${draftQuestions.length} questions · ships tomorrow` };
    }
    if (stat.id === 'responses-week' && done.results) {
      return { ...stat, trend: 'reviewed and reported', chipText: null };
    }
    return stat;
  });
  return <DataOverviewBar stats={next} {...rest} />;
}

/** The Administrator's signal row. */
export function AdminSignalsBar(props: SignalsBarProps) {
  const { done } = useAdminState();
  const doneIds = new Set([
    ...(done.approvals ? ['SIG-DOIT-ADM-001'] : []),
    ...(done.flag ? ['SIG-DOIT-ADM-004'] : []),
    ...(done.brief ? ['SIG-DOIT-ADM-002'] : []),
  ]);
  return <OpenSignalsRow allDoneText={ALL_DONE} doneIds={doneIds} {...props} />;
}

/** The Administrator's KPI tiles, recounted against what is settled. */
export function AdminStatsBar({ stats = [], ...rest }: StatsBarProps) {
  const { approved, sentBack }: { approved: string[]; sentBack: Array<{ id: string }> } = useAdminState();
  const settled = new Set([...approved, ...sentBack.map((s) => s.id)]);
  const outstanding = Math.max(0, APPROVAL_QUEUE.length - settled.size);
  const next = stats.map((stat) =>
    stat.id === 'approvals'
      ? {
          ...stat,
          value: String(outstanding),
          trend: outstanding === 0 ? 'queue is clear' : 'earliest ships tomorrow',
          positive: outstanding === 0,
        }
      : stat,
  );
  return <DataOverviewBar stats={next} {...rest} />;
}
