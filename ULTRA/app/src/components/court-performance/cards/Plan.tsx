import { CartesianGrid, Line, LineChart, ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { ACCOUNTABLE_OWNER, COURTHOUSES, OWNER_TBC, SYSTEM_ROLES } from '@/data/sclac/_shared/constants';
import {
  FOCUS_AREA_SHORT,
  KPIS,
  MVP_KPIS,
  READINESS_LABEL,
  SEEDED_KPI_IDS,
  courtWide,
  fmt,
  fmtTarget,
  gapSources,
  goalPeriod,
  heatGrid,
  kpi,
  monthLabel,
  monthlyPace,
  planCoverage,
  projectionSeries,
  readiness,
  source,
  type KpiDef,
  type Readiness,
} from '@/data/sclac/_shared/selectors';
import { DataStatusPill, ProjectionTag, SCard, SrTable } from '@/components/court-performance/shared/courtUi';
import { DataTypeBadge } from '@/components/court-performance/shared/labels';
import { FastButUnclear } from './CourthouseMap';
import { KpiDictionaryEntry } from './ScorecardCards';
import { DataStatusDonut } from './SourceRegistry';

/**
 * Jeff Rinard's plan-altitude views (spec Part 2): plan coverage by focus area,
 * the courthouse heat grid, pace to target, and the plan-level side answers.
 */

/**
 * Jeff's briefing: measurement readiness first (Oct 15 feedback). What can be
 * reported today, what needs a baseline, and what needs a source, then the
 * same split by focus area. No red: a missing source is a starting condition.
 */
export function PlanCoverageStrip() {
  const r = readiness();
  const rows = planCoverage();
  const buckets: Array<[Readiness, KpiDef[], string]> = [
    ['report', r.report, 'Its source exists; a target follows after baseline.'],
    ['baseline', r.baseline, 'Its source is partial or to be confirmed.'],
    ['source', r.source, 'No source yet: nothing systematic captures it today.'],
  ];
  return (
    <SCard
      title="What you can report to SET today"
      subtitle={`The ${MVP_KPIS.length} first-scorecard KPIs by readiness. The dictionary holds ${KPIS.length} candidate KPIs; these ${MVP_KPIS.length} are the first scorecard.`}
      evidence={{ title: 'Measurement readiness', kpiIds: SEEDED_KPI_IDS, sourceIds: [...new Set(MVP_KPIS.map((k) => k.sourceId))] }}
    >
      <div className="grid gap-2 md:grid-cols-3">
        {buckets.map(([key, list, note]) => (
          <section key={key} className="rounded-lg border border-border-subtle p-2.5" aria-label={READINESS_LABEL[key]}>
            <p className="flex items-baseline justify-between gap-2">
              <span className="text-xs font-semibold text-text">{READINESS_LABEL[key]}</span>
              <span className="text-lg font-bold tabular-nums text-text">{list.length}</span>
            </p>
            <p className="mb-1.5 text-[10.5px] text-text-subtle">{note}</p>
            <ul className="space-y-0.5">
              {list.map((k) => (
                <li key={k.kpiId} className="text-[11.5px] text-text-muted">
                  {k.name}
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
      <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-3 xl:grid-cols-5">
        {rows.map((row) => (
          <div key={row.id} className="rounded-lg bg-surface-2 p-2">
            <p className="text-[10.5px] font-semibold leading-snug text-text">
              {row.id} {row.name}
            </p>
            <p className="mt-1 text-[10.5px] text-text-muted">
              {row.kpis} KPI{row.kpis === 1 ? '' : 's'} · {row.withTarget} with a target · {row.dataExists} report today
            </p>
          </div>
        ))}
      </div>
      <SrTable
        caption="Measurement readiness by focus area"
        columns={['Focus area', 'KPIs', 'With a target', 'Can report today']}
        rows={rows.map((row) => [`${row.id} ${row.name}`, row.kpis, row.withTarget, row.dataExists])}
      />
    </SCard>
  );
}

export interface WhereFromCardProps {
  kpiId?: string;
}

/** Step 3: the K05 dictionary entry beside the 39-KPI data status donut. */
export function WhereFromCard({ kpiId = 'K05' }: WhereFromCardProps) {
  const k = kpi(kpiId);
  return (
    <SCard title={`${k.name}: where it comes from`} evidence={{ title: `${k.kpiId} ${k.name}`, kpiIds: [kpiId], sourceIds: [k.sourceId] }}>
      <div className="grid gap-4 lg:grid-cols-[1.5fr_1fr]">
        <KpiDictionaryEntry kpiId={kpiId} />
        <div className="min-w-0">
          <p className="mb-2 text-[10px] font-bold uppercase tracking-wider text-text-subtle">All {KPIS.length} candidate KPIs by data status</p>
          <DataStatusDonut />
        </div>
      </div>
    </SCard>
  );
}

/**
 * The four sample courthouses side by side, as a prompt for discussion. Each
 * cell carries its rank among the four as a number (1 = highest preview value
 * for people), so nothing rests on colour; the shading is one neutral tone.
 */
export function CourthouseHeatGrid() {
  const grid = heatGrid();
  return (
    <SCard
      title="Sample courthouses side by side"
      subtitle="September preview. The number in each cell is its rank among the four sample courthouses (1 is best for people). A prompt for discussion, not a league table."
      right={<DataTypeBadge type="illustrative" />}
      evidence={{ title: 'Courthouse comparison', kpiIds: SEEDED_KPI_IDS, sourceIds: ['S05', 'S06', 'S08', 'S10', 'S15', 'S24'] }}
    >
      <div className="overflow-x-auto">
        <table className="w-full min-w-[640px] text-left text-xs">
          <caption className="sr-only">Sample courthouses by KPI, with rank 1 (best) to 4</caption>
          <thead>
            <tr className="border-b border-border-subtle">
              <th scope="col" className="py-2 pr-2 font-semibold text-text-muted">Courthouse</th>
              {grid.map((g) => (
                <th key={g.kpiId} scope="col" className="px-1 py-2 text-center font-semibold text-text-muted" title={kpi(g.kpiId).name}>
                  {kpi(g.kpiId).name.replace(' rate', '').replace('Public information', 'Info')}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {COURTHOUSES.map((c) => (
              <tr key={c}>
                <th scope="row" className="py-1.5 pr-2 text-left font-medium text-text">
                  {c}
                </th>
                {grid.map((g) => {
                  // heatGrid() gives every KPI one cell per courthouse.
                  const cell = g.cells.find((x) => x.courthouse === c)!;
                  return (
                    <td key={g.kpiId} className="p-0.5">
                      <div className="rounded border border-border-subtle bg-surface-2 px-1 py-1 text-center">
                        <span className="block tabular-nums text-text">{fmt(g.kpiId, cell.value)}</span>
                        <span className="block text-[9.5px] font-semibold text-text-subtle">#{cell.rank}</span>
                      </div>
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="mt-3">
        <FastButUnclear />
      </div>
    </SCard>
  );
}

const scaled = (kpiId: string, v: number | null | undefined) => (v == null ? null : kpi(kpiId).unit === '%' ? Math.round(v * 1000) / 10 : Math.round(v * 1000) / 1000);

export interface ProjectionPanelProps {
  kpiId: string;
  goal?: number;
  goalLabel?: string;
}

function ProjectionPanel({ kpiId, goal, goalLabel }: ProjectionPanelProps) {
  const k = kpi(kpiId);
  // A projected KPI always has a target (K03, K05, K32) or is given a goal.
  const target = goal ?? k.target!;
  const reach = goalPeriod(kpiId, target);
  const data = projectionSeries(kpiId).map((p) => ({
    month: p.period,
    actual: scaled(kpiId, p.actual),
    projected: p.projected != null && p.period <= reach ? scaled(kpiId, p.projected) : null,
  }));
  const unit = k.unit === '%' ? '%' : '';
  const pace = monthlyPace(kpiId);
  return (
    <figure aria-label={`${k.name}: ${fmt(kpiId, courtWide(kpiId))} now, reaches ${fmt(kpiId, target)} around ${monthLabel(reach, 'long')} at the current pace`} className="min-w-0">
      <p className="text-xs font-semibold text-text">{k.name}</p>
      <p className="mb-1 text-[10.5px] text-text-muted">
        {goalLabel ?? 'Target'} {goal == null ? fmtTarget(kpiId) : fmt(kpiId, target)} · reached around {monthLabel(reach)} · {unit ? `${(pace * 100).toFixed(1)} points` : pace.toFixed(3)} a month
      </p>
      <div className="h-40">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={data} margin={{ top: 6, right: 8, bottom: 0, left: -18 }}>
            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--color-chart-grid)" />
            <XAxis dataKey="month" tickFormatter={(m) => monthLabel(m)} tick={{ fontSize: 9.5, fill: 'var(--color-chart-axis)' }} axisLine={false} tickLine={false} interval={11} />
            <YAxis tick={{ fontSize: 9.5, fill: 'var(--color-chart-axis)' }} axisLine={false} tickLine={false} unit={unit} domain={['auto', 'auto']} />
            <Tooltip labelFormatter={(m) => monthLabel(m)} contentStyle={{ fontSize: 12, borderRadius: 8 }} />
            {/* target is a number, so scaled() returns a number. */}
            <ReferenceLine y={scaled(kpiId, target)!} stroke="var(--color-success)" strokeDasharray="4 3" />
            <ReferenceLine x="2028-12" stroke="var(--color-text-subtle)" strokeDasharray="2 3" label={{ value: 'Plan ends', fontSize: 9.5, fill: 'var(--color-text-subtle)', position: 'insideTopRight' }} />
            <Line type="monotone" dataKey="actual" stroke="var(--color-text-subtle)" strokeWidth={2} strokeDasharray="4 3" dot={false} isAnimationActive={false} />
            <Line type="monotone" dataKey="projected" stroke="var(--color-text-subtle)" strokeWidth={1.5} strokeDasharray="2 3" dot={false} isAnimationActive={false} />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </figure>
  );
}

export interface ProjectionCardProps {
  kpiIds?: string[];
  goals?: Record<string, number>;
  goalLabels?: Record<string, string>;
  title?: string;
}

/**
 * Pace to target: the illustrative preview through September 2026, a dashed
 * straight line to the goal, and the 2028 plan end. An illustrative shape, not
 * a forecast.
 */
export function ProjectionCard({ kpiIds = ['K32', 'K05', 'K03'], goals = {}, goalLabels = {}, title = 'At this pace, when each KPI reaches its target' }: ProjectionCardProps) {
  return (
    <SCard
      title={title}
      subtitle="A straight line through twelve months of illustrative preview values. The real pace starts once baselines exist."
      right={<ProjectionTag />}
      evidence={{ title: 'Pace to target', kpiIds, sourceIds: kpiIds.map((id) => kpi(id).sourceId) }}
    >
      <div className={`grid gap-4 ${kpiIds.length === 3 ? 'lg:grid-cols-3' : kpiIds.length === 2 ? 'lg:grid-cols-2' : ''}`}>
        {kpiIds.map((id) => (
          <ProjectionPanel key={id} kpiId={id} goal={goals[id]} goalLabel={goalLabels[id]} />
        ))}
      </div>
    </SCard>
  );
}

export interface NoTargetCardProps {
  prioritize?: boolean;
}

/**
 * "Which KPIs have no target?" — and, with `prioritize`, "Which KPIs need
 * targets first?": the KPIs with twelve months of values and a paired risk
 * come first, marked "Set first".
 */
export function NoTargetCard({ prioritize = false }: NoTargetCardProps) {
  const first = (k: KpiDef) => k.dataStatus === 'Exists';
  const none = MVP_KPIS.filter((k) => k.target == null).sort((a, b) => (prioritize ? Number(first(b)) - Number(first(a)) : 0));
  const title = prioritize ? `Set targets for these ${none.filter(first).length} first` : `${none.length} first-scorecard KPIs have no target`;
  const subtitle = prioritize
    ? 'Their sources exist, so a baseline can be set from one or two periods of Court data.'
    : 'Each needs a target set after baseline before it can be reported against the plan.';
  return (
    <SCard title={title} subtitle={subtitle} evidence={{ title: 'KPIs without a target', kpiIds: none.map((k) => k.kpiId).filter((id) => SEEDED_KPI_IDS.includes(id)), sourceIds: [...new Set(none.map((k) => k.sourceId))] }}>
      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs">
          <caption className="sr-only">First-scorecard KPIs without a target</caption>
          <thead>
            <tr className="border-b border-border-subtle">
              <th scope="col" className="py-2 pr-3 font-semibold text-text-muted">KPI</th>
              <th scope="col" className="py-2 pr-3 font-semibold text-text-muted">Focus area</th>
              <th scope="col" className="py-2 pr-3 font-semibold text-text-muted">Paired risk</th>
              <th scope="col" className="py-2 text-right font-semibold text-text-muted">Data</th>
            </tr>
          </thead>
          <tbody>
            {none.map((k) => (
              <tr key={k.kpiId} className="border-b border-border-subtle last:border-0">
                <td className="py-2 pr-3 font-medium text-text">
                  {k.name}
                  {prioritize && first(k) && <span className="ml-1.5 rounded bg-brand/10 px-1.5 py-0.5 text-[10px] font-semibold text-brand">Set first</span>}
                </td>
                <td className="py-2 pr-3 text-text-muted">
                  {k.focusArea} {FOCUS_AREA_SHORT[k.focusArea]}
                </td>
                <td className="py-2 pr-3 text-text-muted">{k.kri ?? '—'}</td>
                <td className="py-2 text-right">
                  <DataStatusPill status={k.dataStatus} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </SCard>
  );
}

/**
 * "Who owns each number?" Mina is the accountable owner for the KPI program;
 * every KPI and system owner beneath her is to be confirmed. Sources are
 * named by department; ServiceNow and Power BI by their role.
 */
export function OwnersCard() {
  return (
    <SCard
      title="Who owns each number"
      subtitle={`Accountable owner: ${ACCOUNTABLE_OWNER}. KPI and system owners sit beneath her, each to be confirmed.`}
      evidence={{ title: 'KPI owners', sourceIds: [...new Set(MVP_KPIS.map((k) => k.sourceId))] }}
    >
      <div className="mb-3 flex flex-wrap gap-2">
        {SYSTEM_ROLES.map((r) => (
          <span key={r.role} className="rounded-lg border border-border-subtle bg-surface-2 px-2.5 py-1.5 text-[11px] text-text-muted">
            <strong className="text-text">{r.role}:</strong> {r.system}, {r.note.toLowerCase()}
          </span>
        ))}
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs">
          <caption className="sr-only">First-scorecard KPIs with source department and owner</caption>
          <thead>
            <tr className="border-b border-border-subtle">
              <th scope="col" className="py-2 pr-3 font-semibold text-text-muted">KPI</th>
              <th scope="col" className="py-2 pr-3 font-semibold text-text-muted">Department</th>
              <th scope="col" className="py-2 pr-3 font-semibold text-text-muted">Source</th>
              <th scope="col" className="py-2 font-semibold text-text-muted">Owner</th>
            </tr>
          </thead>
          <tbody>
            {MVP_KPIS.map((k) => {
              const s = source(k.sourceId);
              return (
                <tr key={k.kpiId} className="border-b border-border-subtle/60 last:border-0">
                  <td className="py-2 pr-3 font-medium text-text">{k.name}</td>
                  <td className="py-2 pr-3 text-text-muted">{s.department}</td>
                  <td className="py-2 pr-3 text-text-muted">{s.name}</td>
                  <td className="py-2 text-text-muted">{k.ownerRole ?? OWNER_TBC}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </SCard>
  );
}

/** "Which sources would close the most gaps?" — uncollected or unknown sources, by KPIs fed. */
export function GapSourcesCard() {
  const rows = gapSources()
    .map((s) => ({ ...s, n: s.feeds.length }))
    .sort((a, b) => b.n - a.n);
  return (
    <SCard title="Sources that would close the most gaps" subtitle="No source yet, to be confirmed, or waiting on access, ranked by the KPIs each one feeds." evidence={{ title: 'Gap sources', sourceIds: rows.map((r) => r.sourceId) }}>
      <ul className="space-y-1.5">
        {rows.map((s) => (
          <li key={s.sourceId} className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-border-subtle px-3 py-2 text-xs">
            <span className="min-w-0">
              <span className="font-medium text-text">
                {s.name}
              </span>
              <span className="block text-[10.5px] text-text-subtle">
                {s.department} · {s.feeds.length ? `Feeds ${s.feeds.map((id) => kpi(id).name).join(', ')}` : s.feedsNote ?? 'Feeds index measures'}
              </span>
            </span>
            <span className="flex items-center gap-2">
              <span className="font-bold tabular-nums text-text">{s.n}</span>
              <DataStatusPill status={s.status} />
            </span>
          </li>
        ))}
      </ul>
    </SCard>
  );
}
