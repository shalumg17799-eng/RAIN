import type { PersonaModule } from '@core/types';
import { personaIdentity } from '@/data/rain/personaUi';

export const rainCmoPersona: PersonaModule = {
  id: 'rain_cmo',
  // Served by the backend (GET /api/v4/ui2/data → personas.cmo), the same identity the manifest uses.
  // A getter, not a plain value: this object is built once, at the eager registry import every
  // client's descriptor goes through before any login or boot runs, so a plain value would freeze
  // on `personaIdentity`'s placeholder forever. A getter re-reads it on every access instead —
  // still the placeholder for the picker (before boot), the real identity for anything that reads
  // it afterwards (the in-app persona switcher, mounted only once `ClientManifest.boot` resolves).
  get identity() {
    return personaIdentity('cmo');
  },
  // A fictional persona on a role modelled on rural FQHC leadership (spec).
  illustrativePersona: true,
  load: () => import('./manifest'),
};
