/**
 * The vocabulary the Lyte script is written in: the turn shape, every chip
 * label (one flat namespace across the three leaders), the hand-offs, and
 * the systems as the spec names them.
 */
import type { CapabilityId } from '@core/types';

export interface LyteFlow {
  user_query?: string;
  ai_message: string;
  /** The rest of the spec's answer, shown as the card's key points. */
  points?: string[];
  data_sources_used: string[];
  suggested_chips: string[];
  confidence: number;
  capability: CapabilityId;
  /** The spec step this turn scripts (1–10); side turns have none. */
  step?: number;
}

// ─── Chip labels ────────────────────────────────────────────────────────────

export const CHIP = {
  // Cora
  risk: 'Which customers are most likely to cancel in the next 90 days?',
  riskFull: 'Which customers are most likely to cancel in the next 90 days, and why?',
  kingsville: 'Show me the Kingsville cabinet',
  trust16: 'Can I trust the 1.6%?',
  neighborhoods: 'Is churn higher in specific neighborhoods?',
  offersBest: 'Which retention offers work best?',
  marshallOnly: 'Show only the Marshall promo cohort',
  trustChurn: 'Can I trust the churn number?',
  fieldTicket: 'Draft a field ticket for KGV-07',
  offersService: 'Which offers work for service-driven churn?',
  offersReturn: 'Which retention offers have the best return?',
  lineage: 'Show the lineage for the churn KPI',
  exportRecon: 'Export the reconciliation',
  toRowan: 'Switch to Rowan: how is cable responding?',
  audience: 'Show the campaign audience',
  trackWeekly: 'Track this campaign weekly',
  promoLeaving: 'Are customers leaving when promotional pricing ends?',
  // Rowan
  cable: 'How did cable respond in Beeville?',
  fwaShare: 'Is fixed wireless taking share anywhere?',
  pricing: 'Where does our pricing sit against competitors?',
  pricingFull: 'Where does our pricing sit against competitors, per Mbps and per household?',
  counter: 'Model a counter-offer for Beeville',
  messages: 'Which messages win from cable?',
  toParker: 'Switch to Parker: which market is next?',
  entryTier: 'Test an entry-tier price for Uvalde',
  overbuild: 'Show the overbuild filing',
  churnMix: 'How much churn comes from cable win-back offers versus service issues versus moves?',
  // Parker
  bestReturn: 'Which markets give us the best return for the next construction dollar?',
  whyTakeRate: 'Why did the take-rate assumption change?',
  grantC03: 'What is the grant conflict in C-03?',
  buildOrBuy: 'Build or buy in E-07?',
  recalibration: 'Show what changed after recalibration',
  excludeGrants: 'Exclude all grant-committed areas',
  howFast: 'If we buy, how fast can we see their customers?',
  assumptions: 'Show the assumptions behind the memo',
  sendMemo: 'Send the memo to the CFO',
  hubs: 'Which nearby markets build out most efficiently from existing regional hubs?',
  buildOrBuyFull: 'Is it better to build a market from scratch or acquire a local operator there?',
  // Shared (Step 10 and the data foundation)
  acquired: 'Show me the same churn view including the company we just acquired',
  contract: 'Show the data contract for subscribers',
  architecture: 'Open the architecture view',
  playbook: 'Apply the save playbook to Acquired Operator A',
  today: 'How does this work today?',
} as const;

/** Hand-off chips switch persona; they never add a turn. */
export const HANDOFFS: Record<string, string> = {
  [CHIP.toRowan]: 'lyte_revenue',
  [CHIP.toParker]: 'lyte_planning',
};

// ─── Sources, short names for the chips under each answer ───────────────────

export const SRC = {
  sf: 'Salesforce',
  billing: 'Billing',
  gocare: 'GoCare',
  ticketing: 'Ticketing',
  solarwinds: 'SolarWinds',
  vetro: 'Vetro',
  sitetracker: 'Sitetracker',
  netsuite: 'NetSuite',
  addressDb: 'Address Database',
  riskModel: 'Churn model',
  marketModel: 'Market model',
  contract: 'Data contract',
  tracker: 'Offer tracker',
  census: 'Census ACS',
  fcc: 'FCC map',
  bead: 'BEAD awards',
  grants: 'Grant awards',
  permits: 'Permit filings',
  adf: 'Data Factory',
  semantic: 'Semantic model',
  acqExtracts: 'Acquired extracts',
};
