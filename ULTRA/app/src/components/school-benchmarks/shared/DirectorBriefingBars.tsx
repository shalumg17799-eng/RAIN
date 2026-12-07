import OpenSignalsRow from '@/components/briefing/OpenSignalsRow';
import DataOverviewBar from '@/components/cards/DataOverviewBar';
import { useDirectorState } from './directorState';
import { computeValidCount } from '@/data/amisa/_shared/constants';
import type { StatTile } from '@core/types';

/**
 * The briefing's two card rows, told what has already been done.
 *
 * The greeting message is the only part of the briefing that knows about
 * session progress, so without this the prose can say "everything is done"
 * while the cards directly above it still show three open items. The signal
 * row is the shared briefing/OpenSignalsRow, told which signals the Executive
 * Director has finished; the KPI tiles are recounted here.
 */

/** What the signal row says once every narrated signal is done. */
const ALL_DONE = 'Nothing is waiting on you. September 30 in, October 1 out.';

/** The Executive Director's signal row. */
export interface DirectorSignalsBarProps {
  /** Whatever the workspace passes a signals row (signals, visible, click handlers). */
  [prop: string]: unknown;
}

export function DirectorSignalsBar(props: DirectorSignalsBarProps) {
  const { done } = useDirectorState();
  const doneIds = new Set([
    ...(done.published ? ['SIG-AMISA-DIR-001'] : []),
    ...(done.quality ? ['SIG-AMISA-DIR-002'] : []),
    ...(done.approval ? ['SIG-AMISA-DIR-003'] : []),
  ]);
  return <OpenSignalsRow allDoneText={ALL_DONE} doneIds={doneIds} {...props} />;
}

/**
 * The Executive Director's KPI tiles, recounted against what is settled.
 *
 * The valid-records tile is DERIVED from the sweep he applied rather than read
 * from the manifest's static value. He can uncheck a row before applying, and a
 * tile still reading 298 above a card that just computed 284 is exactly the
 * inconsistency this tenant exists to argue against.
 */
export interface DirectorStatsBarProps {
  stats?: StatTile[];
  visible?: boolean;
  onStatClick?: (chip: string) => void;
  [prop: string]: unknown;
}

export function DirectorStatsBar({ stats = [], ...rest }: DirectorStatsBarProps) {
  const { done, sweep, sweepApplied } = useDirectorState();
  const next = stats.map((stat) => {
    if (stat.id === 'valid-records') {
      return sweepApplied
        ? {
            ...stat,
            value: String(computeValidCount(sweep)),
            trend: 'sweep applied by you',
            positive: true,
            chipText: null,
          }
        : stat;
    }
    if (stat.id === 'approvals' && done.approval) {
      return { ...stat, value: '0', trend: 'queue is clear', positive: true, chipText: null };
    }
    if (stat.id === 'missing-office' && done.published) {
      return { ...stat, trend: 'summary published without them', chipText: null };
    }
    return stat;
  });
  return <DataOverviewBar stats={next} {...rest} />;
}
