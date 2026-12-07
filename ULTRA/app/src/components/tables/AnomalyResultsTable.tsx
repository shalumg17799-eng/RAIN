import MaximizablePanel, { MaximizeButton } from '../common/MaximizablePanel';

/** One row of the cross-system anomaly scan. */
export interface AnomalyResultRow {
  source: string;
  anomaly: string;
  risk_score: number;
  status: string;
  members_affected: number;
}

export interface AnomalyResultsTableProps {
  /** The turn's table spec: its title and rows. */
  data: { title: string; data: AnomalyResultRow[] };
}

/**
 * Props: { data } — the table spec (title, columns, rows) from the persona's
 * `turn_5_anomaly_detection` turn; the manifest passes its client's own.
 */
export default function AnomalyResultsTable({ data }: AnomalyResultsTableProps) {
  const tableData = data;
  return (
    <MaximizablePanel className="p-5" shell="bg-surface rounded-xl border border-border-subtle" label="Anomaly results">
      <div className="flex items-start justify-between gap-3 mb-1">
        <h3 className="text-sm font-semibold text-text">{tableData.title}</h3>
        <MaximizeButton />
      </div>
      <p className="text-xs text-text-subtle mb-4">Predictive AI + Agentic Data Platform</p>
      <div className="overflow-x-auto">
        <table className="w-full text-xs">
          <thead>
            <tr className="border-b border-border-subtle">
              <th className="text-left py-2.5 px-3 font-semibold text-text-muted uppercase tracking-wider text-[10px]">Source</th>
              <th className="text-left py-2.5 px-3 font-semibold text-text-muted uppercase tracking-wider text-[10px]">Anomaly</th>
              <th className="text-center py-2.5 px-2 font-semibold text-text-muted uppercase tracking-wider text-[10px]">Risk</th>
              <th className="text-center py-2.5 px-2 font-semibold text-text-muted uppercase tracking-wider text-[10px]">Status</th>
              <th className="text-right py-2.5 px-2 font-semibold text-text-muted uppercase tracking-wider text-[10px]">Members</th>
            </tr>
          </thead>
          <tbody>
            {tableData.data.map((row, idx) => (
              <tr key={idx} className="border-b border-border-subtle hover:bg-surface-2/50 transition-colors">
                <td className="py-3 px-3 text-[11px]">
                  <span className="font-semibold text-brand">{row.source}</span>
                </td>
                <td className="py-3 px-3 text-text-muted text-[11px] max-w-[200px]">{row.anomaly}</td>
                <td className="py-3 px-2 text-center">
                  <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-semibold ${
                    row.risk_score >= 90 ? 'bg-critical-50 text-critical-800' :
                    row.risk_score >= 75 ? 'bg-warning-50 text-warning-800' :
                    'bg-warning-50 text-warning-800'
                  }`}>
                    {row.risk_score}
                  </span>
                </td>
                <td className="py-3 px-2 text-center">
                  <span className={`text-[10px] font-medium px-1.5 py-0.5 rounded ${
                    row.status.includes('Escalated') || row.status.includes('SAR') ? 'bg-critical-50 text-critical-800' :
                    row.status.includes('investigation') ? 'bg-warning-50 text-warning-800' :
                    row.status.includes('JIRA') ? 'bg-info-50 text-info-800' :
                    'bg-surface-2 text-text-muted'
                  }`}>
                    {row.status}
                  </span>
                </td>
                <td className="py-3 px-2 text-right font-semibold text-text">{row.members_affected.toLocaleString()}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="mt-3 pt-3 border-t border-border-subtle flex items-center gap-2">
        <span className="w-2 h-2 rounded-full bg-critical-500 animate-pulse" />
        <span className="text-[10px] text-text-subtle">Live monitoring active across all connected systems</span>
      </div>
    </MaximizablePanel>
  );
}
