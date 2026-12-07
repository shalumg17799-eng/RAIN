/**
 * Flow configs for the financial-services shared personas (ops, cx, retention,
 * risk), which several clients register. A client whose scripts differ from
 * the base says so in OVERRIDES — data, not a branch in the persona's code.
 */
import ops from './ops';
import cx from './cx';
import retention from './retention';
import risk from './risk';
import penfedOps from '@/data/penfed/flows/penfed_ops';
import penfedCx from '@/data/penfed/flows/penfed_cx';
import penfedRetention from '@/data/penfed/flows/penfed_retention';

const BASE = { ops, cx, retention, risk };

const OVERRIDES = {
  penfed: { ops: penfedOps, cx: penfedCx, retention: penfedRetention },
};

export function sharedPersonaFlows(clientId, personaId) {
  return OVERRIDES[clientId]?.[personaId] ?? BASE[personaId];
}
