/**
 * The Comptroller of Maryland — the wording of its Data Sources posture panel: the real, sourced
 * facts and what is illustrative. Drawn by the shared
 * components/common/DataPosturePanel (moved verbatim from the former ComptrollerDataPosture component. Stella (communications) stands on the communications backdrop; Rhea and Faye share the revenue-operations and warehouse one).
 */
import { V3_PUBLIC_FACTS, V3_DISCLOSURES, V3_FACTS_SOURCES } from './warehouse';

// SLED / Comptroller of Maryland data posture. A first meeting with a real
// agency's communications team, during a campaign period — so the panel says
// exactly what is real, what is invented, and what is deliberately absent.
const MDC_REAL_FACTS = [
  ['Maryland Tax Connect', 'Live for every individual filer since September 1, 2026, replacing a mainframe in service for more than 30 years; more than 4 billion records moved; systems offline August 21–31, 2026, with no penalties for deadlines in that window (news release, June 15, 2026)'],
  ['Tax Connect users', '160,000+ registered businesses and 3M+ individual filers (FY 2027 budget testimony)'],
  ['Paper filers and eCheck', '65,705 paper returns processed this season; 40,231 free eCheck payments, about $780,000 saved (news release, May 20, 2026)'],
  ['Business portal launch', 'Launched February 2024 with nearly 5,000 business accounts on day one — the launch-day count the demo shows still being quoted'],
  ['MyCOMConnect and unclaimed property', '800,000+ taxpayer contacts through MyCOMConnect; more than $121 million in unclaimed property returned in FY 2025'],
  ['Social reach', 'About 34,000 followers across 6 platforms: Facebook 18K, LinkedIn 6.1K, Instagram 4.2K, X 3.7K, YouTube 1.27K, Threads 549 (captured October 11, 2026)'],
  ['Languages and call to action', 'Filing guides in English, Spanish, and Chinese; MarylandComptroller.gov/IndividualTaxHub'],
  ['General Assembly', '188 members: 47 senators and 141 delegates'],
  ['Fraud protection, 2026 tax season', '$44 million in fraudulent refund attempts stopped (news release, May 19, 2026)'],
];

const MDC_DISCLOSURES = [
  'The Comptroller of Maryland is an illustrative target example for a first conversation, not a customer. The agency\'s name appears, labeled illustrative; no seal, no official logo, and no agency template is used in the prototype chrome.',
  'THE OFFICEHOLDER IS NEVER NAMED on any screen, in any piece, or in any generated file, and no election date appears anywhere.',
  'Stella R. is a REPRESENTATIVE persona, not a real staff member. The reviewers on the approval board (Marcus Bell, Dana Ortiz, Lucía Reyes) and the backup reviewer (J. Park) are illustrative people with illustrative roles; the office\'s real approval path is to be confirmed in discovery.',
  'Every operational figure is illustrative: the 6-of-14 story count and all five KPIs; the 164,318 business account figure and the 150,000 deck figure; audience sizes for business owners (164,318) and tax preparers (4,000); planned reach; reviewer queues, review hours, approval times, the 4:15 PM projection, and the at-risk prediction; the release schedule; and every result in the two-weeks-later view. The public facts above are real, and each one is cited where it appears.',
  'The seven communication pieces are real files built for this prototype, each marked "Illustrative draft". They follow the Maryland Digital Service brand pillars and voice; the Maryland Brand Guidelines Sheet was unavailable at its published address, so colors and type follow the Maryland flag palette and an open government typeface, as recorded in BRAND-NOTES.md beside the files. No crown logo, seal, signature, or photograph of a real person is used.',
  'Nothing is sent, posted, printed, or approved in any real system. Destinations (website, social scheduler, email list, print vendor, legislative liaison, Teams) are labels. Ultra reads aggregates and content records only, never an individual taxpayer\'s return, balance, or account.',
];

export const COMPTROLLER_COMMS_DATA_POSTURE = {
  facts: MDC_REAL_FACTS,
  sources: 'Sources: Comptroller of Maryland news releases (May 19, 2026; June 15, 2026; February 7, 2024; January 16, 2025) · State of the Agency: Modernize Technology · Maryland General Assembly',
  lines: MDC_DISCLOSURES,
};

export const COMPTROLLER_WAREHOUSE_DATA_POSTURE = { facts: V3_PUBLIC_FACTS, sources: V3_FACTS_SOURCES, lines: V3_DISCLOSURES };
