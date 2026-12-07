/**
 * The nine priority signal cards (spec §6), three per leader: a risk to act
 * on, a pressure to watch, and a trust or assumption concern.
 *
 * Written short on purpose: one line of what changed, the systems it was read
 * from, and the action. The full spec wording lives in the turn each card
 * opens, so nothing is lost by keeping the briefing scannable. Every figure is
 * illustrative; the banner under the briefing says so.
 */
import type { Signal } from '@core/types';
import type { PersonaKey } from './constants';
import { C03, CABLE_OFFER, E07, FWA, KGV07, MARSHALL_COHORT, MODEL, OVERBUILD, RECON, num } from './constants';
import { CHIP } from './script';

interface LyteSignal extends Signal {
  chip: string;
}

const sig = (s: LyteSignal): LyteSignal => ({ impact: s.severity === 'critical' ? 'high' : s.severity === 'warning' ? 'medium' : 'low', ...s });

export const SIGNALS: Record<PersonaKey, LyteSignal[]> = {
  cx: [
    sig({
      id: 'SIG-LC-1',
      title: 'Promo roll-off cliff in Marshall',
      severity: 'critical',
      description: `${num(MARSHALL_COHORT.rollingOff)} Q4 2025 installs lose promo pricing within ${MARSHALL_COHORT.windowDays} days.`,
      sources: ['Billing', 'Salesforce', 'Churn model'],
      metric_text: `${MARSHALL_COHORT.highRisk} high risk`,
      affected_count: MARSHALL_COHORT.rollingOff,
      timestamp: 'Today, 5:30 AM',
      trend: `Price-lock offer, ${MARSHALL_COHORT.sendDaysBefore} days before promo end`,
      primary: true,
      chip: CHIP.risk,
    }),
    sig({
      id: 'SIG-LC-2',
      title: `Network-linked churn at ${KGV07.cabinet}`,
      severity: 'critical',
      description: `${KGV07.outages30d} outages in 30 days on one Kingsville cabinet; ${KGV07.reliabilityCited} of ${KGV07.disconnects60d} leavers cite reliability.`,
      sources: ['SolarWinds', 'Vetro', 'Salesforce'],
      metric_text: `${KGV07.multiple}× baseline churn`,
      affected_count: KGV07.subscribers,
      timestamp: 'Today, 6:05 AM',
      trend: 'Field ticket and a service credit',
      chip: CHIP.kingsville,
    }),
    sig({
      id: 'SIG-LC-3',
      title: 'Churn count does not reconcile',
      severity: 'warning',
      description: `${RECON.month} reads ${RECON.unreconciledPct}%, but Salesforce and billing disagree by ${RECON.gap} accounts.`,
      sources: ['Salesforce', 'Billing', 'Address Database'],
      metric_text: `${RECON.salesforceOrders} vs ${RECON.billingStops}`,
      affected_count: RECON.gap,
      timestamp: 'Today, 5:10 AM',
      trend: 'Reconcile before it goes to the COO',
      chip: CHIP.trust16,
    }),
  ],
  revenue: [
    sig({
      id: 'SIG-LR-1',
      title: 'Cable retention offer in Beeville',
      severity: 'critical',
      description: `Cable is mailing ${CABLE_OFFER.speedMbps} Mbps for $${CABLE_OFFER.price} to addresses Lyte passes; ${CABLE_OFFER.cableDisconnects} switched since.`,
      sources: ['Offer tracker', 'Salesforce', 'Address Database'],
      metric_text: `Adds down ${CABLE_OFFER.addsDropPct}%`,
      affected_count: CABLE_OFFER.cableDisconnects,
      timestamp: 'Today, 6:00 AM',
      trend: 'Decide on a targeted counter-offer',
      primary: true,
      chip: CHIP.cable,
    }),
    sig({
      id: 'SIG-LR-2',
      title: 'Fixed wireless pressure in Uvalde',
      severity: 'warning',
      description: `5G home internet takes ${FWA.uvaldePct}% of Uvalde losses, mostly in ${FWA.blockGroups} lower-income block groups.`,
      sources: ['Salesforce', 'Address Database', 'Census ACS'],
      metric_text: `${FWA.uvaldePct}% vs ${FWA.networkPct}% overall`,
      affected_count: FWA.blockGroups,
      timestamp: 'Today, 5:45 AM',
      trend: 'Test an entry-tier price',
      chip: CHIP.fwaShare,
    }),
    sig({
      id: 'SIG-LR-3',
      title: 'Overbuild watch',
      severity: 'info',
      description: 'A regional fiber provider has filed to build over part of one market under construction.',
      sources: ['Permit filings', 'Grant awards', 'FCC map'],
      metric_text: `~${num(OVERBUILD.passings)} passings overlap`,
      affected_count: OVERBUILD.passings,
      timestamp: 'Yesterday, 4:20 PM',
      trend: 'Route to planning for review',
      chip: CHIP.overbuild,
    }),
  ],
  planning: [
    sig({
      id: 'SIG-LP-1',
      title: 'Take-rate assumption drifting',
      severity: 'warning',
      description: `Beeville and Sinton trail the underwriting curve at month 12; ${MODEL.terminalBefore}% terminal is too high where cable is strong.`,
      sources: ['Address Database', 'Salesforce', 'Churn signals'],
      metric_text: `${MODEL.belowCurvePts} pts below plan`,
      affected_count: 2,
      timestamp: 'Today, 5:30 AM',
      trend: `Recalibrate to ${MODEL.terminalAfter}% where cable is strong`,
      primary: true,
      chip: CHIP.whyTakeRate,
    }),
    sig({
      id: 'SIG-LP-2',
      title: `Grant conflict in ${C03.id}`,
      severity: 'warning',
      description: `${num(C03.committed)} of ${C03.id}'s ${num(C03.locations)} locations are already committed to another provider through BEAD.`,
      sources: ['Texas BEAD awards', 'Address Database'],
      metric_text: `${num(C03.committed)} committed`,
      affected_count: C03.committed,
      timestamp: 'Today, 4:50 AM',
      trend: `Drop ${C03.id} or rescope it`,
      chip: CHIP.grantC03,
    }),
    sig({
      id: 'SIG-LP-3',
      title: `Top candidate: ${E07.id}`,
      severity: 'info',
      description: `${num(E07.passings)} passings at $${num(E07.costPerPassing)} each, ${E07.hubDistanceMi} miles from the ${E07.hub} hub.`,
      sources: ['Vetro', 'Sitetracker', 'NetSuite'],
      metric_text: `${E07.irr}% IRR`,
      affected_count: E07.passings,
      timestamp: 'Today, 5:30 AM',
      trend: 'Compare build versus buy',
      chip: CHIP.bestReturn,
    }),
  ],
};

export const signalToChip = (key: PersonaKey) => Object.fromEntries(SIGNALS[key].map((s) => [s.id, s.chip]));
