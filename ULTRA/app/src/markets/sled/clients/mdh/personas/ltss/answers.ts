/**
 * Eric's visuals, one set per turn, as contract specs (POST /ask components[]).
 * Catalog types first; the funnel is the one bespoke type. Every figure comes
 * from data/mdh/_shared/constants.ts, so the sentence and the card agree; an
 * illustrative figure is marked beside it.
 */
import { spec } from '@core/catalog/bespoke';
import type { ContractSpec } from '@core/contract/spec';
import {
  AGENT, APP_TO_SERVICE_DAYS, COMPLIANCE, CONVERSION_PCT, DENIALS, FUNNEL, HANDOFF_STEPS, PRIORITY_CASES,
  PROGRAM, PROJECTION, REGIONS, RISK, STUCK, STUCK_AGING, STUCK_CASES, num,
} from '@/data/mdh/_shared/constants';

const ILLUSTRATIVE = (what: string) => spec('illustrative_note', { note: `${what} are illustrative.`, size: 'sm' });

// ─── Step 2: the funnel and where ownership is lost ─────────────────────────

export const funnel = spec('mdh.enrollment_funnel', {
  title: 'Enrollment funnel, last year: invited to enrolled',
  subtitle: `${CONVERSION_PCT}% of invitees enrolled.`,
  stages: [
    { id: 'invited', label: 'Invited to apply', count: FUNNEL.invited },
    { id: 'applied', label: 'Applied', count: FUNNEL.applied, lost: FUNNEL.invited - FUNNEL.applied, lostNote: 'did not apply', boundary: 'Portal → E&E' },
    { id: 'enrolled', label: 'Enrolled', count: FUNNEL.enrolled, lost: FUNNEL.applied - FUNNEL.enrolled, lostNote: 'lost before services', boundary: 'E&E → LTSSMaryland', lossStatus: 'critical' },
  ],
  footnote: 'Bar length uses a square-root scale so the smallest stage stays visible.',
});

const ownership = spec('stack', {
  gap: 'sm',
  children: [
    spec('callout', {
      status: 'critical',
      title: `${num(FUNNEL.noServicePlan)} constituents approved in E&E never received a service plan.`,
      body: 'Cross-referencing the Constituent Portal shows outreach stopped once the case left E&E. No single system owns the person across that boundary, and that is where they disappear.',
    }),
    spec('data_table', {
      caption: 'Who owns the person at each stage',
      columns: [
        { key: 'stage', label: 'Stage' },
        { key: 'system', label: 'System' },
        { key: 'owner', label: 'Owner' },
        { key: 'outreach', label: 'Outreach', toneKey: 'tone' },
      ],
      rows: [
        { stage: 'Invited to apply', system: 'Constituent Portal', owner: 'Outreach team', outreach: 'Active', tone: 'good' },
        { stage: 'Application and eligibility', system: 'E&E', owner: 'Eligibility specialist', outreach: 'Active', tone: 'good' },
        { stage: 'Handoff to case management', system: 'Manual re-key', owner: 'No owner', outreach: 'Stopped', tone: 'critical' },
        { stage: 'Service plan and provider', system: 'LTSSMaryland', owner: 'Case manager, once assigned', outreach: 'Not started', tone: 'warning' },
      ],
    }),
  ],
});

// ─── Step 3: the handoff, the delay by step and the regions ────────────────

const timeline = spec('current_state_diagram', {
  productName: 'the intelligence layer',
  gapLegend: 'The manual handoff outside any system, with no owner',
  data: {
    title: 'The journey from application to first service',
    subtitle: `Six steps across three systems. One step is a manual re-key that no system owns. Average application to service: ${APP_TO_SERVICE_DAYS} days.`,
    illustrative: true,
    steps: HANDOFF_STEPS.map((s) => ({
      id: s.id,
      label: s.label,
      detail: `Median ${s.medianDays} days`,
      state: s.state,
      system: s.system,
    })),
    gapSummary: `The re-key from E&E into LTSSMaryland is manual, and cases wait a median of ${STUCK.handoffMedianDays} days there.`,
    interventions: [
      { id: 'i1', stepId: 'h2', currentStep: 'Re-key into LTSSMaryland', intervention: 'Pre-fill the service-plan initiation from E&E and route it to a named case manager', capability: 'Automated Action', impact: 'The step gets an owner and a clock' },
      { id: 'i2', stepId: 'h3', currentStep: 'Case manager assigned', intervention: 'Flag approved cases with no case manager after 10 days', capability: 'Service Observability', impact: 'Stuck cases surface before 45 days' },
    ],
  },
});

export const delayChart = spec('chart', {
  kind: 'bar',
  title: 'Median days at each step',
  series: [{ name: 'Median days', points: HANDOFF_STEPS.map((s) => ({ label: s.short, value: s.medianDays })) }],
  pointStatus: Object.fromEntries(HANDOFF_STEPS.map((s) => [s.short, s.state === 'gap' ? 'critical' : 'neutral'])),
});

export const regionTable = spec('data_table', {
  caption: `The ${STUCK.cases} stuck cases by Maryland region`,
  columns: [
    { key: 'region', label: 'Region' },
    { key: 'stuck', label: 'Stuck cases', kind: 'bar', toneKey: 'status', max: Math.max(...REGIONS.map((r) => r.stuck)) },
    { key: 'wait', label: 'Median wait at handoff', align: 'right', toneKey: 'status' },
    { key: 'load', label: 'Cases per case manager', align: 'right' },
  ],
  rows: REGIONS.map((r) => ({ region: r.region, stuck: r.stuck, wait: `${r.medianWaitDays} days`, load: r.casesPerManager, status: r.status })),
});

const handoff = [
  spec('callout', {
    status: 'critical',
    title: `${STUCK.cases} cases are eligibility-approved but have no service plan.`,
    body: 'The delay is worst in the regions with the thinnest case-management staffing. Your funnel loss comes from this coordination gap.',
  }),
  timeline,
  delayChart,
  regionTable,
  ILLUSTRATIVE('The delay at each step other than the handoff, and the regional split,'),
];

// ─── Step 4: risk tiers and the projection ─────────────────────────────────

export const projection = spec('chart', {
  kind: 'line',
  title: `High-risk cohort enrolled over ${RISK.horizonDays} days`,
  series: [
    { name: 'With targeted outreach', points: PROJECTION.days.map((d, i) => ({ label: d, value: PROJECTION.withOutreach[i] })) },
    { name: 'If nothing changes', points: PROJECTION.days.map((d, i) => ({ label: d, value: PROJECTION.without[i] })) },
  ],
});

export const tiers = spec('status_summary', {
  title: `${num(RISK.scored)} applicants by drop-off risk`,
  segments: [
    { key: 'high', label: 'High', count: RISK.high, status: 'critical' },
    { key: 'medium', label: 'Medium', count: RISK.medium, status: 'warning' },
    { key: 'standard', label: 'Standard', count: RISK.standard, status: 'neutral' },
  ],
  worst: { label: 'What drives high risk', items: RISK.drivers.map((label) => ({ label })) },
  footnote: 'Scored on prior patterns across E&E, LTSSMaryland, Pharmacy and CRISP.',
});

const risk = [
  spec('grid', { columns: 2, children: [tiers, projection] }),
  spec('callout', {
    status: 'warning',
    title: `If nothing changes, most of the ${RISK.high} will not reach services.`,
    body: `With targeted outreach on these ${RISK.high}, the model projects enrollment roughly triples for this cohort within ${RISK.horizonDays} days. I can prioritize them and prepare the work.`,
  }),
  ILLUSTRATIVE('The medium and standard counts and the projection'),
];

// ─── Step 5: the agent's approval queue ────────────────────────────────────

const agentStats = spec('grid', {
  columns: 2,
  children: [
    spec('stat', { label: 'Outreach drafted', value: num(AGENT.outreachDrafts), caption: 'Missing-document outreach', icon: 'message-square-text' }),
    spec('stat', { label: 'Plans pre-filled', value: num(AGENT.plansPrefilled), caption: 'Service-plan initiation from E&E', icon: 'file-text' }),
    spec('stat', { label: 'Handoffs routed', value: num(AGENT.handoffsRouted), caption: 'The manual re-key, to a case manager', icon: 'arrow-left-right' }),
    spec('stat', { label: 'Reviews flagged', value: num(AGENT.reviewsFlagged), caption: 'Overdue level-of-care reviews', status: 'warning', icon: 'alert-triangle' }),
  ],
})

const queue = spec('data_table', {
  caption: 'Approval queue: one packet per case (first six of 420)',
  columns: [
    { key: 'case', label: 'Case', subKey: 'driver' },
    { key: 'outreach', label: 'Outreach draft' },
    { key: 'plan', label: 'Service plan' },
    { key: 'handoff', label: 'Handoff' },
    { key: 'state', label: 'Status', kind: 'status' },
  ],
  rows: PRIORITY_CASES.map((c, i) => ({
    case: c.id,
    driver: c.driver,
    outreach: i % 3 === 1 ? 'Not needed' : 'Drafted',
    plan: 'Pre-filled from E&E',
    handoff: 'Routed to case manager',
    state: 'Awaiting approval',
  })),
});

const agent = [
  agentStats,
  queue,
  spec('callout', {
    status: 'info',
    title: 'You approve each action before it is sent.',
    body: 'The agent is trained on your specialists’ work. Each case shows what it did and why, grounded in approved LTSS and waiver policy. None of these actions has been sent.',
  }),
  ILLUSTRATIVE('The per-task counts and case numbers'),
];

// ─── Step 6: audit, control and compliance ─────────────────────────────────

const auditTrail = spec('data_table', {
  caption: 'Audit trail: each agent action, its source and how to undo it',
  columns: [
    { key: 'action', label: 'Action', subKey: 'case' },
    { key: 'source', label: 'Source and policy' },
    { key: 'confidence', label: 'Confidence', align: 'right', toneKey: 'confTone' },
    { key: 'control', label: 'Control' },
    { key: 'state', label: 'Status', kind: 'status' },
  ],
  rows: [
    { action: 'Missing-document outreach drafted', case: PRIORITY_CASES[0].id, source: 'E&E document checklist · LTSS outreach policy', confidence: '96%', confTone: 'good', control: 'Override · Roll back', state: 'Awaiting approval' },
    { action: 'Service-plan initiation pre-filled', case: PRIORITY_CASES[1].id, source: 'E&E determination · waiver policy (KAG)', confidence: '93%', confTone: 'good', control: 'Override · Roll back', state: 'Awaiting approval' },
    { action: 'Manual handoff routed to a case manager', case: PRIORITY_CASES[3].id, source: 'LTSSMaryland caseload · routing rules', confidence: '91%', confTone: 'good', control: 'Override · Roll back', state: 'Awaiting approval' },
    { action: 'Overdue level-of-care review flagged', case: PRIORITY_CASES[4].id, source: 'LTSSMaryland review dates', confidence: '78%', confTone: 'warning', control: 'Held for specialist review', state: 'Held' },
  ],
});

const complianceBadges = spec('grid', {
  columns: 3,
  children: COMPLIANCE.map((c) => spec('stat', { label: c, value: 'In boundary', status: 'good', icon: 'shield-check' })),
});

const audit = [
  auditTrail,
  complianceBadges,
  spec('callout', {
    status: 'good',
    title: 'Sensitive constituent data stayed inside the HIPAA, Pub 1075, and MARS-E boundary.',
    body: 'It was processed by the in-environment model. Low-confidence actions are held for a specialist to review.',
  }),
  spec('callout', {
    status: 'info',
    title: 'Every approval or correction you make trains the agents, so the next batch is better.',
    body: 'Approve the queue and I will send the outreach and initiate the plans, or roll any single action back.',
  }),
];

// ─── Side turns ─────────────────────────────────────────────────────────────

const stuck = [
  spec('grid', {
    columns: 3,
    children: STUCK_AGING.map((b) => spec('stat', { label: b.band, value: num(b.count), caption: 'since approval', status: b.band === 'Over 90 days' ? 'critical' : 'warning' })),
  }),
  spec('data_table', {
    caption: 'Longest-waiting cases (first six of 640)',
    columns: [
      { key: 'id', label: 'Case', subKey: 'setting' },
      { key: 'region', label: 'Region' },
      { key: 'days', label: 'Days since approval', align: 'right', toneKey: 'tone' },
      { key: 'missing', label: 'Waiting on' },
    ],
    rows: STUCK_CASES.map((c) => ({ id: c.id, setting: c.program, region: c.region, days: c.days, tone: c.days > 90 ? 'critical' : 'warning', missing: c.missing })),
  }),
  ILLUSTRATIVE('The ageing split and case numbers'),
];

const denials = [
  spec('chart', {
    kind: 'bar',
    title: `${DENIALS.procedural} procedural denials this year, by reason`,
    series: [{ name: 'Denials', points: DENIALS.byReason.map((r) => ({ label: r.reason, value: r.count })) }],
  }),
  spec('callout', {
    status: 'warning',
    title: `${DENIALS.overdueReviews} active cases are also overdue for their required level-of-care review.`,
    body: 'Timely outreach can recover both. Today they surface only through an audit or a complaint.',
  }),
  ILLUSTRATIVE('The split by reason'),
];

const regions = [
  regionTable,
  spec('callout', {
    status: 'warning',
    title: 'Wait follows caseload.',
    body: 'Where case managers carry the most cases, approved constituents wait longest for the re-key and the first assignment.',
  }),
  ILLUSTRATIVE('The regional split, waits and caseloads'),
];

const outreach = [
  spec('data_table', {
    caption: `Priority outreach list: ${RISK.high} high-risk applicants, highest risk first`,
    columns: [
      { key: 'id', label: 'Case' },
      { key: 'score', label: 'Drop-off risk', kind: 'bar', toneKey: 'tone', max: 100 },
      { key: 'driver', label: 'Driver' },
      { key: 'next', label: 'Next step' },
    ],
    rows: PRIORITY_CASES.map((c) => ({ id: c.id, score: c.score, tone: 'critical', driver: c.driver, next: c.next })),
  }),
  ILLUSTRATIVE('Case numbers and scores'),
];

const impact = [projection, ILLUSTRATIVE('The projection')];

const approved = [
  spec('grid', {
    columns: 3,
    children: [
      spec('stat', { label: 'Outreach sent', value: num(AGENT.outreachDrafts), caption: 'Through the Constituent Portal', icon: 'message-square-text' }),
      spec('stat', { label: 'Plans opened', value: num(AGENT.plansPrefilled), caption: 'Service-plan initiations in LTSSMaryland', icon: 'file-text' }),
      spec('stat', { label: 'Reviews held', value: num(AGENT.reviewsFlagged), caption: 'For a specialist to review', icon: 'user-check' }),
    ],
  }),
  spec('callout', { status: 'good', title: 'Sent from inside the compliance boundary.', body: 'Each action is in the audit trail with its source and can be rolled back one case at a time.' }),
];

const rollback = [
  spec('callout', {
    status: 'info',
    title: `Outreach for ${PRIORITY_CASES[0].id} withdrawn.`,
    body: 'The case is back in your queue with its packet intact. The reversal, who made it and when, is recorded in the audit trail.',
  }),
];

const report = [
  spec('data_table', {
    caption: 'LTSS access report for leadership',
    columns: [
      { key: 'section', label: 'Section', subKey: 'detail' },
      { key: 'value', label: 'Figure', align: 'right' },
      { key: 'state', label: 'Status', kind: 'status' },
    ],
    rows: [
      { section: '1. Enrollment funnel', detail: 'Invited to enrolled, last year', value: `${FUNNEL.enrolled} of ${num(FUNNEL.invited)} (${CONVERSION_PCT}%)`, state: 'Critical' },
      { section: '2. Stuck eligibility cases', detail: `Approved, no service plan after ${STUCK.days} days`, value: num(STUCK.cases), state: 'Critical' },
      { section: '3. Application to service', detail: 'Average days', value: `${APP_TO_SERVICE_DAYS} days`, state: 'Warning' },
      { section: '4. Procedural denials', detail: 'This year', value: num(DENIALS.procedural), state: 'Warning' },
      { section: '5. Overdue level-of-care reviews', detail: 'Active cases', value: num(DENIALS.overdueReviews), state: 'Warning' },
      { section: '6. High-risk applicants', detail: 'Prepared by the agent, awaiting approval', value: num(RISK.high), state: 'In progress' },
      { section: '7. LTSS spend under management', detail: 'MMIS and Finance', value: PROGRAM.ltssSpend, state: 'Info' },
    ],
  }),
];

const BY_FLOW: Record<string, ContractSpec[]> = {
  ltss_funnel: [funnel, ownership],
  ltss_handoff: handoff,
  ltss_risk: risk,
  ltss_agent: agent,
  ltss_audit: audit,
  ltss_stuck: stuck,
  ltss_denials: denials,
  ltss_regions: regions,
  ltss_outreach: outreach,
  ltss_impact: impact,
  ltss_approved: approved,
  ltss_rollback: rollback,
  ltss_report: report,
};

/** The components each of Eric's turns draws; undefined for the greeting and the default. */
export function ltssAnswers(flowKey: string): ContractSpec[] | undefined {
  return BY_FLOW[flowKey];
}
