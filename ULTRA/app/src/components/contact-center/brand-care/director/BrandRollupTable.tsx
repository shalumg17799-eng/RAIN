
// Map the brand-selector ids to the brand names used in the roll-up data.
const BRAND_NAME: Record<string, string> = {
  bluehost: 'Bluehost',
  network_solutions: 'Network Solutions',
  web_com: 'Web.com',
  hostgator: 'HostGator',
  crazy_domains: 'Crazy Domains',
};

const slColor = (sl: string) => {
  const v = parseInt(sl);
  if (v >= 80) return 'text-success-600';
  if (v >= 72) return 'text-warning-600';
  return 'text-critical-600';
};

const statusStyle: Record<string, { dot: string; label: string; text: string }> = {
  critical: { dot: 'bg-critical-500', label: 'Critical', text: 'text-critical-600' },
  warning: { dot: 'bg-warning-500', label: 'Warning', text: 'text-warning-600' },
  healthy: { dot: 'bg-success-500', label: 'Healthy', text: 'text-success-600' },
};

// `brand` is the header's brand filter ('all' = the cross-brand roll-up), passed
// in by the persona's container.
export interface BrandRollupRow {
  brand: string;
  serviceLevel: string;
  agents: number;
  status: string;
  note: string;
}

export interface BrandRollupTableProps {
  metrics: { brandRollup: BrandRollupRow[] };
  /** The header's brand filter; 'all' = the cross-brand roll-up. */
  brand?: string;
}

export default function BrandRollupTable({ metrics, brand = 'all' }: BrandRollupTableProps) {
  const rows = metrics.brandRollup;
  const focusName = BRAND_NAME[brand] || null; // null = cross-brand roll-up
  return (
    <div className="bg-surface rounded-xl border border-border overflow-hidden">
      <div className="px-4 py-3 border-b border-border-subtle">
        <p className="text-xs font-semibold text-text-muted">
          Service Level by Brand — {focusName ? `${focusName} (focused)` : 'Cross-Brand Roll-up'}
        </p>
        <p className="text-[10px] text-text-subtle mt-0.5">Source: Genesys Cloud (brand roll-ups) · Workforce Management</p>
      </div>
      <table className="w-full text-xs">
        <thead>
          <tr className="bg-surface-2">
            <th className="text-left px-4 py-2.5 font-semibold text-text-muted text-[10px] uppercase tracking-wider">Brand</th>
            <th className="text-center px-3 py-2.5 font-semibold text-text-muted text-[10px] uppercase tracking-wider">Service Level</th>
            <th className="text-center px-3 py-2.5 font-semibold text-text-muted text-[10px] uppercase tracking-wider">Agents</th>
            <th className="text-left px-4 py-2.5 font-semibold text-text-muted text-[10px] uppercase tracking-wider">Status</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => {
            const s = statusStyle[r.status] || statusStyle.healthy;
            const dimmed = focusName && r.brand !== focusName;
            return (
              <tr key={r.brand} className={`border-t border-border-subtle transition-colors ${dimmed ? 'opacity-35' : r.status === 'critical' ? 'bg-critical-500/[0.03]' : 'hover:bg-surface-2/60'} ${focusName && r.brand === focusName ? 'bg-brand/[0.05]' : ''}`}>
                <td className="px-4 py-3">
                  <div className="font-semibold text-text">{r.brand}</div>
                  <div className="text-[10px] text-text-muted mt-0.5">{r.note}</div>
                </td>
                <td className={`px-3 py-3 text-center font-bold text-sm ${slColor(r.serviceLevel)}`}>{r.serviceLevel}</td>
                <td className="px-3 py-3 text-center font-medium text-text-muted tabular-nums">{r.agents}</td>
                <td className="px-4 py-3">
                  <span className="inline-flex items-center gap-1.5">
                    <span className={`w-1.5 h-1.5 rounded-full ${s.dot}`} />
                    <span className={`text-[11px] font-semibold ${s.text}`}>{s.label}</span>
                  </span>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
      <div className="px-4 py-2.5 border-t border-border-subtle bg-critical-500/[0.04]">
        <p className="text-[10px] text-critical-600 font-semibold">
          → Two brands critical at once — first dual-brand degradation in 90 days. Aggregate service level 66% (target 80%).
        </p>
      </div>
    </div>
  );
}
