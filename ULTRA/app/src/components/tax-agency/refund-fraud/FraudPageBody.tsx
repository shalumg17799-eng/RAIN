import { useWarehouseState } from '@/components/tax-agency/warehouse/warehouseState';
import { QueueHistogram, TriageLanes } from './QueueCards';
import { RingGraph } from './RingGraph';

/**
 * /fraud — Faye's fraud workspace (spec §12.2): the queue, the ring, and the
 * triage lanes, each once its beat is reached. Same components and store as
 * the conversation, so the page and the turn cannot disagree.
 */
export default function FraudPageBody() {
  const { fraud } = useWarehouseState();
  return (
    <div className="space-y-3">
      <QueueHistogram />
      {fraud.ring && <RingGraph />}
      {fraud.triaged && <TriageLanes />}
    </div>
  );
}
