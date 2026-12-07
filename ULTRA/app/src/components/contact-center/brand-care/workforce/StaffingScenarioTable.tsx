const slColor = (sl: string) => {
  const v = parseInt(sl);
  if (v >= 80) return 'text-success-600';
  if (v >= 75) return 'text-warning-600';
  return 'text-critical-600';
};

const budgetBar = (pct: string) => {
  const v = parseInt(pct);
  return (
    <div className="flex items-center gap-2">
      <div className="flex-1 bg-surface-2 rounded-full h-1.5 overflow-hidden">
        <div className={`h-full rounded-full ${v >= 95 ? 'bg-critical-400' : v >= 85 ? 'bg-warning-400' : 'bg-success-400'}`} style={{ width: pct }} />
      </div>
      <span className={`text-[10px] font-bold ${v >= 95 ? 'text-critical-600' : v >= 85 ? 'text-warning-600' : 'text-success-600'}`}>{pct}</span>
    </div>
  );
};

export interface StaffingScenario {
  label: string;
  notes: string;
  serviceLevel: string;
  cost: string;
  budget_impact: string;
  highlight: boolean;
}

export interface StaffingScenarioTableProps {
  metrics: { scenarios: StaffingScenario[] };
}

export default function StaffingScenarioTable({ metrics }: StaffingScenarioTableProps) {
  const scenarios = metrics.scenarios;
  const recommended = scenarios.find((s) => s.highlight);
  return (
    <div className="bg-surface rounded-xl border border-border overflow-hidden">
      <div className="px-4 py-3 border-b border-border-subtle">
        <p className="text-xs font-semibold text-text-muted">Staffing Scenarios vs Service Level Impact — Dec 8–15</p>
        <p className="text-[10px] text-text-subtle mt-0.5">Source: Workforce Management forecasting · Budget System · BPO capacity feed</p>
      </div>
      <table className="w-full text-xs">
        <thead>
          <tr className="bg-surface-2">
            <th className="text-left px-4 py-2.5 font-semibold text-text-muted text-[10px] uppercase tracking-wider">Scenario</th>
            <th className="text-center px-3 py-2.5 font-semibold text-text-muted text-[10px] uppercase tracking-wider">Service Level</th>
            <th className="text-center px-3 py-2.5 font-semibold text-text-muted text-[10px] uppercase tracking-wider">Cost</th>
            <th className="text-left px-4 py-2.5 font-semibold text-text-muted text-[10px] uppercase tracking-wider">Q4 Budget</th>
          </tr>
        </thead>
        <tbody>
          {scenarios.map((s) => (
            <tr key={s.label} className={`border-t border-border-subtle ${s.highlight ? 'bg-brand/[0.04]' : 'hover:bg-surface-2/60'} transition-colors`}>
              <td className="px-4 py-3">
                <div className={`font-semibold ${s.highlight ? 'text-brand' : 'text-text'}`}>
                  {s.label}
                  {s.highlight ? <span className="ml-2 text-[9px] font-bold uppercase tracking-wide bg-brand/10 text-brand rounded px-1.5 py-0.5">Recommended</span> : null}
                </div>
                <div className="text-[10px] text-text-muted mt-0.5">{s.notes}</div>
              </td>
              <td className={`px-3 py-3 text-center font-bold text-sm ${slColor(s.serviceLevel)}`}>{s.serviceLevel}</td>
              <td className="px-3 py-3 text-center font-medium text-text-muted">{s.cost}</td>
              <td className="px-4 py-3 min-w-[120px]">{budgetBar(s.budget_impact)}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <div className="px-4 py-2.5 border-t border-border-subtle bg-brand/[0.04]">
        <p className="text-[10px] text-brand font-semibold">→ The hybrid (9 OT + 12 BPO + deflection) holds {recommended?.serviceLevel} at a cost of {recommended?.cost} and preserves budget headroom for unplanned batches.</p>
      </div>
    </div>
  );
}
