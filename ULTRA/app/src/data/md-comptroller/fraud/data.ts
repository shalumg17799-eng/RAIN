/**
 * Faye's act — the data behind her cards (all illustrative and synthetic).
 *
 * The headline figures (1,240 / 37 / $186,400 / 734 · 357 · 112 / 14 = 3 + 11
 * / 23 feeds / 9 inputs from 5 sources) live in ../_shared/warehouse.ts; this
 * file breaks them down for the cards, and every breakdown sums back to its
 * headline (pinned in mdComptrollerFraud.test.ts).
 *
 * Every identifier is synthetic and masked. No real return, account, device,
 * address or preparer appears, and federal tax information appears only as an
 * access tag on the lineage view.
 *
 * The cutover: every system moved to Tax Connect on September 1, 2026, so the
 * ring's "6 legacy" are returns that reuse taxpayer accounts last active only
 * in legacy-era records — which is why no single system saw the pattern.
 */

import { DEATH_MATCH, LINEAGE, QUEUE, RING } from '../_shared/warehouse';

// ─── F1: the queue by triage score ──────────────────────────────────────────

/** Ten score bands across the 1,240 flagged returns; `ring` is the cluster's share. */
export const SCORE_BANDS = [
  { band: '0–10', count: 210, ring: 0, lane: 'fast' },
  { band: '10–20', count: 268, ring: 0, lane: 'fast' },
  { band: '20–30', count: 256, ring: 0, lane: 'fast' },
  { band: '30–40', count: 140, ring: 0, lane: 'standard' },
  { band: '40–50', count: 139, ring: 21, lane: 'standard' },
  { band: '50–60', count: 115, ring: 16, lane: 'standard' },
  { band: '60–70', count: 54, ring: 0, lane: 'high' },
  { band: '70–80', count: 31, ring: 0, lane: 'high' },
  { band: '80–90', count: 17, ring: 0, lane: 'high' },
  { band: '90–100', count: 10, ring: 0, lane: 'high' },
] as const;

// ─── F2: the ring ───────────────────────────────────────────────────────────

/** The ring's cluster id, as the graph, the hold and the referral package name it. */
export const RING_CLUSTER = 'C-1';

/** The masked last two digits of the ring's four shared bank accounts, by `RingReturn.bank`. */
export const RING_ACCOUNT_SUFFIXES = ['41', '07', '93', '58'] as const;

/** Returns filed per day across the cluster's 9 days. */
export const RING_TIMELINE = [2, 3, 5, 6, 7, 5, 4, 3, 2] as const;

export interface RingReturn {
  id: string;
  /** 0–3: which shared bank account. */
  bank: number;
  /** 0, 1, or null: which shared device, if any. */
  device: number | null;
  path: 'taxConnect' | 'legacy';
  newAddress: boolean;
  refund: number;
  /** The one reason the vendor flagged it, alone not enough to stop it. */
  flag: string;
}

const FLAGS = ['New address', 'First-time filer', 'Refund above prior year', 'Withholding near the limit', 'Changed bank account'];

/** The 8 returns whose address had a Maryland filing history (37 − 29). */
const OLD_ADDRESS = new Set([3, 8, 13, 17, 22, 26, 31, 35]);

/** Deterministic, so the graph and the tests always agree. */
function buildRing(): RingReturn[] {
  const out: RingReturn[] = [];
  // Bank accounts carry 10, 9, 9 and 9 returns.
  const bankOf = (i: number) => (i < 10 ? 0 : i < 19 ? 1 : i < 28 ? 2 : 3);
  let total = 0;
  for (let i = 0; i < RING.returns; i += 1) {
    const refund = i === RING.returns - 1 ? RING.refundsRequested - total : 4_510 + ((i * 397) % 1_100);
    total += refund;
    out.push({
      id: `R-••••-${String(4_100 + i * 37).slice(-4)}`,
      bank: bankOf(i),
      // 25 returns came from the two shared devices; 12 from other devices.
      device: i % 3 === 2 ? null : i % 2,
      // The last 6 reuse legacy-era accounts.
      path: i >= RING.taxConnect ? 'legacy' : 'taxConnect',
      // 29 list an address with no Maryland filing history before this year.
      newAddress: !OLD_ADDRESS.has(i),
      refund,
      flag: FLAGS[i % FLAGS.length],
    });
  }
  return out;
}

export const RING_RETURNS = buildRing();

/** The side panel: the six signals that link the returns, with counts. */
export function linkingSignals(returns: RingReturn[] = RING_RETURNS) {
  const onDevices = returns.filter((r) => r.device !== null).length;
  const newAddresses = returns.filter((r) => r.newAddress).length;
  return [
    { id: 'bank', label: 'Shared bank accounts', value: `${RING.bankAccounts}`, detail: `all ${returns.length} returns deposit to one of them` },
    { id: 'device', label: 'Shared device fingerprints', value: `${RING.devices}`, detail: `${onDevices} returns filed from them` },
    { id: 'preparer', label: 'Shared preparer ID', value: `${RING.preparers}`, detail: `on all ${returns.length} returns` },
    { id: 'address', label: 'Addresses new to Maryland this year', value: `${newAddresses}`, detail: 'no filing history before this year' },
    { id: 'burst', label: 'Filing window', value: `${RING.days} days`, detail: 'peaks mid-window' },
    { id: 'paths', label: 'Across both systems', value: `${RING.taxConnect} + ${RING.legacy}`, detail: 'Tax Connect, and legacy-era accounts' },
  ];
}

// ─── F3: triage ─────────────────────────────────────────────────────────────

export const LANES = [
  { id: 'fast', label: 'Fast review', count: QUEUE.lanes.fast, tone: 'success', blurb: 'Flagged for a single reason, and prior-year income and employer withholding match. An analyst confirms in one screen.' },
  { id: 'standard', label: 'Standard', count: QUEUE.lanes.standard, tone: 'info', blurb: 'More than one flag, or a partial match. The usual case review.' },
  { id: 'high', label: 'High risk', count: QUEUE.lanes.high, tone: 'critical', blurb: 'Strong fraud signals. Full review, and nothing is released without sign-off.' },
] as const;

/** The sample return on the reason card. */
export const REASON_CARD = {
  id: 'R-••••-2290',
  lane: 'Fast review',
  flaggedFor: 'New address',
  clearsOn: ['Prior-year income matches', 'Employer withholding (W-2) matches', 'Bank account used for 4 prior refunds'],
  score: 14,
} as const;

/** Model performance on last season's adjudicated returns (illustrative backtest). */
export const MODEL_PERFORMANCE = {
  backtestReturns: 9_860,
  fastLaneClearedPct: 96,
  fraudMissedInFastLane: 0.4,
  reviewedBy: 'Fraud Detection and BI, before each season',
} as const;

// ─── F4: the load that failed ───────────────────────────────────────────────

/** The death-record file's columns, last month and this month. */
export const LAYOUT_DIFF = {
  before: ['record_id', 'ssn_hash', 'last_name', 'date_of_death', 'state', 'load_date'],
  after: ['record_id', 'date_of_death', 'ssn_hash', 'last_name', 'state', 'load_date'],
} as const;

export const VALIDATION = [
  { id: 'rows', label: 'Row count', detail: 'Within 2% of last month', pass: true },
  { id: 'keys', label: 'Match key coverage', detail: '100% of rows carry a match key', pass: true },
  { id: 'nulls', label: 'Null rate', detail: 'Date of death null in 0.1%, same as last month', pass: true },
  { id: 'mapping', label: 'Column mapping', detail: 'New order mapped by name, not position', pass: true },
] as const;

/** The 14 paused refunds; `matched` are the 3 that stay held after the rerun. */
export const PAUSED_REFUNDS = Array.from({ length: DEATH_MATCH.paused }, (_, i) => ({
  id: `R-••••-${String(6_310 + i * 53).slice(-4)}`,
  amount: 1_180 + ((i * 611) % 2_400),
  matched: i === 2 || i === 7 || i === 11,
}));

export const FEED_OWNER = {
  feed: 'Death-record match',
  owner: 'Revenue Administration',
  steward: 'Data match coordinator (illustrative)',
  contract: 'Monthly file; columns matched by name; row count within 5% of last month',
  notified: 'Notified when the load failed, and again when it completed',
} as const;

// ─── F5: lineage and governance ─────────────────────────────────────────────

export interface LineageSource {
  id: string;
  label: string;
  owner: string;
  freshness: string;
  /** Freshness once Faye has rerun the failed load, where it differs. */
  freshnessAfterRerun?: string;
  inputs: string[];
  /** Access tags this source's inputs carry into the score. */
  tags: string[];
}

export const LINEAGE_SOURCES: LineageSource[] = [
  { id: 'taxConnect', label: 'Tax Connect', owner: 'Revenue Administration', freshness: '6:10 AM', inputs: ['New address', 'Device reuse', 'Refund amount'], tags: ['PII masked'] },
  { id: 'legacy', label: 'Legacy-era records', owner: 'Revenue Administration', freshness: 'Frozen Aug 31', inputs: ['Prior-year income'], tags: ['FTI'] },
  { id: 'matches', label: 'Data matches', owner: 'Revenue Administration', freshness: 'Death-record load missed 5:40 AM', freshnessAfterRerun: 'Death-record load rerun 6:31 AM', inputs: ['Employer withholding match', 'Death-record match'], tags: ['PII masked'] },
  { id: 'payments', label: 'Payments and banking', owner: 'General Accounting', freshness: '4:45 AM', inputs: ['Bank account reuse'], tags: ['PII masked'] },
  { id: 'vendor', label: 'Fraud vendor', owner: 'Fraud Detection and BI', freshness: '6:00 AM', inputs: ['Vendor score', 'Vendor rule hits'], tags: [] },
];

export const LINEAGE_LAYERS = [
  { id: 'raw', label: 'Raw', detail: 'As received; contract tests on arrival', quality: 'Pass' },
  { id: 'conformed', label: 'Conformed', detail: 'One taxpayer, one return, legacy and Tax Connect aligned', quality: 'Pass' },
  { id: 'marts', label: 'Fraud mart', detail: 'Features and scores, refreshed hourly', quality: 'Pass' },
] as const;

export const ACCESS_ROLES = [
  { role: 'Fraud analyst, FTI-cleared', sees: 'Every input, identifiers unmasked for assigned cases', fti: true },
  { role: 'BI analyst', sees: 'Every input, personal identifiers masked', fti: false },
  { role: 'Revenue Operations leadership', sees: 'Aggregates and trends only', fti: false },
  { role: 'Communications', sees: 'Aggregate figures cleared for release only', fti: false },
] as const;

export const AUDIT_LOG = [
  { at: '6:42 AM', who: 'Fraud analyst (FTI-cleared)', what: 'Viewed score lineage, return R-••••-2290' },
  { at: '6:31 AM', who: 'Load monitor', what: 'Death-record load rerun completed; 14 dependent refunds rescored', afterRerun: true },
  { at: '6:18 AM', who: 'BI analyst', what: 'Viewed fraud mart, identifiers masked' },
  { at: '5:40 AM', who: 'Load monitor', what: 'Death-record load failed contract test; 14 dependent releases paused' },
  { at: 'Sunday, 9:05 PM', who: 'Data catalog', what: 'Owner confirmed for 3 new Tax Connect tables' },
] as const;

export const QUALITY_RULES = [
  { id: 'fresh', label: 'Freshness', rule: 'Each feed lands within its schedule window, or dependent actions pause' },
  { id: 'complete', label: 'Completeness', rule: 'Row counts within tolerance of the prior load; every row carries its key' },
  { id: 'valid', label: 'Validity', rule: 'Types, ranges, and code values match the feed contract' },
  { id: 'contract', label: 'Contract', rule: 'Columns matched by name; a new or missing column fails the load and alerts the owner' },
] as const;

// ─── F6: act ────────────────────────────────────────────────────────────────

/** Four analysts take the fast lane, about 180 each. */
export const ANALYSTS = [
  { name: 'K. Osei', count: 184 },
  { name: 'L. Ferreira', count: 184 },
  { name: 'D. Kim', count: 183 },
  { name: 'S. Patel', count: 183 },
] as const;

export const REFERRAL_CONTENTS = [
  'Link analysis: the 37 returns, 4 accounts, 2 devices, and 1 preparer ID',
  'Filing timeline across the 9 days',
  "Each return's flags and the signals that link it",
  'Source lineage for every input',
] as const;

/** Two smaller clusters the same link analysis found this week (side question). */
export const SIMILAR_CLUSTERS = [
  { id: 'C-2', returns: 6, shared: '1 bank account and 1 device', refunds: 27_900 },
  { id: 'C-3', returns: 5, shared: '1 preparer ID and 2 addresses', refunds: 19_400 },
] as const;

export { LINEAGE };
