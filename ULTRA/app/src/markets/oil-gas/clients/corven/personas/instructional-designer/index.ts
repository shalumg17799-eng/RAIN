import type { PersonaModule } from '@core/types';

export const corvenInstructionalDesignerPersona: PersonaModule = {
  id: 'corven_instructional_designer',
  // Keep identical to the manifest's identity: manifests.test.ts asserts it.
  identity: { name: 'Elena Marsh', initials: 'EM', role: 'Instructional Designer', greeting: 'Elena' },
  load: () => import('./manifest'),
};
