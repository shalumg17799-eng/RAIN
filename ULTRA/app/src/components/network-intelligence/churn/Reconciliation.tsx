import { CircleAlert, Download } from 'lucide-react';
import { BASE, RECON, num } from '@/data/lyte-fiber/_shared/constants';
import { LINEAGE } from '@/data/lyte-fiber/_shared/datasets';
import LineageTrail from '@/components/network-intelligence/shared/LineageTrail';
import { GroupLabel, CardShell, Pill } from '@/components/network-intelligence/shared/kit';

/**
 * Step 4, "Can I trust this number?": the waterfall from 112 Salesforce
 * disconnect orders to 103 reconciled churn events (minus the 9 in-footprint
 * moves; the 4 pending and 2 duplicates shown as open items), the lineage
 * trail with each source's refresh and the data contract version, and the
 * data steward queue.
 *
 * `view: 'lineage'` is the side turn "Show the lineage for the churn KPI";
 * `view: 'export'` is "Export the reconciliation".
 */
export interface ReconciliationProps {
  points?: string[];
  view?: 'waterfall' | 'lineage' | 'export';
}

export function Waterfall() {
  const max = RECON.salesforceOrders;
  const steps = [
    { label: 'Salesforce disconnect orders', value: RECON.salesforceOrders, from: 0, to: RECON.salesforceOrders, kind: 'total' as const },
    { label: 'In-footprint moves (same household)', value: -RECON.moves, from: RECON.reconciled, to: RECON.salesforceOrders, kind: 'minus' as const },
    { label: 'Reconciled churn events', value: RECON.reconciled, from: 0, to: RECON.reconciled, kind: 'result' as const },
    { label: 'of which pending in billing', value: RECON.pending, from: RECON.reconciled - RECON.pending, to: RECON.reconciled, kind: 'open' as const },
    { label: 'of which duplicate addresses', value: RECON.duplicates, from: RECON.reconciled - RECON.pending - RECON.duplicates, to: RECON.reconciled - RECON.pending, kind: 'open' as const },
  ];
  const W = 560;
  const rowH = 30;
  const x = (v: number) => 210 + (v / max) * (W - 260);
  return (
    <figure>
      <svg viewBox={`0 0 ${W} ${steps.length * rowH + 8}`} className="h-auto w-full" role="img" aria-label={`Waterfall: ${RECON.salesforceOrders} Salesforce disconnect orders, minus ${RECON.moves} in-footprint moves, equals ${RECON.reconciled} reconciled churn events, of which ${RECON.pending} are pending in billing and ${RECON.duplicates} are duplicate addresses, both open items.`}>
        {steps.map((s, i) => {
          const y = i * rowH + 4;
          const fill = s.kind === 'minus' || s.kind === 'open' ? 'var(--color-warning)' : s.kind === 'result' ? 'var(--color-brand)' : 'var(--color-chart-6)';
          const open = s.kind === 'open';
          return (
            <g key={s.label}>
              <text x={open ? 12 : 0} y={y + 17} fontSize="11.5" fill={open ? 'var(--color-text-muted)' : 'var(--color-text)'}>{s.label}</text>
              <rect x={x(s.from)} y={y + 4} width={Math.max(2, x(s.to) - x(s.from))} height={rowH - 10} rx="3" fill={fill} fillOpacity={open ? 0.15 : s.kind === 'minus' ? 0.85 : 1} stroke={open ? fill : undefined} strokeDasharray={open ? '3 2' : undefined} />
              <text x={x(s.to) + 6} y={y + 17} fontSize="12" fontWeight="700" fill="var(--color-text)">
                {s.kind === 'minus' ? `−${Math.abs(s.value)}` : open ? `${s.value} open` : s.value}
              </text>
            </g>
          );
        })}
      </svg>
    </figure>
  );
}

function Bridge() {
  const rows = [
    { label: 'Salesforce disconnect orders', value: RECON.salesforceOrders, note: RECON.month },
    { label: 'Billing stopped accounts', value: RECON.billingStops, note: `Gap of ${RECON.gap}` },
    { label: 'In-footprint moves', value: RECON.moves, note: 'Same household: not churn' },
    { label: 'Pending in billing', value: RECON.pending, note: 'Open item' },
    { label: 'Duplicate service addresses', value: RECON.duplicates, note: 'Unit-number mismatch' },
  ];
  return (
    <ul className="divide-y divide-border-subtle rounded-xl border border-border-subtle">
      {rows.map((r) => (
        <li key={r.label} className="flex items-center justify-between gap-3 px-3 py-1.5 text-[12.5px]">
          <span className="text-text">{r.label}</span>
          <span className="flex items-center gap-2">
            <span className="hidden text-[11.5px] text-text-subtle sm:inline">{r.note}</span>
            <span className="w-8 text-right font-semibold tabular-nums text-text">{r.value}</span>
          </span>
        </li>
      ))}
    </ul>
  );
}

function StewardQueue() {
  return (
    <span className="inline-flex items-center gap-1 rounded-full border border-warning/35 bg-warning-subtle px-2.5 py-0.5 text-[11.5px] font-semibold text-warning-700">
      <CircleAlert className="h-3 w-3" aria-hidden="true" />
      Data steward queue: {RECON.duplicates} duplicates
    </span>
  );
}

export default function Reconciliation({ points, view = 'waterfall' }: ReconciliationProps) {
  const lineage = LINEAGE.churn;
  if (view === 'lineage') {
    return (
      <CardShell eyebrow="Lineage · churn KPI" title="Where the churn figure comes from" points={points}>
        <LineageTrail sources={lineage.sources} contractVersion={lineage.contractVersion} openItems={lineage.openItems} title="Lineage trail" />
        <p className="mt-2 text-[12px] text-text-muted">Joined on the household key, so a move inside the footprint is not churn.</p>
      </CardShell>
    );
  }
  if (view === 'export') {
    return (
      <CardShell eyebrow="Reconciliation pack" title={`${RECON.month} churn: ${RECON.reconciledPct}%, reconciled`} points={points}>
        <ul className="space-y-1 text-[12.5px] text-text-muted">
          <li>• The reported figure: {RECON.reconciled} of {num(BASE.activeSubs)}, {RECON.reconciledPct}%</li>
          <li>• The bridge from {RECON.salesforceOrders} Salesforce orders to {RECON.reconciled} reconciled events</li>
          <li>• The lineage trail and {lineage.contractVersion}</li>
          <li>• Open items: {lineage.openItems.join('; ')}</li>
        </ul>
        <p className="mt-3 inline-flex items-center gap-1.5 rounded-lg border border-border bg-surface-2 px-2.5 py-1 text-[12px] font-semibold text-text-muted">
          <Download className="h-3.5 w-3.5" aria-hidden="true" />
          Prepared as PDF and CSV for the COO pack (not downloadable in this demo)
        </p>
      </CardShell>
    );
  }
  return (
    <CardShell
      eyebrow="Friction observability · reconciliation"
      title={`${RECON.month} churn: ${RECON.unreconciledPct}% unreconciled → ${RECON.reconciledPct}% reconciled`}
      points={points}
      aside={<Pill tone="good">Report {RECON.reconciledPct}%</Pill>}
    >
      <div className="grid gap-4 lg:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)]">
        <section>
          <GroupLabel>Reconciliation waterfall</GroupLabel>
          <Waterfall />
          <p className="mt-1 text-[12px] text-text-muted">
            {RECON.reconciled} of {num(BASE.activeSubs)} = {RECON.reconciledPct}%.
          </p>
        </section>
        <section>
          <GroupLabel>Why Salesforce and billing differ by {RECON.gap}</GroupLabel>
          <Bridge />
          <div className="mt-2">
            <StewardQueue />
          </div>
        </section>
      </div>
      <div className="mt-4">
        <LineageTrail sources={lineage.sources} contractVersion={lineage.contractVersion} openItems={lineage.openItems} title="Lineage trail" />
      </div>
    </CardShell>
  );
}
