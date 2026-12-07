import type { PersonaModule } from '@core/types';
import { personaIdentity } from '@/data/rain/personaUi';

export const rainStatePersona: PersonaModule = {
  id: 'rain_state',
  // Served by the backend (GET /api/v4/ui2/data → personas.state), the same identity the manifest uses.
  // A getter — see personas/cmo/index.ts for why a plain value would freeze on the placeholder.
  get identity() {
    return personaIdentity('state');
  },
  // A fictional persona on a role modelled on rural FQHC leadership (spec).
  illustrativePersona: true,
  load: () => import('./manifest'),
};
