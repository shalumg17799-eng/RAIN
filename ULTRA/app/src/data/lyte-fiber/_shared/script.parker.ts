/**
 * Act 3: Parker, market and expansion selection (spec §10 Steps 8 and 9) and his side turns.
 * Text is built from constants.ts, so words and cards quote the same figures.
 * Written short: a one-sentence lead and at most three short points.
 */
import type { LyteFlow } from './chips';
import { CHIP, SRC } from './chips';
import { BUILD_VS_BUY, C03, E07, MODEL, num } from './constants';

// ─── Act 3: Parker (market and expansion selection) ─────────────────────────

export function parkerFlows(): Record<string, LyteFlow> {
  return {
    lp_brief: {
      ai_message: `Good morning, Parker. Beeville and Sinton trail the take-rate plan by ${MODEL.belowCurvePts} points, and ${E07.id} now ranks first of ${MODEL.scored} candidates.`,
      data_sources_used: [SRC.addressDb, SRC.sf, SRC.vetro, SRC.bead],
      suggested_chips: [CHIP.bestReturn, CHIP.whyTakeRate, CHIP.grantC03],
      confidence: 92,
      capability: 'Proactive Intelligence',
    },
    lp_rank: {
      user_query: CHIP.bestReturn,
      ai_message: `${MODEL.clearing} of ${MODEL.scored} candidates clear the ${MODEL.hurdlePct}% hurdle; ${E07.id} in East Texas leads at ${E07.irr}% IRR, ${E07.paybackYears}-year payback.`,
      points: [
        `${E07.id}: ${num(E07.passings)} passings at $${num(E07.costPerPassing)} each (${E07.aerialShare}% aerial), ${E07.hubDistanceMi} miles from the ${E07.hub} hub.`,
        `Beeville and Sinton run ${MODEL.belowCurvePts} points under plan, so terminal penetration is now ${MODEL.terminalAfter}%, not ${MODEL.terminalBefore}%, where cable is strong; ${MODEL.clearingBefore - MODEL.clearing} candidates dropped below the hurdle.`,
        `${C03.id} is removed: ${num(C03.committed)} of its ${num(C03.locations)} locations are BEAD-committed.`,
      ],
      data_sources_used: [SRC.vetro, SRC.sitetracker, SRC.netsuite, SRC.addressDb, SRC.bead],
      suggested_chips: [CHIP.buildOrBuy, CHIP.recalibration, CHIP.excludeGrants],
      confidence: 90,
      capability: 'Predictive Intelligence',
      step: 8,
    },
    lp_buy: {
      user_query: 'For E-07, should we build from scratch or buy the local operator there?',
      ai_message: `Buying wins on time, building on cost: ${BUILD_VS_BUY.buyIrr}% IRR to buy and upgrade against ${BUILD_VS_BUY.buildIrr}% to build.`,
      points: [
        `The local operator has about ${num(BUILD_VS_BUY.localSubs)} subscribers; buying saves roughly ${BUILD_VS_BUY.rampBackMonths} months of ramp.`,
        `About ${BUILD_VS_BUY.upgradeSharePct}% of its plant needs XGS-PON, so buying costs $${num(BUILD_VS_BUY.buyCostPerPassing)} per passing against $${num(BUILD_VS_BUY.buildCostPerPassing)} to build.`,
        `Memo drafted for the CEO and CFO: if acquired churn tops ${BUILD_VS_BUY.crossoverChurnPct}% in year one, building wins.`,
      ],
      data_sources_used: [SRC.marketModel, SRC.vetro, SRC.sitetracker, SRC.fcc],
      suggested_chips: [CHIP.howFast, CHIP.assumptions, CHIP.sendMemo],
      confidence: 88,
      capability: 'Automated Action',
      step: 9,
    },
    // ── Parker's side turns ──
    lp_recal: {
      user_query: CHIP.recalibration,
      ai_message: `Terminal penetration moved from ${MODEL.terminalBefore}% to ${MODEL.terminalAfter}% where cable is strong: Beeville and Sinton hit ${MODEL.month12Actual}% at month 12 against a ${MODEL.month12Plan}% plan.`,
      data_sources_used: [SRC.addressDb, SRC.sf, SRC.marketModel],
      suggested_chips: [CHIP.bestReturn, CHIP.buildOrBuy, CHIP.grantC03],
      confidence: 91,
      capability: 'Predictive Intelligence',
    },
    lp_grant: {
      user_query: CHIP.grantC03,
      ai_message: `${num(C03.committed)} of ${C03.id}'s ${num(C03.locations)} locations are BEAD-committed, and it is the only candidate affected, so the ranking stands.`,
      data_sources_used: [SRC.bead, SRC.addressDb],
      suggested_chips: [CHIP.bestReturn, CHIP.buildOrBuy, CHIP.recalibration],
      confidence: 93,
      capability: 'Anomaly Detection',
    },
    lp_assumptions: {
      user_query: CHIP.assumptions,
      ai_message: `Six assumptions; the deciding one is year-one churn among acquired subscribers: above ${BUILD_VS_BUY.crossoverChurnPct}%, building wins.`,
      data_sources_used: [SRC.marketModel, SRC.sitetracker, SRC.netsuite],
      suggested_chips: [CHIP.sendMemo, CHIP.howFast, CHIP.recalibration],
      confidence: 90,
      capability: 'Predictive Intelligence',
    },
    lp_send: {
      user_query: CHIP.sendMemo,
      ai_message: 'The memo is approved and routed to the CFO, with both cases, the assumptions and the churn sensitivity.',
      data_sources_used: [SRC.marketModel],
      suggested_chips: [CHIP.howFast, CHIP.assumptions, CHIP.bestReturn],
      confidence: 95,
      capability: 'Automated Action',
    },
    lp_hubs: {
      user_query: CHIP.hubs,
      ai_message: `${E07.id} builds out most efficiently: ${E07.hubDistanceMi} miles from the ${E07.hub} hub, at $${num(E07.costPerPassing)} per passing.`,
      data_sources_used: [SRC.vetro, SRC.sitetracker, SRC.netsuite],
      suggested_chips: [CHIP.bestReturn, CHIP.buildOrBuy, CHIP.recalibration],
      confidence: 90,
      capability: 'Predictive Intelligence',
    },
  };
}
