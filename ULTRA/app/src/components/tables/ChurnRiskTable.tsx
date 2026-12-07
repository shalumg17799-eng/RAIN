import MaximizablePanel, { MaximizeButton } from '../common/MaximizablePanel';

/** One ranked segment of the churn prediction. */
export interface ChurnRiskRow {
  rank: number;
  segment: string;
  /** A percentage label, e.g. '71%'. */
  churn_risk: string;
  driver: string;
  size: number;
  lifetime_value_index: string;
}

export interface ChurnRiskTableProps {
  /** The turn's table spec: its title and rows. */
  data: { title: string; data: ChurnRiskRow[] };
}

/**
 * Props: { data } — the table spec (title, columns, rows) from the persona's
 * `turn_3_predictive` turn; the manifest passes its client's own.
 */
export default function ChurnRiskTable({ data }: ChurnRiskTableProps) {
  const tableData = data;
  return (
    <MaximizablePanel className="p-5" shell="bg-surface rounded-xl border border-border-subtle" label="Churn risk">
      <div className="flex items-start justify-between gap-3 mb-1">
        <h3 className="text-sm font-semibold text-text">{tableData.title}</h3>
        <MaximizeButton />
      </div>
      <p className="text-xs text-text-subtle mb-4">Einstein churn model + behavioral signals</p>
      <div className="overflow-x-auto">
        <table className="w-full text-xs">
          <thead>
            <tr className="border-b border-border-subtle">
              <th className="text-center py-2.5 px-2 font-semibold text-text-muted uppercase tracking-wider text-[10px] w-8">#</th>
              <th className="text-left py-2.5 px-3 font-semibold text-text-muted uppercase tracking-wider text-[10px]">Segment</th>
              <th className="text-center py-2.5 px-2 font-semibold text-text-muted uppercase tracking-wider text-[10px]">Risk</th>
              <th className="text-left py-2.5 px-3 font-semibold text-text-muted uppercase tracking-wider text-[10px]">Driver</th>
              <th className="text-right py-2.5 px-2 font-semibold text-text-muted uppercase tracking-wider text-[10px]">Size</th>
              <th className="text-center py-2.5 px-2 font-semibold text-text-muted uppercase tracking-wider text-[10px]">LTV</th>
            </tr>
          </thead>
          <tbody>
            {tableData.data.map((row, idx) => (
              <tr key={idx} className="border-b border-border-subtle hover:bg-surface-2/50 transition-colors">
                <td className="py-3 px-2 text-center">
                  <span className="w-5 h-5 rounded-full bg-brand text-white text-[10px] font-bold inline-flex items-center justify-center">
                    {row.rank}
                  </span>
                </td>
                <td className="py-3 px-3 text-text font-medium text-[11px]">{row.segment}</td>
                <td className="py-3 px-2 text-center">
                  <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-semibold ${
                    parseInt(row.churn_risk) >= 70 ? 'bg-critical-50 text-critical-800' :
                    parseInt(row.churn_risk) >= 60 ? 'bg-warning-50 text-warning-800' :
                    'bg-warning-50 text-warning-800'
                  }`}>
                    {row.churn_risk}
                  </span>
                </td>
                <td className="py-3 px-3 text-text-muted text-[11px]">{row.driver}</td>
                <td className="py-3 px-2 text-right font-semibold text-text">{row.size.toLocaleString()}</td>
                <td className="py-3 px-2 text-center">
                  <span className={`text-[10px] font-medium px-1.5 py-0.5 rounded ${
                    row.lifetime_value_index === 'Very High' ? 'bg-success-50 text-success-800' :
                    row.lifetime_value_index === 'Moderate' ? 'bg-info-50 text-info-800' :
                    'bg-surface-2 text-text-muted'
                  }`}>
                    {row.lifetime_value_index}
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
