import type { PersonaModule } from '@core/types';

export const cxPersona: PersonaModule = {
  id: 'sclac_cx',
  identity: {
    name: 'CX Director',
    initials: 'CX',
    role: 'Customer Experience Program',
    greeting: 'CX Director',
  },
  load: () => import('./manifest'),
};
