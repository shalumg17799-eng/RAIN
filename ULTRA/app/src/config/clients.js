import { STORAGE_KEYS } from '@core/contract/storageKeys';
// `loginSlug` is this client's front door: `/login/<slug>`, and the username on
// that page. It is mirrored in config/access.ts, which holds the matching
// password and is the module the gate actually reads — a test asserts the two
// agree, so neither can drift.
export const CLIENTS = {
  financial_services: {
    id: 'financial_services',
    loginSlug: 'fs',
    name: 'Financial Services',
    shortName: 'FS',
    nameLines: ['Financial Services'],
    tagline: 'AI Platform',
    logo: '/logos/fs-logo.svg',
    favicon: '/logos/fs-logo.svg',
    primaryColor: '#003087',
    navLabels: { journey: 'Member Journey', risk: 'Risk Signals' },
  },
  ussfcu: {
    id: 'ussfcu',
    loginSlug: 'ussfcu',
    name: 'United States Senate Federal Credit Union',
    shortName: 'USSFCU',
    nameLines: ['United States Senate', 'Federal Credit Union'],
    tagline: 'AI Platform',
    logo: '/logos/ussfcu-seal.png',
    favicon: '/logos/ussfcu-seal.png',
    primaryColor: '#003087',
    navLabels: { journey: 'Member Journey', risk: 'Risk Signals' },
  },
  penfed: {
    id: 'penfed',
    loginSlug: 'penfed',
    name: 'Pentagon Federal Credit Union',
    shortName: 'PenFed',
    nameLines: ['Pentagon Federal', 'Credit Union'],
    tagline: 'AI Platform',
    logo: '/logos/penfed-logo.svg',
    favicon: '/logos/penfed-logo.svg',
    primaryColor: '#003087',
    navLabels: { journey: 'Member Journey', risk: 'Risk Signals' },
  },
  // Educational Systems Federal Credit Union — the CEO executive-briefing demo.
  // Navy is ESFCU's own (#003768, sampled from the mark on esfcu.org); the
  // brand's maroon is kept out of the UI palette because it collides with the
  // critical-severity red. Keep in sync with
  // markets/financial-services/clients/esfcu/client.manifest.ts — BrandingContext
  // reads THIS map, not the manifest.
  esfcu: {
    id: 'esfcu',
    loginSlug: 'esfcu',
    name: 'Educational Systems Federal Credit Union',
    shortName: 'ESFCU',
    nameLines: ['Educational Systems', 'Federal Credit Union'],
    tagline: 'Executive Intelligence',
    logo: '/logos/esfcu-logo.svg',
    favicon: '/logos/esfcu-logo.svg',
    primaryColor: '#003768',
    navLabels: { journey: 'Business Performance', risk: 'Priority Signals' },
  },
  nfcu: {
    id: 'nfcu',
    loginSlug: 'nfcu',
    name: 'Navy Federal Credit Union',
    shortName: 'NFCU',
    nameLines: ['Navy Federal', 'Credit Union'],
    tagline: 'Workforce AI Platform',
    logo: '/logos/nfcu-logo.svg',
    favicon: '/logos/nfcu-logo.svg',
    primaryColor: '#003087',
    navLabels: { journey: 'Workforce Intelligence', risk: 'Quality Signals', governance: 'Model Governance' },
  },
  // ─── Commercial market — Newfold Digital (cross-brand SMB care) ──
  newfold_digital: {
    id: 'newfold_digital',
    loginSlug: 'newfold',
    name: 'Newfold Digital',
    shortName: 'Newfold',
    nameLines: ['Newfold', 'Digital'],
    tagline: 'Customer Care Intelligence',
    logo: '/logos/newfold-icon.svg',
    favicon: '/logos/newfold-icon.svg',
    primaryColor: '#F27121',
    navLabels: { journey: 'Workforce Intelligence', risk: 'Quality Signals' },
  },
  // ─── Oil & Gas market — Aramco (TrackLynk.AI HSE reference demo) ──
  // Aramco carries the client identity and the palette; TrackLynk is the
  // product and sits bottom-left where Radiant's mark normally goes. Aramco is
  // an illustrative target example, not a customer — the Data Sources screen
  // carries that statement. Keep in sync with
  // markets/oil-gas/clients/aramco/client.manifest.ts — BrandingContext reads
  // THIS map, not the manifest.
  aramco: {
    id: 'aramco',
    loginSlug: 'aramco',
    name: 'Aramco',
    shortName: 'Aramco',
    nameLines: ['Aramco'],
    tagline: 'HSE Intelligence',
    // The emblem square cropped from the official lockup — it carries its own
    // green-to-blue field, so it reads on the light sidebar surface. The full
    // white lockup is kept for dark fields (see site-safety/PublicFactsPanel).
    logo: '/logos/aramco-emblem.png',
    favicon: '/logos/aramco-emblem.png',
    primaryColor: '#0071CE',
    // Official TrackLynk lockup (coral mark over the wordmark), taken from
    // TrackLynk's own deck rather than recreated.
    footerMark: {
      logo: '/logos/tracklynk-logo.png',
      alt: 'TrackLynk',
      label: 'Powered by',
    },
    navLabels: {
      ask: 'Ask TrackLynk',
      liveSite: 'Live Site Picture',
      permits: 'Permit and Job Detail',
      muster: 'Muster Status',
    },
  },
  // ─── Telecommunications market — AT&T (AI Billing Workbench) ────
  // AT&T-branded: the official globe and AT&T's blues. The data is still
  // illustrative and says so on the Data Sources screen. Keep in sync with
  // src/markets/telecom/clients/att/client.manifest.ts.
  att: {
    id: 'att',
    loginSlug: 'att',
    name: 'AT&T',
    shortName: 'AT&T',
    nameLines: ['AT&T'],
    tagline: 'AI Billing Workbench',
    logo: '/logos/att-globe.png',
    favicon: '/logos/att-globe.png',
    primaryColor: '#0568AE',
    navLabels: {
      ask: 'AI Conversation',
      patterns: 'Patterns',
      dashboard: 'Dashboard',
      history: 'Resolution History',
      adminConsole: 'Platform Administration',
      agentObservability: 'Agent Observability',
    },
  },
  // ─── SLED market — Maryland DoIT ────────────────────────────────
  // DoIT carries the client identity and the palette. Deliberately NO
  // `footerMark`: VOCE is the product, but Radiant keeps the bottom-left credit
  // here as it does for every client except Aramco. VOCE is still named — it is
  // the tagline and the `Ask VOCE` nav label — it just does not displace the
  // build credit. Illustrative demo: no figure describes real Maryland program
  // data, and the Data Sources screen carries that statement. The palette and
  // the arch mark come from the department's own site. Keep in sync with
  // markets/sled/clients/doit/client.manifest.ts — BrandingContext reads THIS
  // map, ChooseClientScreen reads THAT one, and nothing asserts they agree.
  doit: {
    id: 'doit',
    loginSlug: 'doit',
    // DoIT is the department's own public shorthand, and it is what the sidebar
    // lockup, the login hero and the client picker all carry. The full
    // "Maryland Department of Information Technology" needed three lines in a
    // 384px hero column and wrapped to two in a 285px picker cell; it is now
    // expanded once, on the Data Sources screen, where naming the tenant
    // precisely is the point.
    name: 'Maryland DoIT',
    shortName: 'Maryland DoIT',
    nameLines: ['Maryland DoIT'],
    tagline: 'Voice of the Resident',
    logo: '/logos/maryland-doit-mark.svg',
    favicon: '/logos/maryland-doit-mark.svg',
    primaryColor: '#1a4480',
    navLabels: { ask: 'Ask VOCE' },
  },
  // ─── SLED market — AMISA ────────────────────────────────────────
  // The association, not a school. Public backdrop (mission, motto, staff of 7,
  // ~25 countries) is real and sourced to amisa.us and the RFP Q&A document;
  // every operational figure is illustrative and every member school on the
  // roster is fictional. The Data Sources screen carries the full statement.
  //
  // primaryColor is the TRUE logo red. The theme's `brand` token is a darkened
  // #B22A26 instead — see the note in the client manifest — because #DB3D38 is
  // 4.43:1 on white and `brand` fills every primary button. This field is used
  // for the login hero accent and the picker tile edge, where a brand-accurate
  // red is right and no text sits on it. Keep in sync with
  // markets/sled/clients/amisa/client.manifest.ts.
  amisa: {
    id: 'amisa',
    loginSlug: 'amisa',
    name: 'AMISA',
    shortName: 'AMISA',
    nameLines: ['AMISA'],
    tagline: 'Better Together',
    logo: '/logos/amisa-mark.png',
    favicon: '/logos/amisa-mark.png',
    primaryColor: '#DB3D38',
    navLabels: { ask: 'Ask AMISA' },
  },
  // ─── SLED market — Comptroller of Maryland ──────────────────────
  // "Trusted Revenue Data" (v3: Revenue Operations, Fraud Detection and BI,
  // and Strategic Communications on one warehouse). A first-meeting prototype: the agency's name is
  // shown and labelled illustrative, with a neutral product mark — no seal, no
  // official logo, no staff names, and the officeholder is never named. Public
  // facts are real and cited; everything operational is illustrative. Keep in
  // sync with markets/sled/clients/md-comptroller/client.manifest.ts.
  md_comptroller: {
    id: 'md_comptroller',
    loginSlug: 'comptroller',
    name: 'Comptroller of Maryland',
    shortName: 'MD Comptroller',
    nameLines: ['Comptroller', 'of Maryland'],
    tagline: 'Trusted Revenue Data · Illustrative',
    logo: '/logos/md-comptroller-mark.svg',
    favicon: '/logos/md-comptroller-mark.svg',
    primaryColor: '#0B5563',
    navLabels: { ask: 'Ask the AI', audiencePlan: 'Audience Plan', packageReview: 'Package', approvalBoard: 'Approval Board', channelSchedule: 'Channel Schedule', results: 'Results', execView: 'Executive View', fraudWorkspace: 'Fraud Workspace', warehouseHealth: 'Data Health and Lineage', caseFiles: 'Cases', dataFoundation: 'Architecture' },
  },
  // SLED — Superior Court of California, County of Los Angeles. "Ask AI",
  // Jeff and Nancy's KPI dashboard (Oct 18 requirements). Logo is the Court's
  // official seal and favicon from lacourt.ca.gov. No data notice on screen.
  // Keep in sync with markets/sled/clients/sclac/client.manifest.ts.
  sclac: {
    id: 'sclac',
    loginSlug: 'sclac',
    name: 'Superior Court of Los Angeles County',
    shortName: 'LA Superior Court',
    nameLines: ['Superior Court', 'of Los Angeles County'],
    tagline: 'Ask AI',
    logo: '/logos/sclac-seal.png',
    favicon: '/logos/sclac-favicon.ico',
    primaryColor: '#005EA2',
    navLabels: { ask: "Today's briefing", cxProgram: 'Experience Index', scorecard: 'Scorecard', kriPanel: 'KRI panel', divisionSpaces: 'Division spaces', courthouseComparison: 'Courthouse comparison' },
  },
  // ─── Healthcare market (proves the platform is multi-market) ────
  riverside_health: {
    id: 'riverside_health',
    loginSlug: 'riverside',
    name: 'Riverside Health System',
    shortName: 'Riverside',
    nameLines: ['Riverside', 'Health System'],
    tagline: 'Care Intelligence Platform',
    logo: '/logos/fs-logo.svg',
    favicon: '/logos/fs-logo.svg',
    primaryColor: '#0F766E',
    navLabels: { journey: 'Patient Journey', risk: 'Clinical Signals' },
  },
  lyte_fiber: {
    id: 'lyte_fiber',
    loginSlug: 'lyte',
    name: 'Lyte Corporate Intelligence',
    shortName: 'Lyte',
    nameLines: ['Lyte Corporate', 'Intelligence'],
    tagline: 'Churn · Competition · Markets',
    logo: '/logos/lyte-fiber-icon.svg',
    favicon: '/logos/lyte-fiber-icon.svg',
    primaryColor: '#002D69',
    navLabels: { ask: 'Ask the AI', churnRetention: 'Churn and Retention', competitiveDynamics: 'Competitive Dynamics', marketExpansion: 'Market and Expansion', acquisitionOnboarding: 'Data Foundation', platformArchitecture: 'Architecture' },
  },
  rain: {
    id: 'rain',
    loginSlug: 'rain',
    name: 'RAIN',
    shortName: 'RAIN',
    nameLines: ['RAIN', 'University of Nevada, Reno'],
    tagline: 'Value-Based Care Intelligence',
    logo: '/logos/rain-logo.svg',
    favicon: '/logos/rain-logo.svg',
    primaryColor: '#003366',
    navLabels: { ask: 'Ask AI' },
  },
  corven: {
    id: 'corven',
    loginSlug: 'corven',
    name: 'Corven Energy',
    shortName: 'Corven',
    nameLines: ['Corven Energy'],
    tagline: 'Workforce Readiness',
    logo: '/logos/corven-mark.svg',
    favicon: '/logos/corven-mark.svg',
    primaryColor: '#0E4F5C',
    navLabels: { ask: 'Ask Corven' },
  },
  mdh: {
    id: 'mdh',
    loginSlug: 'mdh',
    name: 'Maryland Department of Health',
    shortName: 'MDH',
    nameLines: ['Maryland Department', 'of Health'],
    tagline: 'LTSS & Medicaid Intelligence',
    logo: '/logos/mdh-ltss-mark.svg',
    favicon: '/logos/mdh-ltss-mark.svg',
    primaryColor: '#1a4480',
    navLabels: { ask: 'Ask the AI', journey: 'LTSS & Medicaid Intelligence', risk: 'Compliance & Program Integrity Signals' },
  },
};

/** Where a client lands after sign-in: its `homePath`, or the briefing. */
export const homePathFor = (clientId) => CLIENTS[clientId]?.homePath ?? '/ask';
export const STORAGE_KEY = STORAGE_KEYS.selectedClient;
