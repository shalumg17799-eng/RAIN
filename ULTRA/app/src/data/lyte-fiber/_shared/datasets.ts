/**
 * The record-level mock data behind the cards: candidate markets, the at-risk
 * account list, timelines, the onboarding run and its review queue.
 *
 * Fixed literals, not generated: the demo shows the same rows every time, and
 * `lyteFiber.test.ts` checks each set against the headline figures in
 * `constants.ts` (row counts, sums, the hurdle, the blended cost).
 * All illustrative (spec §1).
 */
import type { Candidate, OnboardingStage, ReviewGroup, Lineage, Outage } from './types';
import type { DriverId, Market } from './constants';
import { ACQ, CONTRACT, KGV07, RECON, REFRESH } from './constants';

// ─── Parker: the 14 scored candidates (Step 8) ──────────────────────────────

/**
 * Cost per passing follows the design mix (aerial $1,450, underground $2,900),
 * and the passings-weighted blend across the pipeline is $1,780 (spec §7).
 * Five candidates cleared the 12% hurdle before the take-rate recalibration;
 * C-05 and G-03 (strong cable incumbents) dropped below it, leaving three.
 * C-03 is shown, struck through, because 1,900 of its 4,600 locations are
 * already committed to another provider through BEAD (plan D17).
 */
export const CANDIDATES: Candidate[] = [
  { id: 'E-07', region: 'East Texas', passings: 4200, aerialShare: 88, costPerPassing: 1620, hubDistanceMi: 34, hub: 'Marshall', cableStrength: 'Moderate', terminalPenetration: 40, irr: 14.6, irrBefore: 14.6, paybackYears: 7.8, grantCommittedLocations: 0, score: 91 },
  { id: 'S-04', region: 'Southwest Texas', passings: 3100, aerialShare: 84, costPerPassing: 1680, hubDistanceMi: 41, hub: 'Uvalde', cableStrength: 'Weak', terminalPenetration: 40, irr: 13.4, irrBefore: 13.4, paybackYears: 8.4, grantCommittedLocations: 0, score: 84 },
  { id: 'E-02', region: 'East Texas', passings: 2800, aerialShare: 80, costPerPassing: 1740, hubDistanceMi: 22, hub: 'Marshall', cableStrength: 'Moderate', terminalPenetration: 40, irr: 12.6, irrBefore: 12.6, paybackYears: 8.9, grantCommittedLocations: 0, score: 79 },
  { id: 'C-05', region: 'Coastal Bend', passings: 3600, aerialShare: 78, costPerPassing: 1770, hubDistanceMi: 28, hub: 'Beeville', cableStrength: 'Strong', terminalPenetration: 36, irr: 11.4, irrBefore: 12.9, paybackYears: 9.6, grantCommittedLocations: 0, score: 71 },
  { id: 'G-03', region: 'Gulf Coast', passings: 5200, aerialShare: 72, costPerPassing: 1860, hubDistanceMi: 18, hub: 'Baytown', cableStrength: 'Strong', terminalPenetration: 36, irr: 11.1, irrBefore: 12.4, paybackYears: 9.8, grantCommittedLocations: 0, score: 68 },
  { id: 'S-02', region: 'Southwest Texas', passings: 1900, aerialShare: 86, costPerPassing: 1650, hubDistanceMi: 57, hub: 'Uvalde', cableStrength: 'Weak', terminalPenetration: 40, irr: 11.6, irrBefore: 11.6, paybackYears: 9.4, grantCommittedLocations: 0, score: 66 },
  { id: 'E-04', region: 'East Texas', passings: 2300, aerialShare: 75, costPerPassing: 1810, hubDistanceMi: 46, hub: 'Marshall', cableStrength: 'Moderate', terminalPenetration: 40, irr: 11.2, irrBefore: 11.2, paybackYears: 9.7, grantCommittedLocations: 0, score: 63 },
  { id: 'C-01', region: 'Coastal Bend', passings: 2600, aerialShare: 74, costPerPassing: 1830, hubDistanceMi: 31, hub: 'Beeville', cableStrength: 'Strong', terminalPenetration: 36, irr: 10.4, irrBefore: 11.5, paybackYears: 10.3, grantCommittedLocations: 0, score: 58 },
  { id: 'E-09', region: 'East Texas', passings: 1700, aerialShare: 82, costPerPassing: 1710, hubDistanceMi: 63, hub: 'Marshall', cableStrength: 'Weak', terminalPenetration: 40, irr: 10.8, irrBefore: 10.8, paybackYears: 10.1, grantCommittedLocations: 0, score: 57 },
  { id: 'G-01', region: 'Gulf Coast', passings: 4400, aerialShare: 71, costPerPassing: 1870, hubDistanceMi: 24, hub: 'Baytown', cableStrength: 'Strong', terminalPenetration: 36, irr: 9.9, irrBefore: 11.2, paybackYears: 10.8, grantCommittedLocations: 0, score: 52 },
  { id: 'S-06', region: 'Southwest Texas', passings: 1400, aerialShare: 79, costPerPassing: 1750, hubDistanceMi: 72, hub: 'Uvalde', cableStrength: 'Weak', terminalPenetration: 40, irr: 9.6, irrBefore: 9.6, paybackYears: 11.0, grantCommittedLocations: 0, score: 49 },
  { id: 'C-08', region: 'Coastal Bend', passings: 2100, aerialShare: 72, costPerPassing: 1860, hubDistanceMi: 38, hub: 'Beeville', cableStrength: 'Strong', terminalPenetration: 36, irr: 9.3, irrBefore: 10.6, paybackYears: 11.3, grantCommittedLocations: 0, score: 46 },
  { id: 'G-05', region: 'Gulf Coast', passings: 3300, aerialShare: 70, costPerPassing: 1880, hubDistanceMi: 29, hub: 'Baytown', cableStrength: 'Strong', terminalPenetration: 36, irr: 8.8, irrBefore: 10.1, paybackYears: 11.9, grantCommittedLocations: 0, score: 42 },
  { id: 'C-03', region: 'Coastal Bend', passings: 4600, aerialShare: 77, costPerPassing: 1780, hubDistanceMi: 26, hub: 'Beeville', cableStrength: 'Moderate', terminalPenetration: 40, irr: 11.0, irrBefore: 11.0, paybackYears: 9.9, grantCommittedLocations: 1900, score: 0, removed: '1,900 of 4,600 locations committed to another provider through BEAD' },
];

// ─── Parker: take-rate curves (Step 8) ──────────────────────────────────────

/** Penetration by month since launch. Actuals stop at month 12. */
export const TAKE_RATE_CURVES = [
  { month: 0, underwriting: 0, recalibrated: 0, beeville: 0, sinton: 0 },
  { month: 3, underwriting: 9, recalibrated: 8, beeville: 8, sinton: 7 },
  { month: 6, underwriting: 17, recalibrated: 14, beeville: 15, sinton: 14 },
  { month: 9, underwriting: 23, recalibrated: 19, beeville: 20, sinton: 19 },
  { month: 12, underwriting: 27, recalibrated: 23, beeville: 23, sinton: 23 },
  { month: 18, underwriting: 32, recalibrated: 28, beeville: null, sinton: null },
  { month: 24, underwriting: 36, recalibrated: 32, beeville: null, sinton: null },
  { month: 30, underwriting: 38, recalibrated: 34, beeville: null, sinton: null },
  { month: 36, underwriting: 40, recalibrated: 36, beeville: null, sinton: null },
] as const;

// ─── Parker: build vs buy sensitivity (Step 9) ──────────────────────────────

/** Buy-and-upgrade IRR against acquired-subscriber churn in year one; build is flat. */
export const BUY_SENSITIVITY = [
  { churn: 5, buy: 16.4, build: 14.6 },
  { churn: 10, buy: 15.6, build: 14.6 },
  { churn: 12, buy: 15.1, build: 14.6 },
  { churn: 15, buy: 15.0, build: 14.6 },
  { churn: 20, buy: 14.6, build: 14.6 },
  { churn: 25, buy: 14.0, build: 14.6 },
  { churn: 30, buy: 13.3, build: 14.6 },
];

// ─── Cora: the top-25 at-risk accounts (Step 2) ─────────────────────────────

export interface AtRiskAccount {
  id: string;
  addressId: string;
  market: Market;
  plan: string;
  channel: 'Door-to-door' | 'Online';
  riskScore: number;
  drivers: DriverId[];
  /** Days until promo pricing ends; null when off promo. */
  promoEndsInDays: number | null;
  mrr: number;
}

const acct = (n: number, market: Market, plan: string, channel: AtRiskAccount['channel'], riskScore: number, drivers: DriverId[], promoEndsInDays: number | null, mrr: number): AtRiskAccount => ({
  id: `SUB-${String(40000 + n * 137).padStart(5, '0')}`,
  addressId: `ADR-${String(200000 + n * 911).padStart(6, '0')}`,
  market,
  plan,
  channel,
  riskScore,
  drivers,
  promoEndsInDays,
  mrr,
});

export const TOP_AT_RISK: AtRiskAccount[] = [
  acct(1, 'Marshall', '1 Gig', 'Door-to-door', 0.96, ['promo'], 12, 70),
  acct(2, 'Beeville', '1 Gig', 'Door-to-door', 0.95, ['cable', 'promo'], 19, 70),
  acct(3, 'Kingsville', '500 Mbps', 'Door-to-door', 0.94, ['service'], null, 50),
  acct(4, 'Marshall', '2 Gig', 'Door-to-door', 0.94, ['promo'], 8, 95),
  acct(5, 'Sinton', '1 Gig', 'Online', 0.93, ['cable'], null, 70),
  acct(6, 'Marshall', '1 Gig', 'Door-to-door', 0.93, ['promo', 'service'], 23, 70),
  acct(7, 'Kingsville', '1 Gig', 'Door-to-door', 0.92, ['service'], null, 70),
  acct(8, 'Beeville', '500 Mbps', 'Door-to-door', 0.92, ['cable'], null, 50),
  acct(9, 'Marshall', '500 Mbps', 'Door-to-door', 0.91, ['promo'], 31, 50),
  acct(10, 'Uvalde', '500 Mbps', 'Door-to-door', 0.91, ['service'], null, 50),
  acct(11, 'Baytown', '1 Gig', 'Online', 0.9, ['moves'], null, 70),
  acct(12, 'Marshall', '1 Gig', 'Door-to-door', 0.9, ['promo'], 37, 70),
  acct(13, 'Beeville', '1 Gig', 'Online', 0.89, ['cable'], 44, 70),
  acct(14, 'Kingsville', '500 Mbps', 'Door-to-door', 0.89, ['service'], null, 50),
  acct(15, 'Marshall', '2 Gig', 'Door-to-door', 0.88, ['promo'], 41, 95),
  acct(16, 'Sinton', '500 Mbps', 'Door-to-door', 0.88, ['cable', 'promo'], 52, 50),
  acct(17, 'Baytown', '500 Mbps', 'Door-to-door', 0.87, ['promo'], 27, 50),
  acct(18, 'Marshall', '1 Gig', 'Door-to-door', 0.87, ['promo'], 46, 70),
  acct(19, 'Kingsville', '1 Gig', 'Online', 0.86, ['service', 'moves'], null, 70),
  acct(20, 'Uvalde', '1 Gig', 'Door-to-door', 0.86, ['service'], null, 70),
  acct(21, 'Marshall', '500 Mbps', 'Door-to-door', 0.85, ['promo'], 55, 50),
  acct(22, 'Beeville', '1 Gig', 'Door-to-door', 0.85, ['cable'], null, 70),
  acct(23, 'Jefferson', '500 Mbps', 'Online', 0.84, ['moves'], null, 50),
  acct(24, 'Marshall', '1 Gig', 'Door-to-door', 0.84, ['promo'], 58, 70),
  acct(25, 'Sinton', '1 Gig', 'Door-to-door', 0.83, ['cable'], null, 70),
];

/** The Marshall save audience by days to promo end (Step 5's "Show the campaign audience"). */
export const MARSHALL_AUDIENCE = [
  { window: 'Promo ends in 0 to 15 days', count: 19, sendBy: 'Send now (inside 30 days)' },
  { window: 'Promo ends in 16 to 30 days', count: 22, sendBy: 'Send now (inside 30 days)' },
  { window: 'Promo ends in 31 to 45 days', count: 38, sendBy: 'Scheduled, 30 days before each end date' },
  { window: 'Promo ends in 46 to 60 days', count: 39, sendBy: 'Scheduled, 30 days before each end date' },
];

// ─── Cora: KGV-07 (Step 3) ──────────────────────────────────────────────────

export const KGV07_OUTAGES: Outage[] = [
  { cabinetId: KGV07.cabinet, daysAgo: 27, durationHours: 4.5, source: 'SolarWinds' },
  { cabinetId: KGV07.cabinet, daysAgo: 16, durationHours: 2.5, source: 'SolarWinds' },
  { cabinetId: KGV07.cabinet, daysAgo: 6, durationHours: 4, source: 'SolarWinds' },
];

/** The 16 disconnects in KGV-07's serving area over 60 days (days ago); `reliability` = cites reliability. */
export const KGV07_DISCONNECTS = [
  { daysAgo: 55, reliability: false },
  { daysAgo: 48, reliability: false },
  { daysAgo: 41, reliability: false },
  { daysAgo: 33, reliability: false },
  { daysAgo: 25, reliability: true },
  { daysAgo: 24, reliability: true },
  { daysAgo: 22, reliability: true },
  { daysAgo: 19, reliability: false },
  { daysAgo: 15, reliability: true },
  { daysAgo: 14, reliability: true },
  { daysAgo: 13, reliability: true },
  { daysAgo: 10, reliability: false },
  { daysAgo: 5, reliability: true },
  { daysAgo: 4, reliability: true },
  { daysAgo: 3, reliability: true },
  { daysAgo: 2, reliability: false },
];

/** 60-day disconnect rate by Kingsville cabinet; KGV-07 is the outlier, the rest sit near baseline. */
export const KINGSVILLE_CABINETS = [
  { id: 'KGV-01', subs: 410, ratePct: 1.2 },
  { id: 'KGV-02', subs: 365, ratePct: 1.6 },
  { id: 'KGV-03', subs: 298, ratePct: 1.3 },
  { id: 'KGV-04', subs: 352, ratePct: 1.7 },
  { id: 'KGV-05', subs: 276, ratePct: 1.4 },
  { id: 'KGV-06', subs: 389, ratePct: 1.5 },
  { id: KGV07.cabinet, subs: KGV07.subscribers, ratePct: KGV07.ratePct },
  { id: 'KGV-08', subs: 331, ratePct: 1.8 },
  { id: 'KGV-09', subs: 302, ratePct: 1.1 },
];

// ─── Rowan: Beeville since launch (Step 6) ──────────────────────────────────

/** Two-week periods. The last one starts the day cable's retention offer began. */
export const BEEVILLE_TIMELINE = [
  { period: 'Jun 10', adds: 41, cableLosses: 0, event: 'Lyte launches in Beeville' },
  { period: 'Jun 24', adds: 58, cableLosses: 0, event: null },
  { period: 'Jul 8', adds: 66, cableLosses: 1, event: null },
  { period: 'Jul 22', adds: 74, cableLosses: 0, event: null },
  { period: 'Aug 5', adds: 79, cableLosses: 1, event: 'Cable raises base-tier speed, no price change' },
  { period: 'Aug 19', adds: 70, cableLosses: 1, event: null },
  { period: 'Sep 2', adds: 76, cableLosses: 2, event: null },
  { period: 'Sep 16', adds: 80, cableLosses: 2, event: null },
  { period: 'Sep 30', adds: 82, cableLosses: 2, event: null },
  { period: 'Oct 14', adds: 64, cableLosses: 23, event: 'Cable mails 500 Mbps for $40 a month, 12 months' },
];

/** Disconnects that name a switch to cable, by reason (Rowan's "how much churn comes from…"). */
export const CHURN_MIX = [
  { reason: 'Cable win-back', sharePct: 19 },
  { reason: 'Service issues', sharePct: 27 },
  { reason: 'Moves', sharePct: 13 },
  { reason: 'Promo ending', sharePct: 41 },
];

/** Messages field sales logged against cable switches in Beeville (Rowan's "which messages win"). */
export const WINNING_MESSAGES = [
  { message: 'Symmetrical upload for work-from-home households', short: 'Symmetrical upload', winRate: 38 },
  { message: 'Price locked for 24 months, no promo cliff', short: '24-month price lock', winRate: 31 },
  { message: 'Local service team in Beeville', short: 'Local service team', winRate: 19 },
  { message: 'No data caps', short: 'No data caps', winRate: 12 },
];

// ─── Step 10: Acquired Operator A ───────────────────────────────────────────

export const ONBOARDING_STAGES: OnboardingStage[] = [
  { id: 'extract', label: 'Source extracts', detail: 'CRM, billing and ticket extracts received', at: '4 days ago, 9:20 AM', status: 'good' },
  { id: 'contract', label: 'Data contract mapping', detail: `Mapped to the ${CONTRACT.name} ${CONTRACT.version}`, at: '3 days ago, 2:05 PM', status: 'good' },
  { id: 'address', label: 'Address Database match', detail: `${ACQ.matched.toLocaleString('en-US')} of ${ACQ.addresses.toLocaleString('en-US')} matched; ${ACQ.review} held for review`, at: '2 days ago, 11:40 AM', status: 'warning' },
  { id: 'semantic', label: 'Semantic model', detail: 'Published to the Fabric semantic model', at: 'Yesterday, 6:15 PM', status: 'good' },
  { id: 'views', label: 'Leadership views', detail: 'Churn, competitive and market views, labeled by source', at: 'Today, 5:30 AM', status: 'good' },
];

/** The 320 unmatched addresses, grouped by why they failed to match. */
export const REVIEW_QUEUE: ReviewGroup[] = [
  { reason: 'Rural route address without a standardized street number', count: 214, example: 'RR 2 Box 118', action: 'Geocode from the parcel layer' },
  { reason: 'Unit or suite number missing', count: 48, example: '410 Pine St (no unit)', action: 'Match on building, confirm unit with billing' },
  { reason: 'PO box recorded as the service address', count: 31, example: 'PO Box 2207', action: 'Pull service address from install work orders' },
  { reason: 'Geocodes outside the serviceable footprint', count: 17, example: 'Lat/long 6 mi off the serving area', action: 'Field verify' },
  { reason: 'Two accounts at one address', count: 10, example: 'Same household, two account numbers', action: 'Data steward merge' },
];

/** Monthly churn by source once Acquired Operator A is in the views. */
export const CHURN_BY_SOURCE = {
  lyte: { subs: 6840, churnPct: 1.5, drivers: { promo: 41, service: 27, cable: 19, moves: 13 } },
  acquired: { subs: ACQ.activeSubs, churnPct: ACQ.churnPct, drivers: { promo: 46, service: 24, cable: 12, moves: 18 } },
  /** (103 + 108) / 11,540 = 1.83%; drivers are the two mixes weighted by those 103 and 108 events. */
  combined: { subs: 6840 + ACQ.activeSubs, churnPct: 1.8, drivers: { promo: 44, service: 25, cable: 15, moves: 16 } },
} as const;

// ─── Lineage (the trust strip) ──────────────────────────────────────────────

export const LINEAGE: Record<string, Lineage> = {
  churn: {
    kpi: 'Monthly churn',
    sources: [
      { name: 'Salesforce (disconnect orders)', refreshed: REFRESH.salesforce },
      { name: 'Billing system (stopped accounts)', refreshed: REFRESH.billing },
      { name: 'Address Database (household match)', refreshed: REFRESH.addressDb },
    ],
    contractVersion: `${CONTRACT.name} ${CONTRACT.version}`,
    openItems: [`${RECON.pending} disconnect orders pending in billing`, `${RECON.duplicates} duplicate service addresses with the data steward`],
  },
};
