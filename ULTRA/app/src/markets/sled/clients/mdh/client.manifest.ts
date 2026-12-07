/**
 * Client: Maryland Department of Health: the LTSS & Medicaid Intelligence
 * prototype (spec v1, November 2026). Two personas: Eric Saber, LTSS program
 * operations (default), and Don Horan, Chief Information Officer.
 *
 * Joins the SLED market beside the other Maryland agencies and wears its
 * Maryland Charter Blue theme. No MDH logo was supplied, so the mark is a
 * neutral product mark (connected systems), not an agency seal.
 *
 * Keep `branding` identical to this client's entry in src/config/clients.js:
 * BrandingContext and the sign-in pages read that map, and
 * `node scripts/check-registration.mjs mdh` warns when the two drift.
 */
import type { ClientManifest } from '@core/types';
import { mdhLtssPersona } from './personas/ltss';
import { mdhCioPersona } from './personas/cio';

export const mdhClient: ClientManifest = {
  id: 'mdh',
  marketId: 'sled',
  branding: {
    name: 'Maryland Department of Health',
    shortName: 'MDH',
    nameLines: ['Maryland Department', 'of Health'],
    tagline: 'LTSS & Medicaid Intelligence',
    logo: '/logos/mdh-ltss-mark.svg',
    favicon: '/logos/mdh-ltss-mark.svg',
    primaryColor: '#1a4480',
    // The base prototype's four pages, renamed for MDH (spec: Navigation Pages).
    navLabels: { ask: 'Ask the AI', journey: 'LTSS & Medicaid Intelligence', risk: 'Compliance & Program Integrity Signals' },
  },
  personas: [mdhLtssPersona, mdhCioPersona],
  defaultPersonaId: 'mdh_ltss',
};
