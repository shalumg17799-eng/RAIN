import MaximizablePanel, { MaximizeButton } from '../common/MaximizablePanel';

/** One journey of the friction fixture. */
export interface JourneyFrictionRow {
  name: string;
  drop_off_rate: number;
  avg_csat: number;
  friction_step: string;
  channel_switches: number;
  trend: string;
}

export interface JourneyFrictionTableProps {
  frictionData: { journeys: JourneyFrictionRow[] };
}

const trendColors: Record<string, string> = {
  worsening: 'text-critical-800 bg-critical-50',
  stable: 'text-warning-800 bg-warning-50',
  improving: 'text-success-800 bg-success-50',
};

/** Props: { frictionData } — the fixture this chart/table draws, passed by its container. */
export default function JourneyFrictionTable({ frictionData }: JourneyFrictionTableProps) {
  const journeys = [...frictionData.journeys].sort((a, b) => b.drop_off_rate - a.drop_off_rate);

  return (
    <MaximizablePanel className="p-4" shell="bg-surface rounded-xl border border-border-subtle" label="Journey friction">
      <div className="flex items-start justify-between gap-3 mb-1">
        <h3 className="text-sm font-bold text-text">Journey Friction Breakdown</h3>
        <MaximizeButton />
      </div>
      <p className="text-[11px] text-text-subtle mb-3">All active journeys ranked by drop-off rate</p>
      <div className="overflow-x-auto">
        <table className="w-full text-xs">
          <thead>
            <tr className="border-b border-border-subtle">
              <th className="text-left py-2 pr-2 font-semibold text-text-muted">Journey</th>
              <th className="text-right py-2 px-2 font-semibold text-text-muted">Drop-off</th>
              <th className="text-right py-2 px-2 font-semibold text-text-muted">CSAT</th>
              <th className="text-right py-2 px-2 font-semibold text-text-muted">Switches</th>
              <th className="text-right py-2 pl-2 font-semibold text-text-muted">Trend</th>
            </tr>
          </thead>
          <tbody>
            {journeys.map((j) => (
              <tr key={j.name} className="border-b border-border-subtle last:border-0">
                <td className="py-2 pr-2">
                  <div className="font-medium text-text">{j.name}</div>
                  <div className="text-[10px] text-text-subtle mt-0.5">Friction: {j.friction_step}</div>
                </td>
                <td className={`text-right py-2 px-2 font-bold ${j.drop_off_rate > 40 ? 'text-critical-600' : 'text-text-muted'}`}>
                  {j.drop_off_rate}%
                </td>
                <td className={`text-right py-2 px-2 font-medium ${j.avg_csat < 3.0 ? 'text-critical-600' : 'text-text-muted'}`}>
                  {j.avg_csat}
                </td>
                <td className="text-right py-2 px-2 text-text-muted">{j.channel_switches}</td>
                <td className="text-right py-2 pl-2">
                  <span className={`inline-block px-1.5 py-0.5 rounded text-[10px] font-semibold ${trendColors[j.trend] || 'text-text-muted bg-surface-2'}`}>
                    {j.trend}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </MaximizablePanel>
  );
}
