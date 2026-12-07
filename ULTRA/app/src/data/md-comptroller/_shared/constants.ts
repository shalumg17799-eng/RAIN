/**
 * Comptroller of Maryland — sources and real, public facts.
 *
 * Every figure the v2 demo shows lives in ./story.ts; this file holds what
 * those figures cite. Each source says whether it is REAL (public, cited on
 * screen, linked where a public URL exists) or ILLUSTRATIVE (a system invented
 * for the prototype, shown dashed).
 *
 * The officeholder is never named. Copy says "the Comptroller's Office" where
 * the office is meant.
 */

// ─── Sources ────────────────────────────────────────────────────────────────

export interface SourceRef {
  id: string;
  /** Short label for a source chip. */
  label: string;
  /** Full citation, shown in tooltips and on the record. */
  citation: string;
  url?: string;
  /** True for a public, verifiable source; false for an illustrative system. */
  real: boolean;
}

export const SOURCES = {
  release2026: {
    id: 'release2026',
    label: 'News release · Jun 15, 2026',
    citation:
      'Comptroller of Maryland news release, June 15, 2026: "Maryland to Replace 30-Year-Old Tax Systems with Modern Online Portal September 1"',
    url: 'https://www.marylandcomptroller.gov/content/dam/mdcomp/md/media/2026/06-15-2026-maryland-to-replace-30-year-old-tax-systems-with-modern-online-portal-september-1.pdf',
    real: true,
  },
  release2024: {
    id: 'release2024',
    label: 'News release · Feb 7, 2024',
    citation: 'Comptroller of Maryland news release, February 7, 2024: Maryland Tax Connect portal launches for business taxes',
    url: 'https://www.marylandtaxes.gov/media/2024/02-07-24-Comptroller-Launches-Maryland-Tax-Connect-Portal.pdf',
    real: true,
  },
  stateOfAgency: {
    id: 'stateOfAgency',
    label: 'State of the Agency',
    citation: 'Comptroller of Maryland, State of the Agency: Modernize Technology',
    // No link: the page's only public URL carries the officeholder's name in
    // its path, which a hover would show. The chip is solid (real) but unlinked.
    real: true,
  },
  generalAssembly: {
    id: 'generalAssembly',
    label: 'Maryland General Assembly',
    citation: 'Maryland General Assembly: 47 Senators and 141 Delegates',
    url: 'https://mgaleg.maryland.gov/mgawebsite/Members/Index/senate',
    real: true,
  },
  release2026May: {
    id: 'release2026May',
    label: 'News release · May 20, 2026',
    citation: 'Comptroller of Maryland news release, May 20, 2026: "Comptroller\'s Office Marks Six Months of Electronic Filing and Payment Progress"',
    url: 'https://www.marylandcomptroller.gov/content/dam/mdcomp/md/media/2026/05-20-2026-comptrollers-office-marks-six-months-of-electronic-filing-and-payment-progress.pdf',
    real: true,
  },
  budgetTestimony: {
    id: 'budgetTestimony',
    label: 'FY 2027 budget testimony',
    citation: 'Comptroller of Maryland, FY 2027 budget testimony: 160,000+ registered businesses and 3M+ individual filers on Tax Connect',
    real: true,
  },
  taxHub: {
    id: 'taxHub',
    label: 'Individual Tax Hub',
    citation: 'Comptroller of Maryland, Individual Tax Hub: filing guides in English, Spanish, and Chinese',
    url: 'https://www.marylandcomptroller.gov/IndividualTaxHub.html',
    real: true,
  },
  socialCapture: {
    id: 'socialCapture',
    label: 'Social follower capture · Oct 11, 2026',
    citation: 'Follower counts across 6 platforms, captured October 11, 2026: Facebook 18K, LinkedIn 6.1K, Instagram 4.2K, X 3.7K, YouTube 1.27K, Threads 549',
    real: true,
  },
  dashboard: {
    id: 'dashboard',
    label: 'Tax Connect program dashboard',
    citation: 'Tax Connect program metrics — the system of record for account counts (illustrative)',
    real: false,
  },
  deck: {
    id: 'deck',
    label: 'Legislative briefing deck',
    citation: 'Slide library: legislative briefing deck, slide 6 (illustrative)',
    real: false,
  },
  repository: {
    id: 'repository',
    label: 'Case study repository',
    citation: 'Composable Content Repository — Case Study records (illustrative)',
    real: false,
  },
  publishingLog: {
    id: 'publishingLog',
    label: 'Publishing log',
    citation: 'Publishing log across web, social, video, and GovDelivery (illustrative)',
    real: false,
  },
  engagement: {
    id: 'engagement',
    label: 'Engagement analytics',
    citation: 'Past filing-season web analytics, GovDelivery, video, and social engagement (illustrative)',
    real: false,
  },
  programMetrics: {
    id: 'programMetrics',
    label: 'Program metrics',
    citation: 'Program dashboards for Taxpayer Services, Revenue Administration, and Central Payroll (illustrative)',
    real: false,
  },
} as const satisfies Record<string, SourceRef>;

export type SourceId = keyof typeof SOURCES;

// ─── Real, sourced facts ────────────────────────────────────────────────────

/** Maryland Tax Connect for individual filers (June 15, 2026 release). */
export const TAX_CONNECT = {
  individualLaunch: 'September 1, 2026',
  individualLaunchShort: 'Sep 1, 2026',
  recordsMigrated: 'more than 4 billion',
  recordsMigratedShort: '4B+',
  legacyAge: 'more than 30 years',
  legacySystem: 'a COBOL-based mainframe',
  outageWindow: 'August 21–31, 2026',
  outageDays: 11,
  noPenalties: 'No penalties for any filing or payment deadline inside the outage window',
  features: [
    'File your state income tax return online',
    'Make estimated payments',
    'Set up a payment plan',
    'See your balance in real time',
    'Review your complete filing history',
  ],
  cost: 'Free',
  /** Real: resolves to the agency's "Maryland Tax Connect – Individual Taxpayers" page (checked Oct 8, 2026). */
  hub: 'MarylandComptroller.gov/IndividualTaxHub',
} as const;

/** The business portal, launched February 2024 (State of the Agency; Feb 7, 2024 release). */
export const BUSINESS_PORTAL = {
  launch: 'February 2024',
  dayOneAccounts: 'nearly 5,000',
  dayOneReturns: 'about 400',
  dayOneRegistrations: 115,
} as const;

export const MYCOMCONNECT = {
  launch: 'February 2025',
  intakes: '800,000+',
  firstContact: '600,000+',
} as const;

export const WEBSITE = {
  launch: 'March 2025',
  pagesRemoved: '9,000+',
  languages: ['English', 'Spanish', 'Chinese'],
  plannedLanguage: 'Korean',
  compliance: 'Section 508 compliant',
} as const;

export const UNCLAIMED_PROPERTY = {
  returnedFy2025: '$121M+',
  returnedFy2025Long: 'more than $121 million',
  kapsLaunch: 'October 2025',
  quickPayThreshold: '$5,000',
} as const;

/** Real: the audience for the legislator one-pager. */
export const GENERAL_ASSEMBLY = { senators: 47, delegates: 141, members: 188 } as const;
