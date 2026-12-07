/**
 * The scripted conversation for Lyte Corporate Intelligence (spec §10, §11).
 *
 * Ten turns in three acts plus a shared closing turn, and every follow-up the
 * spec offers. Each turn's text is built from `constants.ts`, so the words and
 * the cards beneath them quote the same figures.
 *
 * House rule (ultra-chat-flows): a turn that draws a card says its takeaway in
 * one sentence. The rest of the spec's verbatim answer moves into the card as
 * `points`, so every fact the spec scripts is still on screen.
 *
 * Every chip label is one flat namespace across the three personas: the same
 * label always goes to the same turn.
 */
import { BASE, RISK } from './constants';
import { CHIP } from './chips';

export type { LyteFlow } from './chips';
export { CHIP, HANDOFFS, SRC } from './chips';
export { coraFlows } from './script.cora';
export { rowanFlows } from './script.rowan';
export { parkerFlows } from './script.parker';
export { sharedFlows } from './script.shared';

const pctOf = (n: number, d: number) => Math.round((n / d) * 1000) / 10;

// ─── Routes ─────────────────────────────────────────────────────────────────

/** Every label → its turn. One table for all three personas. */
export const ROUTES: Record<string, string> = {
  [CHIP.risk]: 'lc_risk',
  [CHIP.riskFull]: 'lc_risk',
  [CHIP.kingsville]: 'lc_network',
  [CHIP.neighborhoods]: 'lc_network',
  [CHIP.trust16]: 'lc_trust',
  [CHIP.trustChurn]: 'lc_trust',
  [CHIP.offersBest]: 'lc_action',
  [CHIP.offersService]: 'lc_action',
  [CHIP.offersReturn]: 'lc_action',
  [CHIP.marshallOnly]: 'lc_cohort',
  [CHIP.fieldTicket]: 'lc_ticket',
  [CHIP.lineage]: 'lc_lineage',
  [CHIP.exportRecon]: 'lc_export',
  [CHIP.audience]: 'lc_audience',
  [CHIP.trackWeekly]: 'lc_track',
  [CHIP.promoLeaving]: 'lc_promo',
  [CHIP.cable]: 'lr_cable',
  [CHIP.fwaShare]: 'lr_fwa',
  [CHIP.pricing]: 'lr_pricing',
  [CHIP.pricingFull]: 'lr_pricing',
  [CHIP.counter]: 'lr_counter',
  [CHIP.messages]: 'lr_messages',
  [CHIP.entryTier]: 'lr_entry',
  [CHIP.overbuild]: 'lr_overbuild',
  [CHIP.churnMix]: 'lr_mix',
  [CHIP.bestReturn]: 'lp_rank',
  [CHIP.whyTakeRate]: 'lp_recal',
  [CHIP.recalibration]: 'lp_recal',
  [CHIP.grantC03]: 'lp_grant',
  [CHIP.excludeGrants]: 'lp_grant',
  [CHIP.buildOrBuy]: 'lp_buy',
  [CHIP.buildOrBuyFull]: 'lp_buy',
  [CHIP.assumptions]: 'lp_assumptions',
  [CHIP.sendMemo]: 'lp_send',
  [CHIP.hubs]: 'lp_hubs',
  [CHIP.howFast]: 'x_onboard',
  [CHIP.acquired]: 'x_onboard',
  [CHIP.contract]: 'x_contract',
  [CHIP.architecture]: 'x_arch',
  [CHIP.playbook]: 'x_playbook',
  [CHIP.today]: 'x_today',
};

/** The blue-button runs: the spec's acts, in order (hand-offs end Cora's and Rowan's). */
export const GOLDEN = {
  cx: { lc_brief: CHIP.risk, lc_risk: CHIP.neighborhoods, lc_network: CHIP.trustChurn, lc_trust: CHIP.offersReturn, lc_action: CHIP.toRowan },
  revenue: { lr_brief: CHIP.cable, lr_cable: CHIP.fwaShare, lr_fwa: CHIP.toParker },
  planning: { lp_brief: CHIP.bestReturn, lp_rank: CHIP.buildOrBuy, lp_buy: CHIP.howFast },
} as const;

/** Off-path turns highlight the next beat of the act, so a side trip never sends the presenter backwards. */
export const SIDE_NEXT = {
  cx: { lc_cohort: CHIP.offersBest, lc_promo: CHIP.marshallOnly, lc_ticket: CHIP.trustChurn, lc_lineage: CHIP.offersReturn, lc_export: CHIP.offersReturn, lc_audience: CHIP.toRowan, lc_track: CHIP.toRowan },
  revenue: { lr_counter: CHIP.fwaShare, lr_messages: CHIP.fwaShare, lr_entry: CHIP.toParker, lr_overbuild: CHIP.toParker, lr_pricing: CHIP.cable, lr_mix: CHIP.cable },
  planning: { lp_recal: CHIP.bestReturn, lp_grant: CHIP.bestReturn, lp_assumptions: CHIP.sendMemo, lp_send: CHIP.howFast, lp_hubs: CHIP.bestReturn },
} as const;

/** Share of the base the 412 represent, for the tests. */
export const RISK_SHARE_OF_BASE = pctOf(RISK.highRisk, BASE.activeSubs);
