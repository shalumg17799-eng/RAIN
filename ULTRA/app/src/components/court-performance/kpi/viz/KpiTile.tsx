import { MetricCard } from '@/components/kpi';
import type { Scope } from '@/data/sclac/kpi/breakdowns';
import type { Measure } from '@/data/sclac/kpi/measures';
import { bandWord, latestBand } from '@/data/sclac/kpi/selectors';
import { scopedView, splitValue } from '@/components/court-performance/kpi/scoped';
import { barFor, statusOfBand } from './kit';

/**
 * One measure in a glance (Oct 23 review: "a consolidated view", "the numbers
 * much bigger"): the KPI kit's MetricCard fed by the registry. Figure large,
 * band and trend in words, a sparkline, and a target bar showing how far the
 * value sits from its target. Court-wide by default; a scope reads that
 * division or courthouse.
 */
export interface KpiTileProps {
  m: Measure;
  scope?: Scope;
  emphasis?: boolean;
}

export default function KpiTile({ m, scope, emphasis = false }: KpiTileProps) {
  const v = scopedView(m, scope);
  const b = latestBand(m);
  const band = v.band;
  const { figure, words } = splitValue(v.value);
  const word = bandWord(m, band);
  // A scoped case-type value has its own goal; the Court-wide target would mislead.
  const bar = v.scoped && m.caseTypes ? undefined : barFor(m, { value: v.scoped ? v.series[v.series.length - 1] : undefined });
  return (
    <MetricCard
      to={`/kpi/${m.id}`}
      title={m.name}
      figure={figure}
      words={words}
      period={v.period}
      status={statusOfBand(band)}
      statusLabel={word}
      trend={v.trend ?? undefined}
      series={v.series}
      target={m.caseTypes ? null : b.target}
      bar={bar}
      className={emphasis ? 'shadow-md' : ''}
      ariaLabel={`${m.name}: ${v.value}, ${v.period}. ${word}.${v.trend ? ` ${v.trend.word}${v.trend.delta ? `, ${v.trend.delta} ${v.trend.vs}` : ''}.` : ''}`}
    />
  );
}
