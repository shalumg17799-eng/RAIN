import type { PersonaModule } from '@core/types';

export const jeffPersona: PersonaModule = {
  id: 'sclac_jeff',
  identity: {
    name: 'Jeff Rinard',
    initials: 'JR',
    role: 'Chief Strategy Officer',
    greeting: 'Jeff',
  },
  load: () => import('./manifest'),
};
