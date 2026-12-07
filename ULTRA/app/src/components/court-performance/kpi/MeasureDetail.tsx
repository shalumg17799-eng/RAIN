import { useEffect, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { breakdowns } from '@/data/sclac/kpi/breakdowns';
import { BENCHMARK, faLabel, type Measure } from '@/data/sclac/kpi/measures';
import type { KitStatus } from '@/components/kpi/tone';
import { bandWord, comparison, latestBand, latestOf, pairOf, sinceWhen } from '@/data/sclac/kpi/selectors';
import { setCurrentMeasure } from './store';
import { KpiCard, KriCard, PairBox } from './MeasureCard';
import { trendOf } from '@/data/sclac/kpi/trend';
import { BandBadge, BreakdownTable, SectionTitle, TrendChart } from './kpiParts';
import TrendPill from './viz/TrendPill';
import { TargetBar } from '@/components/kpi';
import { barFor, statusOfBand } from './viz/kit';
import { splitValue } from './scoped';

const EDGE: Record<KitStatus, string> = { good: 'before:bg-success', warn: 'before:bg-warning', bad: 'before:bg-critical', neutral: 'before:bg-border' };

/**
 * Measure detail (screen 6). For any measure: definition, calculation, target
 * and bands; trend; its pair, side by side; the breakdowns the measures table
 * names; the owning area; and where the number comes from.
 */

export interface FieldProps {
  label: ReactNode;
  children: ReactNode;
}

const Field = ({ label, children }: FieldProps) => (
  <div className="grid gap-0.5 border-t border-border-subtle py-2 @xl:grid-cols-[180px_1fr] @xl:gap-3">
    <dt className="text-[12px] font-semibold text-text-muted">{label}</dt>
    <dd className="text-[12.5px] leading-relaxed text-text">{children}</dd>
  </div>
);

function trendSummary(m: Measure) {
  const s = m.series;
  const first = s[0];
  const last = s[s.length - 1];
  if (s.length === 1) return `${m.name}: ${latestOf(m).value} in ${last.label}. One review point so far.`;
  const fmt = m.trendLabel ? (v: number) => `${Math.round(v)}%` : m.format;
  const t = trendOf(m);
  // A fiscal-year-to-date share resets each July: compare like points only (Oct 30 review, fix 8).
  if (m.vsLabel) {
    // A series of two or more points always has a comparable point (single-point series returned above).
    const prev = comparison(m)!;
    return `${m.name} is ${latestOf(m).value} ${latestOf(m).period}, against ${m.format(prev.value)} at ${m.vsLabel}. ${bandWord(m, latestBand(m).band)}${latestBand(m).band ? `; ${latestBand(m).targetText.toLowerCase()}` : ''}.`;
  }
  return `${m.trendLabel ?? m.name} moved from ${fmt(first.value)} in ${first.label} to ${fmt(last.value)} in ${last.label}. ${bandWord(m, latestBand(m).band)}${latestBand(m).band ? `; ${latestBand(m).targetText.toLowerCase()}` : ''}.${t.tone === 'improving' || t.tone === 'worsening' ? ` ${t.word} ${t.vs}.` : ''}`;
}

export interface MeasureDetailViewProps {
  m: Measure;
}

export default function MeasureDetailView({ m }: MeasureDetailViewProps) {
  useEffect(() => {
    setCurrentMeasure(m.id);
  }, [m.id]);
  const b = latestBand(m);
  const l = latestOf(m);
  const since = sinceWhen(m);
  const pair = pairOf(m);
  const tables = breakdowns(m);
  const bench = BENCHMARK[m.id];
  return (
    <div className="space-y-5">
      {/* Back to the conversation first (Jeff's golden path returns here for "Create my SET presentation"), then to the list the measure sits in. */}
      <nav aria-label="Back" className="flex flex-wrap items-center gap-x-4 gap-y-2">
        <Link to="/ask" className="inline-flex items-center gap-1.5 rounded-lg border border-brand/30 bg-brand/[0.05] px-3 py-1.5 text-[12.5px] font-semibold text-brand hover:bg-brand/10 focus-visible:outline focus-visible:outline-2 focus-visible:outline-brand">
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" /> Back to Today’s briefing
        </Link>
        <Link to={m.type === 'KRI' ? '/kri-panel' : '/scorecard'} className="inline-flex items-center gap-1 text-[12px] font-semibold text-text-muted hover:text-brand hover:underline">
          Back to the {m.type === 'KRI' ? 'KRI panel' : 'scorecard'}
        </Link>
      </nav>

      {/* The measure at a glance: figure large, band and trend in words, and how far it sits from its target. */}
      <header className={`@container relative overflow-hidden rounded-xl border border-border bg-surface p-4 pl-5 shadow-sm before:absolute before:inset-y-0 before:left-0 before:w-1.5 ${EDGE[statusOfBand(b.band)]}`}>
        <div className="grid gap-4 @2xl:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)] @2xl:items-end">
          <div className="min-w-0">
            <p className="text-[11px] font-semibold text-brand">
              {faLabel(m.fa)} · {m.type}
              {m.program ? ` · ${m.program}` : ''}
            </p>
            <h2 className="mt-0.5 text-[18px] font-bold leading-snug text-text">{m.name}</h2>
            <p className="mt-2 flex flex-wrap items-baseline gap-x-2">
              <span className="text-[40px] font-bold leading-none tracking-tight tabular-nums text-text">{splitValue(l.value).figure}</span>
              <span className="text-[12.5px] text-text-muted">
                {splitValue(l.value).words ? `${splitValue(l.value).words} · ` : ''}
                {l.period}
              </span>
            </p>
            <div className="mt-2.5 flex flex-wrap items-center gap-2">
              <BandBadge band={b.band} word={bandWord(m, b.band)} size="lg" />
              <TrendPill trend={trendOf(m)} size="lg" showVs />
              {since && <span className="text-[12px] text-text-muted">since {since}</span>}
            </div>
          </div>
          <div className="min-w-0">
            {/* barFor(m) is checked just before it is spread. */}
            {!m.caseTypes && barFor(m) ? <TargetBar {...barFor(m)!} status={statusOfBand(b.band)} /> : null}
            <p className="mt-2 text-[12.5px] text-text-muted">
              {b.targetText}
              {b.note ? ` · ${b.note}` : ''}
              {m.courtWideOnly ? ' · Court-wide only' : ''}
              {m.trendOnly ? ' · shown as a trend, not a proposed change' : ''}
            </p>
          </div>
        </div>
      </header>

      <section aria-labelledby="trend-t" className="rounded-xl border border-border bg-surface p-4">
        <SectionTitle id="trend-t">Trend</SectionTitle>
        <TrendChart points={m.series} format={m.format} target={m.caseTypes ? null : b.target} targetLabel={b.target != null && !m.caseTypes ? b.targetText : ''} summary={trendSummary(m)} tone={trendOf(m).tone} />
        {bench && (
          <p className="mt-2 text-[12px] text-text-muted">
            Government benchmark: {Object.entries(bench).map(([w, v]) => `${v}% (${w} wave)`).join(', ')}. Responses: {m.series.map((p) => `${p.n?.toLocaleString('en-US')} (${p.label})`).join(', ')}.
          </p>
        )}
      </section>

      <section aria-labelledby="pair-t" className="rounded-xl border border-border bg-surface p-4">
        <SectionTitle id="pair-t">Read with</SectionTitle>
        {pair?.kind === 'measure' ? (
          <div className="grid gap-3 @3xl:grid-cols-2">
            {m.type === 'KRI' ? <KriCard m={m} /> : <KpiCard m={m} showPair={false} />}
            {pair.measure.type === 'KRI' ? <KriCard m={pair.measure} /> : <KpiCard m={pair.measure} showPair={false} scope={m.headlineDivision ? { kind: 'division', id: m.headlineDivision } : undefined} />}
            {m.readWithWhy && <p className="text-[12.5px] leading-relaxed text-text-muted @3xl:col-span-2">{m.readWithWhy}</p>}
          </div>
        ) : (
          <PairBox m={m} />
        )}
      </section>

      <section aria-labelledby="def-t" className="rounded-xl border border-border bg-surface p-4">
        <SectionTitle id="def-t">Definition</SectionTitle>
        <dl>
          <Field label="Calculation">{m.calculation}</Field>
          <Field label="Target">{m.target}</Field>
          <Field label="Bands">{m.bands}</Field>
          <Field label="Frequency">{m.frequency}</Field>
          <Field label="Breakdowns">{m.breakdowns}</Field>
        </dl>
      </section>

      {tables.length > 0 && (
        <section aria-labelledby="bd-t" className="rounded-xl border border-border bg-surface p-4">
          <SectionTitle id="bd-t">Breakdowns</SectionTitle>
          <div className="grid gap-4 @4xl:grid-cols-2 [&>*]:min-w-0">
            {tables.map((t) => (
              <BreakdownTable key={t.id} table={t} />
            ))}
          </div>
        </section>
      )}

      <section aria-labelledby="src-t" className="rounded-xl border border-border bg-surface p-4">
        <SectionTitle id="src-t">Where this number comes from</SectionTitle>
        <dl>
          <Field label="Owning area">{m.area}</Field>
          <Field label="Owning unit">{m.unit}</Field>
          <Field label="Collection instrument">{m.instrument}</Field>
          <Field label="Frequency">{m.frequency}</Field>
          <Field label="Data readiness">Enterprise Risk Management, under EPMO, is accountable for data readiness across the KPI program; ongoing measurement stays with {m.area}.</Field>
        </dl>
      </section>
    </div>
  );
}
