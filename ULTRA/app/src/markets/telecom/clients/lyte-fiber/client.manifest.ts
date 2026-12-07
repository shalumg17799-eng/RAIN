/**
 * Client: Lyte Corporate Intelligence (demo concept) — the second telecom tenant.
 *
 * Lyte Fiber is a prospect, not a customer, so the product reads as a demo
 * concept: Lyte's official icon in every logo slot (/logos/lyte-fiber-icon.svg,
 * cropped from the official lockup /logos/lyte-fiber-logo.svg; each slot is
 * square, so the wordmark would shrink past reading), Lyte's public palette
 * used lightly, and the default "Powered by Radiant Digital" footer. Every
 * operating figure is illustrative; the Data Sources page says so in full.
 *
 * Three leaders share one address-level data foundation: Cora (churn), Rowan
 * (competition) and Parker (market selection), in the order the demo runs.
 *
 * The theme overrides the telecom market's, which is AT&T blue: without it this
 * client would render in another carrier's colours. The palette is Lyte's own,
 * read from lytefiber.com's theme: navy #002D69 (their primary), sky #62C5F0
 * (their accent; accent only, it is 1.9:1 on white and never sits behind text)
 * and #1F76A8 (their link blue).
 *
 * Keep `branding` identical to this client's entry in src/config/clients.js:
 * BrandingContext and the sign-in pages read that map, and
 * `node scripts/check-registration.mjs lyte_fiber` warns when the two drift.
 */
import type { ClientManifest } from '@core/types';
import { lyteCxPersona } from './personas/cx';
import { lyteRevenuePersona } from './personas/revenue';
import { lytePlanningPersona } from './personas/planning';

export const lyteFiberClient: ClientManifest = {
  id: 'lyte_fiber',
  marketId: 'telecom',
  branding: {
    name: 'Lyte Corporate Intelligence',
    shortName: 'Lyte',
    nameLines: ['Lyte Corporate', 'Intelligence'],
    tagline: 'Churn · Competition · Markets',
    logo: '/logos/lyte-fiber-icon.svg',
    favicon: '/logos/lyte-fiber-icon.svg',
    primaryColor: '#002D69',
    navLabels: {
      ask: 'Ask the AI',
      churnRetention: 'Churn and Retention',
      competitiveDynamics: 'Competitive Dynamics',
      marketExpansion: 'Market and Expansion',
      acquisitionOnboarding: 'Data Foundation',
      platformArchitecture: 'Architecture',
    },
  },
  personas: [lyteCxPersona, lyteRevenuePersona, lytePlanningPersona],
  defaultPersonaId: 'lyte_cx',
  // Answers link across leaders (Rowan's overbuild flag lands in Parker's
  // view), so every Lyte persona may open every Lyte page.
  pageSlots: ['churnRetention', 'competitiveDynamics', 'marketExpansion', 'acquisitionOnboarding', 'platformArchitecture'],
  theme: {
    light: {
      brand: '#002D69',
      accent: '#62C5F0',
      // Small source lines and trust strips carry the traceability story, so
      // the secondary greys are darkened past 4.5:1 on every surface.
      textMuted: '#4B5563',
      textSubtle: '#5B6472',
      chart: [
        '#002D69', // 1 Lyte navy (brand)
        '#2E9BD6', // 2 Lyte sky, deepened so a line reads on white
        '#7C3AED', // 3 violet
        '#0F766E', // 4 teal
        '#BE185D', // 5 magenta
        '#64748B', // 6 slate
        '#7C2D12', // 7 rust
        '#1F76A8', // 8 Lyte link blue
      ],
    },
  },
};
