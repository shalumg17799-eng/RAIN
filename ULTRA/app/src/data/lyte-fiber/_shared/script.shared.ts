/**
 * Shared by all three leaders: Step 10 (the acquired operator), the data foundation turns and the boundaries.
 * Text is built from constants.ts, so words and cards quote the same figures.
 * Written short: a one-sentence lead and at most three short points.
 */
import type { LyteFlow } from './chips';
import { CHIP, SRC } from './chips';
import { ACQ, num } from './constants';

// ─── Shared: Step 10, the data foundation and the boundaries ────────────────

export function sharedFlows(): Record<string, LyteFlow> {
  return {
    x_onboard: {
      user_query: `We closed on ${ACQ.name} last week. Can leadership see them in the same views yet?`,
      ai_message: `Yes, as of this morning: ${num(ACQ.matched)} of ${num(ACQ.addresses)} addresses matched (${ACQ.matchPct}%), and ${ACQ.review} are held for review.`,
      points: [
        `Landed ${ACQ.daysToLand} days after the extracts arrived, on the same data contract as Lyte.`,
        `${num(ACQ.activeSubs)} subscribers now appear in every view, labeled by source; the ${ACQ.review} unmatched carry a completeness flag.`,
        `Their churn is ${ACQ.churnPct}% against Lyte's ${ACQ.lyteChurnPct}%, again led by promo roll-off, so Cora's playbook applies.`,
      ],
      data_sources_used: [SRC.acqExtracts, SRC.adf, SRC.addressDb, SRC.contract],
      suggested_chips: [CHIP.contract, CHIP.architecture, CHIP.playbook],
      confidence: 94,
      capability: 'Friction Observability',
      step: 10,
    },
    x_contract: {
      user_query: CHIP.contract,
      ai_message: 'The subscriber contract defines every field the views read: type, owner and source, for Lyte and the acquired operator alike.',
      data_sources_used: [SRC.contract, SRC.semantic],
      suggested_chips: [CHIP.architecture, CHIP.playbook, CHIP.today],
      confidence: 97,
      capability: 'Friction Observability',
    },
    x_arch: {
      user_query: CHIP.architecture,
      ai_message: "Six layers on Lyte's own Azure platform, from source systems to the views, and Lyte keeps the features, prompts, pipelines and logic.",
      data_sources_used: [SRC.adf, 'Azure SQL', 'Fabric', 'Power BI'],
      suggested_chips: [CHIP.contract, CHIP.today, CHIP.playbook],
      confidence: 97,
      capability: 'Converged Conversation',
    },
    x_playbook: {
      user_query: CHIP.playbook,
      ai_message: `Cora's save playbook is drafted for ${ACQ.name}'s matched subscribers; the ${ACQ.review} in review wait until they match.`,
      data_sources_used: [SRC.acqExtracts, SRC.riskModel, SRC.gocare],
      suggested_chips: [CHIP.contract, CHIP.architecture, CHIP.today],
      confidence: 90,
      capability: 'Automated Action',
    },
    x_today: {
      user_query: CHIP.today,
      ai_message: 'Today "why is Beeville softening?" takes weeks across Salesforce, billing, the NOC and Excel, and rarely reaches the market model.',
      data_sources_used: [SRC.sf, SRC.billing, SRC.solarwinds, 'Power BI'],
      suggested_chips: [CHIP.architecture, CHIP.contract, CHIP.acquired],
      confidence: 95,
      capability: 'Friction Observability',
    },
    x_boundary_names: {
      user_query: 'Which cable company is it? Name the competitor, the fixed wireless provider and the acquired operator.',
      ai_message: 'Competitors stay unnamed in this demo, and Acquired Operator A is fictional.',
      data_sources_used: [],
      suggested_chips: [CHIP.today, CHIP.architecture],
      confidence: 100,
      capability: 'Converged Conversation',
    },
    x_boundary_data: {
      user_query: "Is this Lyte's real customer data? Are these real subscriber numbers?",
      ai_message: 'No. Every operating figure here is illustrative sample data; only the public facts on the Data Sources page are real.',
      data_sources_used: [],
      suggested_chips: [CHIP.today, CHIP.architecture],
      confidence: 100,
      capability: 'Friction Observability',
    },
    __default__: {
      ai_message: "I can't answer that from this demo's data. Try one of these.",
      data_sources_used: [],
      suggested_chips: [CHIP.today, CHIP.acquired, CHIP.architecture],
      confidence: 70,
      capability: 'Converged Conversation',
    },
  };
}
