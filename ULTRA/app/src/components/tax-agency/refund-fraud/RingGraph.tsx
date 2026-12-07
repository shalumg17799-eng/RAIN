import { useMemo, useState } from 'react';
import type { KeyboardEvent } from 'react';
import { ShieldAlert } from 'lucide-react';
import { Canvas } from '@/components/tax-agency/campaign-stages/stageBits';
import { Pill, PrimaryButton } from '@/components/tax-agency/shared/taxAgencyUi';
import { GroupLabel, Masked, SystemChip } from '@/components/tax-agency/warehouse/warehouseBits';
import { reach, useWarehouseState } from '@/components/tax-agency/warehouse/warehouseState';
import { askOrDo } from '@/components/tax-agency/warehouse/handoff';
import { F_CHIPS, RING } from '@/data/md-comptroller/_shared/warehouse';
import { RING_ACCOUNT_SUFFIXES, RING_CLUSTER, RING_RETURNS, RING_TIMELINE, linkingSignals } from '@/data/md-comptroller/fraud/data';
import type { RingReturn } from '@/data/md-comptroller/fraud/data';

/**
 * F2: the ring. A pre-laid-out network (spec §13: no force physics) — the
 * preparer at the center, the four shared bank accounts around it, each
 * return beside its account, and the two shared devices above and below.
 * Hovering or focusing a return lights its links and names it in the panel.
 * Every identifier is synthetic and masked.
 */

const W = 640;
const H = 380;
const CX = W / 2;
const CY = H / 2;
const BANK_ANGLES = [-135, -45, 45, 135];
const rad = (deg: number) => (deg * Math.PI) / 180;
/** The drawing's own bounds, so the graph fills its column instead of floating in margin. */
const VIEW = { x: 78, y: 6, w: 484, h: 368 };

const BANKS = BANK_ANGLES.map((a, i) => ({
  id: i,
  label: `Acct ••${RING_ACCOUNT_SUFFIXES[i]}`,
  x: CX + 175 * Math.cos(rad(a)),
  y: CY + 112 * Math.sin(rad(a)),
  angle: a,
}));
const DEVICES = [
  { id: 0, label: 'Device A', x: CX, y: 22 },
  { id: 1, label: 'Device B', x: CX, y: H - 22 },
];

/** A return placed on the drawing. */
type PlacedReturn = RingReturn & { x: number; y: number };

function layout(returns: RingReturn[]): PlacedReturn[] {
  const byBank = [0, 1, 2, 3].map((b) => returns.filter((r) => r.bank === b));
  return returns.map((r) => {
    const group = byBank[r.bank];
    const k = group.indexOf(r);
    const spread = 150;
    const bank = BANKS[r.bank];
    const a = bank.angle - spread / 2 + (spread * k) / Math.max(group.length - 1, 1);
    return { ...r, x: bank.x + 74 * Math.cos(rad(a)), y: bank.y + 56 * Math.sin(rad(a)) };
  });
}

const fmt = (n: number) => n.toLocaleString('en-US');

export interface RingGraphProps {
  /** The hold row under the graph; side turns draw the graph alone. */
  showHold?: boolean;
}

export function RingGraph({ showHold = true }: RingGraphProps) {
  const nodes = useMemo(() => layout(RING_RETURNS), []);
  const [active, setActive] = useState<number | null>(null);
  const { fraud } = useWarehouseState();
  const focus = active === null ? null : nodes[active];
  const lit = (r: PlacedReturn) => focus === null || focus.id === r.id;
  // One tab stop for the whole graph; arrow keys step through the returns.
  const onKey = (e: KeyboardEvent<SVGSVGElement>) => {
    const step = ({ ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 } as Record<string, number | undefined>)[e.key];
    if (step) {
      e.preventDefault();
      setActive((a) => (a === null ? 0 : (a + step + nodes.length) % nodes.length));
    } else if (e.key === 'Escape') {
      setActive(null);
    }
  };
  const peak = Math.max(...RING_TIMELINE);

  return (
    <Canvas
      eyebrow="Link analysis"
      title={`Cluster ${RING_CLUSTER} · ${RING.returns} returns · $${fmt(RING.refundsRequested)} requested`}
      illustrative
      illustrativeNote="Synthetic returns; every identifier is masked"
      aside={<SystemChip name="Link analysis" asOf="6:05 AM" />}
    >
      <div className="grid grid-cols-1 gap-3 lg:grid-cols-[1fr_15rem]">
        <div className="min-w-0 overflow-x-auto">
          {/* min-w keeps the hub labels at 11px or more on a phone; the graph scrolls inside the card. */}
          <svg
            viewBox={`${VIEW.x} ${VIEW.y} ${VIEW.w} ${VIEW.h}`}
            className="h-auto max-h-[26rem] w-full min-w-[26rem] rounded-lg outline-none focus-visible:ring-2 focus-visible:ring-brand"
            role="group"
            tabIndex={0}
            onKeyDown={onKey}
            onBlur={() => setActive(null)}
            aria-label={`Network of ${RING.returns} returns linked by ${RING.bankAccounts} bank accounts, ${RING.devices} devices, and ${RING.preparers} preparer. Use the arrow keys to step through the returns.`}
          >
            {/* Preparer links (faint), then device links (dashed), then account links. */}
            {nodes.map((r) => (
              <line key={`p-${r.id}`} x1={CX} y1={CY} x2={r.x} y2={r.y} stroke="var(--color-text-subtle)" strokeOpacity={lit(r) ? 0.18 : 0.05} strokeWidth="0.8" />
            ))}
            {nodes
              .filter((r): r is PlacedReturn & { device: number } => r.device !== null)
              .map((r) => (
                <line key={`d-${r.id}`} x1={DEVICES[r.device].x} y1={DEVICES[r.device].y} x2={r.x} y2={r.y} stroke="var(--color-info)" strokeOpacity={lit(r) ? 0.45 : 0.08} strokeDasharray="3 3" strokeWidth="1" />
              ))}
            {nodes.map((r) => (
              <line key={`b-${r.id}`} x1={BANKS[r.bank].x} y1={BANKS[r.bank].y} x2={r.x} y2={r.y} stroke="var(--color-critical)" strokeOpacity={lit(r) ? 0.55 : 0.1} strokeWidth="1.2" />
            ))}

            {/* Hubs. */}
            <g>
              <rect x={CX - 56} y={CY - 16} width="112" height="32" rx="9" fill="var(--color-text)" />
              <text x={CX} y={CY + 5} textAnchor="middle" fontSize="13" fontWeight="600" fill="var(--color-surface)">Preparer P-••07</text>
            </g>
            {BANKS.map((b) => (
              <g key={b.id}>
                <rect x={b.x - 42} y={b.y - 14} width="84" height="28" rx="8" fill="var(--color-critical)" />
                <text x={b.x} y={b.y + 5} textAnchor="middle" fontSize="13" fontWeight="600" fill="var(--color-surface)">{b.label}</text>
              </g>
            ))}
            {DEVICES.map((d) => (
              <g key={d.id}>
                <rect x={d.x - 40} y={d.y - 13} width="80" height="26" rx="8" fill="var(--color-info)" />
                <text x={d.x} y={d.y + 5} textAnchor="middle" fontSize="13" fontWeight="600" fill="var(--color-surface)">{d.label}</text>
              </g>
            ))}

            {/* Returns. Tax Connect in brand teal, legacy-era accounts in amber. */}
            {nodes.map((r, i) => (
              <circle
                key={r.id}
                cx={r.x}
                cy={r.y}
                r={focus?.id === r.id ? 10 : 7.5}
                fill={r.path === 'legacy' ? 'var(--color-accent)' : 'var(--color-brand)'}
                fillOpacity={lit(r) ? 1 : 0.25}
                stroke={focus?.id === r.id ? 'var(--color-text)' : r.newAddress ? 'var(--color-surface)' : 'var(--color-text)'}
                strokeWidth={focus?.id === r.id ? 3 : 1.5}
                strokeDasharray={r.newAddress ? undefined : '2 2'}
                className="cursor-pointer"
                onMouseEnter={() => setActive(i)}
                onMouseLeave={() => setActive(null)}
              />
            ))}
          </svg>
          <div className="mt-1 flex flex-wrap gap-x-4 gap-y-1 text-[11.5px] text-text-muted">
            <span className="inline-flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-full bg-brand" />Filed on Tax Connect · {RING.taxConnect}</span>
            <span className="inline-flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-full bg-accent" />Legacy-era account · {RING.legacy}</span>
            <span className="inline-flex items-center gap-1.5"><span className="h-0.5 w-4 bg-critical" />Shared account</span>
            <span className="inline-flex items-center gap-1.5"><span className="h-0 w-4 border-t border-dashed border-info" />Shared device</span>
            <span className="inline-flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-full border border-dashed border-text bg-brand" />Dashed ring: address with prior Maryland filings</span>
          </div>
        </div>

        <div className="min-w-0 space-y-3">
          <div aria-live="polite" className="min-h-[4.25rem] rounded-xl border border-border-subtle bg-surface-2/50 p-2.5">
            {focus ? (
              <>
                <Masked>{focus.id}</Masked>
                <p className="mt-1 text-[12px] text-text-muted">
                  {focus.path === 'legacy' ? 'Legacy-era account' : 'Tax Connect'} · ${fmt(focus.refund)} · flagged for {focus.flag.toLowerCase()}
                  {focus.newAddress ? ' · address new this year' : ''}
                </p>
              </>
            ) : (
              <p className="text-[12px] text-text-subtle">Hover a return, or focus the graph and use the arrow keys, to see its links.</p>
            )}
          </div>
          <div>
            <GroupLabel>What links them</GroupLabel>
            <ul className="space-y-1.5">
              {linkingSignals().map((s) => (
                <li key={s.id} className="flex items-baseline justify-between gap-2 text-[12px]">
                  <span className="min-w-0 text-text-muted">{s.label}</span>
                  <span className="flex-shrink-0 font-semibold text-text">{s.value}</span>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <GroupLabel>Filed over {RING.days} days</GroupLabel>
            <div className="flex h-10 items-end gap-1" role="img" aria-label={`Returns filed per day: ${RING_TIMELINE.join(', ')}`}>
              {RING_TIMELINE.map((n, i) => (
                <div key={i} title={`Day ${i + 1}: ${n}`} className="flex-1 rounded-t-sm bg-critical/60" style={{ height: `${(n / peak) * 100}%` }} />
              ))}
            </div>
          </div>
        </div>
      </div>

      {showHold && (
        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-border-subtle pt-3">
          <p className="text-[12.5px] text-text-muted">No single return breaks a rule, which is why one-at-a-time review would have cleared them.</p>
          {fraud.held ? (
            <Pill tone="warning">
              <ShieldAlert className="h-3 w-3" aria-hidden="true" />
              {RING.returns} refunds held
            </Pill>
          ) : (
            <PrimaryButton onClick={() => askOrDo(F_CHIPS.hold, () => reach('fraud', 'held'))}>Hold these {RING.returns} refunds</PrimaryButton>
          )}
        </div>
      )}
    </Canvas>
  );
}
