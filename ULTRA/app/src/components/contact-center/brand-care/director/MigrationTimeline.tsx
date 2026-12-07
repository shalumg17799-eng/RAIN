import { CheckCircle2, AlertTriangle, Clock, Circle } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';

const statusMeta: Record<string, { icon: LucideIcon; color: string; bar: string }> = {
  complete: { icon: CheckCircle2, color: 'text-success-500', bar: 'bg-success-400' },
  behind: { icon: AlertTriangle, color: 'text-critical-500', bar: 'bg-critical-400' },
  at_risk: { icon: AlertTriangle, color: 'text-warning-500', bar: 'bg-warning-400' },
  pending: { icon: Circle, color: 'text-text-subtle', bar: 'bg-text-subtle' },
};

export interface MigrationPhase {
  phase: string;
  progress: number;
  /** 'complete', 'behind', 'at_risk' or 'pending'. */
  status: string;
  window: string;
}

export interface MigrationTimelineProps {
  metrics: { migrationPhases: MigrationPhase[]; licenseWindow: string };
}

export default function MigrationTimeline({ metrics }: MigrationTimelineProps) {
  const phases = metrics.migrationPhases;
  return (
    <div className="bg-surface rounded-xl border border-border overflow-hidden">
      <div className="px-4 py-3 border-b border-border-subtle flex items-center justify-between">
        <div>
          <p className="text-xs font-semibold text-text-muted">Network Solutions Consolidation — Cutover Timeline</p>
          <p className="text-[10px] text-text-subtle mt-0.5">Source: Migration PMO · SI Partner status reports</p>
        </div>
        <span className="inline-flex items-center gap-1.5 text-[10px] font-semibold text-critical-600 bg-critical-500/10 rounded-full px-2 py-1">
          <Clock className="w-3 h-3" /> {metrics.licenseWindow}
        </span>
      </div>
      <div className="p-4 space-y-3">
        {phases.map((p) => {
          const m = statusMeta[p.status] || statusMeta.pending;
          const Icon = m.icon;
          return (
            <div key={p.phase} className="flex items-start gap-3">
              <Icon className={`w-4 h-4 mt-0.5 flex-shrink-0 ${m.color}`} />
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-text">{p.phase}</span>
                  <span className="text-[10px] tabular-nums text-text-muted">{p.progress}%</span>
                </div>
                <div className="mt-1 bg-surface-2 rounded-full h-1.5 overflow-hidden">
                  <div className={`h-full rounded-full ${m.bar}`} style={{ width: `${p.progress}%` }} />
                </div>
                <p className={`text-[10px] mt-1 ${p.status === 'behind' || p.status === 'at_risk' ? 'text-critical-600 font-medium' : 'text-text-subtle'}`}>{p.window}</p>
              </div>
            </div>
          );
        })}
      </div>
      <div className="px-4 py-2.5 border-t border-border-subtle bg-critical-500/[0.04]">
        <p className="text-[10px] text-critical-600 font-semibold">
          → 11 days behind. Miss the license window and agent migration compresses 12→8 weeks — high risk for handle time and quality.
        </p>
      </div>
    </div>
  );
}
