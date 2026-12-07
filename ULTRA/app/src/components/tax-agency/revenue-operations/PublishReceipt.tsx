import { CheckCircle2 } from 'lucide-react';
import { Canvas } from '@/components/tax-agency/campaign-stages/stageBits';
import { SystemChip } from '@/components/tax-agency/warehouse/warehouseBits';
import { PUBLISH_TARGETS } from '@/data/md-comptroller/revops/data';
import { REFUNDS } from '@/data/md-comptroller/_shared/warehouse';

const fmt = (n: number) => n.toLocaleString('en-US');

/** R3a: what publishing changed, after Rhea confirmed it. */
export default function PublishReceipt() {
  return (
    <Canvas
      eyebrow="Published · figure of record"
      title={`${fmt(REFUNDS.reconciled)} refunds, fiscal year to date`}
      illustrative
      illustrativeNote="Nothing changes in a real system."
      footer={
        <div className="flex flex-wrap gap-1.5">
          <SystemChip name="Refund mart" asOf="6:15 AM" />
          <SystemChip name="Audit log" asOf="Confirmed by Rhea M." />
        </div>
      }
    >
      <div className="grid gap-3 sm:grid-cols-2">
        <div>
          <p className="mb-1.5 text-[11px] font-bold uppercase tracking-[0.08em] text-text-subtle">Now reads one number</p>
          <ul className="space-y-1.5">
            {PUBLISH_TARGETS.map((t) => (
              <li key={t} className="flex items-start gap-2 text-[13px] text-text">
                <CheckCircle2 className="mt-0.5 h-4 w-4 flex-shrink-0 text-success" aria-hidden="true" />
                {t}
              </li>
            ))}
          </ul>
        </div>
        <div className="rounded-xl border border-border-subtle bg-surface-2/50 px-3 py-2.5 text-[12.5px] text-text-muted">
          <p className="font-semibold text-text">Replaced</p>
          <p className="mt-1">
            COMStat deck: {fmt(REFUNDS.comstat)} <span aria-hidden="true">→</span> {fmt(REFUNDS.reconciled)}
          </p>
          <p>Legacy and Tax Connect counts stay as they are, labeled as partial views.</p>
        </div>
      </div>
    </Canvas>
  );
}
