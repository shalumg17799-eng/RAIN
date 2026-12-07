import type { ReactNode } from 'react';
import { Presentation } from 'lucide-react';
import type { Band } from '@/data/sclac/kpi/bands';
import type { Measure } from '@/data/sclac/kpi/measures';
import { HeroMetric } from '@/components/kpi';
import { faLabel } from '@/data/sclac/kpi/measures';
import { bandWord, latestBand, latestOf, sinceWhen } from '@/data/sclac/kpi/selectors';
import { trendOf } from '@/data/sclac/kpi/trend';
import { splitValue } from '@/components/court-performance/kpi/scoped';
import { barFor, statusOfBand } from './kit';

/**
 * The one thing to look at first (Oct 23 review: "that hero card, with an
 * inverse background"): the KPI kit's HeroMetric fed by the registry, with
 * the value against its target as a bar. `action` adds a button beside
 * "Open measure" (Today's briefing: "View full briefing").
 */
export interface HeroKpiProps {
  m: Measure;
  eyebrow?: string;
  why?: ReactNode;
  action?: { label: string; onClick: () => void };
  /** A part of the Court's figure shown in place of the Court-wide one. */
  value?: { text: string; period: string; raw: number };
  /** The band of `value`; read only when `value` is given. */
  band?: Band | null;
  className?: string;
}

export default function HeroKpi({ m, eyebrow = 'Look at this first', why, action, value, band, className = '' }: HeroKpiProps) {
  const lb = latestBand(m);
  // `value` and `band` show a part of the Court (Family Law) in place of the Court-wide figure.
  // Callers that pass `value` always pass its `band` with it.
  const b = value ? { ...lb, band: band as Band | null } : lb;
  const l = value ? { value: value.text, period: value.period } : latestOf(m);
  const since = value ? null : sinceWhen(m);
  const word = bandWord(m, b.band);
  const { figure, words } = splitValue(l.value);
  const target = `${b.targetText}${since ? ` · ${word.toLowerCase()} since ${since}` : ''}`;
  return (
    <HeroMetric
      className={className}
      eyebrow={`${eyebrow} · ${faLabel(m.fa).replace(/ · .*/, '')} · ${m.type}`}
      title={m.name}
      to={`/kpi/${m.id}`}
      figure={figure}
      words={words}
      period={l.period}
      status={statusOfBand(b.band)}
      statusLabel={word}
      trend={value ? undefined : trendOf(m)}
      why={why ?? target}
      detail={why ? target : undefined}
      bar={m.caseTypes ? undefined : value ? barFor(m, { value: value.raw }) : barFor(m)}
      series={m.series.map((p) => p.value)}
      target={m.caseTypes ? null : b.target}
      seriesFrom={m.series[0].label}
      seriesTo={m.series[m.series.length - 1].label}
      actions={[...(action ? [{ label: action.label, onClick: action.onClick, icon: Presentation, primary: true }] : []), { label: 'Open measure', to: `/kpi/${m.id}` }]}
    />
  );
}
