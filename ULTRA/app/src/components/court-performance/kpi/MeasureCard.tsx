import { Link } from 'react-router-dom';
import { Link2 } from 'lucide-react';
import { caseTypeRows, scoped, type Scope } from '@/data/sclac/kpi/breakdowns';
import type { Measure } from '@/data/sclac/kpi/measures';
import type { KitStatus } from '@/components/kpi/tone';
import { BENCHMARK, faLabel, ownerName } from '@/data/sclac/kpi/measures';
import { bandForValue, bandWord, extraContext, latestBand, latestOf, pairOf, sinceWhen, type Pair } from '@/data/sclac/kpi/selectors';
import { trendOf } from '@/data/sclac/kpi/trend';
import { scopedView, splitValue, valueText } from './scoped';
import { MetricCard, TargetBar } from '@/components/kpi';
import { barFor, statusOfBand } from './viz/kit';
import { BandBadge, Spark } from './kpiParts';
import { scopeLabel } from './helpers';
import TrendPill from './viz/TrendPill';

/**
 * A KPI card: value, target, band word, a 24-month sparkline, and beside it
 * the measure it is read with and one line on why (requirements, "Pairs side
 * by side"). Context figures (case age, participation) sit under the pair,
 * with no band. A card title wraps; it never truncates.
 */

export interface PairBoxProps {
  m: Measure;
  compact?: boolean;
  scope?: Scope;
}

export function PairBox({ m, compact = false, scope: given }: PairBoxProps) {
  const p = pairOf(m);
  // A measure whose headline is one case type reads its pair for that case type too.
  const scope: Scope | undefined = given ?? (m.headlineDivision ? { kind: 'division', id: m.headlineDivision } : undefined);
  const extra = extraContext(m);
  // With a division or courthouse chosen, the pair is read for the same scope
  // (Family Law Time to Disposition beside Family Law clearance, not civil).
  const ps = p?.kind === 'measure' && scope && scope.kind !== 'court' ? scoped(p.measure, scope) : null;
  // `ps` is only set when the pair is a measure.
  const pm = p as Extract<Pair, { kind: 'measure' }>;
  const pv = ps && typeof ps !== 'string' ? { value: valueText(pm.measure, ps.value, ps), band: ps.band !== undefined ? ps.band : bandForValue(pm.measure, ps.value) } : null;
  if (!p && !extra.length) return compact ? null : <p className="text-[11.5px] text-text-muted">Read on its own: the measures table names no pair for it.</p>;
  return (
    <div className="space-y-2">
      {p && (
        <div className="rounded-lg border border-border-subtle bg-surface-2/70 p-2.5">
          <p className="mb-1 flex items-center gap-1 text-[10.5px] font-bold uppercase tracking-wider text-text-muted">
            <Link2 className="h-3 w-3" aria-hidden="true" /> Read with
          </p>
          {p.kind === 'measure' ? (
            <>
              <Link to={`/kpi/${p.measure.id}`} className="block text-[12.5px] font-semibold leading-snug text-text hover:text-brand hover:underline">
                {p.measure.name}
              </Link>
              <div className="mt-1 flex flex-wrap items-center gap-1.5">
                <span className="text-[13px] font-bold tabular-nums text-text">{pv ? pv.value : latestOf(p.measure).value}</span>
                <span className="text-[11px] text-text-muted">
                  {latestOf(p.measure).period}
                  {pv ? ` · ${scopeLabel(scope)}` : ''}
                </span>
                <BandBadge band={pv ? pv.band : latestBand(p.measure).band} word={bandWord(p.measure, pv ? pv.band : latestBand(p.measure).band)} />
                <TrendPill trend={ps && typeof ps !== 'string' ? (p.measure.id === 'clearance-rate' && !ps.prior ? null : trendOf(p.measure, { values: ps.series, prior: ps.prior })) : trendOf(p.measure)} />
              </div>
            </>
          ) : (
            <>
              <p className="text-[12.5px] font-semibold leading-snug text-text">{p.figure.name}</p>
              <p className="mt-0.5 text-[12px] text-text">
                <span className="font-bold">{p.figure.latest}</span> <span className="text-text-muted">· {p.figure.period} · context, no target</span>
              </p>
            </>
          )}
          {m.readWithWhy && <p className="mt-1 text-[11.5px] leading-snug text-text-muted">{m.readWithWhy}</p>}
        </div>
      )}
      {extra.map((f) => (
        <div key={f.id} className="rounded-lg border border-dashed border-border p-2">
          <p className="text-[11.5px] font-semibold text-text">{f.name}</p>
          <p className="text-[11.5px] text-text">
            {f.latest} <span className="text-text-muted">· {f.period} · context, no target</span>
          </p>
          {f.series && f.series.length > 2 && <Spark values={f.series} width={120} height={24} />}
          {f.note && <p className="text-[11px] text-text-muted">{f.note}</p>}
        </div>
      ))}
    </div>
  );
}

/** Case-type rows inside the clearance and time-to-disposition cards, for the chosen division. */
export interface CaseTypeMiniProps {
  m: Measure;
  scope?: Scope;
}

function CaseTypeMini({ m, scope }: CaseTypeMiniProps) {
  const divisionId = scope?.kind === 'division' ? scope.id : undefined;
  const rows = caseTypeRows(m, divisionId).filter((r) => (m.id === 'time-to-disposition' ? r.band != null : true)).slice(0, divisionId ? 6 : 4);
  if (!rows.length) return null;
  return (
    <ul className="mt-2 space-y-0.5 text-[11.5px]" aria-label={`${m.name} by case type`}>
      {rows.map((r) => (
        <li key={r.label} className="flex flex-wrap items-baseline justify-between gap-x-2">
          <span className="text-text">{r.label}</span>
          <span className="min-w-0 tabular-nums text-text">
            {r.value}
            {m.id === 'clearance-rate' && r.extra && <span className="text-text-muted"> (FY 2023-24 {r.extra})</span>}
            {r.band && <span className="text-text-muted"> · {r.band === 'green' ? 'On target' : r.band === 'yellow' ? 'Watch' : 'Below target'}</span>}
          </span>
        </li>
      ))}
    </ul>
  );
}

/** The card's left edge in the status colour, so a column of cards scans by colour first. */
const EDGE: Record<KitStatus, string> = { good: 'before:bg-success', warn: 'before:bg-warning', bad: 'before:bg-critical', neutral: 'before:bg-border' };

export interface KpiCardProps {
  m: Measure;
  scope?: Scope;
  showFa?: boolean;
  showPair?: boolean;
}

export function KpiCard({ m, scope, showFa = false, showPair = true }: KpiCardProps) {
  const v = scopedView(m, scope);
  const b = latestBand(m);
  const since = !v.scoped ? sinceWhen(m) : null;
  const status = statusOfBand(v.band);
  const { figure, words } = splitValue(v.value);
  // A scoped case type has its own goal (the card states it); the Court-wide target bar would mislead.
  const bar = v.scoped && m.caseTypes ? undefined : barFor(m, { value: v.series[v.series.length - 1], targetText: v.targetText ?? undefined });
  const targetLine = v.targetText ?? (b.band || m.id === 'workforce-diversity' ? b.targetText : m.target);
  return (
    // The card is its own container (Oct 23 review: bigger numbers, the right side used):
    // value, band, trend and the target bar on the left; the trend line and the pair fill the right.
    <div className="@container">
      <article className={`relative grid gap-3 overflow-hidden rounded-xl border border-border bg-surface p-3.5 pl-4 shadow-sm before:absolute before:inset-y-0 before:left-0 before:w-1 @md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] @md:gap-5 ${EDGE[status]}`} aria-label={m.name}>
        <div className="min-w-0">
          {showFa && <p className="mb-0.5 text-[10.5px] font-semibold text-brand">{faLabel(m.fa)}</p>}
          <h4 className="text-[13px] font-semibold leading-snug text-text">
            <Link to={`/kpi/${m.id}`} className="hover:text-brand hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-brand">
              {m.name}
            </Link>
          </h4>
          <p className="mt-1.5 flex flex-wrap items-baseline gap-x-2">
            <span className="text-[32px] font-bold leading-none tracking-tight tabular-nums text-text">{figure}</span>
            <span className="text-[11.5px] text-text-muted">
              {words ? `${words} · ` : ''}
              {v.period}
              {v.scoped ? ` · ${scopeLabel(scope)}` : ''}
            </span>
          </p>
          <div className="mt-2 flex flex-wrap items-center gap-1.5">
            <BandBadge band={v.band} word={bandWord(m, v.band)} />
            <TrendPill trend={v.trend} />
            {since && <span className="text-[11px] text-text-muted">since {since}</span>}
          </div>
          {bar ? <TargetBar {...bar} status={status} className="mt-2.5 max-w-xs" /> : <p className="mt-1.5 text-[11.5px] text-text-muted">{targetLine}</p>}
          {b.note && <p className="mt-1 text-[11.5px] text-text-muted">{b.note}</p>}
          {v.note && <p className="text-[11px] text-text-muted">{v.note}</p>}
          {/* Every measure has a non-empty series; `n` is checked just before it is read. */}
          {!v.scoped && m.series.at(-1)!.n != null && (
            <p className="mt-1 text-[11px] text-text-muted">
              {m.series.at(-1)!.n!.toLocaleString('en-US')} responses
              {BENCHMARK[m.id] ? ` · government benchmark ${BENCHMARK[m.id][m.series.at(-1)!.period]}%` : ''}
            </p>
          )}
          {m.caseTypes && m.id !== 'cost-per-case' && <CaseTypeMini m={m} scope={scope} />}
          {m.trendOnly && <p className="mt-1 text-[11px] text-text-muted">Court-wide trend only.</p>}
        </div>
        <div className="min-w-0 space-y-2">
          <div className="rounded-lg bg-surface-2/70 p-2">
            <Spark values={v.series} target={m.caseTypes ? null : b.target} tone={v.trend?.tone} width={260} height={56} />
            <p className="mt-0.5 text-[10.5px] text-text-muted">
              {m.trendLabel ? `${m.trendLabel.replace(/,$/, '')}, ` : ''}
              {m.series[0].label} to {m.series[m.series.length - 1].label}
              {v.trend?.vs ? ` · ${v.trend.word.toLowerCase()} ${v.trend.vs}` : ''}
            </p>
          </div>
          {showPair && <PairBox m={m} scope={scope} />}
        </div>
      </article>
    </div>
  );
}

/** A KRI card: the KPI kit's MetricCard with its tolerance as the bar, band rule and owner underneath. */
export interface KriCardProps {
  m: Measure;
}

export function KriCard({ m }: KriCardProps) {
  const l = latestOf(m);
  const b = latestBand(m);
  const since = sinceWhen(m);
  const t = trendOf(m);
  const { figure, words } = splitValue(l.value);
  return (
    <MetricCard
      to={`/kpi/${m.id}`}
      size="md"
      eyebrow={faLabel(m.fa)}
      title={m.name}
      figure={figure}
      words={words}
      period={`${l.period}${since ? ` · ${bandWord(m, b.band).toLowerCase()} since ${since}` : ''}`}
      status={statusOfBand(b.band)}
      statusLabel={bandWord(m, b.band)}
      trend={t.word === 'No comparison yet' ? undefined : t}
      series={m.series.map((p) => p.value)}
      target={b.target}
      bar={barFor(m)}
      footnote={`${m.bands}. Owner: ${ownerName(m)}.${m.courtWideOnly ? ' Court-wide only.' : ''}${m.id === 'judicial-threats' || m.id === 'security-staffing' ? ' No incident or post detail.' : ''}`}
      ariaLabel={`${m.name}: ${l.value}, ${l.period}. ${bandWord(m, b.band)}. ${t.word}${t.delta ? `, ${t.delta} ${t.vs}` : ''}. Opens the measure.`}
    />
  );
}
