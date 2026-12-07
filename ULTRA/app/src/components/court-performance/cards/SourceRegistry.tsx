import { Download } from 'lucide-react';
import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts';
import { ACCOUNTABLE_OWNER, DATA_STATUSES, STATUS_LABEL, SYSTEM_ROLES } from '@/data/sclac/_shared/constants';
import { KPIS, SOURCES, gapSources, kpiStatusCounts, sourcesByDepartment } from '@/data/sclac/_shared/selectors';
import { DataStatusPill, SCard, SrTable } from '@/components/court-performance/shared/courtUi';
import { STATUS_DOT, STATUS_FILL } from '@/components/court-performance/shared/tokens';
import { exportRegistryCsv } from '@/components/court-performance/shared/exportRegistry';

/**
 * Scene 8 and the Data Sources panel: the source registry grouped by the
 * department that owns each source (Oct 15 feedback: data comes from several
 * departments, not one system), with its status and the KPIs it feeds. No
 * source, to be confirmed and access needed are the edge of the evidence
 * (criterion 9). Jeff's step 3 adds the candidate-KPI donut.
 */

const STATUS_NOTE = {
  Exists: 'Collected today',
  Partial: 'Some of it, or one unit only',
  'Access needed': 'Exists, not shared yet',
  'Not collected': 'Nothing captures it yet',
  Unknown: 'Not yet confirmed',
};

export function StatusLegend() {
  return (
    <ul className="flex flex-wrap gap-x-4 gap-y-1" aria-label="Data status legend">
      {DATA_STATUSES.map((s) => (
        <li key={s} className="flex items-center gap-1.5 text-[11px] text-text-muted">
          <span className={`h-2 w-2 rounded-full ${STATUS_DOT[s]}`} aria-hidden="true" />
          <span className="font-semibold text-text">{STATUS_LABEL[s]}</span> {STATUS_NOTE[s]}
        </li>
      ))}
    </ul>
  );
}

/** The systems named by their role, and the accountable owner. */
export function SystemRoles() {
  return (
    <div className="flex flex-wrap gap-2">
      {SYSTEM_ROLES.map((r) => (
        <span key={r.role} className="rounded-lg border border-border-subtle bg-surface-2 px-2.5 py-1.5 text-[11px] text-text-muted">
          <strong className="text-text">{r.role}:</strong> {r.system}, {r.note.toLowerCase()}
        </span>
      ))}
      <span className="rounded-lg border border-border-subtle bg-surface-2 px-2.5 py-1.5 text-[11px] text-text-muted">
        <strong className="text-text">Accountable owner:</strong> {ACCOUNTABLE_OWNER}; system owners to be confirmed
      </span>
    </div>
  );
}

export function SourceRegistry() {
  const groups = sourcesByDepartment();
  return (
    <div className="space-y-3">
      <StatusLegend />
      <SystemRoles />
      <div className="grid gap-2.5 md:grid-cols-2">
        {groups.map((g) => (
          <section key={g.department} aria-label={`${g.department}: ${g.sources.length} sources`} className="rounded-lg border border-border-subtle p-3">
            <header className="mb-2 flex items-center justify-between">
              <span className="text-xs font-semibold text-text">{g.department}</span>
              <span className="text-[11px] font-semibold text-text-muted">
                {g.sources.length} source{g.sources.length === 1 ? '' : 's'}
              </span>
            </header>
            <ul className="space-y-1.5">
              {g.sources.map((s) => (
                <li key={s.sourceId} className="flex items-start justify-between gap-2 text-xs">
                  <span className="min-w-0">
                    <span className="block font-medium text-text">{s.name}</span>
                    <span className="block text-[10.5px] text-text-subtle">
                      {s.owner} · {s.feeds.length ? `feeds ${s.feeds.join(', ')}` : s.feedsNote ?? 'feeds index measures'} · ref. {s.sourceId}
                    </span>
                  </span>
                  <DataStatusPill status={s.status} />
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
      <SrTable
        caption={`Data source registry, ${SOURCES.length} sources`}
        columns={['Source', 'Department', 'Status', 'Owner', 'Feeds']}
        rows={SOURCES.map((s) => [s.name, s.department, STATUS_LABEL[s.status], s.owner, s.feeds.join(', ') || s.feedsNote])}
      />
    </div>
  );
}

/** The candidate KPIs by data status, as a bar. Statuses no KPI has are left out. */
export function KpiStatusBar() {
  const counts = kpiStatusCounts();
  const total = KPIS.length;
  const shown = DATA_STATUSES.filter((s) => counts[s] > 0);
  return (
    <figure aria-label={`Of ${total} KPIs: ${shown.map((s) => `${counts[s]} ${STATUS_LABEL[s].toLowerCase()}`).join(', ')}`}>
      <div className="flex h-2.5 overflow-hidden rounded-full">
        {shown.map((s) => (
          <div key={s} className={STATUS_DOT[s]} style={{ width: `${(counts[s] / total) * 100}%` }} />
        ))}
      </div>
      <figcaption className="mt-1.5 flex flex-wrap gap-x-3 text-[11px] text-text-muted">
        {shown.map((s) => (
          <span key={s}>
            <strong className="text-text">{counts[s]}</strong> {STATUS_LABEL[s].toLowerCase()}
          </span>
        ))}
        <span>of {total} KPIs in the dictionary</span>
      </figcaption>
    </figure>
  );
}

/** Jeff step 3: the candidate KPIs by data status, as a donut. */
export function DataStatusDonut() {
  const counts = kpiStatusCounts();
  const data = DATA_STATUSES.filter((s) => counts[s] > 0).map((s) => ({ name: s, value: counts[s] }));
  return (
    <figure aria-label={`Of ${KPIS.length} KPIs: ${data.map((d) => `${d.value} ${d.name}`).join(', ')}`} className="flex items-center gap-4">
      <div className="h-32 w-32 flex-shrink-0">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie data={data} dataKey="value" nameKey="name" innerRadius={36} outerRadius={60} paddingAngle={1.5} isAnimationActive={false}>
              {data.map((d) => (
                <Cell key={d.name} fill={STATUS_FILL[d.name]} />
              ))}
            </Pie>
            <Tooltip contentStyle={{ fontSize: 12, borderRadius: 8 }} />
          </PieChart>
        </ResponsiveContainer>
      </div>
      <ul className="space-y-1">
        {data.map((d) => (
          <li key={d.name} className="flex items-center gap-2 text-xs text-text-muted">
            <span className="h-2 w-2 rounded-full" style={{ background: STATUS_FILL[d.name] }} aria-hidden="true" />
            <strong className="w-5 tabular-nums text-text">{d.value}</strong> {STATUS_LABEL[d.name]}
          </li>
        ))}
        <li className="pt-0.5 text-[10.5px] text-text-subtle">of {KPIS.length} candidate KPIs</li>
      </ul>
    </figure>
  );
}

export function HonestLimitsCard() {
  return (
    <SCard
      title="What I cannot answer yet"
      subtitle={`The ${SOURCES.length} sources in the registry, by owning department, with whether the Court collects each one.`}
      evidence={{ title: 'Data source registry', sourceIds: gapSources().map((s) => s.sourceId) }}
    >
      <div className="mb-4">
        <KpiStatusBar />
      </div>
      <SourceRegistry />
    </SCard>
  );
}

export function ExportRegistryButton() {
  return (
    <button
      type="button"
      onClick={exportRegistryCsv}
      className="inline-flex items-center gap-1.5 rounded-lg bg-brand px-4 py-1.5 text-xs font-semibold text-white hover:bg-brand/90 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
    >
      <Download className="h-3.5 w-3.5" aria-hidden="true" />
      Export the registry (CSV)
    </button>
  );
}

export function ExportCard() {
  return (
    <SCard title="Data source registry export" subtitle={`All ${SOURCES.length} sources, by department, with owner, status and the KPIs each one feeds.`} right={<ExportRegistryButton />}>
      <SourceRegistry />
    </SCard>
  );
}
