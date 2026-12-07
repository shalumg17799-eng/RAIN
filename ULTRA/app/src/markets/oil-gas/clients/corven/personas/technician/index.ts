import type { PersonaModule } from '@core/types';

export const corvenTechnicianPersona: PersonaModule = {
  id: 'corven_technician',
  // Keep identical to the manifest's identity: manifests.test.ts asserts it.
  identity: { name: 'Marcus Bell', initials: 'MB', role: 'Field Service Technician II', greeting: 'Marcus' },
  load: () => import('./manifest'),
};
