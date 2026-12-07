import type { PersonaModule } from '@core/types';

export const fraudPersona: PersonaModule = {
  id: 'md_comptroller_fraud',
  identity: {
    name: 'Faye D.',
    initials: 'FD',
    role: 'Director, Fraud Detection and BI',
    greeting: 'Faye',
  },
  load: () => import('./manifest'),
};
