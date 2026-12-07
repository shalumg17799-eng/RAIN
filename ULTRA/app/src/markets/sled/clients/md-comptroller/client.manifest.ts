/**
 * Comptroller of Maryland — "Trusted Revenue Data".
 *
 * v3 (Oct 26, 2026): Revenue Operations (Rhea), Fraud Detection and BI (Faye)
 * and Strategic Communications (Stella) decide from one governed warehouse.
 * v2's "Data to Communications" morning is still Stella's, one chip away.
 *
 * The third SLED tenant, and the second Maryland agency after DoIT. It is a
 * separate agency and a separate tenant: DoIT's statewide wins are deliberately
 * NOT shown here, because the audience is the Comptroller's own communications
 * team and a second agency's numbers on their screen would muddy whose story it
 * is.
 *
 * ILLUSTRATIVE. A first meeting, not a contracted engagement. The agency's name
 * appears, labelled illustrative, but no seal, no official logo and no real
 * staff names are used, and the officeholder is never named anywhere. The mark
 * is a neutral product mark for "Data to Communications". Public facts are real
 * and cited on screen; everything operational is illustrative, and the Data
 * Sources screen says so in full.
 *
 * THE PALETTE is deliberately not Maryland's. DoIT already wears Charter Blue
 * and gold, and a second Maryland tenant in the same blue would be
 * indistinguishable in the picker. Deep teal leads (8.42:1 on white, so it can
 * fill every primary button); amber is accent only (3.64:1 — marks and chart
 * series, never text or a text-bearing fill). Success is pushed toward olive so
 * it cannot be mistaken for the teal brand. Every pair was checked with
 * .claude/skills/ultra-design-system/scripts/contrast.mjs: 0 failures,
 * 0 distinctness warnings.
 *
 * Keep in sync with src/config/clients.js — BrandingContext reads THAT map,
 * ChooseClientScreen reads THIS one, and nothing asserts they agree.
 */
import type { ClientManifest } from '@core/types';
import { commsPersona } from './personas/comms';
import { revopsPersona } from './personas/revops';
import { fraudPersona } from './personas/fraud';

export const mdComptrollerClient: ClientManifest = {
  id: 'md_comptroller',
  marketId: 'sled',
  branding: {
    name: 'Comptroller of Maryland',
    shortName: 'MD Comptroller',
    nameLines: ['Comptroller', 'of Maryland'],
    tagline: 'Trusted Revenue Data · Illustrative',
    logo: '/logos/md-comptroller-mark.svg',
    favicon: '/logos/md-comptroller-mark.svg',
    primaryColor: '#0B5563',
    navLabels: { ask: 'Ask the AI', audiencePlan: 'Audience Plan', packageReview: 'Package', approvalBoard: 'Approval Board', channelSchedule: 'Channel Schedule', results: 'Results', execView: 'Executive View', fraudWorkspace: 'Fraud Workspace', warehouseHealth: 'Data Health and Lineage', caseFiles: 'Cases', dataFoundation: 'Architecture' },
  },
  // v3 (spec of Oct 26, 2026): one governed warehouse, three decision-makers,
  // in the run-of-show order. Rhea opens the demo; Stella's v2 morning stays
  // one chip away from her v3 opening.
  personas: [revopsPersona, fraudPersona, commsPersona],
  defaultPersonaId: 'md_comptroller_revops',
  theme: {
    light: {
      brand: '#0B5563',
      accent: '#B7791F',
      critical: '#B42318',
      warning: '#A15C07',
      success: '#3F7D20',
      info: '#1D4ED8',
      confHigh: '#3F7D20',
      confMed: '#A15C07',
      confLow: '#B42318',
      // Readability: the default secondary greys are too faint for this tenant's
      // small source lines and labels (subtle #9ca3af is 2.5:1 on white). Muted
      // #4B5563 is 7.6:1 and subtle #5B6472 is 6.0:1, both above 4.5:1 on every surface.
      textMuted: '#4B5563',
      textSubtle: '#5B6472',
      chart: [
        '#0B5563', // 1 deep teal (brand)
        '#C08A1E', // 2 amber — maximum separation from series 1
        '#6D28D9', // 3 violet
        '#2563EB', // 4 blue
        '#BE185D', // 5 magenta
        '#7C2D12', // 6 rust
        '#64748B', // 7 slate
        '#0891B2', // 8 cyan
      ],
    },
  },
};
