/**
 * MicroAgentTable — the five charge-type agents working this cycle.
 *
 * A different fleet from the admin's four pipeline agents, deliberately kept
 * separate (spec §17): these are cut by *what* they inspect, the admin's by
 * *what they do*. Collapsing them into one model would lose the fact that Tax
 * runs the lowest confidence of the five at 79% — which is the operator-side
 * evidence for the admin-side decision to weight the next retrain toward
 * tax-rule detection.
 */
import { Activity } from 'lucide-react';
import IllustrativeChip from './IllustrativeChip';
import MaximizablePanel, { MaximizeButton } from '@/components/common/MaximizablePanel';

/** One charge-type agent's row. */
export interface MicroAgent {
  id: string;
  agent: string;
  coverage: string;
  accuracy: string;
  avgConfidence: string;
  processingTime: string;
  status: string;
}

export interface MicroAgentTableProps {
  agents?: MicroAgent[];
}

const STATUS_STYLE: Record<string, string> = {
  healthy: 'bg-success-50 text-success-800 border-success-200',
  warning: 'bg-warning-50 text-warning-800 border-warning-200',
  critical: 'bg-critical-50 text-critical-800 border-critical-200',
};

export default function MicroAgentTable({ agents = [] }: MicroAgentTableProps) {
  if (!agents.length) return null;

  return (
    <MaximizablePanel className="p-4 sm:p-5" label="Micro-agent performance">
      <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
        <h3 className="inline-flex items-center gap-1.5 text-[13px] font-bold text-text tracking-tight">
          <Activity className="w-4 h-4 text-brand" /> Micro-Agent Performance
        </h3>
        <div className="flex items-center gap-2">
          <span className="text-[10.5px] text-text-subtle">All agents active · current cycle</span>
          <span className="flex items-center gap-2"><IllustrativeChip /><MaximizeButton /></span>
        </div>
      </div>

      <div className="overflow-x-auto scrollbar-sleek">
        <table className="w-full min-w-[560px]">
          <thead>
            <tr className="border-b border-border-subtle">
              {['Agent', 'Coverage', 'Accuracy', 'Avg Confidence', 'Processing Time', 'Status'].map((h, i) => (
                <th
                  key={h}
                  className={`py-2 px-3 text-[10px] font-semibold uppercase tracking-wider text-text-subtle ${
                    i === 0 ? 'text-left' : i === 5 ? 'text-right' : 'text-center'
                  }`}
                >
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {agents.map((a) => (
              <tr key={a.id} className="border-b border-border-subtle last:border-0 hover:bg-surface-2/40 transition-colors">
                <td className="py-2.5 px-3 text-[12px] font-medium text-text">{a.agent}</td>
                <td className="py-2.5 px-3 text-[11.5px] text-text-muted text-center tabular-nums">{a.coverage}</td>
                <td className="py-2.5 px-3 text-[11.5px] font-semibold text-text text-center tabular-nums">{a.accuracy}</td>
                <td className="py-2.5 px-3 text-[11.5px] text-text-muted text-center tabular-nums">{a.avgConfidence}</td>
                <td className="py-2.5 px-3 text-[11.5px] text-text-muted text-center tabular-nums">{a.processingTime}</td>
                <td className="py-2.5 px-3 text-right">
                  <span className={`inline-block rounded-full border px-2 py-0.5 text-[10px] font-bold capitalize ${STATUS_STYLE[a.status] || ''}`}>
                    {a.status}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <p className="text-[10.5px] text-text-subtle mt-3 leading-relaxed">
        The Tax agent runs 89.5% accuracy at 79% average confidence — the weakest of the five, and the
        reason Tax Rule Change is the second-largest root cause this cycle.
      </p>
    </MaximizablePanel>
  );
}
