import { CheckCircle2, ShieldCheck, Upload } from 'lucide-react';
import { Canvas } from '@/components/tax-agency/campaign-stages/stageBits';
import { Pill, PrimaryButton } from '@/components/tax-agency/shared/taxAgencyUi';
import { SystemChip } from '@/components/tax-agency/warehouse/warehouseBits';
import { reach, useWarehouseState } from '@/components/tax-agency/warehouse/warehouseState';
import { askOrDo } from '@/components/tax-agency/warehouse/handoff';
import { requestPublish } from './publishGate';
import { REFUNDS, REFUND_ROWS, R_CHIPS } from '@/data/md-comptroller/_shared/warehouse';

const fmt = (n: number) => n.toLocaleString('en-US');

/**
 * Publish from the card. In the conversation the button asks the turn's own
 * chip (even when it has scrolled away), so it runs through Rhea's confirm
 * gate. On the /exec page there is no conversation, so the same dialog opens
 * (ExecPageBody hosts it) and only the store moves.
 */
function publish() {
  askOrDo(R_CHIPS.publish, () => requestPublish(() => reach('revops', 'published')));
}

/**
 * R3 "Can I trust this number?" (spec §10 R3): the same refunds counted four
 * ways, each with its as-of time and basis, the deduplication called out, and
 * the warehouse refund mart marked as the system of record.
 */
export default function RefundReconciliation() {
  const { published } = useWarehouseState().revops;
  return (
    <Canvas
      eyebrow="Refunds issued, fiscal year to date"
      title="Three reports, three numbers, one reconciled figure"
      illustrative
      aside={published ? <Pill tone="success"><CheckCircle2 className="h-3 w-3" aria-hidden="true" />Published</Pill> : null}
      footer={
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap gap-1.5">
            <SystemChip name="Refund mart" asOf="6:15 AM" />
            <SystemChip name="Legacy extract" asOf="Final, Aug 31" />
            <SystemChip name="Tax Connect feed" asOf="6:00 AM" />
            <SystemChip name="COMStat snapshot" asOf="Friday" />
          </div>
          {!published && (
            <PrimaryButton onClick={publish}>
              <Upload className="h-4 w-4" aria-hidden="true" />
              Publish reconciled figure
            </PrimaryButton>
          )}
        </div>
      }
    >
      <div className="overflow-hidden rounded-xl border border-border-subtle">
        <table className="w-full text-left text-[12.5px]">
          <caption className="sr-only">Refund counts by report, with as-of time and basis</caption>
          <thead className="bg-surface-2 text-[11px] uppercase tracking-wide text-text-subtle">
            <tr>
              <th scope="col" className="px-3 py-2 font-semibold">Report</th>
              <th scope="col" className="px-3 py-2 text-right font-semibold">Refunds</th>
              <th scope="col" className="hidden px-3 py-2 font-semibold sm:table-cell">As of</th>
              <th scope="col" className="hidden px-3 py-2 font-semibold md:table-cell">What it counts</th>
            </tr>
          </thead>
          <tbody>
            {REFUND_ROWS.map((r) => {
              const record = r.id === 'reconciled';
              return (
                <tr key={r.id} className={`border-t border-border-subtle align-top ${record ? 'bg-brand/[0.06]' : ''}`}>
                  <th scope="row" className="px-3 py-2.5 font-medium text-text">
                    <span className="flex flex-wrap items-center gap-1.5">
                      {r.label}
                      {record && (
                        <Pill tone="brand">
                          <ShieldCheck className="h-3 w-3" aria-hidden="true" />
                          System of record
                        </Pill>
                      )}
                    </span>
                    <span className="mt-0.5 block text-[12px] font-normal text-text-muted md:hidden">
                      {r.basis} · {r.asOf}
                    </span>
                  </th>
                  <td className={`px-3 py-2.5 text-right tabular-nums ${record ? 'text-[15px] font-bold text-brand' : 'font-semibold text-text'}`}>{fmt(r.value)}</td>
                  <td className="hidden px-3 py-2.5 text-text-muted sm:table-cell">{r.asOf}</td>
                  <td className="hidden px-3 py-2.5 text-text-muted md:table-cell">{r.basis}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <div className="mt-3 rounded-xl border border-dashed border-brand/30 bg-brand/[0.03] px-3 py-2.5 text-[12.5px] text-text">
        <span className="font-semibold">Deduplication:</span> {fmt(REFUNDS.legacy)} legacy + {fmt(REFUNDS.taxConnect)} Tax Connect ={' '}
        {fmt(REFUNDS.legacy + REFUNDS.taxConnect)}, less {fmt(REFUNDS.dedupedReissues)} returns reissued across the cutover ={' '}
        <span className="font-bold text-brand">{fmt(REFUNDS.reconciled)}</span>. COMStat's {fmt(REFUNDS.comstat)} came from Friday's partial load.
      </div>
    </Canvas>
  );
}
