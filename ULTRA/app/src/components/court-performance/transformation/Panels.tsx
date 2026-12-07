import { Link } from 'react-router-dom';
import { ArrowRight, ListChecks } from 'lucide-react';
import { BandBadge, TrendChart } from '@/components/court-performance/kpi/kpiParts';
import { toneOfSeries } from '@/components/court-performance/kpi/viz/tone';
import { BUCKETS, DATA_MONTH, MONTH_LABELS, PULSE_QUARTERS, STATUSES } from '@/data/sclac/transformation/tables';
import { adoption, benefitRows, capacityStrain, isAll, onTime, pastTarget, pct, portfolioHealth, priorityMix, readiness, usersInvolved, type Tile, type TrackerFilter } from '@/data/sclac/transformation/selectors';
import { ChartFrame, LinkButton, Panel, StatusBadge } from './transformationParts';
import { STATUS_FILL } from './ui';
import { openDrawer } from './store';
import { empty, BUCKET_FILL, signed } from './Panels.lib';
import { StackedBar, Swatch, BarRow } from './Panels.parts';

/** A KPI's chart panel: the tracker filter and the KPI's tile. */
export interface KpiPanelProps {
  filter: TrackerFilter;
  tile: Tile;
}

// ─── KPI 1: value realized vs plan ─────────────────────────────────

export function ValuePanel({ filter, tile }: KpiPanelProps) {
  const points = tile.spark.map((v, i) => ({ label: MONTH_LABELS[i], period: MONTH_LABELS[i], value: v }));
  const goalOne = filter.goal === 'all' || filter.goal.startsWith('1');
  return (
    <Panel
      id="panel-value"
      kpiN={1}
      title="Value realized vs plan"
      right={<StatusBadge status={tile.status} />}
      footer={
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5">
          <LinkButton onClick={() => openDrawer({ kind: 'benefits' })}>
            <ListChecks className="h-3.5 w-3.5" aria-hidden="true" /> Benefits register
          </LinkButton>
          {goalOne && (
            <Link to={`/scorecard?group=FA1`} className="inline-flex items-center gap-1 text-[12px] font-semibold text-brand underline-offset-2 hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-brand">
              Customer experience KPIs for Goal 1 <ArrowRight className="h-3 w-3" aria-hidden="true" />
            </Link>
          )}
        </div>
      }
    >
      {tile.value === null ? (
        empty('scored benefits')
      ) : (
        <TrendChart
          points={points}
          format={(v) => `${Math.round(v)}%`}
          target={75}
          targetLabel="Target 75%"
          height={170}
          tone={toneOfSeries(points.map((p) => p.value), true)}
          summary={`${isAll(filter) ? 'Court-wide' : 'In this view'}, value realized is ${tile.display} in ${DATA_MONTH}, up from ${Math.round(tile.spark[0])}% in Oct 2025, against a 75% target. ${tile.basis}.`}
        />
      )}
    </Panel>
  );
}

// ─── KPI 2: portfolio health ───────────────────────────────────────

export function HealthPanel({ filter, tile }: KpiPanelProps) {
  const h = portfolioHealth(filter);
  const parts = STATUSES.map((s) => ({ key: s, label: s, value: h.by[s], color: STATUS_FILL[s], onClick: () => openDrawer({ kind: 'status', status: s }) }));
  return (
    <Panel
      id="panel-health"
      kpiN={2}
      title="Portfolio health"
      right={<StatusBadge status={tile.status} />}
    >
      {!h.total ? (
        empty('projects')
      ) : (
        <ChartFrame
          summary={`${h.by['On track']} of ${h.total} projects on track (${tile.display}), ${h.by['At risk']} at risk, ${h.by['Off track']} off track. Select a segment for its projects.`}
          table={{ caption: 'Portfolio health', columns: ['Status', 'Projects', 'Share'], rows: STATUSES.map((s) => [s, h.by[s], pct((h.by[s] / h.total) * 100)]) }}
        >
          <StackedBar parts={parts} label="Projects by status" />
          <ul className="mt-2.5 flex flex-wrap gap-x-4 gap-y-1">
            {parts.map((p) => (
              <li key={p.key}>
                <button type="button" onClick={p.onClick} className="inline-flex items-center gap-1.5 rounded text-[12px] text-text hover:text-brand focus-visible:outline focus-visible:outline-2 focus-visible:outline-brand">
                  <Swatch color={p.color} />
                  {p.label} <span className="font-bold tabular-nums">{p.value}</span>
                </button>
              </li>
            ))}
          </ul>
        </ChartFrame>
      )}
    </Panel>
  );
}

// ─── KPI 3: priority mix ───────────────────────────────────────────

export function PriorityPanel({ filter, tile }: KpiPanelProps) {
  const m = priorityMix(filter);
  const parts = BUCKETS.map((b) => {
    const row = m.rows.find((r) => r.bucket === b)!; // priorityMix has a row for every bucket
    return { key: b, label: b, value: row.total, color: BUCKET_FILL[b], row, onClick: () => openDrawer({ kind: 'bucket', bucket: b }) };
  });
  return (
    <Panel id="panel-priority" kpiN={3} title="Priority mix" right={<StatusBadge status={tile.status} />} >
      {!m.total ? (
        empty('projects')
      ) : (
        <ChartFrame
          summary={`${m.total - m.unranked} of ${m.total} projects have a priority bucket (${tile.display}); ${m.unranked} are unranked, ${m.unrankedAtRiskOrOff} of them at risk or off track.`}
          table={{ caption: 'Priority mix', columns: ['Bucket', 'Projects', 'On track', 'At risk', 'Off track'], rows: m.rows.map((r) => [r.bucket, r.total, r.by['On track'], r.by['At risk'], r.by['Off track']]) }}
        >
          <StackedBar parts={parts} label="Projects by priority bucket" />
          <ul className="mt-2.5 space-y-1">
            {parts.map((p) => (
              <li key={p.key}>
                <button type="button" onClick={p.onClick} className="flex w-full items-center gap-2 rounded px-1 py-0.5 text-left text-[12px] hover:bg-surface-2 focus-visible:outline focus-visible:outline-2 focus-visible:outline-brand">
                  <Swatch color={p.color} />
                  <span className="min-w-0 flex-1 truncate text-text">{p.label}</span>
                  <span className="w-8 text-right font-bold tabular-nums text-text">{p.value}</span>
                  <span className="w-28 text-right text-[11px] tabular-nums text-text-muted">
                    {p.row.by['At risk'] + p.row.by['Off track']} at risk or off
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </ChartFrame>
      )}
    </Panel>
  );
}

// ─── KPI 4: capacity strain by division ────────────────────────────

export function CapacityPanel({ filter, tile }: KpiPanelProps) {
  const c = capacityStrain(filter);
  // A division with staff always has a strain figure.
  const rows = c.divisions.filter((d): d is (typeof c.divisions)[number] & { strain: number } => !!d.staff);
  const max = Math.max(60, ...rows.map((d) => d.strain ?? 0));
  return (
    <Panel id="panel-capacity" kpiN={4} title="Capacity strain by office" right={<StatusBadge status={tile.status} />} footer={<p className="text-[11.5px] text-text-muted">Counts of staff only; no individual is shown. The black mark is the 15% target.</p>}>
      {!c.staff ? (
        empty('staff')
      ) : (
        <ChartFrame
          summary={`${c.strained} of ${c.staff} staff on projects (${tile.display}) are on three or more at once, against 15% or less. Highest: ${[...rows].sort((a, b) => b.strain - a.strain)[0].division}.`}
          table={{ caption: 'Capacity strain by office', columns: ['Office', 'Staff on projects', 'On 3+ projects', 'Strain'], rows: rows.map((d) => [d.division, d.staff, d.onThreePlus, pct(d.strain)]) }}
        >
          <ul className="space-y-0.5">
            {rows.map((d) => (
              <BarRow
                key={d.division}
                label={d.division}
                value={d.strain}
                max={max}
                marker={15}
                color={d.strain > 16.5 ? 'var(--color-critical)' : d.strain > 15 ? 'var(--color-warning)' : 'var(--color-success)'}
                text={`${d.onThreePlus} of ${d.staff} · ${pct(d.strain)}`}
                onClick={() => openDrawer({ kind: 'division', division: d.division })}
              />
            ))}
          </ul>
        </ChartFrame>
      )}
    </Panel>
  );
}

// ─── KPI 5: adoption by initiative ─────────────────────────────────

export function AdoptionPanel({ filter, tile }: KpiPanelProps) {
  const a = adoption(filter);
  const u = usersInvolved(filter);
  return (
    <Panel
      id="panel-adoption"
      kpiN={5}
      title="Adoption by initiative"
      right={<StatusBadge status={tile.status} />}
      footer={u.total ? <p className="text-[11.5px] text-text-muted">{u.yes} of {u.total} projects ({pct(u.value!)}) involved end users before build; the target is 80%.</p> : null}
    >
      {!a.rows.length ? (
        empty('launches')
      ) : (
        <ChartFrame
          summary={`Adoption at 60 days averages ${tile.display} across ${a.rows.length} launch${a.rows.length === 1 ? '' : 'es'} (each weighted equally), against 80%. Lowest first.`}
          table={{ caption: 'Adoption at 60 days', columns: ['Initiative', 'Intended', 'Active', 'Adoption', 'Users involved before build'], rows: a.rows.map((r) => [r.name, `${r.intended.toLocaleString('en-US')} ${r.unit}`, r.active.toLocaleString('en-US'), pct(r.adoption), r.usersInvolved ? 'Yes' : 'No']) }}
        >
          <ul className="space-y-0.5">
            {a.rows.map((r) => (
              <BarRow
                key={r.id}
                label={r.name}
                value={r.adoption}
                max={100}
                marker={80}
                color={r.adoption >= 80 ? 'var(--color-success)' : r.adoption >= 72 ? 'var(--color-warning)' : 'var(--color-critical)'}
                text={pct(r.adoption)}
                aside={`${r.active.toLocaleString('en-US')} of ${r.intended.toLocaleString('en-US')} ${r.unit} · users involved before build: ${r.usersInvolved ? 'yes' : 'no'}`}
                onClick={() => openDrawer({ kind: 'adoption', launch: r.id })}
              />
            ))}
          </ul>
        </ChartFrame>
      )}
    </Panel>
  );
}

// ─── KPI 6: on time to plan vs original ────────────────────────────

export function OnTimePanel({ filter, tile }: KpiPanelProps) {
  const o = onTime(filter);
  const late = pastTarget(filter);
  const rows = [...o.rows].sort((a, b) => b.completionDate.localeCompare(a.completionDate));
  return (
    <Panel
      id="panel-ontime"
      kpiN={6}
      title="On time to plan vs original estimate"
      right={<StatusBadge status={tile.status} />}
      footer={
        <div className="flex flex-wrap gap-x-4 gap-y-1.5">
          <LinkButton onClick={() => openDrawer({ kind: 'ontime', tab: 'completed' })}>All {o.n} completed projects</LinkButton>
          <LinkButton onClick={() => openDrawer({ kind: 'ontime', tab: 'past' })}>Past current target ({late.length})</LinkButton>
          <LinkButton onClick={() => openDrawer({ kind: 'ontime', tab: 'completeness' })}>Data completeness</LinkButton>
        </div>
      }
    >
      {!o.n ? (
        empty('completed projects')
      ) : (
        <>
          <dl className="mb-3 grid grid-cols-2 gap-2 @md:grid-cols-4">
            {[
              // o.n is non-zero here, so the shares are numbers.
              ['Within 7 days of target', `${o.toPlan} of ${o.n}`, pct(o.value!)],
              ['On or before target', `${o.onOrBefore} of ${o.n}`, pct((o.onOrBefore / o.n) * 100)],
              ['To original estimate', `${o.toOriginal} of ${o.n}`, pct(o.original!)],
              ['Target moved', `${o.moved} of ${o.n}`, pct((o.moved / o.n) * 100)],
            ].map(([k, v, p]) => (
              <div key={k} className="rounded-lg bg-surface-2 px-2.5 py-2">
                <dt className="text-[10.5px] font-bold uppercase tracking-wide text-text-muted">{k}</dt>
                <dd className="mt-0.5 text-[15px] font-bold tabular-nums text-text">
                  {p} <span className="text-[11px] font-normal text-text-muted">{v}</span>
                </dd>
              </div>
            ))}
          </dl>
          <ChartFrame
            summary={`Most recent completions first. Days are completion minus target: negative is early, positive is late. The Court delivers to its plan; first estimates are the opportunity.`}
            table={{ caption: 'Completed projects', columns: ['Project', 'Days vs original', 'Days vs current', 'Target moved'], rows: rows.map((r) => [`${r.id} ${r.name}`, signed(r.daysVsOriginal), signed(r.daysVsCurrent), r.targetMoved ? 'Yes' : 'No']) }}
          >
            <ul className="divide-y divide-border-subtle">
              {rows.slice(0, 6).map((r) => (
                <li key={r.id}>
                  <button type="button" onClick={() => openDrawer({ kind: 'ontime', tab: 'completed', focus: r.id })} className="flex w-full items-center gap-2 px-1 py-1.5 text-left text-[12px] hover:bg-surface-2 focus-visible:outline focus-visible:outline-2 focus-visible:outline-brand">
                    <span className="min-w-0 flex-1 truncate text-text">
                      <span className="font-semibold">{r.id}</span> {r.name}
                    </span>
                    <span className="w-20 text-right tabular-nums text-text-muted">{signed(r.daysVsOriginal)} orig.</span>
                    <span className={`w-20 text-right font-semibold tabular-nums ${r.daysVsCurrent > 0 ? 'text-critical' : 'text-success'}`}>{signed(r.daysVsCurrent)} curr.</span>
                  </button>
                </li>
              ))}
            </ul>
          </ChartFrame>
        </>
      )}
    </Panel>
  );
}

// ─── KPI 7: change readiness ───────────────────────────────────────

export function ReadinessPanel({ filter, tile }: KpiPanelProps) {
  const r = readiness(filter);
  // A non-null value means the view has responses, so every quarter's score is a number.
  return (
    <Panel id="panel-readiness" kpiN={7} title="Change readiness" right={<StatusBadge status={tile.status} />}>
      {r.value === null ? (
        empty('pulse responses')
      ) : (
        <div>
          <TrendChart
            points={r.series.map((s) => ({ label: s.label, period: s.label, value: s.score! }))}
            format={(v) => v.toFixed(1)}
            target={4}
            targetLabel="Target 4.0"
            height={160}
            tone={toneOfSeries(r.series.map((x) => x.score!), true)}
            summary={`Quarterly pulse ${isAll(filter) ? 'Court-wide' : 'in this view'}: ${r.series[r.series.length - 1].score!.toFixed(1)} of 5 in ${PULSE_QUARTERS[3].label}, up from ${r.series[0].score!.toFixed(1)} in ${PULSE_QUARTERS[0].label}, against 4.0.`}
          />
        </div>
      )}
    </Panel>
  );
}

// ─── KPI 1's benefit list, lowest first ────────────────────────────

export interface BenefitsPanelProps {
  filter: TrackerFilter;
}

export function BenefitsPanel({ filter }: BenefitsPanelProps) {
  const rows = benefitRows(filter);
  return (
    <Panel
      id="panel-benefits"
      title="Benefits furthest behind"
      right={<span className="text-[11px] font-semibold text-text-muted">KPI 1 detail</span>}
      footer={<p className="text-[11.5px] text-text-muted">Progress = (actual − baseline) ÷ (target − baseline), capped at 100% and floored at 0%. A project with no defined benefit is flagged, not scored.</p>}
    >
      {!rows.length ? (
        empty('benefits')
      ) : (
        <ChartFrame
          summary={`${rows.filter((r) => r.progress !== null).length} benefits scored, lowest progress first; ${rows.filter((r) => r.progress === null).length} projects have no benefit defined.`}
          table={{ caption: 'Benefits register', columns: ['Project', 'Benefit measure', 'Baseline', 'Target', 'Actual', 'Progress'], rows: rows.map((r) => [`${r.projectId} ${r.projectName}`, r.measure ?? 'No benefit defined', r.baseline ?? '', r.target ?? '', r.actual ?? '', r.progress === null ? 'Flagged, not scored' : `${pct(r.progress)}${r.capped ? ' (capped)' : ''}`]) }}
        >
          <ul className="space-y-0.5">
            {rows.map((r) =>
              r.progress === null ? (
                <li key={r.projectId}>
                  <button type="button" onClick={() => openDrawer({ kind: 'benefits', focus: r.projectId })} className="flex w-full items-center justify-between gap-2 rounded-lg px-1.5 py-1.5 text-left text-[12px] hover:bg-surface-2 focus-visible:outline focus-visible:outline-2 focus-visible:outline-brand">
                    <span className="min-w-0 truncate text-text">
                      <span className="font-semibold">{r.projectId}</span> {r.projectName}
                    </span>
                    <BandBadge band="none" word="Not defined" />
                  </button>
                  <p className="-mt-0.5 px-1.5 pb-1 text-[11px] text-text-muted">No benefit defined: flagged, not scored.</p>
                </li>
              ) : (
                <BarRow
                  key={r.projectId}
                  label={`${r.projectId} ${r.projectName}`}
                  value={r.progress}
                  max={100}
                  color={r.progress >= 75 ? 'var(--color-success)' : r.progress >= 50 ? 'var(--color-warning)' : 'var(--color-critical)'}
                  text={`${pct(r.progress)}${r.capped ? ' (capped)' : ''}`}
                  aside={r.measure}
                  onClick={() => openDrawer({ kind: 'benefits', focus: r.projectId })}
                />
              ),
            )}
          </ul>
        </ChartFrame>
      )}
    </Panel>
  );
}
