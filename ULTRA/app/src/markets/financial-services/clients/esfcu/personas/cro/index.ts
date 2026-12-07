import type { PersonaModule } from '@core/types';

export const croPersona: PersonaModule = {
  id: 'esfcu_cro',
  identity: { name: 'Renata Alvarez', initials: 'RA', role: 'Chief Risk Officer', greeting: 'Renata' },
  // ESFCU's actual risk leader is not public; the switcher says so.
  illustrativePersona: true,
  load: () => import('./manifest'),
};
