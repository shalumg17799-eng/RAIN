/**
 * Persona: Care Operations (Dana W.) — the generic healthcare "care-ops" persona.
 *
 * The persona's shape lives here; its content does not. Each client that
 * registers it supplies a CareOpsData (script, signals, sources, tiles) from
 * its own data folder, so the persona carries no tenant's figures and needs no
 * bespoke components. Use it as the template when adding a real healthcare
 * persona.
 */

import type { PersonaManifest } from '@core/types';
import type { CareOpsData } from './types';

export default function createCareOpsManifest(clientId: string, data: CareOpsData): PersonaManifest {
  return {
    id: 'care_ops',
    clientId,
    marketId: 'healthcare',

    identity: { name: 'Dana W.', initials: 'DW', role: 'Care Operations', greeting: 'Dana' },
    capabilities: ['Proactive Intelligence', 'Converged Conversation', 'Predictive Intelligence', 'Anomaly Detection', 'Automated Action'],

    flows: data.flows,
    signals: data.signals,
    dataSources: data.dataSources,

    layout: 'inline',
    // No journey or risk page of its own, so its sidebar lists only these.
    features: { navSlots: ['ask', 'dataSources'] },

    ui: {
      greetingFlowKey: 'greeting',
      initialChips: data.initialChips,
      goldenPathChip: data.goldenPathChip,
      flowKeyToCapabilityTrigger: {},
      stats: data.stats,
      signalToChip: data.signalToChip,
      capabilityCallouts: [],
    },
  };
}
