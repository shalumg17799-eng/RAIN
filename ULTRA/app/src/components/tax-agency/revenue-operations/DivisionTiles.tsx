import { Canvas } from '@/components/tax-agency/campaign-stages/stageBits';
import { SystemChip } from '@/components/tax-agency/warehouse/warehouseBits';
import { useWarehouseState, warehouseFacts } from '@/components/tax-agency/warehouse/warehouseState';
import { DIVISIONS } from '@/data/md-comptroller/_shared/warehouse';
import { divisionStatus } from '@/data/md-comptroller/revops/data';

const DOT = { ok: 'bg-success', watch: 'bg-warning', alert: 'bg-critical' };
const WORD = { ok: 'On track', watch: 'Watch', alert: 'Needs attention' };

/**
 * R1: the six divisions with a status dot each (spec §10 R1). Two tiles move
 * with the work (see `divisionStatus`).
 */
export default function DivisionTiles() {
  const facts = warehouseFacts(useWarehouseState());
  return (
    <Canvas
      eyebrow="Revenue operations · six divisions"
      illustrative
      illustrativeNote="Division statuses are illustrative."
      footer={
        <div className="flex flex-wrap gap-1.5">
          <SystemChip name="Revenue, refund, and collections marts" asOf="6:15 AM" />
          <SystemChip name="Load monitor" asOf="Live" />
        </div>
      }
    >
      <ul className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
        {DIVISIONS.map((d) => {
          const { status, note } = divisionStatus(d, facts);
          return (
            <li key={d.id} className="flex items-start gap-2.5 rounded-xl border border-border-subtle bg-surface-2/40 px-3 py-2.5">
              <span className={`mt-1.5 h-2.5 w-2.5 flex-shrink-0 rounded-full ${DOT[status]}`} aria-hidden="true" />
              <span className="min-w-0">
                <span className="block text-[13px] font-semibold text-text">{d.name}</span>
                <span className="block text-[12px] leading-snug text-text-muted">
                  <span className="font-semibold text-text">{WORD[status]}</span> · {note}
                </span>
              </span>
            </li>
          );
        })}
      </ul>
    </Canvas>
  );
}
