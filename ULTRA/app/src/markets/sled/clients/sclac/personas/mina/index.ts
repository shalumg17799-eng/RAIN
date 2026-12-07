import type { PersonaModule } from '@core/types';

export const minaPersona: PersonaModule = {
  id: 'sclac_mina',
  identity: {
    name: 'Mina',
    initials: 'M',
    role: 'Enterprise Risk Management',
    greeting: 'Mina',
  },
  load: () => import('./manifest'),
};
