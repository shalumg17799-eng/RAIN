/**
 * ESFCU (CEO and CRO) — the wording of its Data Sources posture panel: the real, sourced
 * facts and what is illustrative. Drawn by the shared
 * components/common/DataPosturePanel (moved verbatim from the former EsfcuDataPosture component).
 */

// ESFCU data posture. The public backdrop is real and sourced; everything
// operational is illustrative. Spec §15 asks for the illustrative-branding note
// to live on this screen specifically.
const ESFCU_REAL_FACTS = [
  ['CEO', 'Girado Smith, CPA — President & CEO since January 2023; 27 years at ESFCU, 18 as EVP & CFO'],
  ['Organization', 'Educational Systems Federal Credit Union, Greenbelt, Maryland — founded 1955'],
  ['Field of membership', 'Maryland\'s education community — teachers, educators, staff and their families'],
  ['Scale (NCUA, Dec 2025)', '≈$1.36B assets · ≈84,000 members · 9.62% net worth ratio · ≈89% loan-to-share · 13 branches'],
  ['Merger', 'Howard University Employees FCU merged effective November 30, 2024; operates as Howard University Federal Credit Union, a division of ESFCU'],
  ['Governance', 'Volunteer Board of Directors, Chair Alonia C. Sharps · federally insured by NCUA'],
  ['Recognition', 'AACUC Hall of Fame (March 2025) · Washington Business Journal 2025 Diversity in Business Award'],
];

// The CRO's own disclosure, prepended for that persona only. Girado Smith is
// ESFCU's real, named CEO; Renata Alvarez is not a real person, and the two
// share a switcher — so the difference is stated here rather than left to be
// inferred from a name.
const ESFCU_CRO_DISCLOSURES = [
  'Renata Alvarez is a REPRESENTATIVE persona, not a real individual. ESFCU\'s actual risk leader and BSA officer are not public (spec §17), so this build names a role rather than a person. Nothing here attributes a quote, a decision or an opinion to a real risk officer. Girado Smith, on the CEO briefing, IS real and named — the two personas differ in this respect and the switcher marks it.',
  'Every fraud figure is illustrative: the 148 scam cases, the $612K net loss, the 71% pre-loss catch rate, the 62% false-positive rate, the 2.4-day time to detect, the nine open SARs, the 88% fraud-model coverage, the 14-account mule cluster, the alert queue and the two-week forecast. They are internally consistent with each other and with the risk briefing, and they are not ESFCU\'s numbers.',
  'One figure is real and is NOT about ESFCU: a defrauded member being ~31% more likely to leave is Abrigo\'s published, industry-wide research across credit unions. ESFCU has never measured its own post-fraud attrition. It is marked "Real · industry" everywhere it appears, never "Real".',
  'The impersonation and push-payment scam threat itself is real and sourced — ESFCU publicly warns members about impersonation across phone, text and email. The surge volume and everything downstream of it is illustrative.',
  'Fraud, transaction-monitoring and BSA/AML platform names are deliberately vendor-neutral, as is the exam calendar. ESFCU\'s actual systems and its real fraud-loss and false-positive baselines are open follow-ups (spec §17) — confirm them before the working session.',
];

const ESFCU_DISCLOSURES = [
  'The public backdrop is real and sourced: the CEO\'s biography, ESFCU\'s assets, membership, net worth ratio, loan-to-share ratio, branch count, founding year, governance and the Howard University merger all come from esfcu.org, NCUA call report data, and public announcements.',
  'Everything operational is illustrative: the priority-signal values, the reconciliation delta and member gap, the trust and pipeline states, the internal policy ceiling and liquidity floor, the deposit and loan composition, the seasonality shape, the owner names, and every figure on the projection.',
  'Platform names are deliberately vendor-neutral. ESFCU\'s actual core banking, lending, data warehouse and BI platforms are not public, so this build names capabilities rather than vendors — confirm them with ESFCU technology leadership before the working session.',
  'The Howard University merger\'s asset and member figures were never publicly disclosed. The $2.7M share delta and 490-member gap that drive the reconciliation centerpiece are illustrative constructions on a real merger.',
  'Brand assets are ESFCU\'s own, used to make the demo recognisable: the mortarboard mark is cropped from the lockup at esfcu.org, the navy (#003768) is sampled from it, and every photograph in both briefings is published on esfcu.org — the President/CEO portrait and the member image in the board briefing, and the member-security photograph on the risk briefing\'s cover. They are reproduced here for an ESFCU-facing demonstration only. Exact hex values, typography and the approved lockup still need confirming against the ESFCU brand kit.',
];

const SOURCES = 'Sources: esfcu.org · NCUA call report data via public aggregators · CUInsight · MD|DC Credit Union Association · CU Times · AACUC';

export const ESFCU_CEO_DATA_POSTURE = { facts: ESFCU_REAL_FACTS, sources: SOURCES, lines: ESFCU_DISCLOSURES };

/** The CRO's posture leads with the fraud-specific disclosures. */
export const ESFCU_CRO_DATA_POSTURE = { facts: ESFCU_REAL_FACTS, sources: SOURCES, lines: [...ESFCU_CRO_DISCLOSURES, ...ESFCU_DISCLOSURES] };
