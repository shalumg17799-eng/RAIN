/**
 * Aramco (every persona) — the wording of its Data Sources posture panel: the real, sourced
 * facts and what is illustrative. Drawn by the shared
 * components/common/DataPosturePanel (moved verbatim from the former AramcoDataPosture component; the public backdrop is site-safety/PublicFactsPanel).
 */

// Oil & Gas / TrackLynk.AI data posture. Aramco is an archetypal target, not a
// customer, and the demo must say so on the screen that lists its "sources".
const ARAMCO_DISCLOSURES = [
  'Aramco is used here as an illustrative target example — an archetypal downstream refining and petrochemical operator. It is not a current customer.',
  'This prototype does not use confidential Aramco data. No proprietary, internal, or restricted information is present in any view.',
  'All operational figures — permit counts, headcounts, near-misses, muster times — are mock and illustrative. Company-level facts shown elsewhere are public and sourced to the Aramco FY2025 Annual Report.',
  'Tracking and telemetry integrations are vendor-agnostic. TrackLynk reads whatever tags, beacons, readers and cameras a site already runs; no specific tracking vendor is named or required.',
];

export const ARAMCO_DATA_POSTURE = { lines: ARAMCO_DISCLOSURES };
