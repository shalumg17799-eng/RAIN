import type { PersonaModule } from '@core/types';
import { personaIdentity } from '@/data/rain/personaUi';

export const rainAccessPersona: PersonaModule = {
  id: 'rain_access',
  // Served by the backend (GET /api/v4/ui2/data → personas.access), the same identity the manifest uses.
  // A getter — see personas/cmo/index.ts for why a plain value would freeze on the placeholder.
  get identity() {
    return personaIdentity('access');
  },
  // A fictional persona on a role modelled on rural FQHC leadership (spec).
  illustrativePersona: true,
  load: () => import('./manifest'),
};
