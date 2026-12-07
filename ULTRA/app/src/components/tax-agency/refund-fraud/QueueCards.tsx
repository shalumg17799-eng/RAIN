import { CheckCircle2, Clock3, ShieldAlert, Zap } from 'lucide-react';
import { Canvas } from '@/components/tax-agency/campaign-stages/stageBits';
import { Pill } from '@/components/tax-agency/shared/taxAgencyUi';
import { GroupLabel, Masked, SystemChip } from '@/components/tax-agency/warehouse/warehouseBits';
import { useWarehouseState } from '@/components/tax-agency/warehouse/warehouseState';
import { QUEUE, QUEUE_REMAINING, RING } from '@/data/md-comptroller/_shared/warehouse';
import { LANES, REASON_CARD, RING_CLUSTER, SCORE_BANDS } from '@/data/md-comptroller/fraud/data';

/**
 * F1 and F3: the adjudication queue by triage score, and the three lanes it
 * splits into. Every count comes from warehouse.ts and fraud/data.ts, which
 * the tests reconcile.
 */

const LANE_BAR = { fast: 'bg-success/85', standard: 'bg-info/80', high: 'bg-critical/75' };
const fmt = (n: number) => n.toLocaleString('en-US');

/** F1: the 1,240 flagged returns by score band, with the ring's returns marked. */
export function QueueHistogram() {
  const max = Math.max(...SCORE_BANDS.map((b) => b.count));
  return (
    <Canvas
      eyebrow="Adjudication queue"
      title={`${fmt(QUEUE.total)} returns by triage score`}
      illustrative
      aside={<SystemChip name="Adjudication queue" asOf="6:05 AM" />}
    >
      <div className="flex h-36 items-end gap-1.5 sm:gap-2" role="img" aria-label={`Histogram of ${QUEUE.total} flagged returns by triage score; ${RING.returns} ring returns fall in the 40 to 60 bands`}>
        {SCORE_BANDS.map((b) => (
          <div key={b.band} className="flex min-w-0 flex-1 flex-col items-center gap-1">
            <span className="text-[11px] font-semibold text-text-muted">{b.count}</span>
            <div className="flex w-full flex-col justify-end overflow-hidden rounded-t-md" style={{ height: `${(b.count / max) * 96}px` }}>
              {b.ring > 0 && (
                <div
                  title={`${b.ring} returns in the ring`}
                  className="w-full bg-[repeating-linear-gradient(45deg,var(--color-critical)_0_3px,transparent_3px_6px)] opacity-80"
                  style={{ height: `${(b.ring / b.count) * 100}%` }}
                />
              )}
              <div className={`w-full flex-1 ${LANE_BAR[b.lane]}`} />
            </div>
          </div>
        ))}
      </div>
      <div className="mt-1 flex gap-1.5 sm:gap-2">
        {SCORE_BANDS.map((b, i) => (
          // Every other band label below `sm`, where ten labels do not fit.
          <span key={b.band} className={`min-w-0 flex-1 truncate text-center text-[11px] text-text-subtle ${i % 2 ? 'invisible sm:visible' : ''}`}>
            {b.band}
          </span>
        ))}
      </div>
      <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-[12px] text-text-muted">
        <span className="inline-flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-sm bg-success/85" />Likely legitimate · {fmt(QUEUE.lanes.fast)}</span>
        <span className="inline-flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-sm bg-info/80" />Standard · {fmt(QUEUE.lanes.standard)}</span>
        <span className="inline-flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-sm bg-critical/75" />High risk · {fmt(QUEUE.lanes.high)}</span>
        <span className="inline-flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-sm bg-[repeating-linear-gradient(45deg,var(--color-critical)_0_2px,transparent_2px_4px)]" />The ring · {RING.returns}</span>
      </div>
    </Canvas>
  );
}

/** F2a: the hold, as a receipt. */
export function HoldReceipt() {
  const { fraud } = useWarehouseState();
  return (
    <Canvas eyebrow="Hold" illustrative>
      <div className="flex flex-wrap items-center gap-3">
        <span className="flex h-9 w-9 items-center justify-center rounded-full bg-warning/10 text-warning">
          <ShieldAlert className="h-4.5 w-4.5" aria-hidden="true" />
        </span>
        <div className="min-w-0 flex-1">
          <p className="text-[14px] font-semibold text-text">
            {RING.returns} refunds held · ${fmt(RING.refundsRequested)}
          </p>
          <p className="text-[12.5px] text-text-muted">Cluster {RING_CLUSTER} · waiting on a referral package · held by you</p>
        </div>
        <Pill tone={fraud.referred ? 'success' : 'warning'}>{fraud.referred ? 'Referral package built' : 'Held, pending referral'}</Pill>
      </div>
    </Canvas>
  );
}

/** F3: three lanes and the reason card for a sample fast-lane return. */
export function TriageLanes() {
  return (
    <Canvas
      eyebrow="Triage"
      title={`The other ${fmt(QUEUE_REMAINING)} returns, in three lanes`}
      intro="Nothing is released without a person. The fast lane changes how much work a likely-legitimate return takes, not who decides."
      illustrative
      aside={<SystemChip name="Triage model" asOf="6:05 AM" />}
    >
      <div className="grid grid-cols-1 gap-2.5 md:grid-cols-3">
        {LANES.map((lane) => (
          <div key={lane.id} className="rounded-xl border border-border-subtle bg-surface-2/50 p-3">
            <div className="flex items-center justify-between gap-2">
              <p className="text-[13px] font-semibold text-text">{lane.label}</p>
              <Pill tone={lane.tone}>{fmt(lane.count)}</Pill>
            </div>
            <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-border-subtle">
              <div className={`h-full ${LANE_BAR[lane.id]}`} style={{ width: `${(lane.count / QUEUE_REMAINING) * 100}%` }} />
            </div>
            <p className="mt-2 text-[12px] leading-relaxed text-text-muted">{lane.blurb}</p>
          </div>
        ))}
      </div>

      <div className="mt-3 grid grid-cols-1 gap-3 md:grid-cols-[1.4fr_1fr]">
        <div className="rounded-xl border border-success/30 bg-surface p-3">
          <GroupLabel>Why this return is in the fast lane</GroupLabel>
          <div className="flex flex-wrap items-center gap-2">
            <Masked>{REASON_CARD.id}</Masked>
            <Pill tone="success">Score {REASON_CARD.score}</Pill>
          </div>
          <p className="mt-2 text-[12.5px] text-text">
            <span className="font-semibold">Flagged for:</span> {REASON_CARD.flaggedFor.toLowerCase()}
          </p>
          <p className="mt-1 text-[12.5px] font-semibold text-text">Clears on:</p>
          <ul className="mt-1 space-y-1">
            {REASON_CARD.clearsOn.map((c) => (
              <li key={c} className="flex items-start gap-1.5 text-[12.5px] text-text-muted">
                <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 flex-shrink-0 text-success" aria-hidden="true" />
                {c}
              </li>
            ))}
          </ul>
        </div>
        <div className="flex flex-col justify-center rounded-xl border border-border-subtle p-3">
          <GroupLabel>Days a legitimate refund is held</GroupLabel>
          <div className="flex items-end gap-3">
            <div>
              <p className="flex items-center gap-1 text-[22px] font-bold leading-none text-text-muted line-through decoration-1">
                <Clock3 className="h-4 w-4" aria-hidden="true" />
                {QUEUE.holdDaysNow}
              </p>
              <p className="mt-1 text-[11px] text-text-subtle">median today</p>
            </div>
            <div>
              <p className="flex items-center gap-1 text-[22px] font-bold leading-none text-success">
                <Zap className="h-4 w-4" aria-hidden="true" />
                {QUEUE.holdDaysTarget}
              </p>
              <p className="mt-1 text-[11px] text-text-subtle">projected, fast lane</p>
            </div>
          </div>
        </div>
      </div>
    </Canvas>
  );
}
