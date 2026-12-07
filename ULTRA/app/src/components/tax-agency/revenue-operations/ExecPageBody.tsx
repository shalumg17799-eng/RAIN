import DivisionTiles from './DivisionTiles';
import PlanVsActual from './PlanVsActual';
import RefundReconciliation from './RefundReconciliation';
import ReceivablesForecast from './ReceivablesForecast';
import SpendAndDuplicates from './SpendAndDuplicates';
import ErpReadiness from './ErpReadiness';
import { useEffect, useState } from 'react';
import { useWarehouseState } from '@/components/tax-agency/warehouse/warehouseState';
import PublishConfirm from './PublishConfirm';
import { PUBLISH_CONFIRM_EVENT } from './publishGate';

/**
 * /exec — Rhea's executive view (spec §12.2, v4): division tiles, plan versus
 * actual, the reconciliation, spend and possible duplicate payments, readiness
 * for the new ERP with the transition timeline, and the receivables forecast. Rendered by
 * pages/V3Page once Rhea's first beat is reached; each section appears once
 * its own beat has been, reading the same store and constants as the
 * conversation's cards. The reconciliation's publish button opens the same
 * confirm dialog as the chip.
 */
export default function ExecPageBody() {
  const { revops } = useWarehouseState();
  // Off the conversation, this page hosts the publish dialog itself.
  const [confirming, setConfirming] = useState(false);
  useEffect(() => {
    const open = () => setConfirming(true);
    window.addEventListener(PUBLISH_CONFIRM_EVENT, open);
    return () => window.removeEventListener(PUBLISH_CONFIRM_EVENT, open);
  }, []);
  return (
    <div className="space-y-3">
      {confirming && <PublishConfirm onClose={() => setConfirming(false)} />}
      <DivisionTiles />
      {revops.collections && <PlanVsActual />}
      {revops.reconciled && <RefundReconciliation />}
      {revops.spend && <SpendAndDuplicates />}
      {revops.readiness && <ErpReadiness />}
      {revops.forecast && <ReceivablesForecast />}
    </div>
  );
}
