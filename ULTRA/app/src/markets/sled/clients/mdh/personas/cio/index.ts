import type { PersonaModule } from '@core/types';

export const mdhCioPersona: PersonaModule = {
  id: 'mdh_cio',
  // Keep identical to the manifest's identity: manifests.test.ts asserts it.
  identity: { name: 'Don Horan', initials: 'DH', role: 'Chief Information Officer', greeting: 'Don' },
  load: () => import('./manifest'),
};
