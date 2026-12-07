import type { PersonaModule } from '@core/types';

export const mdhLtssPersona: PersonaModule = {
  id: 'mdh_ltss',
  // Keep identical to the manifest's identity: manifests.test.ts asserts it.
  identity: { name: 'Eric Saber', initials: 'ES', role: 'Program Manager, Long-Term Services and Supports', greeting: 'Eric' },
  load: () => import('./manifest'),
};
