import { AlertTriangle } from 'lucide-react';

export interface EscalationRateTileProps {
  escalation?: { rate_pct_24h?: number; target_pct?: number; events_24h?: number } | null;
}

export default function EscalationRateTile({ escalation }: EscalationRateTileProps) {
  const rate = escalation?.rate_pct_24h ?? 0;
  const target = escalation?.target_pct ?? 5;
  const events = escalation?.events_24h ?? 0;
  const overTarget = rate > target;
  const ringColor = overTarget ? 'var(--color-critical)' : 'var(--color-success)';
  const pct = Math.max(0, Math.min(1, rate / 10)); // visualize against 10% ceiling

  const W = 92, H = 92, cx = W / 2, cy = H / 2, r = 36;
  const c = 2 * Math.PI * r;
  const dash = pct * c;

  return (
    <div className="rounded-xl bg-surface border border-border-subtle p-4 shadow-[0_1px_3px_rgba(0,0,0,0.04)]">
      <div className="flex items-start justify-between mb-2">
        <div className="flex items-center gap-1.5">
          <AlertTriangle className="w-3.5 h-3.5 text-text-subtle" />
          <div className="text-[9px] uppercase tracking-wider font-bold text-text-subtle">Escalation Rate · 24h</div>
        </div>
        <span className={`text-[9px] uppercase font-bold px-1.5 py-0.5 rounded ${overTarget ? 'text-critical-800 bg-critical-50' : 'text-success-800 bg-success-50'}`}>
          {overTarget ? 'Over target' : 'Within target'}
        </span>
      </div>

      <div className="flex items-center gap-3">
        <div className="relative" style={{ width: W, height: H }}>
          <svg width={W} height={H} className="-rotate-90">
            <circle cx={cx} cy={cy} r={r} fill="none" stroke="var(--color-border)" strokeWidth={7} />
            <circle
              cx={cx} cy={cy} r={r} fill="none" stroke={ringColor} strokeWidth={7}
              strokeDasharray={`${dash} ${c}`}
              strokeLinecap="round"
            />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span className="text-lg font-bold text-text tabular-nums leading-none">{rate.toFixed(1)}%</span>
            <span className="text-[8px] text-text-subtle mt-0.5">target {target}%</span>
          </div>
        </div>
        <div className="flex-1">
          <p className="text-[11px] font-medium text-text-muted">{events} auto-escalations</p>
          <p className="text-[10px] text-text-muted mt-0.5">in last 24 hours, all routed to a human reviewer</p>
        </div>
      </div>
    </div>
  );
}
