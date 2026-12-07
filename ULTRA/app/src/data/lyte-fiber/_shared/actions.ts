/**
 * The drafted actions (spec Steps 5 and 9, and the side turns that draft):
 * what each one does, where it runs, and the evidence behind it. Approving one
 * records it in the Lyte store; nothing is sent anywhere (plan D11).
 */
import { ACQ, BUILD_VS_BUY, E07, FWA, KGV07, MARSHALL_COHORT, OFFERS, num } from './constants';
import { KGV07_OUTAGES } from './datasets';
import { OFFER_CAPTURE } from './geo';

export interface DraftAction {
  id: string;
  kind: 'Save campaign' | 'Field ticket' | 'Service credit' | 'Investment committee memo' | 'Counter-offer' | 'Price test' | 'Save playbook';
  title: string;
  /** Where it runs once approved. */
  system: string;
  summary: string;
  details: { label: string; value: string }[];
  evidence: string[];
  /** Illustrative modeled outcome, where the draft carries one. */
  modeled?: string;
}

const captured = OFFER_CAPTURE.reduce((s, a) => s + a.captured, 0);

export const ACTIONS: Record<string, DraftAction> = {
  marshall_campaign: {
    id: 'marshall_campaign',
    kind: 'Save campaign',
    title: 'Marshall promo cohort price-lock campaign',
    system: 'GoCare SMS and email',
    summary: `Price lock for ${MARSHALL_COHORT.highRisk} high-risk customers, sent ${MARSHALL_COHORT.sendDaysBefore} days before each promo ends.`,
    details: [
      { label: 'Audience', value: `${MARSHALL_COHORT.highRisk} high-risk customers, ${MARSHALL_COHORT.cohort}` },
      { label: 'Offer', value: `${OFFERS[0].offer}, about $${OFFERS[0].monthlyCost} a month foregone` },
      { label: 'Timing', value: `${MARSHALL_COHORT.sendDaysBefore} days before each promo end date` },
      { label: 'Personal calls', value: `${MARSHALL_COHORT.personalCall} highest-value accounts routed to the Marshall regional team` },
    ],
    evidence: [
      `Expected save rate ${OFFERS[0].saveRate}% from past price-lock outcomes (Salesforce retention cases)`,
      'Promo end dates from the billing system',
      'Risk scores from the churn risk model (Fabric feature store)',
    ],
  },
  kgv07_ticket: {
    id: 'kgv07_ticket',
    kind: 'Field ticket',
    title: `Cabinet ${KGV07.cabinet} reliability ticket`,
    system: 'Field operations ticketing',
    summary: `Inspect ${KGV07.cabinet}: ${KGV07.outages30d} outages in 30 days, ${KGV07.outageHours} hours down.`,
    details: [
      { label: 'Cabinet', value: `${KGV07.cabinet}, Kingsville, ${num(KGV07.subscribers)} subscribers` },
      { label: 'Priority', value: 'High: churn running 3.1 times the market baseline' },
      { label: 'Requested', value: 'Root-cause the repeat alarms and confirm power and optics' },
    ],
    evidence: KGV07_OUTAGES.map((o) => `SolarWinds outage ${o.daysAgo} days ago, ${o.durationHours} hours`),
  },
  kingsville_credit: {
    id: 'kingsville_credit',
    kind: 'Service credit',
    title: `Proactive service credit, ${KGV07.cabinet} serving area`,
    system: 'Billing system',
    summary: `One-time credit for the ${num(KGV07.subscribers)} customers on ${KGV07.cabinet}.`,
    details: [
      { label: 'Customers', value: `${num(KGV07.subscribers)}, matched to the cabinet in Vetro` },
      { label: 'Message', value: 'Apology, the fix under way, and the credit on the next bill' },
    ],
    evidence: [`${KGV07.reliabilityCited} of ${KGV07.disconnects60d} recent disconnects cite reliability (Salesforce)`, 'Cabinet-to-address join from Vetro and the Address Database'],
  },
  ic_memo: {
    id: 'ic_memo',
    kind: 'Investment committee memo',
    title: `${E07.id}: build or buy`,
    system: 'CEO and CFO, investment committee',
    summary: `Build at $${num(BUILD_VS_BUY.buildCostPerPassing)} (${BUILD_VS_BUY.buildIrr}% IRR) or buy at $${num(BUILD_VS_BUY.buyCostPerPassing)} (${BUILD_VS_BUY.buyIrr}% IRR).`,
    details: [
      { label: 'Recommendation', value: 'Buy and upgrade, conditional on holding acquired subscribers through the upgrade' },
      { label: 'Decision trigger', value: `If acquired-subscriber churn runs above ${BUILD_VS_BUY.crossoverChurnPct}% in year one, building wins` },
      { label: 'Attached', value: 'Both cases, the assumptions, the churn sensitivity' },
    ],
    evidence: ['Market model (Fabric), recalibrated take-rate curve', 'Sitetracker cost actuals and Vetro design mix', 'FCC National Broadband Map for the target footprint and speeds'],
  },
  beeville_counter: {
    id: 'beeville_counter',
    kind: 'Counter-offer',
    title: 'Beeville targeted counter-offer',
    system: 'Salesforce campaign and door-to-door teams',
    summary: `500 Mbps at $45, locked 24 months, for ${num(captured)} mailed addresses.`,
    details: [
      { label: 'Addresses', value: `${num(captured)} Lyte-passed addresses with a captured mailer` },
      { label: 'Offer', value: '500 Mbps at $45 a month, locked 24 months' },
      { label: 'Message', value: 'Symmetrical upload and no promotional cliff' },
    ],
    evidence: ['Competitor offer tracker: mailers captured by field sales', 'Address Database join to Lyte passings', 'Salesforce: previous provider and win notes'],
    modeled: 'Modeled: win-loss back above 4 to 1 in 60 days (illustrative).',
  },
  uvalde_entry_tier: {
    id: 'uvalde_entry_tier',
    kind: 'Price test',
    title: 'Uvalde entry-tier price test',
    system: 'Product and pricing, billing system',
    summary: `300 Mbps at $45 in ${FWA.blockGroups} Uvalde block groups, for 90 days.`,
    details: [
      { label: 'Where', value: `${FWA.blockGroups} block groups in Uvalde` },
      { label: 'Measure', value: 'Fixed wireless losses and gross adds against the rest of Uvalde' },
      { label: 'Length', value: '90 days' },
    ],
    evidence: ['Salesforce disconnect reasons naming 5G home internet', 'Census ACS median household income by block group'],
    modeled: 'Modeled: fixed wireless share back toward 14% (illustrative).',
  },
  acq_playbook: {
    id: 'acq_playbook',
    kind: 'Save playbook',
    title: `Promo roll-off playbook for ${ACQ.name}`,
    system: 'GoCare SMS and email',
    summary: `Price-lock offers for ${ACQ.name}'s matched subscribers.`,
    details: [
      { label: 'Audience', value: `Matched subscribers only (${num(ACQ.matched)} addresses); ${ACQ.review} in review held back` },
      { label: 'Offer', value: `${OFFERS[0].offer}, ${OFFERS[0].saveRate}% expected save rate` },
    ],
    evidence: [`${ACQ.name} churn ${ACQ.churnPct}% against Lyte's ${ACQ.lyteChurnPct}%, promo end the leading driver`, 'Same data contract and Address Database match as Lyte'],
  },
};
