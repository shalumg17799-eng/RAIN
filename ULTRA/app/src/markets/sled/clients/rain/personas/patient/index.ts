import type { PersonaModule } from '@core/types';
import { personaIdentity } from '@/data/rain/personaUi';

export const rainPatientPersona: PersonaModule = {
  id: 'rain_patient',
  // Served by the backend (GET /api/v4/ui2/data → personas.patient), the same identity the manifest uses.
  // A getter — see personas/cmo/index.ts for why a plain value would freeze on the placeholder.
  get identity() {
    return personaIdentity('patient');
  },
  // A fictional patient (spec v2.1, Use Case C).
  illustrativePersona: true,
  load: () => import('./manifest'),
};
