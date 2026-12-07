/**
 * Superior Court of California, County of Los Angeles — "Ask AI".
 *
 * The fourth SLED tenant. A KPI dashboard (Oct 18 requirements) for the CX
 * Director (Customer Experience Program, Oct 30), Nancy Griffin (Chief Human
 * Resources Officer) and Jeff Rinard (Chief Strategy Officer): their measures
 * by goal, voice, division and courthouse, who owns each number, and an
 * assistant on every screen, told as one connected story across the three. Values
 * come from one seeded dataset (data/sclac/kpi) and read as Court data on
 * screen; which values are real and which are generated is tracked outside
 * the product, so no screen carries a data notice.
 *
 * The CX build (Mina, the CX Program view, Meet Dana, Feedback Loop,
 * Architecture) is hidden behind SHOW_CX_BUILD in
 * data/sclac/_shared/constants.ts; its code is kept.
 *
 * THE THEME follows Courtyard 3.0, the California Judicial Branch design
 * system for California court websites (webservices.courts.ca.gov/design-system;
 * lacourt.ca.gov also sets Lato). Values are Courtyard's own CSS tokens:
 *   - brand: primary #005EA2 (6.72:1 under white text) fills every primary
 *     control. Accent: Courtyard's warm action orange #BF4A00 (5.01:1).
 *   - The mark is Courtyard's darkest navy #1F303E with the gold #FFBE2E rule
 *     from the Courtyard header.
 *   - Neutrals: text #1B1B1B, muted #5C5C5C (6.03:1 on the page grey),
 *     page #F3F3F3, panels #F9F9F9.
 *   - States: error red #902524 and success green #245A45 come straight from
 *     Courtyard. Courtyard's warning #D35200 is only 4.22:1 and sits beside
 *     the orange accent, so warning is deepened to amber #8A5300 (6.33:1).
 *     Info stays Courtyard's #2378C3. It is close to the brand blue, which is
 *     acceptable for an informational blue.
 *   - Type: Lato, Courtyard 3.0's typeface (loaded in index.css). Lato has no
 *     500/600 weights, so semibold renders as bold, as it does on court sites.
 * THE LOGO is the Court's own seal, as published on lacourt.ca.gov (2026-10-16):
 * the 276px seal cropped from the site's footer lockup (LacourtFooterLogo.png,
 * black line art, sharp at every size we render), and the site's own
 * favicon.ico (the seal in colour). Neither file was redrawn.
 * Checked with .claude/skills/ultra-design-system/scripts/contrast.mjs:
 * 0 failures.
 *
 * Keep in sync with src/config/clients.js — BrandingContext reads THAT map,
 * ChooseClientScreen reads THIS one, and nothing asserts they agree.
 */
import type { ClientManifest } from '@core/types';
import { cxPersona } from './personas/cx';
import { jeffPersona } from './personas/jeff';
import { nancyPersona } from './personas/nancy';

export const SCLAC_NAV_LABELS = {
  ask: "Today's briefing",
  cxProgram: 'Experience Index',
  scorecard: 'Scorecard',
  kriPanel: 'KRI panel',
  divisionSpaces: 'Division spaces',
  courthouseComparison: 'Courthouse comparison',
  transformation: 'Strategy and Transformation',
} as const;

export const sclacClient: ClientManifest = {
  id: 'sclac',
  marketId: 'sled',
  branding: {
    name: 'Superior Court of Los Angeles County',
    shortName: 'LA Superior Court',
    nameLines: ['Superior Court', 'of Los Angeles County'],
    tagline: 'Ask AI',
    logo: '/logos/sclac-seal.png',
    favicon: '/logos/sclac-favicon.ico',
    primaryColor: '#005EA2',
    navLabels: SCLAC_NAV_LABELS,
  },
  // Ask AI: the CX Director opens the demo (Oct 30 requirements), then
  // Nancy and Jeff, in that menu order. Mina's CX build is hidden
  // (SHOW_CX_BUILD); her persona module stays in ./personas/mina.
  personas: [cxPersona, nancyPersona, jeffPersona],
  defaultPersonaId: 'sclac_cx',
  theme: {
    light: {
      brand: '#005EA2', // Courtyard primary
      accent: '#BF4A00', // Courtyard accent-warm-dark (their action orange)
      bg: '#F3F3F3', // Courtyard base-light-xx
      surface2: '#F9F9F9', // Courtyard base-lightest
      text: '#1B1B1B', // Courtyard black
      // Readability on small chips and source lines (default subtle grey is 2.5:1).
      textMuted: '#5C5C5C', // Courtyard base-darker
      textSubtle: '#6E6E6E',
      critical: '#902524', // Courtyard error
      warning: '#8A5300', // deepened, see header note
      success: '#245A45', // Courtyard secondary-dark
      info: '#2378C3', // Courtyard info / primary-vivid
      confHigh: '#245A45',
      confMed: '#8A5300',
      confLow: '#902524',
      chart: [
        '#005EA2', // 1 Courtyard primary (brand)
        '#BF4A00', // 2 Courtyard warm orange
        '#1F303E', // 3 Courtyard darkest navy
        '#7C3AED', // 4 violet
        '#BE185D', // 5 magenta
        '#5C5C5C', // 6 Courtyard grey
        '#0F766E', // 7 deep green-teal
        '#5F1B0F', // 8 Courtyard brown
      ],
    },
    fonts: { sans: "'Lato', ui-sans-serif, system-ui, sans-serif" },
  },
};
