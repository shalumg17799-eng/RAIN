import type { PersonaModule } from '@core/types';

export const commsPersona: PersonaModule = {
  id: 'md_comptroller_comms',
  identity: {
    name: 'Stella R.',
    initials: 'SR',
    role: 'Strategic Communications Lead',
    greeting: 'Stella',
  },
  load: () => import('./manifest'),
};
