import { CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { COURTHOUSES, type Courthouse } from '@/data/sclac/_shared/constants';
import type { QueryIntent } from '@/data/sclac/_shared/queryFlows';
import { fmt, isSeeded, kpi, monthLabel, series, source, valueAt } from '@/data/sclac/_shared/selectors';
import { DataStatusPill, SCard, SrTable } from '@/components/court-performance/shared/courtUi';
import { KpiDictionaryEntry } from './ScorecardCards';

/**
 * Cards for the answers generated from the seed (a question of your own) and
 * the smaller follow-ups: a KPI's courthouse lines, its dictionary entry, the
 * trend of the below-target KPIs, and a registry entry.
 */

const COLORS = ['var(--color-chart-1)', 'var(--color-chart-2)', 'var(--color-chart-3)', 'var(--color-chart-4)'];

const scaled = (kpiId: string, v: number | null | undefined) => (v == null ? null : kpi(kpiId).unit === '%' ? Math.round(v * 1000) / 10 : Math.round(v * 100) / 100);

export interface CourthouseLinesProps {
  kpiId: string;
  height?: number;
  highlight?: Courthouse;
}

export function CourthouseLines({ kpiId, height = 170, highlight }: CourthouseLinesProps) {
  const periods = series(kpiId).map((p) => p.period);
  const data: Array<{ month: string; [courthouse: string]: string | number | null }> = periods.map((period) => ({
    month: monthLabel(period),
    ...Object.fromEntries(COURTHOUSES.map((c) => [c, scaled(kpiId, valueAt(kpiId, c, period)?.value)])),
  }));
  const unit = kpi(kpiId).unit === '%' ? '%' : '';
  return (
    <figure aria-label={`${kpi(kpiId).name} by courthouse over ${periods.length} periods`} className="min-w-0">
      <div style={{ height }}>
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={data} margin={{ top: 6, right: 8, bottom: 0, left: -18 }}>
            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--color-chart-grid)" />
            <XAxis dataKey="month" tick={{ fontSize: 10, fill: 'var(--color-chart-axis)' }} axisLine={false} tickLine={false} interval="preserveStartEnd" />
            <YAxis tick={{ fontSize: 10, fill: 'var(--color-chart-axis)' }} axisLine={false} tickLine={false} unit={unit} domain={['auto', 'auto']} />
            <Tooltip contentStyle={{ fontSize: 12, borderRadius: 8 }} formatter={(v) => `${v}${unit}`} />
            {COURTHOUSES.map((c, i) => (
              <Line key={c} type="monotone" dataKey={c} stroke={COLORS[i]} strokeWidth={c === highlight ? 3 : 1.8} strokeDasharray="5 3" dot={false} isAnimationActive={false} connectNulls />
            ))}
          </LineChart>
        </ResponsiveContainer>
      </div>
      <figcaption className="mt-1 flex flex-wrap gap-x-3 gap-y-0.5 text-[10.5px] text-text-muted">
        {COURTHOUSES.map((c, i) => (
          <span key={c} className={`flex items-center gap-1 ${c === highlight ? 'font-semibold text-text' : ''}`}>
            <span className="h-2 w-2 rounded-full" style={{ background: COLORS[i] }} aria-hidden="true" />
            {c} {fmt(kpiId, valueAt(kpiId, c)?.value)}
          </span>
        ))}
      </figcaption>
      <SrTable caption={`${kpi(kpiId).name} by courthouse`} columns={['Month', ...COURTHOUSES]} rows={data.map((d) => [d.month, ...COURTHOUSES.map((c) => d[c] ?? '—')])} />
    </figure>
  );
}

export interface CourthouseTrendCardProps {
  kpiIds?: string[];
}

export function CourthouseTrendCard({ kpiIds = ['K03', 'K05', 'K32'] }: CourthouseTrendCardProps) {
  return (
    <SCard
      dataType="illustrative"
      title="Below-target KPIs by courthouse"
      subtitle="Twelve months, October 2025 to September 2026."
      evidence={{ title: 'Below-target KPIs by courthouse', kpiIds, sourceIds: kpiIds.map((id) => kpi(id).sourceId) }}
    >
      <div className="grid gap-4 lg:grid-cols-3">
        {kpiIds.map((id) => (
          <div key={id} className="min-w-0">
            <p className="mb-1 text-xs font-semibold text-text">{kpi(id).name}</p>
            <CourthouseLines kpiId={id} height={150} />
          </div>
        ))}
      </div>
    </SCard>
  );
}

export interface KpiAnswerCardProps {
  kpiId: string;
  intent: QueryIntent;
  scope?: Courthouse | 'all';
}

/** A generated answer's card: the KPI's dictionary entry, or its courthouse lines. */
export function KpiAnswerCard({ kpiId, intent, scope }: KpiAnswerCardProps) {
  const k = kpi(kpiId);
  const evidence = { title: `${k.kpiId} ${k.name}`, kpiIds: isSeeded(kpiId) ? [kpiId] : [], sourceIds: [k.sourceId] };
  if (intent === 'source' || !isSeeded(kpiId)) {
    return (
      <SCard dataType="illustrative" title={`${k.name}: how it is measured`} evidence={evidence}>
        <KpiDictionaryEntry kpiId={kpiId} />
      </SCard>
    );
  }
  return (
    <SCard dataType="illustrative" title={`${k.name}${scope && scope !== 'all' ? `, ${scope}` : ', by courthouse'}`} subtitle="Twelve months, October 2025 to September 2026." evidence={evidence}>
      <CourthouseLines kpiId={kpiId} highlight={scope !== 'all' ? scope : undefined} />
    </SCard>
  );
}

export interface SourceDetailCardProps {
  sourceId: string;
}

/** One registry entry, e.g. "Who owns the kiosk data?". */
export function SourceDetailCard({ sourceId }: SourceDetailCardProps) {
  const s = source(sourceId);
  return (
    <SCard dataType="illustrative" title={`${s.sourceId} ${s.name}`} right={<DataStatusPill status={s.status} />} evidence={{ title: `${s.sourceId} ${s.name}`, sourceIds: [sourceId] }}>
      <dl className="grid grid-cols-1 gap-2 text-xs sm:grid-cols-2">
        {[
          ['Owner', s.owner],
          ['System', s.system],
          ['Holds', s.holds],
          ['Grain and refresh', `${s.grain} · ${s.refresh}`],
          ['Integration path', s.integrationPath],
          ['Feeds', s.feeds.map((id) => kpi(id).name).join(', ') || s.feedsNote],
        ].map(([label, value]) => (
          <div key={label}>
            <dt className="text-[10px] font-semibold uppercase tracking-wide text-text-subtle">{label}</dt>
            <dd className="text-text">{value}</dd>
          </div>
        ))}
      </dl>
    </SCard>
  );
}
