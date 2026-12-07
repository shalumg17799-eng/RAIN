/**
 * Comptroller of Maryland — v3 demo data ("One trusted revenue data foundation,
 * three decision-makers"), with spec v4's addition to Rhea's act: spend against
 * budget and possible duplicate payments (R4a), and readiness of the financial
 * data for the new statewide ERP that replaces FMIS (R4b); the receivables
 * forecast moves to R5. Rhea (Revenue Operations), Faye (Fraud Detection and
 * BI) and Stella (Strategic Communications) read from one governed warehouse.
 *
 * Every figure the v3 screens show is written down here, once. Chat copy,
 * KPI strips, cards and pages read these constants; the v3 test re-derives
 * every sum below and greps the flow text for each figure.
 *
 * Reconciliations this file guarantees:
 *   • refunds: legacy 98,300 + Tax Connect 116,900 − 600 reissues = 214,600;
 *     COMStat's 207,100 is Friday's partial load;
 *   • queue: 1,240 = the 37-return ring + 1,203 others, and the 1,203 split
 *     734 fast + 357 standard + 112 high risk; 734 / 1,240 = 59%;
 *   • ring: 37 returns = 31 Tax Connect + 6 legacy;
 *   • death-record match: 14 paused = 3 held + 11 released;
 *   • fast lane: 4 analysts, about 180 returns each;
 *   • duplicate payments: 23 pairs summing to $4.2 million (revops/data.ts);
 *   • ERP readiness: the 5 data areas' equal-weight mean, 79.6%, rounds to
 *     the 80% overall; about 1 in 6 of the 61,000 vendor records (10,200) is
 *     duplicated or inactive.
 *
 * Decisions taken where the spec contradicts itself (recorded, not silent):
 *   • R1 asks "Want to start with the refund numbers?" but the turns run
 *     R1 → R2 (collections) → R3 (refunds). The golden path follows the turn
 *     order, and R1's closing question points at collections.
 *   • Holding the ring, rerunning the load and publishing the reconciled
 *     figure are each their own short action turn, so a person decides at
 *     every gate and the highlighted path never skips a beat.
 *   • The spec's /architecture route belongs to another tenant; this one's is
 *     /data-foundation, labeled "Architecture".
 *   • v4 names no agencies for "3 agencies running ahead of plan", so the
 *     agencies are masked (Agency A to H) rather than pinning overspending on
 *     a real agency. Where v4 gives a readiness area no issue count or owner,
 *     the count is illustrative and the owner is a division or role.
 *   • R4 stays a capability showcase (spec v4 positioning note): no ERP
 *     requirement, vendor, migration approach or completion date is shown.
 *
 *   • Public facts were checked against their sources on Oct 26, 2026, and the
 *     agency's own words win where the spec differs: this season's fraud
 *     figure is the May release's $44 million (the spec's $15 million was an
 *     April interim count); the processing KPI is the May release's 90% within
 *     two days (the spec's four-day figure comes only from the budget
 *     analysis); and every system moved to Tax Connect on September 1, 2026,
 *     so "legacy" means the legacy-era records and the months before the
 *     cutover, never a system still taking returns. The refund figures are
 *     therefore fiscal year to date, July through October, and straddle the
 *     cutover: legacy counts July and August, Tax Connect counts September
 *     on, and the 600 deduplicated returns were reissued across the cutover.
 *     The April interim count ("more than 5,000 suspicious returns") is not
 *     shown: the May release superseded it and does not restate it.
 *   • Stella's S2 chip reads "Send the protection package for approval":
 *     v2 already uses "Send for approval" for the Tax Connect package. Typed
 *     after the protection package, "Send for approval" still reaches S2a
 *     (comms manifest, resolveFlowKey).
 *
 * Guardrails (spec §2, §15), pinned by the hygiene test:
 *   • no real attendee or staff names, no officeholder name, no meeting date,
 *     no election date;
 *   • no audit findings and no figures quoted from the legislative budget
 *     analysis; public figures cite the agency's own releases and testimony;
 *   • no warehouse vendor or platform named anywhere.
 *
 * Timeless: weekdays and times of day only, never a calendar "today".
 */

import { V3_SOURCES } from './warehouse.lib';
export { V3_PERSONAS, R_CHIPS, R_EXPLORE, F_CHIPS, F_EXPLORE, S_CHIPS, S_EXPLORE, HANDOFFS, V3_SOURCES } from './warehouse.lib';
export type { V3PersonaKey } from './warehouse.lib';

/** The public backdrop shown on Data Sources for Rhea and Faye. */
export const V3_PUBLIC_FACTS: [string, string][] = [
  ['Revenue Operations', 'Supports more than $27 billion in annual state revenue across 6 operational divisions'],
  ['Office of Revenue Operations and Accounting', 'Compliance, Fraud Detection and BI, General Accounting, Revenue Administration, and Taxpayer Services, supporting the Board of Revenue Estimates'],
  ['Total revenue collected, FY 2025', '$36.2 billion, net of refunds; about 2.7 million refunds a year'],
  ['Fraud, 2026 tax season', '$44 million in fraudulent refund attempts stopped (May 2026)'],
  ['Processing, 2026 tax season', '90% of electronically filed returns processed within two days (May 2026)'],
  ['Accounts receivable', '$826 million (FY 2024) to $731 million (FY 2025)'],
  ['Maryland Tax Connect', 'Individual taxpayers joined business taxpayers on September 1, 2026, replacing systems more than 30 years old'],
  ['Financial Management Information System (FMIS)', "The state's accounting system of record: R*STARS (general ledger) and ADPICS (procurement and accounts payable), supported by DoIT; the office sought information on a cloud ERP replacement in a December 2025 request for information"],
];

/** The source line under the backdrop on Data Sources. */
export const V3_FACTS_SOURCES =
  'Sources: Comptroller of Maryland news releases (March 10, May 19, and June 15, 2026) · Comptroller briefing to the House Ways and Means Committee (January 22, 2026) · FY 2027 budget testimony · Maryland Manual · Maryland DoIT, Financial Management Information System · Comptroller request for information BPM054669, cloud-based ERP (December 2025)';

/** The data posture for Rhea and Faye (Data Sources screen). */
export const V3_DISCLOSURES = [
  'The Comptroller of Maryland is an illustrative target example for a first conversation, not a customer. No seal, no official logo, and no agency template is used.',
  'THE OFFICEHOLDER IS NEVER NAMED, no attendee or staff member is named, and no election date appears anywhere.',
  'Rhea M., Faye D., and Stella R. are REPRESENTATIVE personas modeled on roles, not real people.',
  'Every operational figure is illustrative and synthetic: the refund counts and their reconciliation, collections against plan, spend against budget by agency, the 23 possible duplicate payments, the ERP data readiness scores, the receivables forecast, the 1,240-return queue and its lanes, the 37-return cluster, the 23 feeds and the missed death-record load, lineage, owners, access tags, and the audit log. They reconcile with each other; they are not the office’s numbers.',
  'NO REAL TAXPAYER DATA OR FEDERAL TAX INFORMATION appears. Every return, bank account, device, address, and preparer identifier is synthetic and masked. Federal tax information appears only as an access tag, the way the warehouse would label it.',
  'The warehouse is VENDOR-AGNOSTIC. No platform is named; the office\'s current platform and standards are a discovery question.',
  'Nothing is held, released, referred, or published in any real system. A person decides at every gate, and every action in the demo is simulated.',
];

// ─── Divisions (spec §2, §10 R1) ────────────────────────────────────────────

export type Status = 'ok' | 'watch' | 'alert';

export interface Division {
  id: string;
  name: string;
  /** Illustrative status and one-line note; the alert follows the demo state. */
  status: Status;
  note: string;
}

export const DIVISIONS: Division[] = [
  { id: 'rad', name: 'Revenue Administration', status: 'watch', note: 'Refund counts disagree across 3 reports' },
  { id: 'compliance', name: 'Compliance', status: 'ok', note: 'Collections on plan' },
  { id: 'fdbi', name: 'Fraud Detection and BI', status: 'alert', note: 'Queue up 40% from last week; 1 feed failed' },
  { id: 'taxpayer', name: 'Taxpayer Services', status: 'ok', note: 'Call volume within plan' },
  { id: 'accounting', name: 'General Accounting', status: 'ok', note: 'Month-end close on schedule' },
  { id: 'estimates', name: 'Bureau of Revenue Estimates', status: 'ok', note: 'Forecast refreshed Friday' },
];

// ─── Rhea: revenue, refunds, receivables (illustrative unless sourced) ──────

export const REVENUE_YTD = { value: '$11.4B', note: 'On plan' } as const;

/** R2: collections against plan, by tax type, $ billions fiscal year to date. Percent above (+) or below (−) plan. */
export const COLLECTIONS_BY_TYPE = [
  { id: 'pit', label: 'Personal income', planPct: 1.2, plan: 7.5, actual: 7.59 },
  { id: 'sales', label: 'Sales and use', planPct: 0, plan: 2.41, actual: 2.41 },
  { id: 'corporate', label: 'Corporate income', planPct: -3, plan: 1.0, actual: 0.97 },
] as const;

/** R2: median days from filing to refund, Tax Connect since the cutover against legacy before it. */
export const REFUND_CYCLE_DAYS = { taxConnect: 6, legacy: 11 } as const;

/** R3: refunds issued fiscal year to date (July on), counted four ways. */
export const REFUNDS = {
  legacy: 98_300,
  taxConnect: 116_900,
  comstat: 207_100,
  dedupedReissues: 600,
  reconciled: 214_600,
  systemOfRecord: 'Warehouse refund mart',
} as const;

export const REFUND_ROWS = [
  { id: 'legacy', label: 'Legacy report', value: REFUNDS.legacy, asOf: 'Final, Aug 31', basis: 'Legacy refunds only, July and August, before the cutover' },
  { id: 'taxConnect', label: 'Tax Connect dashboard', value: REFUNDS.taxConnect, asOf: 'Monday, 6:00 AM', basis: 'Tax Connect refunds only, since September 1' },
  { id: 'comstat', label: 'COMStat deck', value: REFUNDS.comstat, asOf: 'Friday, 2:00 PM', basis: "Friday's partial load" },
  { id: 'reconciled', label: 'Reconciled (warehouse refund mart)', value: REFUNDS.reconciled, asOf: 'Monday, 6:15 AM', basis: `Both systems, less ${REFUNDS.dedupedReissues} returns reissued across the cutover` },
] as const;

/** R4: receivables, last year's public figure to the June 30 forecast. */
export const RECEIVABLES = {
  fy2024: 826,
  lastYear: 731,
  forecastJune: 690,
  /** Accounts reached within 30 days resolve about this many times as often. */
  earlyContactLift: 2,
} as const;

/** R4a and R4b (spec v4): spend, duplicate payments, and readiness for the new ERP. Detail in revops/data.ts. */
export const SPEND = {
  pctOfBudget: 31,
  throughMonth: 'October',
  paceTargetPct: 33,
  agenciesAhead: 3,
  duplicatePairs: 23,
  duplicateAmount: 4_200_000,
} as const;

export const ERP_READINESS = {
  overall: 80,
  targetPct: 95,
  vendorRecords: 61_000,
  vendorIssueShare: '1 in 6',
  dormantCodes: 412,
  dormantYears: 3,
  ledgerYears: 30,
} as const;

// ─── Faye: the queue, the ring, the feeds (illustrative) ────────────────────

export const QUEUE = {
  total: 1_240,
  lastWeekGrowthPct: 40,
  ring: 37,
  lanes: { fast: 734, standard: 357, high: 112 },
  fastAnalysts: 4,
  perAnalyst: 180,
  likelyLegitPct: 59,
  holdDaysNow: 9.5,
  holdDaysTarget: 3,
  clearBy: 'Thursday',
} as const;

/** The returns left after the ring is held. */
export const QUEUE_REMAINING = QUEUE.total - QUEUE.ring;

export const RING = {
  returns: 37,
  refundsRequested: 186_400,
  bankAccounts: 4,
  devices: 2,
  preparers: 1,
  newAddresses: 29,
  taxConnect: 31,
  legacy: 6,
  days: 9,
} as const;

export const DEATH_MATCH = {
  paused: 14,
  matched: 3,
  released: 11,
  arrived: 'Saturday',
  reason: 'New column order',
} as const;

/** The load monitor's 23 feeds. One fails until the rerun. */
export interface Feed {
  id: string;
  name: string;
  source: string;
  schedule: string;
  owner: string;
  freshness: string;
  /** Set on the one feed that fails until the load is rerun. */
  failsUntilRerun?: boolean;
}

export const FEEDS: Feed[] = [
  { id: 'tc-returns', name: 'Tax Connect returns', source: 'Tax Connect', schedule: 'Hourly', owner: 'Revenue Administration', freshness: '6:10 AM' },
  { id: 'tc-payments', name: 'Tax Connect payments', source: 'Tax Connect', schedule: 'Hourly', owner: 'Revenue Administration', freshness: '6:05 AM' },
  { id: 'tc-refunds', name: 'Tax Connect refunds', source: 'Tax Connect', schedule: 'Hourly', owner: 'Revenue Administration', freshness: '6:05 AM' },
  { id: 'tc-accounts', name: 'Tax Connect accounts', source: 'Tax Connect', schedule: 'Daily', owner: 'Taxpayer Services', freshness: '2:10 AM' },
  { id: 'tc-sessions', name: 'Tax Connect device and session', source: 'Tax Connect', schedule: 'Hourly', owner: 'Fraud Detection and BI', freshness: '6:00 AM' },
  { id: 'smart-returns', name: 'Legacy-era returns', source: 'Legacy (SMART)', schedule: 'Archive, read-only', owner: 'Revenue Administration', freshness: 'Frozen Aug 31' },
  { id: 'smart-refunds', name: 'Legacy-era refunds', source: 'Legacy (SMART)', schedule: 'Archive, read-only', owner: 'Revenue Administration', freshness: 'Frozen Aug 31' },
  { id: 'cacs-collections', name: 'Legacy-era collections', source: 'Legacy (CACS)', schedule: 'Archive, read-only', owner: 'Compliance', freshness: 'Frozen Aug 31' },
  { id: 'cacs-contacts', name: 'Legacy-era contact history', source: 'Legacy (CACS)', schedule: 'Archive, read-only', owner: 'Compliance', freshness: 'Frozen Aug 31' },
  { id: 'death-match', name: 'Death-record match', source: 'Data match', schedule: 'Monthly', owner: 'Revenue Administration', freshness: 'Last month', failsUntilRerun: true },
  { id: 'w2-match', name: 'Employer withholding match', source: 'Data match', schedule: 'Weekly', owner: 'Revenue Administration', freshness: 'Sunday' },
  { id: 'prior-year', name: 'Prior-year returns', source: 'Data match', schedule: 'Annual', owner: 'Revenue Administration', freshness: 'Season start' },
  { id: 'prisoner-match', name: 'Incarceration match', source: 'Data match', schedule: 'Monthly', owner: 'Revenue Administration', freshness: 'This month' },
  { id: 'bank-deposits', name: 'Bank deposits', source: 'Payments and banking', schedule: 'Daily', owner: 'General Accounting', freshness: '4:30 AM' },
  { id: 'refund-disbursements', name: 'Refund disbursements', source: 'Payments and banking', schedule: 'Daily', owner: 'General Accounting', freshness: '4:30 AM' },
  { id: 'bank-history', name: 'Bank account history', source: 'Payments and banking', schedule: 'Daily', owner: 'Fraud Detection and BI', freshness: '4:45 AM' },
  { id: 'vendor-scores', name: 'Fraud vendor scores', source: 'Fraud vendor', schedule: 'Hourly', owner: 'Fraud Detection and BI', freshness: '6:00 AM' },
  { id: 'vendor-rules', name: 'Fraud rule hits', source: 'Fraud vendor', schedule: 'Hourly', owner: 'Fraud Detection and BI', freshness: '6:00 AM' },
  { id: 'preparer-registry', name: 'Preparer registry', source: 'Preparer registry', schedule: 'Weekly', owner: 'Compliance', freshness: 'Sunday' },
  { id: 'crm-cases', name: 'MyCOMConnect cases', source: 'MyCOMConnect CRM', schedule: 'Hourly', owner: 'Taxpayer Services', freshness: '6:00 AM' },
  { id: 'crm-calls', name: 'MyCOMConnect contacts', source: 'MyCOMConnect CRM', schedule: 'Hourly', owner: 'Taxpayer Services', freshness: '6:00 AM' },
  { id: 'estimates', name: 'Revenue estimates forecast', source: 'Revenue Estimates', schedule: 'Monthly', owner: 'Revenue Estimates', freshness: 'Friday' },
  { id: 'adjudication', name: 'Adjudication outcomes', source: 'Case management', schedule: 'Hourly', owner: 'Fraud Detection and BI', freshness: '6:05 AM' },
];

export const FEEDS_TOTAL = FEEDS.length;

/** Data-match loads on time this month (the KPI). The death-record load is the miss. */
export const MATCH_LOADS = { total: 6, onTimeBeforeRerun: 5 } as const;

/** F5: the fraud score's inputs. */
export const LINEAGE = {
  inputs: 9,
  sources: 5,
  documentedPct: 78,
} as const;

// ─── KPI strips (spec §7) ───────────────────────────────────────────────────

export interface Kpi {
  id: string;
  label: string;
  /** What the strip's narrow tile shows; `label` is the full name. */
  short: string;
  value: string;
  note: string;
  /** Green note when true, amber when false. */
  good: boolean;
  /** Public figures carry their source; everything else is illustrative. */
  source?: keyof typeof V3_SOURCES;
}

/** The cross-persona facts a KPI strip moves on. */
export interface WarehouseFacts {
  loadRerun?: boolean;
  held?: boolean;
  referred?: boolean;
  published?: boolean;
  triaged?: boolean;
}

const fmt = (n: number) => n.toLocaleString('en-US');

export function rheaKpis(s: WarehouseFacts = {}): Kpi[] {
  const healthy = s.loadRerun ? FEEDS_TOTAL : FEEDS_TOTAL - 1;
  return [
    { id: 'revenue', label: 'Revenue collected, fiscal year to date', short: 'Revenue, FY to date', value: REVENUE_YTD.value, note: 'On plan', good: true },
    { id: 'refunds', label: 'Refunds issued, fiscal year to date', short: 'Refunds, FY to date', value: fmt(REFUNDS.reconciled), note: s.published ? 'Published' : '3 reports disagree', good: Boolean(s.published) },
    { id: 'eReturns', label: 'E-filed returns processed within two days', short: 'E-returns within 2 days', value: '90%', note: 'Public · 2026 tax season', good: true, source: 'processingRelease' },
    { id: 'receivables', label: 'Accounts receivable', short: 'Accounts receivable', value: `$${RECEIVABLES.lastYear}M`, note: `Public · down from $${RECEIVABLES.fy2024}M`, good: true, source: 'testimony' },
    { id: 'fraud', label: 'Fraudulent refund attempts stopped, 2026 tax season', short: 'Fraud stopped, season', value: '$44M', note: 'Public · May 2026', good: true, source: 'processingRelease' },
    { id: 'feeds', label: 'Data feeds healthy', short: 'Data feeds healthy', value: `${healthy} of ${FEEDS_TOTAL}`, note: s.loadRerun ? 'All feeds on time' : '1 failed overnight', good: Boolean(s.loadRerun) },
    { id: 'spend', label: 'Spend against annual budget', short: 'Spend against budget', value: `${SPEND.pctOfBudget}%`, note: `On pace · about ${SPEND.paceTargetPct}% by end of ${SPEND.throughMonth}`, good: true },
    { id: 'readiness', label: 'ERP data readiness', short: 'ERP data readiness', value: `${ERP_READINESS.overall}%`, note: `Up · target ${ERP_READINESS.targetPct}% before cutover`, good: false },
  ];
}

export function fayeKpis(s: WarehouseFacts = {}): Kpi[] {
  const loads = s.loadRerun ? MATCH_LOADS.total : MATCH_LOADS.onTimeBeforeRerun;
  return [
    { id: 'queue', label: 'Returns in adjudication', short: 'Returns in adjudication', value: fmt(QUEUE.total), note: `Up ${QUEUE.lastWeekGrowthPct}% on last week`, good: false },
    { id: 'precision', label: 'Flag precision', short: 'Flag precision', value: '52%', note: 'Target 75%', good: false },
    { id: 'holdDays', label: 'Median days a legitimate refund is held', short: 'Days a legitimate refund waits', value: String(QUEUE.holdDaysNow), note: s.triaged ? `Fast lane projects ${QUEUE.holdDaysTarget} days` : `Target ${QUEUE.holdDaysTarget} days`, good: Boolean(s.triaged) },
    { id: 'rings', label: 'Rings identified this season', short: 'Rings this season', value: '11', note: s.held ? '1 held today' : 'Clusters of 5+ linked returns', good: true },
    { id: 'loads', label: 'Data-match loads on time', short: 'Match loads on time', value: `${loads} of ${MATCH_LOADS.total}`, note: s.loadRerun ? 'Death-record load rerun' : 'Death-record load missed', good: Boolean(s.loadRerun) },
    { id: 'lineage', label: 'Tables with lineage and owner', short: 'Tables with lineage', value: `${LINEAGE.documentedPct}%`, note: 'Target 100%', good: true },
  ];
}

// ─── The season summary Faye shares (spec §10 F6, S1) ───────────────────────

/**
 * What Fraud Detection and BI shares at F6: aggregate figures only, no case
 * details. The headline is the agency's own public May 2026 figure, so the
 * summary Stella receives matches what the office has already said (the
 * spec's April "$15 million" was an interim count, superseded in May).
 */
export const SHARED_SUMMARY = {
  fraudStopped: '$44 million',
  fraudStoppedShort: '$44M',
  season: '2026 tax season',
  /** Key of V3_SOURCES that states the headline. */
  source: 'processingRelease',
  publicMatch: 'Matches the May 2026 public release',
  /** Times the office has told it publicly, and as a taxpayer-facing story. */
  publicMentions: 2,
  taxpayerStories: 0,
  caseDetails: false,
} as const;

// ─── Data foundation strip (spec §10, §12.1) ────────────────────────────────

/** The seven source families (FMIS joined in v4) and three warehouse layers the strip shows. */
export const FOUNDATION_SOURCES = [
  { id: 'legacy', label: 'Legacy', full: 'Legacy (SMART, CACS)' },
  { id: 'taxConnect', label: 'Tax Connect', full: 'Tax Connect (Integrated Tax System)' },
  { id: 'matches', label: 'Data matches', full: 'Data matches: death records, employer withholding' },
  { id: 'payments', label: 'Payments', full: 'Payments and banking' },
  { id: 'vendor', label: 'Vendor scores', full: 'Fraud vendor scores' },
  { id: 'crm', label: 'CRM', full: 'MyCOMConnect CRM' },
  { id: 'finance', label: 'FMIS', full: 'FMIS: R*STARS ledger, ADPICS payments (until the new ERP)' },
] as const;

export const FOUNDATION_LAYERS = [
  { id: 'raw', label: 'Raw' },
  { id: 'conformed', label: 'Conformed' },
  { id: 'marts', label: 'Marts' },
] as const;

export type FoundationId = (typeof FOUNDATION_SOURCES)[number]['id'] | (typeof FOUNDATION_LAYERS)[number]['id'] | 'governance';

/**
 * Each warehouse turn says what it reads in its own chatFlows.json entry, as
 * `foundation: FoundationId[]`; `onFlowEnter` hands that list to the store
 * (`noteFlow`) and the strip under the input lights it. A turn without the
 * field lights nothing.
 */
export const FOUNDATION_IDS: FoundationId[] = [
  ...FOUNDATION_SOURCES.map((s) => s.id),
  ...FOUNDATION_LAYERS.map((l) => l.id),
  'governance',
];
