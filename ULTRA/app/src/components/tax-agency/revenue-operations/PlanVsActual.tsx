import { Canvas } from '@/components/tax-agency/campaign-stages/stageBits';
import { Pill } from '@/components/tax-agency/shared/taxAgencyUi';
import type { PillTone } from '@/components/tax-agency/shared/taxAgencyUi';
import { GroupLabel, SystemChip } from '@/components/tax-agency/warehouse/warehouseBits';
import { COLLECTIONS_BY_TYPE, REFUND_CYCLE_DAYS } from '@/data/md-comptroller/_shared/warehouse';

const pctLabel = (p: number) => (p === 0 ? 'On plan' : `${p > 0 ? '+' : '−'}${Math.abs(p)}% ${p > 0 ? 'above' : 'below'} plan`);
const tone = (p: number): PillTone => (p > 0 ? 'success' : p < 0 ? 'warning' : 'neutral');

/**
 * R2: collections against plan by tax type, and refund speed on each system
 * (spec §10 R2). Each row is a bullet bar: the plan is the marker, the bar is
 * the actual, so a type far smaller than personal income still reads at a
 * glance. One answer, drawn from both systems through the warehouse.
 */
export default function PlanVsActual() {
  const maxDays = Math.max(REFUND_CYCLE_DAYS.taxConnect, REFUND_CYCLE_DAYS.legacy);
  return (
    <Canvas
      eyebrow="Collections and refunds against plan"
      title="By tax type, fiscal year to date"
      illustrative
      footer={
        <div className="flex flex-wrap gap-1.5">
          <SystemChip name="Revenue mart" asOf="6:15 AM" />
          <SystemChip name="Revenue Estimates forecast" asOf="Friday" />
          <SystemChip name="Refund mart" asOf="6:15 AM" />
          <SystemChip name="Legacy extract and Tax Connect feed" />
        </div>
      }
    >
      <ul className="space-y-3">
        {COLLECTIONS_BY_TYPE.map((t) => {
          const scale = Math.max(t.plan, t.actual) * 1.08;
          return (
            <li key={t.id}>
              <div className="mb-1 flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
                <span className="text-[13px] font-semibold text-text">{t.label}</span>
                <span className="flex flex-wrap items-center gap-2 text-[12px] text-text-muted">
                  Plan ${t.plan.toFixed(2)}B · Actual ${t.actual.toFixed(2)}B
                  <Pill tone={tone(t.planPct)}>{pctLabel(t.planPct)}</Pill>
                </span>
              </div>
              <div className="relative h-3 rounded-full bg-surface-2" role="img" aria-label={`${t.label}: actual ${t.actual} billion against plan ${t.plan} billion`}>
                <div className="h-3 rounded-full bg-brand" style={{ width: `${(t.actual / scale) * 100}%` }} />
                <div className="absolute -top-1 h-5 w-0.5 bg-text" style={{ left: `${(t.plan / scale) * 100}%` }} aria-hidden="true" />
              </div>
            </li>
          );
        })}
      </ul>
      <p className="mt-2 text-[12px] text-text-subtle">Bar: actual. Marker: plan. Corporate is behind on the timing of estimated payments.</p>

      <div className="mt-4 border-t border-border-subtle pt-3">
        <GroupLabel>Median days from filing to refund</GroupLabel>
        {[
          { id: 'tc', label: 'Tax Connect, since September 1', days: REFUND_CYCLE_DAYS.taxConnect, cls: 'bg-brand' },
          { id: 'legacy', label: 'Legacy, before the cutover', days: REFUND_CYCLE_DAYS.legacy, cls: 'bg-text-subtle' },
        ].map((r) => (
          <div key={r.id} className="mb-2 flex items-center gap-3">
            <span className="w-40 flex-shrink-0 text-[12px] text-text-muted sm:w-52">{r.label}</span>
            <span className="relative h-3 flex-1 rounded-full bg-surface-2">
              <span className={`absolute inset-y-0 left-0 rounded-full ${r.cls}`} style={{ width: `${(r.days / maxDays) * 100}%` }} />
            </span>
            <span className="w-14 flex-shrink-0 text-right text-[13px] font-semibold text-text">{r.days} days</span>
          </div>
        ))}
        <p className="text-[12px] text-text-subtle">One question, answered across both systems through the warehouse.</p>
      </div>
    </Canvas>
  );
}
