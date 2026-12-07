import type { PersonaModule } from '@core/types';

export const lyteCxPersona: PersonaModule = {
  id: 'lyte_cx',
  // Keep identical to the manifest's identity: manifests.test.ts asserts it.
  identity: { name: 'Cora C.', initials: 'CC', role: 'VP of Customer Experience', greeting: 'Cora' },
  // A representative leader on a typical title (spec §3, §17), not Lyte's org chart.
  illustrativePersona: true,
  load: () => import('./manifest'),
};
