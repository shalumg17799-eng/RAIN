import MaximizablePanel, { MaximizeButton } from '../common/MaximizablePanel';

/** One row of the affected-member segment breakdown. */
export interface SegmentBreakdownRow {
  age_band: string;
  channel: string;
  product_tenure: string;
  count: number;
  churn_risk_score: number;
}

export interface SegmentBreakdownTableProps {
  /** The turn's table spec: its title and rows. */
  data: { title: string; data: SegmentBreakdownRow[] };
}

/**
 * Props: { data } — the table spec (title, columns, rows) from the persona's
 * `turn_2_segmentation` turn; the manifest passes its client's own.
 */
export default function SegmentBreakdownTable({ data }: SegmentBreakdownTableProps) {
  const tableData = data;
  return (
    <MaximizablePanel className="p-5" shell="bg-surface rounded-xl border border-border-subtle" label="Segment breakdown">
      <div className="flex items-start justify-between gap-3 mb-1">
        <h3 className="text-sm font-semibold text-text">{tableData.title}</h3>
        <MaximizeButton />
      </div>
      <p className="text-xs text-text-subtle mb-4">First-time mortgage applicants stalled at Step 4</p>
      <div className="overflow-x-auto">
        <table className="w-full text-xs">
          <thead>
            <tr className="border-b border-border-subtle">
              <th className="text-left py-2.5 px-3 font-semibold text-text-muted uppercase tracking-wider text-[10px]">Age Band</th>
              <th className="text-left py-2.5 px-3 font-semibold text-text-muted uppercase tracking-wider text-[10px]">Channel</th>
              <th className="text-left py-2.5 px-3 font-semibold text-text-muted uppercase tracking-wider text-[10px]">Tenure</th>
              <th className="text-right py-2.5 px-3 font-semibold text-text-muted uppercase tracking-wider text-[10px]">Count</th>
              <th className="text-right py-2.5 px-3 font-semibold text-text-muted uppercase tracking-wider text-[10px]">Churn Risk</th>
            </tr>
          </thead>
          <tbody>
            {tableData.data.map((row, idx) => (
              <tr key={idx} className="border-b border-border-subtle hover:bg-surface-2/50 transition-colors">
                <td className="py-3 px-3 text-text font-medium">{row.age_band}</td>
                <td className="py-3 px-3 text-text-muted">{row.channel}</td>
                <td className="py-3 px-3 text-text-muted">{row.product_tenure}</td>
                <td className="py-3 px-3 text-right font-semibold text-text">{row.count}</td>
                <td className="py-3 px-3 text-right">
                  <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-semibold ${
                    row.churn_risk_score >= 0.65 ? 'bg-critical-50 text-critical-800' :
                    row.churn_risk_score >= 0.6 ? 'bg-warning-50 text-warning-800' :
                    'bg-success-50 text-success-800'
                  }`}>
                    {Math.round(row.churn_risk_score * 100)}%
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="mt-3 pt-3 border-t border-border-subtle flex items-center justify-between text-[11px] text-text-subtle">
        <span>Total affected: <span className="font-semibold text-text-muted">847 members</span></span>
        <span>61% existing members</span>
      </div>
    </MaximizablePanel>
  );
}
