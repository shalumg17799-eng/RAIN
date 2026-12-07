import type { PersonaModule } from '@core/types';
import type { CareOpsData } from './types';

export type { CareOpsData } from './types';

/**
 * The care-ops persona for one client. `loadData` returns that client's
 * CareOpsData from its own data folder; it loads with the manifest, on demand.
 */
export function makeCareOpsPersona(clientId: string, loadData: () => Promise<{ default: CareOpsData }>): PersonaModule {
  return {
    id: 'care_ops',
    identity: { name: 'Dana W.', initials: 'DW', role: 'Care Operations', greeting: 'Dana' },
    load: () =>
      Promise.all([import('./manifest'), loadData()]).then(([m, d]) => ({ default: m.default(clientId, d.default) })),
  };
}
