import type { PersonaModule } from '@core/types';

export const revopsPersona: PersonaModule = {
  id: 'md_comptroller_revops',
  identity: {
    name: 'Rhea M.',
    initials: 'RM',
    role: 'Chief Deputy, Revenue Operations',
    greeting: 'Rhea',
  },
  load: () => import('./manifest'),
};
