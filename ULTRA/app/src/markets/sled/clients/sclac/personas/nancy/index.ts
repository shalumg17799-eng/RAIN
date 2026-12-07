import type { PersonaModule } from '@core/types';

export const nancyPersona: PersonaModule = {
  id: 'sclac_nancy',
  identity: {
    name: 'Nancy Griffin',
    initials: 'NG',
    role: 'Chief Human Resources Officer',
    greeting: 'Nancy',
  },
  load: () => import('./manifest'),
};
