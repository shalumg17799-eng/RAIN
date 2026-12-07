import { DIRECTOR_OVERTIME_BUDGET as D } from '@/data/nfcu/director/overtimeBudget';

const drivers = [
  { label: 'Unplanned PTO — Mortgage Servicing', pct: 44, hours: 151 },
  { label: 'Tax Season Prep (projected)', pct: 22, hours: 75 },
  { label: 'New Hire Gap Coverage', pct: 18, hours: 62 },
  { label: 'Other / Ad Hoc', pct: 16, hours: 54 },
];

/** Hours used so far this quarter: the sum of the drivers below. */
const usedHours = drivers.reduce((sum, d) => sum + d.hours, 0);

/**
 * The Q2 overtime budget tracker. `variant="director"` draws the same card from
 * the director's cross-team budget in dollars (data/nfcu/director); the
 * default is the analyst's hours-based tracker.
 */
export interface OvertimeBudgetBarProps {
  /** `analyst` (the default) is the hours-based tracker; `director` the cross-team budget in dollars. */
  variant?: 'analyst' | 'director';
}

export default function OvertimeBudgetBar({ variant = 'analyst' }: OvertimeBudgetBarProps) {
  if (variant === 'director') return <DirectorOvertimeBudget />;
  return (
    <div className="bg-surface rounded-xl border border-border p-4">
      <div className="flex items-start justify-between mb-3">
        <div>
          <p className="text-xs font-semibold text-text-muted">Q2 Overtime Budget Tracker</p>
          <p className="text-[10px] text-text-subtle mt-0.5">Source: HR System + Dynamics 365 WFM</p>
        </div>
        <span className="text-[10px] bg-warning-50 text-warning-800 border border-warning-200 px-2 py-0.5 rounded-full font-semibold">78% used — 10 wks left</span>
      </div>

      {/* Main budget bar */}
      <div className="mb-4">
        <div className="flex items-center justify-between mb-1">
          <span className="text-[10px] text-text-muted font-medium">Q2 Budget Utilization</span>
          <span className="text-[10px] font-bold text-warning-600">{usedHours} hrs / ~440 hrs budget</span>
        </div>
        <div className="relative w-full bg-surface-2 rounded-full h-3 overflow-hidden">
          <div className="h-full w-[78%] bg-gradient-to-r from-warning-400 to-warning-500 rounded-full" />
          <div className="absolute top-0 left-[71%] h-full w-0.5 bg-critical-400 opacity-70" />
        </div>
        <div className="flex items-center justify-between mt-1">
          <span className="text-[10px] text-text-subtle">0%</span>
          <span className="text-[10px] text-critical-500 font-semibold">Projected: 140% by Q2 end</span>
          <span className="text-[10px] text-text-subtle">100%</span>
        </div>
      </div>

      {/* Breakdown */}
      <p className="text-[10px] font-semibold text-text-muted uppercase tracking-wider mb-2">Top Drivers ({usedHours} hrs this quarter)</p>
      <div className="space-y-2">
        {drivers.map((d) => (
          <div key={d.label}>
            <div className="flex items-center justify-between mb-0.5">
              <span className="text-[10px] text-text-muted">{d.label}</span>
              <span className="text-[10px] font-semibold text-text-muted">{d.hours} hrs ({d.pct}%)</span>
            </div>
            <div className="w-full bg-surface-2 rounded-full h-1.5 overflow-hidden">
              <div
                className={`h-full rounded-full ${d.pct >= 40 ? 'bg-critical-400' : d.pct >= 20 ? 'bg-warning-400' : 'bg-brand/40'}`}
                style={{ width: `${d.pct}%` }}
              />
            </div>
          </div>
        ))}
      </div>

      <div className="mt-3 pt-3 border-t border-border-subtle flex items-center justify-between">
        <span className="text-[10px] text-text-subtle">Hybrid plan cost: $11,200</span>
        <span className="text-[10px] font-semibold text-brand">→ Hybrid lands Q2 at ~85% of budget</span>
      </div>
    </div>
  );
}

/** The director's view: the same layout, the cross-team budget in dollars. */
function DirectorOvertimeBudget() {
  return (
    <div className="bg-surface rounded-xl border border-border p-4">
      <div className="flex items-start justify-between mb-3">
        <div>
          <p className="text-xs font-semibold text-text-muted">Q2 Overtime Budget Tracker</p>
          <p className="text-[10px] text-text-subtle mt-0.5">Source: Finance + HR</p>
        </div>
        <span className="text-[10px] bg-warning-50 text-warning-800 border border-warning-200 px-2 py-0.5 rounded-full font-semibold">{D.usedPct}% used — {D.weeksLeft} wks left</span>
      </div>

      <div className="mb-4">
        <div className="flex items-center justify-between mb-1">
          <span className="text-[10px] text-text-muted font-medium">Q2 Budget Utilization</span>
          <span className="text-[10px] font-bold text-warning-600">{D.spent} / {D.total} budget</span>
        </div>
        <div className="relative w-full bg-surface-2 rounded-full h-3 overflow-hidden">
          <div className="h-full bg-gradient-to-r from-warning-400 to-warning-500 rounded-full" style={{ width: `${D.usedPct}%` }} />
        </div>
        <div className="flex items-center justify-between mt-1">
          <span className="text-[10px] text-text-subtle">0%</span>
          <span className="text-[10px] text-critical-500 font-semibold">Projected: {D.projectedPct}% by Q2 end</span>
          <span className="text-[10px] text-text-subtle">100%</span>
        </div>
      </div>

      <p className="text-[10px] font-semibold text-text-muted uppercase tracking-wider mb-2">Top Drivers ({D.spent} this quarter)</p>
      <div className="space-y-2">
        {D.drivers.map((d) => (
          <div key={d.label}>
            <div className="flex items-center justify-between mb-0.5">
              <span className="text-[10px] text-text-muted">{d.label}</span>
              <span className="text-[10px] font-semibold text-text-muted">{d.amount} ({d.pct}%)</span>
            </div>
            <div className="w-full bg-surface-2 rounded-full h-1.5 overflow-hidden">
              <div
                className={`h-full rounded-full ${d.pct >= 40 ? 'bg-critical-400' : d.pct >= 20 ? 'bg-warning-400' : 'bg-brand/40'}`}
                style={{ width: `${d.pct}%` }}
              />
            </div>
          </div>
        ))}
      </div>

      <div className="mt-3 pt-3 border-t border-border-subtle flex items-center justify-between">
        <span className="text-[10px] text-text-subtle">Run-rate: {D.projectedEnd} against {D.total}</span>
        <span className="text-[10px] font-semibold text-critical-500">{D.over} over budget</span>
      </div>
    </div>
  );
}
