/**
 * Act 2: Rowan, competitive dynamics (spec §10 Steps 6 and 7) and his side turns.
 * Text is built from constants.ts, so words and cards quote the same figures.
 * Written short: a one-sentence lead and at most three short points.
 */
import type { LyteFlow } from './chips';
import { CHIP, SRC } from './chips';
import { CABLE_OFFER, DRIVERS, FWA, OVERBUILD, RISK, num } from './constants';

// ─── Act 2: Rowan (competitive dynamics) ────────────────────────────────────

const [promo, service, cable, moves] = DRIVERS;

export function rowanFlows(): Record<string, LyteFlow> {
  return {
    lr_brief: {
      ai_message: `Good morning, Rowan. Cable is mailing a retention offer to addresses we pass in Beeville, and adds there are down ${CABLE_OFFER.addsDropPct}% in two weeks.`,
      data_sources_used: [SRC.tracker, SRC.sf, SRC.addressDb, SRC.census],
      suggested_chips: [CHIP.cable, CHIP.fwaShare, CHIP.pricing],
      confidence: 93,
      capability: 'Proactive Intelligence',
    },
    lr_cable: {
      user_query: 'How did cable respond in Beeville after we launched, and are they targeting our addresses now?',
      ai_message: `Cable responded twice; since ${CABLE_OFFER.since} it has mailed ${CABLE_OFFER.speedMbps} Mbps for $${CABLE_OFFER.price} a month to addresses Lyte passes.`,
      points: [
        `First, a base-tier speed increase within ${CABLE_OFFER.speedBumpWithinDays} days of our launch, at no extra price.`,
        `Since the offer: adds down ${CABLE_OFFER.addsDropPct}%, ${CABLE_OFFER.cableDisconnects} switches to cable (${CABLE_OFFER.cableDisconnectsPrior} the month before), win-loss ${CABLE_OFFER.winLossBefore} to 1 → ${CABLE_OFFER.winLossNow} to 1.`,
        `At 1 Gig we are still cheaper per Mbps ($0.07 vs $0.11); the gap is cable's ${CABLE_OFFER.promoMonths}-month promo.`,
      ],
      data_sources_used: [SRC.tracker, SRC.sf, SRC.addressDb],
      suggested_chips: [CHIP.fwaShare, CHIP.counter, CHIP.messages],
      confidence: 90,
      capability: 'Converged Conversation',
      step: 6,
    },
    lr_fwa: {
      user_query: 'Is fixed wireless taking meaningful share anywhere, and is anyone else planning to build in our markets?',
      ai_message: `Fixed wireless is concentrated: ${FWA.uvaldePct}% of Uvalde disconnects against ${FWA.networkPct}% network-wide.`,
      points: [
        `Nearly all in ${FWA.blockGroups} block groups with median income under $${num(FWA.incomeBelow)}, where our entry tier is the priciest option.`,
        `Separately, ${OVERBUILD.competitor} has filed to overbuild about ${num(OVERBUILD.passings)} planned passings; sent to Parker.`,
      ],
      data_sources_used: [SRC.sf, SRC.addressDb, SRC.census, SRC.permits, SRC.fcc],
      suggested_chips: [CHIP.toParker, CHIP.entryTier, CHIP.overbuild],
      confidence: 89,
      capability: 'Anomaly Detection',
      step: 7,
    },
    // ── Rowan's side turns ──
    lr_counter: {
      user_query: CHIP.counter,
      ai_message: 'Drafted: a 24-month price lock on 500 Mbps at $45 for the Beeville addresses cable mailed, so there is no promo cliff to answer.',
      data_sources_used: [SRC.tracker, SRC.sf, SRC.addressDb],
      suggested_chips: [CHIP.messages, CHIP.fwaShare, CHIP.pricing],
      confidence: 84,
      capability: 'Automated Action',
    },
    lr_messages: {
      user_query: CHIP.messages,
      ai_message: 'Symmetrical upload for home workers wins most often against cable, ahead of the price lock and local service.',
      data_sources_used: [SRC.sf, 'Field sales notes'],
      suggested_chips: [CHIP.counter, CHIP.fwaShare, CHIP.pricing],
      confidence: 86,
      capability: 'Converged Conversation',
    },
    lr_entry: {
      user_query: CHIP.entryTier,
      ai_message: `Drafted: 300 Mbps at $45 in the ${FWA.blockGroups} Uvalde block groups for 90 days, measured against fixed wireless losses.`,
      data_sources_used: [SRC.sf, SRC.addressDb, SRC.census],
      suggested_chips: [CHIP.overbuild, CHIP.toParker, CHIP.pricing],
      confidence: 85,
      capability: 'Automated Action',
    },
    lr_overbuild: {
      user_query: CHIP.overbuild,
      ai_message: `A filed build overlaps about ${num(OVERBUILD.passings)} of our planned passings in one market under construction.`,
      data_sources_used: [SRC.permits, SRC.grants, SRC.fcc, SRC.vetro],
      suggested_chips: [CHIP.toParker, CHIP.entryTier, CHIP.cable],
      confidence: 88,
      capability: 'Anomaly Detection',
    },
    lr_pricing: {
      user_query: CHIP.pricingFull,
      ai_message: "We are cheaper per Mbps at every standard tier ($0.07 vs $0.11 at 1 Gig); only cable's promo undercuts us at 500 Mbps.",
      data_sources_used: [SRC.tracker, SRC.billing],
      suggested_chips: [CHIP.cable, CHIP.counter, CHIP.churnMix],
      confidence: 90,
      capability: 'Converged Conversation',
    },
    lr_mix: {
      user_query: CHIP.churnMix,
      ai_message: `Of ${num(RISK.highRisk)} high-risk subscribers: promo ending ${promo.share}%, service ${service.share}%, cable win-back ${cable.share}%, moves ${moves.share}%.`,
      data_sources_used: [SRC.sf, SRC.riskModel],
      suggested_chips: [CHIP.cable, CHIP.fwaShare, CHIP.pricing],
      confidence: 90,
      capability: 'Converged Conversation',
    },
  };
}
