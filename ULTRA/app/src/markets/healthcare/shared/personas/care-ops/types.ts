import type { PersonaManifest, PersonaUiConfig } from '@core/types';

/**
 * What a client supplies to the shared care-ops persona: its script, signals,
 * cited systems and stat tiles. Each client keeps it in its own data folder
 * (`data/<client>/care-ops/`) and passes a loader to `makeCareOpsPersona`.
 */
export interface CareOpsData {
  flows: PersonaManifest['flows'];
  signals: PersonaManifest['signals'];
  dataSources: PersonaManifest['dataSources'];
  initialChips: PersonaUiConfig['initialChips'];
  goldenPathChip: PersonaUiConfig['goldenPathChip'];
  stats: PersonaUiConfig['stats'];
  signalToChip: PersonaUiConfig['signalToChip'];
}
