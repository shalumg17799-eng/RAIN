/**
 * Act 1: Cora, churn risk (spec §10 Steps 1 to 5) and her side turns.
 * Text is built from constants.ts, so words and cards quote the same figures.
 * Written short: a one-sentence lead and at most three short points; the card
 * under the answer carries the detail.
 */
import type { LyteFlow } from './chips';
import { CHIP, SRC } from './chips';
import { BASE, DRIVERS, KGV07, MARSHALL_COHORT, OFFERS, RECON, RISK, num, usdK } from './constants';

// ─── Act 1: Cora (churn risk) ───────────────────────────────────────────────

const [promo, service, cable, moves] = DRIVERS;

export function coraFlows(): Record<string, LyteFlow> {
  return {
    lc_brief: {
      ai_message: `Good morning, Cora. Three things before your 9:00, starting with ${num(MARSHALL_COHORT.rollingOff)} Marshall customers coming off promo pricing in ${MARSHALL_COHORT.windowDays} days.`,
      data_sources_used: [SRC.billing, SRC.sf, SRC.solarwinds, SRC.riskModel],
      suggested_chips: [CHIP.risk, CHIP.kingsville, CHIP.trust16],
      confidence: 94,
      capability: 'Proactive Intelligence',
      step: 1,
    },
    lc_risk: {
      user_query: CHIP.riskFull,
      ai_message: `${num(RISK.highRisk)} subscribers (${RISK.shareOfBasePct}% of the base) are high risk in the next ${RISK.horizonDays} days: ${usdK(RISK.revenueAtRisk)} of revenue this quarter.`,
      points: [
        `Drivers: promo ending ${promo.share}%, service issues ${service.share}%, cable win-back ${cable.share}% (Beeville, Sinton), moves ${moves.share}%.`,
        `Door-to-door installs churn twice as often in year one as online sign-ups: ${RISK.firstYearChurn.doorToDoor}% vs ${RISK.firstYearChurn.online}%.`,
        `Targeted retention can hold about ${RISK.saveablePct}%, roughly ${usdK(RISK.saveableRevenue)}.`,
      ],
      data_sources_used: [SRC.sf, SRC.billing, SRC.ticketing, SRC.solarwinds, SRC.riskModel],
      suggested_chips: [CHIP.neighborhoods, CHIP.offersBest, CHIP.marshallOnly],
      confidence: 91,
      capability: 'Predictive Intelligence',
      step: 2,
    },
    lc_network: {
      user_query: 'Is churn higher in specific neighborhoods, and is any of it tied to the network?',
      ai_message: `Yes: Kingsville cabinet ${KGV07.cabinet}, where 60-day churn is ${KGV07.ratePct}% against a ${KGV07.baselinePct}% baseline.`,
      points: [
        `${KGV07.outages30d} outages in 30 days, ${KGV07.outageHours} hours in total; ${KGV07.reliabilityCited} of ${KGV07.disconnects60d} leavers cite reliability.`,
        `${num(KGV07.subscribers)} subscribers on the cabinet; no other cabinet shows the pattern.`,
      ],
      data_sources_used: [SRC.solarwinds, SRC.vetro, SRC.addressDb, SRC.sf],
      suggested_chips: [CHIP.trustChurn, CHIP.fieldTicket, CHIP.offersService],
      confidence: 93,
      capability: 'Anomaly Detection',
      step: 3,
    },
    lc_trust: {
      user_query: `Before I take ${RECON.unreconciledPct}% to the COO, can I trust that number?`,
      ai_message: `Mostly: reconciled ${RECON.month} churn is ${RECON.reconciledPct}% (${RECON.reconciled} of ${num(BASE.activeSubs)}), not ${RECON.unreconciledPct}%.`,
      points: [
        `Salesforce shows ${RECON.salesforceOrders} disconnect orders; billing shows ${RECON.billingStops} stopped accounts.`,
        `Of the ${RECON.gap}-account gap, ${RECON.moves} are moves within the footprint (same household), so not churn.`,
        `${RECON.pending} are pending in billing and ${RECON.duplicates} are duplicate addresses, sent to the data steward.`,
      ],
      data_sources_used: [SRC.sf, SRC.billing, SRC.addressDb, SRC.contract],
      suggested_chips: [CHIP.offersReturn, CHIP.lineage, CHIP.exportRecon],
      confidence: 96,
      capability: 'Friction Observability',
      step: 4,
    },
    lc_action: {
      user_query: 'Which retention offers give the best return? Set up the save campaign for the Marshall promo cohort.',
      ai_message: `A ${OFFERS[0].offer.toLowerCase()} gives the best return, and three actions are drafted for your approval.`,
      points: [
        `Price lock saves ${OFFERS[0].saveRate}% at $${OFFERS[0].monthlyCost} a month; Wi-Fi 7 gateway ${OFFERS[1].saveRate}%; bill credits ${OFFERS[2].saveRate}% and rarely hold 90 days.`,
        `Marshall campaign: ${MARSHALL_COHORT.highRisk} high-risk customers via GoCare, ${MARSHALL_COHORT.sendDaysBefore} days before each promo ends; ${MARSHALL_COHORT.personalCall} get a personal call.`,
        `Also drafted: a ${KGV07.cabinet} field ticket and a credit for its ${num(KGV07.subscribers)} customers.`,
      ],
      data_sources_used: [SRC.sf, SRC.billing, SRC.gocare, SRC.riskModel],
      suggested_chips: [CHIP.toRowan, CHIP.audience, CHIP.trackWeekly],
      confidence: 92,
      capability: 'Automated Action',
      step: 5,
    },
    // ── Cora's side turns ──
    lc_cohort: {
      user_query: CHIP.marshallOnly,
      ai_message: `${MARSHALL_COHORT.highRisk} of the ${num(RISK.highRisk)} high-risk subscribers are Marshall's Q4 2025 installs, all off promo within ${MARSHALL_COHORT.windowDays} days.`,
      data_sources_used: [SRC.billing, SRC.sf, SRC.riskModel],
      suggested_chips: [CHIP.offersBest, CHIP.audience, CHIP.neighborhoods],
      confidence: 93,
      capability: 'Predictive Intelligence',
    },
    lc_promo: {
      user_query: CHIP.promoLeaving,
      ai_message: `Yes: promo ending is the biggest driver, ${promo.share}% of high-risk subscribers, led by ${MARSHALL_COHORT.highRisk} in Marshall.`,
      data_sources_used: [SRC.billing, SRC.sf, SRC.riskModel],
      suggested_chips: [CHIP.marshallOnly, CHIP.offersBest, CHIP.neighborhoods],
      confidence: 92,
      capability: 'Predictive Intelligence',
    },
    lc_ticket: {
      user_query: CHIP.fieldTicket,
      ai_message: `The ${KGV07.cabinet} field ticket and a credit for its ${num(KGV07.subscribers)} customers are drafted, with the outage history attached.`,
      data_sources_used: [SRC.solarwinds, SRC.vetro, SRC.ticketing, SRC.billing],
      suggested_chips: [CHIP.trustChurn, CHIP.offersService, CHIP.offersReturn],
      confidence: 94,
      capability: 'Automated Action',
    },
    lc_lineage: {
      user_query: CHIP.lineage,
      ai_message: `Churn comes from three sources joined on the Address Database household key, with ${RECON.pending + RECON.duplicates} items still open.`,
      data_sources_used: [SRC.sf, SRC.billing, SRC.addressDb, SRC.contract],
      suggested_chips: [CHIP.offersReturn, CHIP.exportRecon, CHIP.contract],
      confidence: 97,
      capability: 'Friction Observability',
    },
    lc_export: {
      user_query: CHIP.exportRecon,
      ai_message: `The ${RECON.month} reconciliation is packaged for the COO: the ${RECON.reconciledPct}% figure, the bridge, the lineage and the open items.`,
      data_sources_used: [SRC.sf, SRC.billing, SRC.addressDb, SRC.contract],
      suggested_chips: [CHIP.offersReturn, CHIP.lineage, CHIP.toRowan],
      confidence: 97,
      capability: 'Automated Action',
    },
    lc_audience: {
      user_query: CHIP.audience,
      ai_message: `${MARSHALL_COHORT.highRisk} customers in four waves by promo end date, with ${MARSHALL_COHORT.personalCall} routed for a personal call.`,
      data_sources_used: [SRC.billing, SRC.riskModel, SRC.gocare],
      suggested_chips: [CHIP.trackWeekly, CHIP.toRowan, CHIP.offersReturn],
      confidence: 95,
      capability: 'Automated Action',
    },
    lc_track: {
      user_query: CHIP.trackWeekly,
      ai_message: `Weekly tracking is set: sends, saves and 90-day holds against a ${OFFERS[0].saveRate}% expected save rate, every Monday.`,
      data_sources_used: [SRC.gocare, SRC.sf, SRC.billing],
      suggested_chips: [CHIP.toRowan, CHIP.audience, CHIP.lineage],
      confidence: 95,
      capability: 'Automated Action',
    },
  };
}
