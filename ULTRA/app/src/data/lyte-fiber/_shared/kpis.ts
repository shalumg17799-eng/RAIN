/**
 * The twelve KPIs (spec §7), four per leader. Every tile names the system it
 * is calculated from, because traceability to Lyte's own systems is the point
 * for a CTO audience. All values are illustrative.
 */
import type { PersonaKey } from './constants';
import { CORA_KPIS, PARKER_KPIS, ROWAN_KPIS, RISK, num, usdK } from './constants';

export interface LyteKpi {
  id: string;
  label: string;
  value: string;
  trend: string;
  /** Is the trend good news? */
  good: boolean;
  target: string;
  source: string;
  calc: string;
  icon: string;
}

export const KPIS: Record<PersonaKey, LyteKpi[]> = {
  cx: [
    { id: 'churn', label: 'Monthly churn', value: `${CORA_KPIS.churn.reconciled}% reconciled`, trend: `${CORA_KPIS.churn.unreconciled}% unreconciled · up from ${CORA_KPIS.churn.q2}% in Q2`, good: false, target: `At or below ${CORA_KPIS.churn.target}%`, source: 'Salesforce, billing system, Address Database', calc: 'Reconciled disconnects in month divided by average active subscribers, excluding in-footprint moves', icon: 'trending-down' },
    { id: 'firstYear', label: 'First-year churn', value: `${CORA_KPIS.firstYear.value}%`, trend: 'Up', good: false, target: `At or below ${CORA_KPIS.firstYear.target}%`, source: 'Salesforce (install and disconnect dates)', calc: 'Share of trailing 12-month install cohorts disconnected within 12 months of install', icon: 'users' },
    { id: 'atRisk', label: 'Revenue at risk, next 90 days', value: usdK(RISK.revenueAtRisk), trend: `Across ${num(CORA_KPIS.revenueAtRisk.subs)} subscribers · up`, good: false, target: `Under ${usdK(CORA_KPIS.revenueAtRisk.target)}`, source: 'Churn risk model (Fabric), billing system', calc: 'High-risk subscribers times average monthly bill ($76) times three months', icon: 'dollar-sign' },
    { id: 'saveRate', label: 'Save rate', value: `${CORA_KPIS.saveRate.value}%`, trend: 'Stable', good: true, target: `${CORA_KPIS.saveRate.target}%`, source: 'Salesforce (retention cases), GoCare', calc: 'Retained accounts divided by save attempts, held 90 days', icon: 'shield-check' },
  ],
  revenue: [
    { id: 'penetration', label: 'Penetration, markets live 12+ months', value: `${ROWAN_KPIS.penetration.value}%`, trend: 'Up, slowing', good: true, target: `${ROWAN_KPIS.penetration.target}% by month ${ROWAN_KPIS.penetration.targetMonth}`, source: 'Address Database (passings), Salesforce (active subscribers)', calc: 'Active subscribers divided by serviceable passings', icon: 'gauge' },
    { id: 'grossAdds', label: 'Gross adds, October', value: num(ROWAN_KPIS.grossAdds.value), trend: `Down ${Math.abs(ROWAN_KPIS.grossAdds.momPct)}% month over month`, good: false, target: `${ROWAN_KPIS.grossAdds.target} per month`, source: 'Salesforce (buy-flow)', calc: 'Completed installs in month', icon: 'users' },
    { id: 'winLoss', label: 'Win-loss against cable', value: `${ROWAN_KPIS.winLoss.network} to 1`, trend: `${ROWAN_KPIS.winLoss.beeville} to 1 in Beeville · down from ${ROWAN_KPIS.winLoss.q2} to 1 in Q2`, good: false, target: `Above ${ROWAN_KPIS.winLoss.target} to 1`, source: 'Salesforce (previous provider, disconnect reasons)', calc: 'Adds switching from cable divided by losses to cable', icon: 'activity' },
    { id: 'arpu', label: 'Average revenue per user', value: `$${ROWAN_KPIS.arpu.value}`, trend: 'Stable', good: true, target: `$${ROWAN_KPIS.arpu.target}`, source: 'Billing system', calc: 'Monthly recurring revenue divided by active subscribers', icon: 'dollar-sign' },
  ],
  planning: [
    { id: 'blendedCost', label: 'Blended cost per passing, pipeline', value: `$${num(PARKER_KPIS.blendedCost.value)}`, trend: 'Stable', good: true, target: `Under $${num(PARKER_KPIS.blendedCost.target)}`, source: 'Sitetracker, NetSuite, Vetro', calc: 'Aerial at $1,450 and underground at $2,900, weighted by design mix', icon: 'dollar-sign' },
    { id: 'takeRate', label: 'Take rate at month 12, cable-heavy markets', value: `${PARKER_KPIS.takeRate.actual}%`, trend: `Against a ${PARKER_KPIS.takeRate.plan}% plan curve · below plan`, good: false, target: 'On the plan curve', source: 'Address Database, Salesforce', calc: 'Active subscribers at month 12 divided by serviceable passings', icon: 'trending-down' },
    { id: 'clearing', label: 'Candidates clearing the IRR hurdle', value: `${PARKER_KPIS.clearing.value} of ${PARKER_KPIS.clearing.of}`, trend: `Down from ${PARKER_KPIS.clearing.before} after recalibration`, good: false, target: `At least ${PARKER_KPIS.clearing.target} per planning cycle`, source: 'Market model (Fabric), NetSuite', calc: 'Candidates with modeled 10-year IRR above the 12% hurdle', icon: 'target' },
    { id: 'payback', label: 'Top candidate payback', value: `${PARKER_KPIS.payback.value} years`, trend: `${PARKER_KPIS.payback.candidate} · stable`, good: true, target: `Under ${PARKER_KPIS.payback.target} years`, source: 'Market model, Sitetracker, NetSuite', calc: 'Years until cumulative cash flow covers build capital', icon: 'clock' },
  ],
};
