/**
 * Pages for the financial-services shared personas (ops, cx, retention, risk),
 * by client: data, not a branch in shared code.
 *
 * The base journey map and risk overview draw the financial-services data set
 * (data/financial-services); a client whose pages differ says so in OVERRIDES.
 */
import type { PersonaManifest } from '@core/types';
import JourneyMapPage from '@/components/journey/JourneyMapPage';
import { MEMBER_JOURNEY_CHIPS } from '@/components/journey/memberJourney';
import RiskOverviewPage from '@/components/layout/RiskOverviewPage';
import journeyMap from '@/data/financial-services/journeyMap.json';
import riskSignals from '@/data/financial-services/risk_signals.json';
import riskExtras from '@/data/financial-services/riskScreenExtras.json';
import penfedJourneyMap from '@/data/penfed/journeyMap.json';
import penfedOpsDataSources from '@/data/penfed/dataSources.json';
import penfedRetentionDataSources from '@/data/penfed/retention/dataSources.json';

/** The journey map and risk overview over the financial-services data set. */
export const SHARED_PAGES: NonNullable<PersonaManifest['pages']> = {
  journey: () => <JourneyMapPage map={journeyMap} chips={MEMBER_JOURNEY_CHIPS} personaId={undefined} />,
  risk: () => <RiskOverviewPage riskSignals={riskSignals} riskExtras={riskExtras} />,
};

const OVERRIDES: Record<string, PersonaManifest['pages']> = {
  // PenFed's member journey: the same page on PenFed's own map.
  penfed: { journey: () => <JourneyMapPage map={penfedJourneyMap} chips={MEMBER_JOURNEY_CHIPS} personaId={undefined} /> },
};

export function sharedPersonaPages(clientId: string): PersonaManifest['pages'] {
  return { ...SHARED_PAGES, ...OVERRIDES[clientId] };
}

/** Clients whose sources for a shared persona differ from the base list. */
const DATA_SOURCE_OVERRIDES: Record<string, Partial<Record<string, PersonaManifest['dataSources']>>> = {
  penfed: {
    ops: penfedOpsDataSources as PersonaManifest['dataSources'],
    retention: penfedRetentionDataSources as PersonaManifest['dataSources'],
  },
};

export function sharedPersonaDataSources(clientId: string, personaId: string): PersonaManifest['dataSources'] | undefined {
  return DATA_SOURCE_OVERRIDES[clientId]?.[personaId];
}
