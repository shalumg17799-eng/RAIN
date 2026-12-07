/**
 * Client: Corven Energy Services — the automated-training (AI-driven CBT
 * generation) demo.
 *
 * FICTIONAL. Corven is an illustrative composite built for the demo, not a real
 * company or client. Every person, unit, SOP number and figure is invented, and
 * the Data Sources screen says so.
 *
 * One change, the PC-9 pressure-pump control system rollout, is read at three
 * altitudes: Priya Raman (the learning administrator who runs it, and the
 * buyer), Elena Marsh (the instructional designer who builds the training
 * Priya requests) and Marcus Bell (field technician, the individual gap, who
 * sits inside Priya's numbers). Order here is the switcher order, which is
 * also the order the demo runs in.
 *
 * Dana Whitfield, the crew supervisor, stays a NAME inside Marcus's content
 * (she signs off his field verification) but is not a persona.
 *
 * BRAND. Invented, because the company is. A deep petrol teal leads (#0E4F5C,
 * 9.16:1 under white text) and a safety orange (#E8731A, 3.04:1) is the accent,
 * on the mark only, never on text or a control. `warning` and `success` are
 * deepened from the defaults, which measure below 4.5:1 as text on white, and
 * this tenant uses both as text in status pills.
 *
 * Keep `branding` identical to this client's entry in src/config/clients.js:
 * BrandingContext and the sign-in pages read that map, and
 * `node scripts/check-registration.mjs corven` warns when the two drift.
 */
import type { ClientManifest } from '@core/types';
import { corvenLdDirectorPersona } from './personas/ld-director';
import { corvenInstructionalDesignerPersona } from './personas/instructional-designer';
import { corvenTechnicianPersona } from './personas/technician';

export const corvenClient: ClientManifest = {
  id: 'corven',
  marketId: 'oil_gas',
  branding: {
    name: 'Corven Energy',
    shortName: 'Corven',
    nameLines: ['Corven Energy'],
    tagline: 'Workforce Readiness',
    logo: '/logos/corven-mark.svg',
    favicon: '/logos/corven-mark.svg',
    primaryColor: '#0E4F5C',
    navLabels: { ask: 'Ask Corven' },
  },
  personas: [corvenLdDirectorPersona, corvenInstructionalDesignerPersona, corvenTechnicianPersona],
  defaultPersonaId: 'corven_ld_director',
  theme: {
    light: {
      brand: '#0E4F5C',
      accent: '#E8731A',
      warning: '#B45309',
      success: '#047857',
      confHigh: '#047857',
      confMed: '#B45309',
      chart: ['#0E4F5C', '#2563EB', '#7C3AED', '#0891B2', '#64748B', '#BE185D', '#A16207', '#1E293B'],
    },
  },
};
