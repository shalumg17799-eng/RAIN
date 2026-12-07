import type { PersonaModule } from '@core/types';

export const lyteRevenuePersona: PersonaModule = {
  id: 'lyte_revenue',
  // Keep identical to the manifest's identity: manifests.test.ts asserts it.
  identity: { name: 'Rowan R.', initials: 'RR', role: 'Chief Revenue Officer', greeting: 'Rowan' },
  // A representative leader on a typical title (spec §3, §17), not Lyte's org chart.
  illustrativePersona: true,
  load: () => import('./manifest'),
};
