import { resetWarehouseState } from './warehouseState';
import { resetDemoState } from '@/components/tax-agency/shared/demoState';
import { V3_PERSONAS } from '@/data/md-comptroller/_shared/warehouse';

/**
 * One reset for all three personas (spec §15): both stores go back to the
 * morning, and every persona's stashed thread is dropped, so switching to
 * Rhea after resetting from Faye greets her fresh instead of restoring a
 * conversation that no longer matches the store.
 *
 * `session` is the ConversationSessionContext value. The persona that pressed
 * Reset clears its own thread through the workspace's restart, which runs
 * after this.
 */
export function resetComptrollerDemo(session) {
  resetWarehouseState();
  resetDemoState();
  if (!session) return;
  Object.values(V3_PERSONAS).forEach((id) => {
    session.clear(id);
    session.clear(`${id}:confirmedActions`);
  });
}
