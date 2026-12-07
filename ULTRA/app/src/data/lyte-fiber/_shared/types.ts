/**
 * The mock sources behind Lyte Corporate Intelligence (spec §12 data strategy).
 *
 * Every record carries an `addressId`, the Address Database key, so the demo
 * visibly joins on it. When Lot 3.1 is awarded these become the shapes the
 * Fabric semantic model returns through `getters.ts`, with no component change.
 */
import type { DriverId, Market } from './constants';

export type SourceLabel = 'Lyte' | 'Acquired Operator A';

export interface Subscriber {
  id: string;
  addressId: string;
  market: Market;
  cabinetId: string;
  installDate: string;
  channel: 'Door-to-door' | 'Online';
  plan: string;
  /** Days until promotional pricing ends; null when off promo. */
  promoEndsInDays: number | null;
  mrr: number;
  riskScore: number;
  riskDrivers: DriverId[];
  source: SourceLabel;
}

export interface Disconnect {
  subscriberId: string;
  date: string;
  reason: string;
  sourceSystem: 'Salesforce' | 'Billing system';
  reconciledStatus: 'churn' | 'move' | 'pending' | 'duplicate';
}

export interface Outage {
  cabinetId: string;
  /** Days before today. */
  daysAgo: number;
  durationHours: number;
  source: 'SolarWinds';
}

export interface RetentionOffer {
  offer: string;
  segment: string;
  saveRate: number;
  monthlyCost: number;
  hold90Rate: number;
}

export interface CompetitorOffer {
  competitorType: 'Incumbent cable operator' | '5G fixed wireless provider' | 'Regional fiber provider';
  market: Market;
  speedMbps: number;
  price: number;
  promoMonths: number;
  capturedDate: string;
  captureMethod: 'Public pricing page' | 'Mailer captured by field sales';
  addressIds: string[];
}

export interface MarketKpi {
  market: Market;
  passings: number;
  activeSubs: number;
  penetration: number;
  grossAdds: number;
  winLossVsCable: number;
  arpu: number;
}

export interface Candidate {
  id: string;
  region: 'East Texas' | 'Coastal Bend' | 'Southwest Texas' | 'Gulf Coast';
  passings: number;
  aerialShare: number;
  costPerPassing: number;
  hubDistanceMi: number;
  hub: 'Marshall' | 'Beeville' | 'Uvalde' | 'Baytown';
  cableStrength: 'Strong' | 'Moderate' | 'Weak';
  terminalPenetration: number;
  irr: number;
  paybackYears: number;
  grantCommittedLocations: number;
  /** Attractiveness, 0–100: return, cost, hub adjacency and grant exposure blended. */
  score: number;
  /** IRR before the take-rate recalibration (equal to `irr` where cable is not strong). */
  irrBefore: number;
  removed?: string;
}

export interface OnboardingStage {
  id: string;
  label: string;
  detail: string;
  /** Relative, so the demo reads right whenever it runs (plan D20). */
  at: string;
  status: 'good' | 'warning';
}

export interface ReviewGroup {
  reason: string;
  count: number;
  example: string;
  action: string;
}

export interface Lineage {
  kpi: string;
  sources: { name: string; refreshed: string }[];
  contractVersion: string;
  openItems: string[];
}
