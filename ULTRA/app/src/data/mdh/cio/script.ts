/**
 * Don Horan, Chief Information Officer: the enterprise script (spec: Persona:
 * Don Horan, Guided Demo Conversation Flow). Modernization risk, parity proof,
 * cost and lock-in, the operational view across the estate, and governance.
 *
 * The six steps are the golden run; every follow-up option and query-bar entry
 * the spec lists leads to a turn of its own, and each side turn highlights the
 * way back into the run. An answer that draws a visual leads with one sentence
 * and the visual carries the rest of the spec's wording (cioFlows.test.ts).
 */
import type { MdhFlow } from '../_shared/types';
import { COMPLIANCE, CORRELATION, DRIFT, ESTATE, MODERNIZATION, PROGRAM } from '../_shared/constants';

/** Every chip label, once. Labels are specific: the chip namespace is flat. */
export const CHIP = {
  assessment: 'Show me what the assessment missed',
  lockInCost: 'Where is the lock-in and cost?',
  blindSpots: 'Show me the operational blind spots',
  agentsClose: 'How do the agents close the gaps?',
  lockInRisk: 'What is the lock-in risk?',
  oldEqualsNew: 'Prove old equals new',
  driftCatch: 'Show me a drift catch',
  costCompare: 'What is the cost comparison?',
  ownsContext: 'Who owns the context afterward?',
  operationalView: 'Show the operational view',
  sensitiveData: 'How is sensitive data governed?',
  execSummary: 'Generate an executive summary',
  tieFailure: 'Tie a constituent failure to its system cause',
  complianceAll: 'Show compliance across every system',
  portfolioReport: 'Generate a portfolio report',
  theExecSummary: 'Generate the executive summary',
  backlog: 'Show the governed backlog',
  deepDive: 'Schedule the modernization deep-dive',
} as const;

/** The suggested query bar (spec), always visible. */
export const QUERY_BAR = [
  'Show me what the AWS assessment missed',
  'Prove the modernized system matches the mainframe',
  'Compare cost and lock-in: AWS-only vs Radiant',
  'Show system health across the Medicaid estate',
  'Tie a constituent-facing failure to its system cause',
  'Show compliance posture across every system',
  'Who owns the context and the code after migration?',
  'Generate an enterprise modernization summary',
] as const;

export const GREETING_KEY = 'cio_greeting';

/** The golden run, in order: each turn and the highlighted chip that leaves it. The last turn highlights nothing. */
export const RUN: Array<[flowKey: string, chip: string | null]> = [
  [GREETING_KEY, CHIP.assessment],
  ['cio_assessment', CHIP.oldEqualsNew],
  ['cio_parity', CHIP.costCompare],
  ['cio_cost', CHIP.operationalView],
  ['cio_estate', CHIP.complianceAll],
  ['cio_governance', null],
];

/** Where each side turn's highlight leads, back into the run or on to its close. */
export const SIDE_NEXT: Record<string, string> = {
  cio_agents: CHIP.oldEqualsNew,
  cio_drift: CHIP.costCompare,
  cio_ownership: CHIP.operationalView,
  cio_correlation: CHIP.complianceAll,
  cio_summary: CHIP.backlog,
  cio_backlog: CHIP.deepDive,
};

const M = MODERNIZATION;
const live = ESTATE.filter((s) => s.status !== 'good');

export const TURNS: Record<string, MdhFlow> = {
  // ─── Step 1 · Proactive Intelligence ──────────────────────────────────────
  [GREETING_KEY]: {
    ai_message: `Three enterprise signals need you, and the most urgent is modernization risk: the AWS Transform assessment left ${M.transformMissed} items missing, while our agents recovered ${M.rulesRecovered} business rules and ${M.hiddenComplexities} hidden complexities it missed. Lock-in and operational blind spots follow.`,
    data_sources_used: ['AWS Transform Assessment', 'Context Engine (KAG)', 'Portfolio Monitoring', 'Compliance Engine'],
    suggested_chips: [CHIP.assessment, CHIP.lockInCost, CHIP.blindSpots],
    confidence: 93,
    capability: 'Proactive Intelligence',
  },

  // ─── Step 2 · Converged Conversation ──────────────────────────────────────
  cio_assessment: {
    user_query: 'Show me what the AWS assessment missed',
    ai_message: `On ${M.subsystem}, AWS Transform generates forward code well and leaves reverse-engineering and context largely open, and its own run left ${M.transformMissed} items missing.`,
    data_sources_used: ['AWS Transform', 'CAST', 'Context Engine (KAG)', 'Reverse-Engineering Agents'],
    suggested_chips: [CHIP.agentsClose, CHIP.lockInRisk, CHIP.oldEqualsNew],
    confidence: 92,
    capability: 'Converged Conversation',
  },

  // ─── Step 3 · Anomaly Detection ───────────────────────────────────────────
  cio_parity: {
    user_query: 'Prove the modernized system matches the mainframe',
    ai_message: `The harness enforces parity: it runs the legacy COBOL and the generated Java on the same inputs and reconciles them to the penny, ${M.parityPct}% on the ${M.subsystem} pilot.`,
    data_sources_used: ['Parity Harness', 'Migration Factory'],
    suggested_chips: [CHIP.driftCatch, CHIP.costCompare, CHIP.ownsContext],
    confidence: 96,
    capability: 'Anomaly Detection',
  },

  // ─── Step 4 · Predictive Intelligence ─────────────────────────────────────
  cio_cost: {
    user_query: 'Compare cost and lock-in: AWS-only vs Radiant',
    ai_message: 'AWS Transform alone couples you to one cloud with an ongoing cost floor, and the Radiant Migration Factory produces cloud-agnostic Java and a context layer you own.',
    data_sources_used: ['Build Configuration', 'Cost Model', 'Migration Factory'],
    suggested_chips: [CHIP.operationalView, CHIP.sensitiveData, CHIP.execSummary],
    confidence: 88,
    capability: 'Predictive Intelligence',
  },

  // ─── Step 5 · Converged Conversation ──────────────────────────────────────
  cio_estate: {
    user_query: 'Show me the operational view across the estate',
    ai_message: `Here is the portfolio in one view: ${live.length} systems have live events right now, and I have correlated them to the constituent-facing failures they cause.`,
    data_sources_used: ['All MDH Systems', 'System Monitoring', 'Enterprise Data Warehouse'],
    suggested_chips: [CHIP.tieFailure, CHIP.complianceAll, CHIP.portfolioReport],
    confidence: 91,
    capability: 'Converged Conversation',
  },

  // ─── Step 6 · Automated Action ────────────────────────────────────────────
  cio_governance: {
    user_query: 'How is sensitive data governed across every system and AI initiative?',
    ai_message: `One governance layer covers the estate: sensitive data under ${COMPLIANCE.join(', ')} stays inside its boundary, and each agent action is explainable and audited.`,
    data_sources_used: ['Compliance Engine', 'Routing and Audit Logs', 'KAG', 'Jira'],
    suggested_chips: [CHIP.theExecSummary, CHIP.backlog, CHIP.deepDive],
    confidence: 95,
    capability: 'Automated Action',
  },

  // ─── Side turns: the spec's other follow-up options ───────────────────────
  cio_agents: {
    user_query: CHIP.agentsClose,
    ai_message: `Radiant's ${M.agents} custom agents complete and audit the Transform output and close the gaps its run left open.`,
    data_sources_used: ['Migration Factory', 'Reverse-Engineering Agents', 'Context Engine (KAG)'],
    suggested_chips: [CHIP.oldEqualsNew, CHIP.lockInRisk, CHIP.ownsContext],
    confidence: 90,
    capability: 'Automated Action',
  },
  cio_drift: {
    user_query: CHIP.driftCatch,
    ai_message: `The gate held the ${DRIFT.component} when its Java output read a revalidation date a century early, before it could ship.`,
    data_sources_used: ['Parity Harness', 'Migration Factory'],
    suggested_chips: [CHIP.costCompare, CHIP.ownsContext, CHIP.oldEqualsNew],
    confidence: 94,
    capability: 'Anomaly Detection',
  },
  cio_ownership: {
    user_query: 'Who owns the context and the code after migration?',
    ai_message: 'MDH owns the KAG, the cloud-agnostic Java, the governed backlog and the methodology after migration.',
    data_sources_used: ['Context Engine (KAG)', 'Migration Factory', 'Jira'],
    suggested_chips: [CHIP.operationalView, CHIP.costCompare, CHIP.backlog],
    confidence: 93,
    capability: 'Converged Conversation',
  },
  cio_correlation: {
    user_query: 'Tie a constituent-facing failure to its system cause',
    ai_message: `This morning's stuck cases trace back to one event: the E&E overnight batch slip held ${CORRELATION.heldCases} approved cases out of the LTSSMaryland handoff.`,
    data_sources_used: ['E&E', 'LTSSMaryland', 'Constituent Portal', 'System Monitoring'],
    suggested_chips: [CHIP.complianceAll, CHIP.portfolioReport, CHIP.operationalView],
    confidence: 89,
    capability: 'Anomaly Detection',
  },
  cio_summary: {
    user_query: 'Generate an enterprise modernization summary',
    ai_message: `Here is the enterprise summary for the ${PROGRAM.medicaidSpend} Medicaid estate: modernization proof, cost and lock-in, operations and governance on one page.`,
    data_sources_used: ['Migration Factory', 'Context Engine (KAG)', 'System Monitoring', 'Compliance Engine'],
    suggested_chips: [CHIP.backlog, CHIP.deepDive, CHIP.complianceAll],
    confidence: 93,
    capability: 'Converged Conversation',
  },
  cio_backlog: {
    user_query: CHIP.backlog,
    ai_message: `The governed backlog is a Jira board built from the KAG, with each story traced to the business rules it implements.`,
    data_sources_used: ['Context Engine (KAG)', 'Jira'],
    suggested_chips: [CHIP.deepDive, CHIP.theExecSummary, CHIP.ownsContext],
    confidence: 92,
    capability: 'Automated Action',
  },
  cio_deepdive: {
    user_query: CHIP.deepDive,
    ai_message: 'I drafted the deep-dive agenda and invitation, and they wait for your approval before anything is sent.',
    data_sources_used: ['Migration Factory', 'Jira'],
    suggested_chips: [CHIP.theExecSummary, CHIP.backlog, CHIP.complianceAll],
    confidence: 95,
    capability: 'Automated Action',
  },

  // ─── Anything unrecognised ────────────────────────────────────────────────
  __default__: {
    ai_message: "I can't answer that from the enterprise data I can see. I can walk you through the modernization risk, the parity proof or the operational view.",
    data_sources_used: [],
    suggested_chips: [CHIP.assessment, CHIP.oldEqualsNew, CHIP.operationalView],
    confidence: 60,
    capability: 'Converged Conversation',
  },
};

/** Chip and query-bar labels → the turn each opens (each turn's own `user_query` is routed too). */
export const ROUTES: Record<string, string> = {
  [CHIP.assessment]: 'cio_assessment',
  [CHIP.lockInCost]: 'cio_cost',
  [CHIP.blindSpots]: 'cio_estate',
  [CHIP.agentsClose]: 'cio_agents',
  [CHIP.lockInRisk]: 'cio_cost',
  [CHIP.oldEqualsNew]: 'cio_parity',
  [CHIP.driftCatch]: 'cio_drift',
  [CHIP.costCompare]: 'cio_cost',
  [CHIP.ownsContext]: 'cio_ownership',
  [CHIP.operationalView]: 'cio_estate',
  [CHIP.sensitiveData]: 'cio_governance',
  [CHIP.execSummary]: 'cio_summary',
  [CHIP.tieFailure]: 'cio_correlation',
  [CHIP.complianceAll]: 'cio_governance',
  [CHIP.portfolioReport]: 'cio_summary',
  [CHIP.theExecSummary]: 'cio_summary',
  [CHIP.backlog]: 'cio_backlog',
  [CHIP.deepDive]: 'cio_deepdive',
  'Show system health across the Medicaid estate': 'cio_estate',
  'Show compliance posture across every system': 'cio_governance',
};

/** Facts the spec writes into each answer that the visual, not the sentence, now carries (pinned by the test). */
export const SPEC_FACTS: Record<string, string[]> = {
  cio_assessment: [String(M.rulesRecovered), String(M.hiddenComplexities), 'no provenance', 'ALTER', 'REDEFINES', 'dynamic CALLs', 'two-digit-year', 'cross-application coupling', 'DB2-VSAM desync', 'nine custom agents'],
  cio_parity: ['quality gate', 'report card', 'passes its gate'],
  cio_cost: ['meters once the workload runs', 'Azure', 'on-prem', 'governed backlog', 'durable asset'],
  cio_estate: ['LTSSMaryland handoff delay', 'E&E overnight batch slip', 'MCO encounter backlog', 'three separate monitoring tools', 'shows Eric where constituents are stuck'],
  cio_governance: ['in-environment model', 'every system at once', 'no lock-in', 'Jira board built from the KAG'],
};
