import { useWarehouseState } from '@/components/tax-agency/warehouse/warehouseState';
import { LoadMonitor } from './LoadCards';
import { LineageView, QualityRules } from './GovernanceCards';

/**
 * /warehouse — data health and lineage (spec §12.2): the load monitor, the
 * quality rules, and the lineage view once Faye has asked for it.
 */
export default function WarehousePageBody() {
  const { fraud } = useWarehouseState();
  return (
    <div className="space-y-3">
      <LoadMonitor />
      <QualityRules />
      {fraud.lineage && <LineageView />}
    </div>
  );
}
