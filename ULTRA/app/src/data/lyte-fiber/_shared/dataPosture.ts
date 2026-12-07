/**
 * Lyte Fiber (all three leaders) — the wording of its Data Sources posture panel: the real, sourced
 * facts and what is illustrative. Drawn by the shared
 * components/common/DataPosturePanel (moved verbatim from the former LyteDataPosture component).
 */
import { PUBLIC_FACTS } from './constants';

/**
 * Lyte's Data Sources panel (spec §2, §15): the sourced public backdrop, and
 * exactly what is illustrative, unnamed or fictional. Shared by all three
 * leaders.
 */

const FACTS: Array<[string, string]> = PUBLIC_FACTS.map((f) => [f.fact, f.value]);

const SOURCES = `Sources: ${[...new Set(PUBLIC_FACTS.map((f) => f.source))].join(' · ')}. System names from the Lyte Fiber RFP. BEAD figures are the provisional award.`;

const DISCLOSURES = [
  'A demo concept for a bid, not a Lyte product.',
  'ALL OPERATING FIGURES ARE ILLUSTRATIVE, NOT LYTE DATA. Only the public facts above are real.',
  'Competitors are unnamed. Acquired Operator A and the E-07 local operator are fictional.',
  "Cora, Rowan and Parker are representative personas on typical titles, not Lyte's org chart.",
  'Map shapes are simplified and illustrative; the overbuild map is schematic.',
  'Nothing is connected: drafted actions stop at approval, and "Open in Power BI" is not live.',
];

export const LYTE_DATA_POSTURE = { facts: FACTS, sources: SOURCES, lines: DISCLOSURES };
