/**
 * Rhea's act — the figures only her cards use. Everything shared with Faye
 * and Stella (refunds, collections by tax type, receivables, divisions) lives
 * in ../_shared/warehouse.ts; this file adds the detail behind her side turns
 * and the forecast. All illustrative.
 *
 * Reconciliations (pinned in mdComptrollerRevops.test):
 *   • the corporate shortfall is the plan − actual gap in COLLECTIONS_BY_TYPE,
 *     $30 million of estimated payments that posted after the period closed;
 *   • the forecast runs from today's balance to RECEIVABLES.forecastJune;
 *   • at the baseline contact rate the what-if returns the forecast exactly;
 *   • R4a: exactly SPEND.agenciesAhead agencies spend ahead of their plan, the
 *     pace line ends at SPEND.pctOfBudget, and the 23 pairs sum to
 *     SPEND.duplicateAmount;
 *   • R4b: the five areas' mean rounds to ERP_READINESS.overall, and the vendor
 *     issues sum to about 1 in 6 of ERP_READINESS.vendorRecords.
 */

import { COLLECTIONS_BY_TYPE, ERP_READINESS, RECEIVABLES, REFUNDS, SPEND } from '../_shared/warehouse';
import type { Division, Status, WarehouseFacts } from '../_shared/warehouse';

// ─── R1: division tiles ─────────────────────────────────────────────────────

/**
 * A division's status for the demo state. Two tiles move with the work:
 * Revenue Administration settles once the reconciled figure is published, and
 * Fraud Detection and BI steps down once Faye reruns the load.
 */
export function divisionStatus(division: Division, facts: WarehouseFacts): { status: Status; note: string } {
  if (division.id === 'rad' && facts.published) return { status: 'ok', note: 'Reconciled refund figure published' };
  // Faye's F6 shares the season summary with this dashboard (aggregate only).
  if (division.id === 'fdbi' && facts.referred) return { status: 'watch', note: 'Ring held and referred; fast lane assigned' };
  if (division.id === 'fdbi' && facts.loadRerun) return { status: 'watch', note: 'Load rerun; queue up 40% from last week' };
  return { status: division.status, note: division.note };
}

// ─── R2 side turns ──────────────────────────────────────────────────────────

const corporate = COLLECTIONS_BY_TYPE.find((t) => t.id === 'corporate')!;

/** Corporate is 3% below plan because estimated payments posted late, not because they were missed. */
export const CORPORATE_TIMING = {
  gapMillions: Math.round((corporate.plan - corporate.actual) * 1000),
  postedAfterClose: 'Posted in the first week of the next period',
  rows: [
    { label: 'Estimated payments due in the period', planM: 410, postedM: 380 },
    { label: 'Returns with final payment', planM: 590, postedM: 590 },
  ],
} as const;

/** Collections against plan by region (illustrative). Percent above (+) or below (−) plan. */
export const REGIONS = [
  { id: 'baltimore', label: 'Baltimore metro', pct: 1.4 },
  { id: 'capital', label: 'Capital region', pct: 1.1 },
  { id: 'central', label: 'Central Maryland', pct: 0.6 },
  { id: 'southern', label: 'Southern Maryland', pct: 0.2 },
  { id: 'western', label: 'Western Maryland', pct: -0.4 },
  { id: 'eastern', label: 'Eastern Shore', pct: -0.9 },
] as const;

// ─── R3: the refund figure's lineage ────────────────────────────────────────

export const REFUND_LINEAGE = [
  { id: 'sources', label: 'Sources', items: ['Legacy extract (July and August)', 'Tax Connect feed (since September 1)'] },
  { id: 'raw', label: 'Raw', items: ['As received, with contract tests on each load'] },
  { id: 'conformed', label: 'Conformed', items: ['One taxpayer, one return, across both systems', `${REFUNDS.dedupedReissues} returns reissued across the cutover, counted once`] },
  { id: 'mart', label: 'Refund mart', items: [`System of record: ${REFUNDS.reconciled.toLocaleString('en-US')} refunds`, 'Owner: Revenue Administration'] },
] as const;

/** R3a: where the published figure goes. */
export const PUBLISH_TARGETS = ['Executive dashboard', 'The 10 AM division briefing', 'The next COMStat deck', 'Division reports that cite refunds'] as const;

// ─── R4a: spend against budget, possible duplicate payments (spec v4) ───────

/**
 * Share of each agency's annual budget spent through October, against the
 * share its spending plan expected by now. Agencies are masked: v4 names none,
 * and overspending is not pinned on a real agency.
 */
export const AGENCY_SPEND = [
  { id: 'a', label: 'Agency A', spentPct: 30, planPct: 33 },
  { id: 'b', label: 'Agency B', spentPct: 29, planPct: 32 },
  { id: 'c', label: 'Agency C', spentPct: 37, planPct: 33 },
  { id: 'd', label: 'Agency D', spentPct: 31, planPct: 33 },
  { id: 'e', label: 'Agency E', spentPct: 27, planPct: 31 },
  { id: 'f', label: 'Agency F', spentPct: 38, planPct: 34 },
  { id: 'g', label: 'Agency G', spentPct: 32, planPct: 33 },
  { id: 'h', label: 'Agency H', spentPct: 35, planPct: 33 },
] as const;

/** Cumulative share of the annual budget spent, by month: the plan is straight-line, the actual runs to October. */
export const SPEND_PACE: { month: string; planPct: number; actualPct?: number }[] = [
  { month: 'Jul', planPct: 8, actualPct: 7 },
  { month: 'Aug', planPct: 17, actualPct: 15 },
  { month: 'Sep', planPct: 25, actualPct: 23 },
  { month: 'Oct', planPct: SPEND.paceTargetPct, actualPct: SPEND.pctOfBudget },
  { month: 'Nov', planPct: 42 },
  { month: 'Dec', planPct: 50 },
  { month: 'Jan', planPct: 58 },
  { month: 'Feb', planPct: 67 },
  { month: 'Mar', planPct: 75 },
  { month: 'Apr', planPct: 83 },
  { month: 'May', planPct: 92 },
  { month: 'Jun', planPct: 100 },
];

/** The two payment routes each pair was paid through. */
export const PAYMENT_ROUTES = ['ADPICS purchase order', 'R*STARS direct voucher'] as const;

/**
 * The 23 possible duplicate pairs: same vendor, same amount, same invoice
 * number, paid once through each route. Vendors and invoices are masked; the
 * amounts sum to SPEND.duplicateAmount. Nothing is held until someone reviews.
 */
export const DUPLICATE_PAIRS = [
  612_400, 488_250, 401_300, 356_900, 298_750, 264_100, 231_600, 198_450, 176_300, 154_900, 141_250, 134_550,
  128_600, 112_400, 98_750, 87_300, 76_200, 64_900, 52_350, 41_800, 33_600, 26_450, 18_900,
].map((amount, i) => ({
  id: `pair-${i + 1}`,
  vendor: `Vendor ••••${String(4821 + i * 137).slice(-4)}`,
  invoice: `INV-••${String(7731 + i * 211).slice(-4)}`,
  amount,
}));

// ─── R4b: readiness of the financial data for the new ERP (spec v4) ─────────

/** The five data areas that move to the new ERP. Scores from v4; issue counts and owners illustrative where v4 gives none. */
export const READINESS_AREAS = [
  { id: 'coa', label: 'Chart of accounts', pct: 82, issues: ERP_READINESS.dormantCodes, issue: `accounting codes with no activity in ${ERP_READINESS.dormantYears} years`, owner: 'General Accounting' },
  { id: 'vendors', label: 'Vendor records', pct: 71, issues: 10_200, issue: `of ${ERP_READINESS.vendorRecords.toLocaleString('en-US')} records look duplicated or inactive`, owner: 'Accounts payable, General Accounting' },
  { id: 'po', label: 'Open purchase orders', pct: 88, issues: 1_140, issue: 'open orders with no activity in 12 months', owner: 'Procurement' },
  { id: 'ledger', label: 'Ledger history', pct: 93, issues: 4, issue: 'fiscal years still carrying retired account codes', owner: 'General Accounting' },
  { id: 'assets', label: 'Fixed assets', pct: 64, issues: 2_940, issue: 'asset records missing a location or a custodian', owner: 'Fixed asset accounting, General Accounting' },
] as const;

/** Why vendor records score lowest: the 10,200 records, by issue (illustrative). */
export const VENDOR_ISSUES = [
  { id: 'inactive', label: 'No payment in 3 or more years', count: 5_100 },
  { id: 'duplicate', label: 'Likely duplicate of another vendor record', count: 3_900 },
  { id: 'incomplete', label: 'Missing a tax ID or a remit-to address', count: 1_200 },
] as const;

/** FMIS ends, the new ERP begins, and the warehouse runs across both (no dates: v4 keeps R4 a capability showcase). */
export const TRANSITION = [
  { id: 'fmis', label: 'FMIS', detail: 'R*STARS ledger and ADPICS payments: the system of record today' },
  { id: 'cleanup', label: 'Clean up in the warehouse', detail: `Raise readiness from ${ERP_READINESS.overall}% to ${ERP_READINESS.targetPct}%, area by area, with owners` },
  { id: 'cutover', label: 'Cutover', detail: 'Load clean data into the new system' },
  { id: 'erp', label: 'New statewide ERP', detail: 'Starts on data the office trusts' },
] as const;

// ─── R5: receivables forecast ───────────────────────────────────────────────

/** Today's open balance, $ millions (illustrative). */
export const RECEIVABLES_NOW = 716;

/** Share of new delinquent accounts reached within 30 days today (illustrative). */
export const CONTACT_BASELINE_PCT = 45;

/** $ millions of June receivables per percentage point of early contact (illustrative). */
const PER_POINT = 0.6;

/** Months from today to June 30; `value` is the trend, the band widens with distance. */
export const FORECAST: { month: string; value: number; low: number; high: number; actual?: boolean }[] = [
  { month: 'Oct', value: 716, low: 716, high: 716, actual: true },
  { month: 'Nov', value: 713, low: 711, high: 715 },
  { month: 'Dec', value: 710, low: 706, high: 714 },
  { month: 'Jan', value: 707, low: 701, high: 713 },
  { month: 'Feb', value: 704, low: 696, high: 712 },
  { month: 'Mar', value: 700, low: 691, high: 709 },
  { month: 'Apr', value: 697, low: 686, high: 708 },
  { month: 'May', value: 693, low: 681, high: 705 },
  { month: 'Jun', value: RECEIVABLES.forecastJune, low: 677, high: 703 },
];

/** June 30 receivables, $ millions, if `pct` of new delinquent accounts are reached within 30 days. */
export function juneAtContactRate(pct: number): number {
  return Math.round(RECEIVABLES.forecastJune - (pct - CONTACT_BASELINE_PCT) * PER_POINT);
}

/** The scenario the side turn models: early contact raised to 70%. */
export const SCENARIO_PCT = 70;

/** What moves June's receivables most, $ millions (negative lowers the balance); they sum to the trend's change from today to June. */
export const DRIVERS = [
  { id: 'contact', label: 'Earlier contact on new delinquent balances', effectM: -20 },
  { id: 'refunds', label: 'Faster release of legitimate refunds (fewer calls and follow-up)', effectM: -8 },
  { id: 'plans', label: 'Payment plan uptake', effectM: -6 },
  { id: 'new', label: 'New delinquencies from this filing cycle', effectM: 8 },
] as const;

// ─── R5 side turn: the briefing export (nothing is sent) ────────────────────

export const BRIEFING_LINES = [
  'Revenue is on plan, fiscal year to date.',
  `Refunds issued: ${REFUNDS.reconciled.toLocaleString('en-US')}, reconciled across legacy and Tax Connect.`,
  `Receivables: about $${RECEIVABLES.forecastJune} million by June 30, on the current trend.`,
  `Spend: ${SPEND.pctOfBudget}% of the annual budget through ${SPEND.throughMonth}, on pace; ${SPEND.duplicatePairs} possible duplicate payments listed for review before the next payment run.`,
  'Fraud adjudication queue up 40% from last week; Fraud Detection and BI is triaging.',
] as const;
