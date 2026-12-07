/**
 * Eric Saber, LTSS Program Operations: the constituent-access script (spec:
 * Persona: Eric Saber, Guided Demo Conversation Flow).
 *
 * The six steps are the golden run; every follow-up option the spec lists
 * leads to a turn of its own, and each of those turns highlights the way back
 * into the run. An answer that draws a visual leads with one sentence and the
 * visual carries the rest of the spec's wording (the house rule; see
 * ltssFlows.test.ts).
 */
import type { MdhFlow } from '../_shared/types';
import { AGENT, DENIALS, FUNNEL, RISK, STUCK, STUCK_AGING, REGIONS, PRIORITY_CASES, COMPLIANCE, num } from '../_shared/constants';

export type { MdhFlow };

/** Every chip label, once. Labels are specific: the chip namespace is flat. */
export const CHIP = {
  funnel: 'Show me where the funnel breaks',
  stuckNow: 'Which stuck cases need action now?',
  denials: 'What is driving procedural denials?',
  whoStuck: 'Who are the stuck constituents?',
  whyStall: 'Why do cases stall at this handoff?',
  recovery: 'Generate a recovery list',
  highestRisk: 'Which constituents are highest-risk?',
  agentMove: 'Can an agent move these forward?',
  regions: 'Show me the regional breakdown',
  outreachList: 'Generate a priority outreach list',
  modelImpact: 'Model the impact of outreach',
  handToAgent: 'Hand this to an agent',
  approveQueue: 'Approve the queue',
  auditTrail: 'Show me the audit trail',
  agentChanged: 'What did the agent change?',
  approveSend: 'Approve and send',
  rollback: 'Roll back one action',
  report: 'Generate an LTSS access report for leadership',
} as const;

/** The suggested query bar (spec), always visible. */
export const QUERY_BAR = [
  'Show me the enrollment funnel from invited to enrolled',
  'Which eligibility-approved cases have no service plan?',
  'Where do constituents stall between systems?',
  'Which applicants are highest-risk of dropping out?',
  CHIP.outreachList,
  'Hand the high-risk cases to an agent',
  'Show me the audit trail and compliance posture',
  CHIP.report,
] as const;

const SYS = {
  ee: 'E&E',
  ltss: 'LTSSMaryland',
  mmis: 'MMIS',
  portal: 'Constituent Portal',
  edw: 'Enterprise Data Warehouse',
  workflow: 'Workflow System',
  pharmacy: 'Pharmacy',
  crisp: 'CRISP',
  kag: 'Policy KAG',
  audit: 'Routing and Audit Logs',
  compliance: 'Compliance Engine',
};

export const GREETING_KEY = 'ltss_greeting';

/** The golden run, in order: each turn and the highlighted chip that leaves it. The last turn highlights nothing. */
export const RUN: Array<[flowKey: string, chip: string | null]> = [
  [GREETING_KEY, CHIP.funnel],
  ['ltss_funnel', CHIP.whyStall],
  ['ltss_handoff', CHIP.highestRisk],
  ['ltss_risk', CHIP.handToAgent],
  ['ltss_agent', CHIP.auditTrail],
  ['ltss_audit', null],
];

/** Where each side turn's highlight leads, back into the run or on to its close. */
export const SIDE_NEXT: Record<string, string> = {
  ltss_stuck: CHIP.whyStall,
  ltss_denials: CHIP.funnel,
  ltss_regions: CHIP.highestRisk,
  ltss_outreach: CHIP.handToAgent,
  ltss_impact: CHIP.handToAgent,
  ltss_approved: CHIP.report,
  ltss_rollback: CHIP.report,
};

const highShare = Math.round((RISK.high / RISK.scored) * 100);
const over90 = STUCK_AGING.find((b) => b.band === 'Over 90 days')?.count ?? 0;
const [worstRegion, secondRegion] = REGIONS;
const topReason = DENIALS.byReason[0];

export const TURNS: Record<string, MdhFlow> = {
  // ─── Step 1 · Proactive Intelligence ──────────────────────────────────────
  [GREETING_KEY]: {
    ai_message: `Three LTSS access signals need you, and the most urgent is your enrollment funnel: of ${num(FUNNEL.invited)} constituents invited last year, only ${FUNNEL.enrolled} reached services. The cause is coordination between systems, and ${STUCK.cases} approved cases have no service plan after ${STUCK.days} days.`,
    data_sources_used: [SYS.ee, SYS.ltss, SYS.mmis, SYS.portal, SYS.edw],
    suggested_chips: [CHIP.funnel, CHIP.stuckNow, CHIP.denials],
    confidence: 93,
    capability: 'Proactive Intelligence',
  },

  // ─── Step 2 · Converged Conversation ──────────────────────────────────────
  ltss_funnel: {
    user_query: CHIP.funnel,
    ai_message: `Of ${num(FUNNEL.invited)} invited, ${num(FUNNEL.applied)} applied and ${FUNNEL.enrolled} enrolled, and the largest loss sits at the E&E-to-LTSSMaryland handoff.`,
    data_sources_used: [SYS.ee, SYS.ltss, SYS.portal, SYS.edw],
    suggested_chips: [CHIP.whoStuck, CHIP.whyStall, CHIP.recovery],
    confidence: 92,
    capability: 'Converged Conversation',
  },

  // ─── Step 3 · Service Observability ───────────────────────────────────────
  ltss_handoff: {
    user_query: CHIP.whyStall,
    ai_message: `Cases wait a median of ${STUCK.handoffMedianDays} days at the manual re-key from E&E into LTSSMaryland, the one step no system owns.`,
    data_sources_used: [SYS.ee, SYS.ltss, SYS.workflow],
    suggested_chips: [CHIP.highestRisk, CHIP.agentMove, CHIP.regions],
    confidence: 90,
    capability: 'Friction Observability',
  },

  // ─── Step 4 · Predictive Intelligence ─────────────────────────────────────
  ltss_risk: {
    user_query: 'Which constituents are highest-risk of falling out?',
    ai_message: `I scored all ${num(RISK.scored)} applicants by drop-off risk, and ${RISK.high} of them are high-risk.`,
    data_sources_used: [SYS.ee, SYS.ltss, SYS.pharmacy, SYS.crisp],
    suggested_chips: [CHIP.outreachList, CHIP.modelImpact, CHIP.handToAgent],
    confidence: 87,
    capability: 'Predictive Intelligence',
  },

  // ─── Step 5 · Automated Action ────────────────────────────────────────────
  ltss_agent: {
    user_query: 'Hand the high-risk cases to an agent',
    ai_message: `A Cockpit.ai agent has prepared the ${AGENT.cases} high-risk cases, and each action waits in your approval queue until you approve it.`,
    data_sources_used: [SYS.ee, SYS.ltss, SYS.portal, SYS.kag],
    suggested_chips: [CHIP.approveQueue, CHIP.auditTrail, CHIP.agentChanged],
    confidence: 91,
    capability: 'Automated Action',
  },

  // ─── Step 6 · Automated Action ────────────────────────────────────────────
  ltss_audit: {
    user_query: 'Show me the audit trail and keep me in control',
    ai_message: `You stay in charge at each step, and each agent action is traced to its source, checked for confidence and reversible.`,
    data_sources_used: [SYS.kag, SYS.audit, SYS.compliance],
    suggested_chips: [CHIP.approveSend, CHIP.rollback, CHIP.report],
    confidence: 95,
    capability: 'Automated Action',
  },

  // ─── Side turns: the spec's other follow-up options ───────────────────────
  ltss_stuck: {
    user_query: 'Which eligibility-approved cases have no service plan?',
    ai_message: `${STUCK.cases} cases are approved in E&E with no service plan or provider in LTSSMaryland after ${STUCK.days} days, and ${over90} of them have waited more than 90.`,
    data_sources_used: [SYS.ee, SYS.ltss],
    suggested_chips: [CHIP.whyStall, CHIP.recovery, CHIP.highestRisk],
    confidence: 92,
    capability: 'Friction Observability',
  },
  ltss_denials: {
    user_query: CHIP.denials,
    ai_message: `${DENIALS.procedural} applications were denied this year for procedural reasons, and ${topReason.reason.toLowerCase()} drives about half of them.`,
    data_sources_used: [SYS.ee, SYS.ltss, SYS.portal],
    suggested_chips: [CHIP.funnel, CHIP.recovery, CHIP.stuckNow],
    confidence: 89,
    capability: 'Anomaly Detection',
  },
  ltss_regions: {
    user_query: 'Show me the stuck cases by region',
    ai_message: `The ${worstRegion.region} and ${secondRegion.region} wait longest at the handoff, ${worstRegion.medianWaitDays} and ${secondRegion.medianWaitDays} days, where case managers carry the most cases.`,
    data_sources_used: [SYS.ee, SYS.ltss, SYS.workflow],
    suggested_chips: [CHIP.highestRisk, CHIP.agentMove, CHIP.whoStuck],
    confidence: 88,
    capability: 'Friction Observability',
  },
  ltss_outreach: {
    user_query: 'Generate a recovery list for the stuck and high-risk cases',
    ai_message: `Here is the priority outreach list: the ${RISK.high} high-risk applicants ranked by drop-off risk, the top ${PRIORITY_CASES.length} below.`,
    data_sources_used: [SYS.ee, SYS.ltss, SYS.portal],
    suggested_chips: [CHIP.handToAgent, CHIP.modelImpact, CHIP.regions],
    confidence: 88,
    capability: 'Predictive Intelligence',
  },
  ltss_impact: {
    user_query: CHIP.modelImpact,
    ai_message: `With targeted outreach on the ${RISK.high}, the model projects enrollment for this cohort roughly triples within ${RISK.horizonDays} days.`,
    data_sources_used: [SYS.ee, SYS.ltss, SYS.pharmacy, SYS.crisp],
    suggested_chips: [CHIP.handToAgent, CHIP.outreachList, CHIP.regions],
    confidence: 84,
    capability: 'Predictive Intelligence',
  },
  ltss_approved: {
    user_query: 'Approve the agent queue and send the outreach',
    ai_message: `I sent ${AGENT.outreachDrafts} outreach messages and opened ${AGENT.plansPrefilled} service-plan initiations in LTSSMaryland, and each one is logged and can be rolled back.`,
    data_sources_used: [SYS.ltss, SYS.portal, SYS.audit],
    suggested_chips: [CHIP.report, CHIP.rollback, CHIP.auditTrail],
    confidence: 96,
    capability: 'Automated Action',
  },
  ltss_rollback: {
    user_query: CHIP.rollback,
    ai_message: `I withdrew the outreach for case ${PRIORITY_CASES[0].id}, so the case is back in your queue and the reversal is recorded in the audit trail.`,
    data_sources_used: [SYS.portal, SYS.audit],
    suggested_chips: [CHIP.report, CHIP.approveSend, CHIP.auditTrail],
    confidence: 97,
    capability: 'Automated Action',
  },
  ltss_report: {
    user_query: CHIP.report,
    ai_message: `Here is the LTSS access report for leadership, with the funnel, the stuck cases, denials and reviews, and the agent’s work on one page.`,
    data_sources_used: [SYS.ee, SYS.ltss, SYS.mmis, SYS.edw],
    suggested_chips: [CHIP.funnel, CHIP.auditTrail, CHIP.stuckNow],
    confidence: 93,
    capability: 'Converged Conversation',
  },

  // ─── Anything unrecognised ────────────────────────────────────────────────
  __default__: {
    ai_message: "I can't answer that from the LTSS and Medicaid data I can see. I can walk you through the enrollment funnel, the stuck cases or the high-risk applicants.",
    data_sources_used: [],
    suggested_chips: [CHIP.funnel, CHIP.stuckNow, CHIP.highestRisk],
    confidence: 60,
    capability: 'Converged Conversation',
  },
};

/** Chip and query-bar labels → the turn each opens (each turn's own `user_query` is routed too). */
export const ROUTES: Record<string, string> = {
  [CHIP.funnel]: 'ltss_funnel',
  [CHIP.stuckNow]: 'ltss_stuck',
  [CHIP.denials]: 'ltss_denials',
  [CHIP.whoStuck]: 'ltss_stuck',
  [CHIP.whyStall]: 'ltss_handoff',
  [CHIP.recovery]: 'ltss_outreach',
  [CHIP.highestRisk]: 'ltss_risk',
  [CHIP.agentMove]: 'ltss_agent',
  [CHIP.regions]: 'ltss_regions',
  [CHIP.outreachList]: 'ltss_outreach',
  [CHIP.modelImpact]: 'ltss_impact',
  [CHIP.handToAgent]: 'ltss_agent',
  [CHIP.approveQueue]: 'ltss_approved',
  [CHIP.auditTrail]: 'ltss_audit',
  [CHIP.agentChanged]: 'ltss_audit',
  [CHIP.approveSend]: 'ltss_approved',
  [CHIP.rollback]: 'ltss_rollback',
  [CHIP.report]: 'ltss_report',
  'Show me the enrollment funnel from invited to enrolled': 'ltss_funnel',
  'Which eligibility-approved cases have no service plan?': 'ltss_stuck',
  'Where do constituents stall between systems?': 'ltss_handoff',
  'Which applicants are highest-risk of dropping out?': 'ltss_risk',
  'Hand the high-risk cases to an agent': 'ltss_agent',
  'Show me the audit trail and compliance posture': 'ltss_audit',
};

/** Facts the spec writes into each answer that the visual, not the sentence, now carries (pinned by the test). */
export const SPEC_FACTS: Record<string, string[]> = {
  ltss_funnel: [num(FUNNEL.noServicePlan), 'outreach stopped once the case left E&E', 'No single system owns the person across that boundary'],
  ltss_handoff: [String(STUCK.cases), 'thinnest case-management staffing'],
  ltss_risk: ['roughly triples', `${RISK.horizonDays} days`, ...RISK.drivers],
  ltss_agent: ['trained on your specialists', 'grounded in approved LTSS and waiver policy', 'missing-document outreach'],
  ltss_audit: [...COMPLIANCE, 'in-environment model', 'trains the agents', 'roll any single action back'],
};

export const HIGH_SHARE_PCT = highShare;
