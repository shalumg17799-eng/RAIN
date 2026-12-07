import { ArrowRight, CheckCircle2, FileText, PauseCircle } from 'lucide-react';
import { Canvas } from '@/components/tax-agency/campaign-stages/stageBits';
import { Pill } from '@/components/tax-agency/shared/taxAgencyUi';
import { GroupLabel, SystemChip } from '@/components/tax-agency/warehouse/warehouseBits';
import { useWarehouseState, warehouseFacts } from '@/components/tax-agency/warehouse/warehouseState';
import { BRIEFING_LINES, REFUND_LINEAGE, REGIONS } from '@/data/md-comptroller/revops/data';
import { DEATH_MATCH, FEEDS, FEEDS_TOTAL } from '@/data/md-comptroller/_shared/warehouse';

/**
 * Rhea's side turns: off the highlighted path, no change to the demo state.
 * Each card is small and answers one follow-up from the spec's chip lists.
 * "Drill into corporate" is drawn by shared blocks (md-comptroller/answers.revops.ts).
 */

const failing = FEEDS.find((f) => f.failsUntilRerun);

/** "What failed overnight?" — the one feed, and whether Faye's team has rerun it yet. */
export function FailedFeed() {
  const { loadRerun } = warehouseFacts(useWarehouseState());
  return (
    <Canvas
      eyebrow="Load monitor"
      title={loadRerun ? `${FEEDS_TOTAL} of ${FEEDS_TOTAL} feeds healthy` : `${FEEDS_TOTAL - 1} of ${FEEDS_TOTAL} feeds healthy`}
      illustrative
      footer={<SystemChip name="Load monitor" asOf="Live" />}
    >
      <div className="flex flex-wrap items-start gap-3 rounded-xl border border-border-subtle px-3 py-2.5">
        {loadRerun ? (
          <CheckCircle2 className="mt-0.5 h-5 w-5 flex-shrink-0 text-success" aria-hidden="true" />
        ) : (
          <PauseCircle className="mt-0.5 h-5 w-5 flex-shrink-0 text-critical" aria-hidden="true" />
        )}
        <div className="min-w-0 flex-1">
          <p className="text-[13px] font-semibold text-text">{failing?.name}</p>
          <p className="text-[12.5px] text-text-muted">
            {failing?.schedule} · owner: {failing?.owner} · {loadRerun ? 'rerun and validated' : `${DEATH_MATCH.reason.toLowerCase()}; did not load`}
          </p>
          <p className="mt-1 text-[12.5px] text-text">
            {loadRerun
              ? `${DEATH_MATCH.matched} of the ${DEATH_MATCH.paused} paused refunds matched and stay held; ${DEATH_MATCH.released} returned to processing.`
              : `${DEATH_MATCH.paused} refunds it would have checked are paused. Fraud Detection and BI is on it.`}
          </p>
        </div>
        <Pill tone={loadRerun ? 'success' : 'critical'}>{loadRerun ? 'Resolved' : 'Paused'}</Pill>
      </div>
    </Canvas>
  );
}

/** "Show me by region" — collections against plan, six regions. No map. */
export function RegionTable() {
  const max = Math.max(...REGIONS.map((r) => Math.abs(r.pct)));
  return (
    <Canvas eyebrow="Collections against plan" title="By region, fiscal year to date" illustrative footer={<SystemChip name="Revenue mart" asOf="6:15 AM" />}>
      <ul className="space-y-2">
        {REGIONS.map((r) => (
          <li key={r.id} className="grid grid-cols-[minmax(0,9rem)_1fr_auto] items-center gap-3">
            <span className="text-[12.5px] text-text">{r.label}</span>
            <span className="relative h-2.5 rounded-full bg-surface-2">
              <span className="absolute inset-y-0 left-1/2 w-px bg-border" aria-hidden="true" />
              <span
                className={`absolute inset-y-0 rounded-full ${r.pct >= 0 ? 'left-1/2 bg-success' : 'right-1/2 bg-warning'}`}
                style={{ width: `${(Math.abs(r.pct) / max) * 50}%` }}
              />
            </span>
            <span className={`w-14 text-right text-[12.5px] font-semibold tabular-nums ${r.pct >= 0 ? 'text-success' : 'text-warning'}`}>
              {r.pct > 0 ? '+' : r.pct < 0 ? '−' : ''}
              {Math.abs(r.pct)}%
            </span>
          </li>
        ))}
      </ul>
    </Canvas>
  );
}

/** "Show the lineage" — where the reconciled refund figure comes from. */
export function RefundLineage() {
  return (
    <Canvas eyebrow="Lineage · reconciled refund figure" illustrative footer={<SystemChip name="Data catalog and lineage" asOf="Live" />}>
      <ol className="flex flex-col gap-2 md:flex-row md:items-stretch">
        {REFUND_LINEAGE.map((step, i) => (
          <li key={step.id} className="flex flex-1 items-stretch gap-2 md:flex-col">
            <div className={`flex-1 rounded-xl border px-3 py-2.5 ${step.id === 'mart' ? 'border-brand/30 bg-brand/[0.06]' : 'border-border-subtle bg-surface-2/40'}`}>
              <GroupLabel className="mb-1">{step.label}</GroupLabel>
              <ul className="space-y-1">
                {step.items.map((it) => (
                  <li key={it} className="text-[12.5px] leading-snug text-text">
                    {it}
                  </li>
                ))}
              </ul>
            </div>
            {i < REFUND_LINEAGE.length - 1 && <ArrowRight className="hidden h-4 w-4 flex-shrink-0 self-center text-text-subtle md:block md:rotate-0" aria-hidden="true" />}
          </li>
        ))}
      </ol>
    </Canvas>
  );
}

/** "Export a briefing" — a preview only; nothing is sent. */
export function BriefingPreview() {
  return (
    <Canvas
      eyebrow="Briefing preview · for your review"
      title="Revenue operations, this morning"
      illustrative
      illustrativeNote="Nothing is sent or saved outside the demo."
      footer={<SystemChip name="Revenue, refund, and collections marts" asOf="6:15 AM" />}
    >
      <div className="rounded-xl border border-border-subtle bg-surface px-4 py-3 shadow-[0_1px_2px_rgba(0,0,0,0.04)]">
        <p className="mb-2 flex items-center gap-1.5 text-[12px] font-semibold uppercase tracking-wide text-text-subtle">
          <FileText className="h-3.5 w-3.5" aria-hidden="true" />
          One page · every figure sourced
        </p>
        <ul className="space-y-1.5">
          {BRIEFING_LINES.map((l) => (
            <li key={l} className="flex items-start gap-2 text-[13px] leading-snug text-text">
              <span className="mt-1.5 h-1.5 w-1.5 flex-shrink-0 rounded-full bg-brand" aria-hidden="true" />
              {l}
            </li>
          ))}
        </ul>
      </div>
    </Canvas>
  );
}
