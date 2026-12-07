import MaximizablePanel, { MaximizeButton } from '../common/MaximizablePanel';

/** One anomaly of the overnight scan fixture. */
export interface TransactionAnomaly {
  id: string;
  pattern: string;
  detection_source: string;
  risk_score: number;
  accounts_involved: number;
  total_amount: string;
  status: string;
}

/** The transaction-anomalies fixture this table reads. */
export interface TransactionAnomalyData {
  summary: {
    total_anomalies: number;
    total_accounts_involved: number;
    total_suspicious_amount: string;
    sars_filed: number;
    sars_pending: number;
    scan_timestamp: string;
  };
  anomalies: TransactionAnomaly[];
}

export interface TransactionAnomalyDetailTableProps {
  anomalyData: TransactionAnomalyData;
}

const STATUS_STYLES: Record<string, string> = {
  'SAR filed': 'bg-critical-50 text-critical-800',
  'Under investigation': 'bg-warning-50 text-warning-800',
  'SAR pending': 'bg-warning-50 text-warning-800',
  'Monitoring': 'bg-info-50 text-info-800',
};

function RiskBadge({ score }: { score: number }) {
  const color = score >= 85 ? 'text-critical-600' : score >= 70 ? 'text-warning-600' : 'text-text-muted';
  return <span className={`font-bold ${color}`}>{score}</span>;
}

/** Props: { anomalyData } — the fixture this chart/table draws, passed by its container. */
export default function TransactionAnomalyDetailTable({ anomalyData }: TransactionAnomalyDetailTableProps) {
  const anomalies = [...anomalyData.anomalies].sort((a, b) => b.risk_score - a.risk_score);
  return (
    <MaximizablePanel className="p-4" shell="bg-surface rounded-xl border border-border-subtle" label="Transaction anomalies">
      <div className="flex items-start justify-between gap-3 mb-1">
        <h3 className="text-sm font-bold text-text">Transaction Anomalies — Overnight Scan</h3>
        <MaximizeButton />
      </div>
      <p className="text-[11px] text-text-subtle mb-3">
        {anomalyData.summary.total_anomalies} anomalies | {anomalyData.summary.total_accounts_involved} accounts | {anomalyData.summary.total_suspicious_amount} suspicious
      </p>
      <div className="overflow-x-auto">
        <table className="w-full text-xs">
          <thead>
            <tr className="border-b border-border-subtle">
              <th className="text-left py-2 pr-2 font-semibold text-text-muted">Pattern</th>
              <th className="text-right py-2 px-2 font-semibold text-text-muted">Risk</th>
              <th className="text-right py-2 px-2 font-semibold text-text-muted">Accts</th>
              <th className="text-right py-2 px-2 font-semibold text-text-muted">Amount</th>
              <th className="text-left py-2 pl-2 font-semibold text-text-muted">Status</th>
            </tr>
          </thead>
          <tbody>
            {anomalies.map((a) => (
              <tr key={a.id} className="border-b border-border-subtle last:border-0">
                <td className="py-2 pr-2">
                  <div className="font-medium text-text">{a.pattern}</div>
                  <div className="text-[10px] text-text-subtle mt-0.5">{a.detection_source}</div>
                </td>
                <td className="text-right py-2 px-2">
                  <RiskBadge score={a.risk_score} />
                </td>
                <td className="text-right py-2 px-2 text-text-muted font-medium">{a.accounts_involved}</td>
                <td className="text-right py-2 px-2 text-text font-semibold">{a.total_amount}</td>
                <td className="py-2 pl-2">
                  <span className={`inline-block px-1.5 py-0.5 rounded text-[10px] font-medium ${STATUS_STYLES[a.status] || 'bg-surface-2 text-text-muted'}`}>
                    {a.status}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="mt-3 pt-2 border-t border-border-subtle flex justify-between text-[10px] text-text-subtle">
        <span>SARs filed: {anomalyData.summary.sars_filed} | Pending: {anomalyData.summary.sars_pending}</span>
        <span>Scan: {new Date(anomalyData.summary.scan_timestamp).toLocaleDateString()}</span>
      </div>
    </MaximizablePanel>
  );
}
