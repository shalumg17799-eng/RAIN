/**
 * Lyte Corporate Intelligence — every figure the demo shows, defined once.
 *
 * Chat text, signal cards, KPI tiles, answer cards and pages all quote these, so
 * no two surfaces can disagree. `lyteFiber.test.ts` asserts the arithmetic that
 * ties them together (412 × $76 × 3, 112 − 97 = 9 + 4 + 2, 4,860 / 5,180…).
 *
 * Two kinds of fact live here:
 *   • PUBLIC — Lyte's sourced backdrop (spec §2). Real, and cited on the Data
 *     Sources page. Used nowhere else.
 *   • Everything else — illustrative sample data (spec §1 data posture),
 *     internally consistent, never Lyte's. Competitors are never named, the
 *     acquired company is fictional, and the regional GMs stay unnamed.
 *
 * Decisions the spec left open are marked "plan D<n>" (Docs/Plans/
 * LyteFiber-CorpIntel-Plan.md §2).
 */

export const ILLUSTRATIVE = 'Illustrative sample data, not Lyte data.';

/** The three leaders, in demo order. */
export const PERSONAS = {
  cx: 'lyte_cx',
  revenue: 'lyte_revenue',
  planning: 'lyte_planning',
} as const;
export type PersonaKey = keyof typeof PERSONAS;

export const LEADERS: Record<PersonaKey, { first: string; title: string }> = {
  cx: { first: 'Cora', title: 'VP of Customer Experience' },
  revenue: { first: 'Rowan', title: 'Chief Revenue Officer' },
  planning: { first: 'Parker', title: 'Director of Network Planning' },
};

// ─── Formatting ─────────────────────────────────────────────────────────────

export const usd = (n: number) => `$${Math.round(n).toLocaleString('en-US')}`;
export const usdK = (n: number) => `$${Math.round(n / 1000)}K`;
export const num = (n: number) => n.toLocaleString('en-US');
export const pct1 = (n: number) => `${n.toFixed(1)}%`;

// ─── Public backdrop (spec §2, sourced) ─────────────────────────────────────

export const PUBLIC_FACTS = [
  { fact: 'Founded', value: '2023, Houston, Texas', source: 'Lyte Fiber press release, May 2026' },
  { fact: 'Leadership', value: 'Carter Old, CEO; financial sponsor SDC Capital Partners', source: 'Lyte Fiber press release, May 2026' },
  { fact: 'Credit facility', value: '$175M inaugural credit facility, closed May 2026, led by CIBC Bank USA; funds a pipeline of nearly 20 concurrent market builds across Texas', source: 'Lyte Fiber press release, May 12, 2026' },
  { fact: 'Scale at end of 2025', value: 'Nearly 25,000 locations served; more than 3,000 active residential and business customers; four regions, seven live markets', source: 'Lyte Fiber, February 2026' },
  { fact: 'Live markets at end of 2025', value: 'Baytown, Kingsville, Marshall, Beeville, Uvalde, Jefferson, Sinton', source: 'Lyte Fiber, February 2026' },
  { fact: 'Regional headquarters', value: 'Marshall (East Texas), Beeville (Coastal Bend), Uvalde (Southwest Texas)', source: 'Lyte Fiber, February 2026' },
  { fact: 'BEAD award', value: 'About $142M ($119M federal BEAD plus $23M Texas Match Assistance Program) for about 9,700 locations across seven counties: Bee, Cass, Harris, Kleberg, Marion, Navarro, San Patricio. Provisional award, October 2025.', source: 'Lyte Fiber press release, October 2025' },
  { fact: 'BOOT Round II', value: 'Nearly $58M for Marion and Navarro Counties', source: 'Lyte Fiber, February 2026' },
  { fact: 'Network', value: 'XGS-PON, multi-gigabit symmetrical service', source: 'Lyte Fiber, February 2026' },
] as const;

// ─── The base ───────────────────────────────────────────────────────────────

export const BASE = {
  activeSubs: 6840,
  arpu: 76,
};

/** The markets the story uses (all named publicly as live at end of 2025). */
export const MARKETS = ['Marshall', 'Kingsville', 'Beeville', 'Sinton', 'Uvalde', 'Baytown', 'Jefferson'] as const;
export type Market = (typeof MARKETS)[number];

// ─── Cora: churn risk (Steps 1, 2, 5) ───────────────────────────────────────

export const DRIVERS = [
  { id: 'promo', label: 'Promotional pricing ending', short: 'Promo ending', share: 41, count: 169 },
  { id: 'service', label: 'Service issues (outages, repeat tickets)', short: 'Service issues', share: 27, count: 111 },
  { id: 'cable', label: 'Cable win-back exposure (Beeville, Sinton)', short: 'Cable win-back', share: 19, count: 78 },
  { id: 'moves', label: 'Moves', short: 'Moves', share: 13, count: 54 },
] as const;
export type DriverId = (typeof DRIVERS)[number]['id'];

export const RISK = {
  highRisk: 412,
  shareOfBasePct: 6,
  horizonDays: 90,
  /** 412 × $76 × 3 months. */
  revenueAtRisk: 412 * 76 * 3,
  saveablePct: 55,
  /** 55% of the quarter's at-risk revenue. */
  saveableRevenue: Math.round(412 * 76 * 3 * 0.55),
  firstYearChurn: { doorToDoor: 18, online: 9 },
};

/**
 * High-risk subscribers by driver and market over the next 90 days. Cable
 * exposure sits only in Beeville and Sinton (spec Step 2); Marshall's promo
 * cell is the Q4 2025 install cohort's 118 high-risk customers (Step 1).
 */
export const RISK_BY_MARKET: Record<DriverId, Record<Market, number>> = {
  promo: { Marshall: 118, Kingsville: 12, Beeville: 8, Sinton: 6, Uvalde: 5, Baytown: 17, Jefferson: 3 },
  service: { Marshall: 18, Kingsville: 34, Beeville: 12, Sinton: 9, Uvalde: 14, Baytown: 16, Jefferson: 8 },
  cable: { Marshall: 0, Kingsville: 0, Beeville: 49, Sinton: 29, Uvalde: 0, Baytown: 0, Jefferson: 0 },
  moves: { Marshall: 10, Kingsville: 9, Beeville: 8, Sinton: 5, Uvalde: 7, Baytown: 11, Jefferson: 4 },
};

/**
 * How many of each market's high-risk subscribers fall inside the 30- and
 * 60-day horizons (illustrative). Marshall's promo cohort all rolls off inside
 * 60 days (Step 1), so its 60-day promo cell is the full 118.
 */
export const RISK_HORIZON: Record<30 | 60, Record<DriverId, Record<Market, number>>> = {
  30: {
    promo: { Marshall: 41, Kingsville: 4, Beeville: 3, Sinton: 2, Uvalde: 1, Baytown: 6, Jefferson: 1 },
    service: { Marshall: 7, Kingsville: 19, Beeville: 5, Sinton: 3, Uvalde: 6, Baytown: 6, Jefferson: 2 },
    cable: { Marshall: 0, Kingsville: 0, Beeville: 21, Sinton: 10, Uvalde: 0, Baytown: 0, Jefferson: 0 },
    moves: { Marshall: 3, Kingsville: 3, Beeville: 3, Sinton: 2, Uvalde: 2, Baytown: 4, Jefferson: 1 },
  },
  60: {
    promo: { Marshall: 118, Kingsville: 7, Beeville: 5, Sinton: 4, Uvalde: 3, Baytown: 10, Jefferson: 2 },
    service: { Marshall: 12, Kingsville: 27, Beeville: 8, Sinton: 6, Uvalde: 10, Baytown: 11, Jefferson: 5 },
    cable: { Marshall: 0, Kingsville: 0, Beeville: 36, Sinton: 20, Uvalde: 0, Baytown: 0, Jefferson: 0 },
    moves: { Marshall: 6, Kingsville: 6, Beeville: 5, Sinton: 3, Uvalde: 4, Baytown: 7, Jefferson: 2 },
  },
};

export const MARSHALL_COHORT = {
  cohort: 'Q4 2025 Marshall install cohort',
  rollingOff: 380,
  windowDays: 60,
  highRisk: 118,
  personalCall: 22,
  sendDaysBefore: 30,
  promoMonths: 12,
};

// ─── Cora: network-linked churn (Step 3) ────────────────────────────────────

export const KGV07 = {
  cabinet: 'KGV-07',
  market: 'Kingsville' as Market,
  subscribers: 340,
  disconnects60d: 16,
  ratePct: 4.7,
  baselinePct: 1.5,
  multiple: 3.1,
  outages30d: 3,
  outageHours: 11,
  reliabilityCited: 9,
};

// ─── Cora: reconciliation (Step 4) ──────────────────────────────────────────

export const RECON = {
  month: 'October',
  salesforceOrders: 112,
  billingStops: 97,
  gap: 15,
  moves: 9,
  pending: 4,
  duplicates: 2,
  reconciled: 103,
  /** 103 / 6,840. */
  reconciledPct: 1.5,
  /** 112 / 6,840, the figure before reconciliation. */
  unreconciledPct: 1.6,
  contractVersion: 'Subscriber data contract v1.4',
};

// ─── Cora: retention offers (Step 5) ────────────────────────────────────────

export const OFFERS = [
  { id: 'price_lock', offer: '12-month price lock', segment: 'Promo roll-off', saveRate: 61, monthlyCost: 8, hold90: 88, recommended: true },
  { id: 'wifi7', offer: 'Wi-Fi 7 gateway upgrade', segment: 'Service-driven risk', saveRate: 48, monthlyCost: 4, hold90: 85, recommended: false },
  { id: 'credit', offer: 'Bill credit only', segment: 'Any', saveRate: 34, monthlyCost: 10, hold90: 41, recommended: false },
] as const;

export const SAVE_PLAYBOOK = {
  name: 'Promo roll-off save playbook',
  channel: 'GoCare SMS and email',
};

// ─── Cora: KPIs (spec §7) ───────────────────────────────────────────────────

export const CORA_KPIS = {
  churn: { reconciled: 1.5, unreconciled: 1.6, q2: 1.2, target: 1.2 },
  firstYear: { value: 15.8, target: 12 },
  revenueAtRisk: { subs: 412, target: 60000 },
  saveRate: { value: 52, target: 60 },
};

// ─── Rowan: competitive dynamics (Steps 6, 7) ───────────────────────────────

export const CABLE_OFFER = {
  speedMbps: 500,
  price: 40,
  promoMonths: 12,
  since: 'October 14',
  addsDropPct: 22,
  cableDisconnects: 23,
  cableDisconnectsPrior: 4,
  winLossBefore: 6.1,
  winLossNow: 2.8,
  speedBumpWithinDays: 60,
};

/**
 * Price per Mbps (Step 6). The 1 Gig and promo figures are the spec's; the
 * 500 Mbps standard prices are illustrative (plan D16), set so the spec's
 * conclusion holds: the gap is cable's promotional price, not the product.
 */
export const PRICE_PER_MBPS = [
  { tier: '500 Mbps', lyte: 0.1, cableStandard: 0.13, cablePromo: 0.08, lytePrice: 50, cableStandardPrice: 65, cablePromoPrice: 40 },
  { tier: '1 Gig', lyte: 0.07, cableStandard: 0.11, cablePromo: null, lytePrice: 70, cableStandardPrice: 110, cablePromoPrice: null },
] as const;

export const FWA = {
  networkPct: 14,
  uvaldePct: 26,
  blockGroups: 3,
  incomeBelow: 40000,
  /** Share of disconnects naming 5G home internet, by market (illustrative; Uvalde and the network-wide figure are the spec's). */
  byMarket: { Marshall: 11, Kingsville: 12, Beeville: 10, Sinton: 13, Uvalde: 26, Baytown: 15, Jefferson: 9 } as Record<Market, number>,
};

export const OVERBUILD = {
  passings: 2100,
  competitor: 'a regional fiber provider',
  evidence: 'Public permit filings and a state broadband grant award',
};

export const ROWAN_KPIS = {
  penetration: { value: 31, target: 40, targetMonth: 36 },
  grossAdds: { value: 486, momPct: -9, target: 520 },
  winLoss: { network: 4.2, beeville: 2.8, q2: 6.1, target: 5 },
  arpu: { value: 76, target: 78 },
};

// ─── Parker: market model (Steps 8, 9) ──────────────────────────────────────

export const MODEL = {
  scored: 14,
  hurdlePct: 12,
  clearing: 3,
  clearingBefore: 5,
  terminalBefore: 40,
  terminalAfter: 36,
  belowCurvePts: 4,
  month12Actual: 23,
  month12Plan: 27,
  costAerial: 1450,
  costUnderground: 2900,
  blendedPipeline: 1780,
  blendedTarget: 1850,
};

export const E07 = {
  id: 'E-07',
  region: 'East Texas',
  passings: 4200,
  costPerPassing: 1620,
  aerialShare: 88,
  hubDistanceMi: 34,
  hub: 'Marshall',
  irr: 14.6,
  paybackYears: 7.8,
};

export const C03 = {
  id: 'C-03',
  locations: 4600,
  committed: 1900,
};

export const BUILD_VS_BUY = {
  localSubs: 1300,
  upgradeSharePct: 60,
  buyCostPerPassing: 1940,
  buildCostPerPassing: 1620,
  buyIrr: 15.1,
  buildIrr: 14.6,
  rampBackMonths: 18,
  crossoverChurnPct: 20,
  buildPaybackYears: 7.8,
  buyPaybackYears: 7.2,
  buildMonthsToTarget: 36,
  buyMonthsToTarget: 18,
};

export const PARKER_KPIS = {
  blendedCost: { value: 1780, target: 1850 },
  takeRate: { actual: 23, plan: 27 },
  clearing: { value: 3, of: 14, before: 5, target: 3 },
  payback: { value: 7.8, target: 9, candidate: 'E-07' },
};

// ─── Acquired Operator A (Step 10) ──────────────────────────────────────────

export const ACQ = {
  name: 'Acquired Operator A',
  addresses: 5180,
  matched: 4860,
  review: 320,
  /** 4,860 / 5,180. */
  matchPct: 93.8,
  activeSubs: 4700,
  churnPct: 2.3,
  lyteChurnPct: 1.5,
  daysToLand: 4,
};

/** Combined base once Acquired Operator A is in the views. */
export const COMBINED_SUBS = BASE.activeSubs + ACQ.activeSubs;

// ─── Data contract and lineage ──────────────────────────────────────────────

export const CONTRACT = {
  version: 'v1.4',
  name: 'Subscriber data contract',
  semanticModel: 'Fabric semantic model, Corporate Intelligence v2.1',
};

/** Refresh times are relative, so the demo reads right whenever it runs (plan D20). */
export const REFRESH = {
  salesforce: 'Today, 5:10 AM',
  billing: 'Today, 4:45 AM',
  addressDb: 'Today, 4:30 AM',
  solarwinds: 'Live, 2 min ago',
  vetro: 'Today, 3:00 AM',
  fabric: 'Today, 5:30 AM',
  gocare: 'Today, 5:00 AM',
  competitor: 'Daily, 6:00 AM',
  census: 'ACS 5-year release',
  fcc: 'Latest public release',
  grants: 'Weekly',
  permits: 'Weekly',
  sitetracker: 'Today, 2:00 AM',
  netsuite: 'Today, 1:00 AM',
};
