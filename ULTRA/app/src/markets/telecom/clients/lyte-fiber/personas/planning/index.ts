import type { PersonaModule } from '@core/types';

export const lytePlanningPersona: PersonaModule = {
  id: 'lyte_planning',
  // Keep identical to the manifest's identity: manifests.test.ts asserts it.
  identity: { name: 'Parker P.', initials: 'PP', role: 'Director of Network Planning', greeting: 'Parker' },
  // A representative leader on a typical title (spec §3, §17), not Lyte's org chart.
  illustrativePersona: true,
  load: () => import('./manifest'),
};
