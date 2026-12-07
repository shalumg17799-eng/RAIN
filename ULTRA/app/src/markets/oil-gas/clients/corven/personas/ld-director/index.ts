import type { PersonaModule } from '@core/types';

export const corvenLdDirectorPersona: PersonaModule = {
  id: 'corven_ld_director',
  // Keep identical to the manifest's identity: manifests.test.ts asserts it.
  identity: { name: 'Priya Raman', initials: 'PR', role: 'Learning Administrator', greeting: 'Priya' },
  load: () => import('./manifest'),
};
