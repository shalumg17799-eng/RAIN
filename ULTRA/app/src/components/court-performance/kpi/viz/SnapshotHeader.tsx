import type { ReactNode } from 'react';
import type { Measure } from '@/data/sclac/kpi/measures';
import { latestBand } from '@/data/sclac/kpi/selectors';
import { byPriority, trendOf } from '@/data/sclac/kpi/trend';
import BandSummary from './BandSummary';
import HeroKpi from './HeroKpi';
import KpiTile from './KpiTile';

/**
 * The snapshot above the fold (Oct 23 review: "the system is smart enough to
 * give them a snapshot view of what's important ... the things you need to be
 * watching for in one view"). The measure that most needs attention leads as
 * the hero, the band summary sits beside it, and the next exceptions follow as
 * tiles. All of it is chosen from the data by `byPriority`, so it changes when
 * the numbers do; everything else stays one scroll below.
 */
/**
 * Always Court-wide: the hero, the counts and the "Also watch" tiles rank and
 * show the same Court-wide values, whatever the page's division or courthouse
 * filter (`scopedNote` says so when a filter is on).
 */
export interface SnapshotHeaderProps {
  measures: Measure[];
  kind?: 'KPI' | 'KRI';
  ownArea?: string;
  exceptions?: number;
  heroEyebrow?: string;
  summaryTitle?: string;
  summaryFootnote?: ReactNode;
  scopedNote?: string | null;
}

export default function SnapshotHeader({ measures, kind = 'KPI', ownArea, exceptions = 4, heroEyebrow, summaryTitle, summaryFootnote, scopedNote }: SnapshotHeaderProps) {
  const ranked = byPriority(measures, ownArea);
  const [hero, ...rest] = ranked;
  const watch = rest.filter((m) => latestBand(m).band === 'red' || latestBand(m).band === 'yellow' || trendOf(m).tone === 'worsening').slice(0, exceptions);
  if (!hero) return null;
  return (
    <div className="space-y-3">
      {scopedNote ? <p className="text-[12px] font-semibold text-text-muted">{scopedNote}</p> : null}
      <div className="grid gap-3 @2xl:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
        <HeroKpi m={hero} eyebrow={heroEyebrow} />
        <BandSummary list={measures} kind={kind} title={summaryTitle} footnote={summaryFootnote} />
      </div>
      {watch.length > 0 && (
        <section aria-labelledby={`watch-${kind}`}>
          <h3 id={`watch-${kind}`} className="mb-2 text-[12px] font-bold uppercase tracking-wider text-text-muted">
            Also watch
          </h3>
          <ul className="grid grid-cols-1 gap-2.5 @xs:grid-cols-2 @2xl:grid-cols-4">
            {watch.map((m) => (
              <li key={m.id} className="min-w-0">
                <KpiTile m={m} emphasis />
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
