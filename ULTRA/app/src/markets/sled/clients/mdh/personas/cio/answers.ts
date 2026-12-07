/**
 * Don's visuals, one set per turn, as contract specs (POST /ask components[]).
 * All catalog types, composed (the gap ladder: no bespoke type was needed).
 * Every figure comes from data/mdh/_shared/constants.ts; an illustrative
 * figure is marked beside it.
 */
import { spec } from '@core/catalog/bespoke';
import type { ContractSpec } from '@core/contract/spec';
import {
  AGENT_INVENTORY, BACKLOG, COMPLEXITIES, COMPLIANCE, DRIFT, ESTATE, EVENT_CHAIN, MODERNIZATION as M,
  PHASES, POSTURE_SYSTEMS, PROGRAM, RECONCILIATION, REPORT_CARDS, num,
} from '@/data/mdh/_shared/constants';

const ILLUSTRATIVE = (what: string) => spec('illustrative_note', { note: `${what} are illustrative.`, size: 'sm' });

// ─── Step 2: what the assessment missed ─────────────────────────────────────

export const coverage = spec('stack', {
  gap: 'sm',
  title: `Coverage on ${M.subsystem}: AWS Transform alone, by phase`,
  children: [
    spec('grid', {
      columns: 3,
      children: PHASES.map((p) => spec('stat', { label: p.phase, value: p.transform, status: p.status })),
    }),
    spec('data_table', {
      caption: 'Where each phase stands, and what the Migration Factory adds',
      columns: [
        { key: 'phase', label: 'Phase' },
        { key: 'transform', label: 'AWS Transform alone', toneKey: 'tone' },
        { key: 'factory', label: 'With the Migration Factory' },
      ],
      rows: PHASES.map((p) => ({ phase: p.phase, transform: p.detail, tone: p.status, factory: p.factory })),
    }),
  ],
});

const complexities = spec('stack', {
  gap: 'sm',
  children: [
    spec('data_table', {
      caption: `The hidden complexities that make a conversion silently wrong (${COMPLEXITIES.length} named of ${M.hiddenComplexities})`,
      columns: [
        { key: 'name', label: 'Hidden complexity', subKey: 'risk' },
        { key: 'caughtBy', label: 'Caught by' },
      ],
      rows: COMPLEXITIES.map((c) => ({ name: c.name, risk: c.risk, caughtBy: c.caughtBy })),
    }),
    spec('callout', {
      status: 'info',
      title: `The KAG captured ${M.rulesRecovered} business rules and ${M.hiddenComplexities} hidden complexities the tooling and most people miss.`,
      body: `Radiant's nine custom agents completed and audited the Transform output. The other ${M.hiddenComplexities - COMPLEXITIES.length} complexities are catalogued in the KAG.`,
    }),
  ],
});

const assessment = [
  spec('callout', {
    status: 'critical',
    title: `AWS Transform's own run left ${M.transformMissed} items missing.`,
    body: `It produced no provenance and no ${M.transformLacks.slice(1).join(', ').replace(/, ([^,]*)$/, ', or $1')}.`,
  }),
  coverage,
  complexities,
  ILLUSTRATIVE('Who catches each complexity'),
];

// ─── Step 3: parity ─────────────────────────────────────────────────────────

export const reconciliation = spec('data_table', {
  caption: `Reconciliation: mainframe COBOL against generated Java, same inputs (${M.subsystem} pilot)`,
  columns: [
    { key: 'measure', label: 'Measure' },
    { key: 'cobol', label: 'Mainframe (COBOL)', align: 'right' },
    { key: 'java', label: 'Java', align: 'right' },
    { key: 'diff', label: 'Difference', align: 'right', toneKey: 'tone' },
  ],
  rows: RECONCILIATION.map((r) => ({ ...r, tone: 'good' })),
});

export const reportCards = spec('data_table', {
  caption: 'Agent report card on every component',
  columns: [
    { key: 'component', label: 'Component', subKey: 'agent' },
    { key: 'confidence', label: 'Confidence', align: 'right', toneKey: 'confTone' },
    { key: 'parity', label: 'Parity', toneKey: 'parityTone' },
    { key: 'state', label: 'Quality gate', toneKey: 'gateTone' },
  ],
  rows: REPORT_CARDS.map((c) => ({
    gateTone: c.state === 'Shipped' ? 'good' : 'warning',
    component: c.component,
    agent: c.agent,
    confidence: `${c.confidence}%`,
    confTone: c.confidence >= 90 ? 'good' : 'warning',
    parity: c.parity,
    parityTone: c.parity === 'Reconciled' ? 'good' : 'critical',
    state: c.state,
  })),
});

const parity = [
  spec('grid', {
    columns: 3,
    children: [
      spec('stat', { label: 'Reconciled to the penny', value: `${M.parityPct}%`, caption: `${M.subsystem} pilot`, status: 'good', icon: 'check-circle' }),
      spec('stat', { label: 'Components shipped', value: `${REPORT_CARDS.filter((c) => c.state === 'Shipped').length} of ${REPORT_CARDS.length}`, caption: 'Each with a report card', icon: 'clipboard-check' }),
      spec('stat', { label: 'Held at the gate', value: String(REPORT_CARDS.filter((c) => c.state !== 'Shipped').length), caption: 'Drift or low confidence', status: 'warning', icon: 'shield-alert' }),
    ],
  }),
  reconciliation,
  reportCards,
  spec('callout', {
    status: 'good',
    title: 'A component ships only after it passes its gate.',
    body: 'Any divergence, or any low-confidence output from a build agent, is flagged and held at a quality gate. The process catches drift before it compounds.',
  }),
  ILLUSTRATIVE('The test volumes, components and report-card scores'),
];

const drift = [
  spec('data_table', {
    caption: `Drift caught: ${DRIFT.component}`,
    columns: [
      { key: 'field', label: 'Field' },
      { key: 'cobol', label: 'Mainframe (COBOL)' },
      { key: 'java', label: 'Java', toneKey: 'tone' },
      { key: 'state', label: 'Gate', kind: 'status' },
    ],
    rows: [{ field: DRIFT.field, cobol: DRIFT.cobol, java: DRIFT.java, tone: 'critical', state: 'Held at gate' }],
  }),
  spec('callout', {
    status: 'warning',
    title: `Cause: ${DRIFT.cause}.`,
    body: 'This is one of the two-digit-year date traps in the KAG. The fix goes back through the harness, and the component ships when it reconciles.',
  }),
  ILLUSTRATIVE('The component, field and dates'),
];

// ─── Step 4: cost and lock-in ───────────────────────────────────────────────

export const costTable = spec('data_table', {
  caption: 'Cost and lock-in: AWS Transform alone against the Radiant Migration Factory',
  columns: [
    { key: 'dimension', label: '' },
    { key: 'aws', label: 'AWS Transform alone', toneKey: 'awsTone' },
    { key: 'radiant', label: 'Radiant Migration Factory', toneKey: 'radiantTone' },
  ],
  rows: [
    { dimension: 'Target', aws: 'AWS only', awsTone: 'warning', radiant: 'Cloud-agnostic Java', radiantTone: 'good' },
    { dimension: 'Cost model', aws: 'Meters once the workload runs, with an ongoing cost floor', awsTone: 'warning', radiant: 'You choose where it runs', radiantTone: 'good' },
    { dimension: 'Context layer', aws: 'Not produced', awsTone: 'critical', radiant: 'The KAG, owned by MDH', radiantTone: 'good' },
    { dimension: 'Reverse engineering', aws: `${M.transformMissed} items missing`, awsTone: 'critical', radiant: `Completed and audited by ${M.agents} agents`, radiantTone: 'good' },
    { dimension: 'Backlog', aws: 'None', awsTone: 'warning', radiant: 'A governed backlog built from the KAG', radiantTone: 'good' },
  ],
});

export const portability = spec('data_table', {
  caption: 'Portability: where the output can run',
  columns: [
    { key: 'target', label: 'Target' },
    { key: 'aws', label: 'AWS Transform alone', toneKey: 'awsTone' },
    { key: 'radiant', label: 'Migration Factory', toneKey: 'radiantTone' },
  ],
  rows: [
    { target: 'AWS', aws: 'Supported', awsTone: 'good', radiant: 'Supported', radiantTone: 'good' },
    { target: 'Azure', aws: 'Not supported', awsTone: 'critical', radiant: 'Supported', radiantTone: 'good' },
    { target: 'On-prem', aws: 'Not supported', awsTone: 'critical', radiant: 'Supported', radiantTone: 'good' },
  ],
});

const cost = [
  costTable,
  portability,
  spec('callout', {
    status: 'info',
    title: 'The KAG becomes a durable asset MDH keeps and reuses.',
    body: 'The Migration Factory uses Transform where it is strong and adds the nine agents and the KAG. The output reflects a context MDH owns.',
  }),
];

// ─── Step 5: the estate in one view ─────────────────────────────────────────

const STATE_COUNTS = (['good', 'warning', 'critical'] as const).map((st) => ({ st, n: ESTATE.filter((e) => e.status === st).length }));

export const estateHealth = [
  spec('status_summary', {
    title: `${ESTATE.length} systems across the ${PROGRAM.medicaidSpend} Medicaid estate`,
    segments: STATE_COUNTS.map(({ st, n }) => ({ key: st, label: st === 'good' ? 'Healthy' : st === 'warning' ? 'Degraded' : 'Backlog', count: n, status: st })),
    worst: { label: 'Live now', items: ESTATE.filter((e) => e.status !== 'good').map((e) => ({ label: `${e.system}: ${e.event}` })) },
  }),
  spec('data_table', {
    caption: 'System health, one row per system',
    columns: [
      { key: 'system', label: 'System' },
      { key: 'state', label: 'Status', toneKey: 'status' },
      { key: 'event', label: 'Now' },
    ],
    rows: ESTATE.map((e) => ({ system: e.system, state: e.state, status: e.status, event: e.event })),
  }),
];

export const chain = spec('stack', {
  gap: 'sm',
  title: 'One constituent-facing failure, traced to its system cause',
  children: [
    spec('data_table', {
      caption: 'Correlated across E&E, LTSSMaryland and the Constituent Portal, in order',
      columns: [
        { key: 'step', label: 'Event', subKey: 'detail' },
        { key: 'system', label: 'System', toneKey: 'tone' },
      ],
      rows: EVENT_CHAIN.map((c, i) => ({ step: `${i + 1}. ${c.label}`, detail: c.detail, system: c.system, tone: c.state === 'gap' ? 'critical' : 'good' })),
    }),
    spec('callout', {
      status: 'info',
      title: 'The E&E overnight batch slip is the cause.',
      body: 'Re-running the handoff refresh when the batch lands, and flagging the cases it held, lets the morning re-key catch up the same day.',
    }),
  ],
});

const estate = [
  ...estateHealth,
  spec('callout', {
    status: 'info',
    title: 'An LTSSMaryland handoff delay, an E&E overnight batch slip and an MCO encounter backlog are live now, and I have correlated them.',
    body: 'The same cross-system intelligence that shows Eric where constituents are stuck rolls up to you as system health. Today the same picture takes three separate monitoring tools.',
  }),
  chain,
  ILLUSTRATIVE('The system statuses, times and counts'),
];

// ─── Step 6: governance ─────────────────────────────────────────────────────

export const posture = spec('data_table', {
  caption: 'Compliance posture across every system at once',
  columns: [{ key: 'system', label: 'System' }, ...COMPLIANCE.map((c) => ({ key: c, label: c, toneKey: 'tone' }))],
  rows: POSTURE_SYSTEMS.map((s) => Object.fromEntries([['system', s], ['tone', 'good'], ...COMPLIANCE.map((c) => [c, 'In boundary'])])),
});

export const inventory = spec('data_table', {
  caption: 'Agent inventory: one governance layer',
  columns: [
    { key: 'agent', label: 'Agents', subKey: 'area' },
    { key: 'model', label: 'Model' },
    { key: 'audit', label: 'Audited' },
    { key: 'state', label: 'Status', toneKey: 'tone' },
  ],
  rows: AGENT_INVENTORY.map((a) => ({ ...a, state: 'Governed', tone: 'good' })),
});

const governance = [
  posture,
  inventory,
  spec('callout', {
    status: 'good',
    title: 'Sensitive data is processed by the in-environment model.',
    body: 'Each agent action, in modernization and in operations, is explainable and audited against the policy that drove it. You can see compliance posture across every system at once.',
  }),
  spec('callout', {
    status: 'info',
    title: 'You own the KAG and the methodology, so there is no lock-in.',
    body: 'I can generate the executive summary and the governed modernization backlog, a Jira board built from the KAG, to take into the deep-dive.',
  }),
  ILLUSTRATIVE('The per-system statuses and the agent inventory'),
];

// ─── Side turns ─────────────────────────────────────────────────────────────

const agents = [
  spec('data_table', {
    caption: `How the ${M.agents} agents close what the Transform run left open`,
    columns: [
      { key: 'gap', label: 'Gap in the Transform run' },
      { key: 'closed', label: 'Closed by' },
    ],
    rows: [
      { gap: `${M.transformMissed} items missing`, closed: 'Reverse-engineering agents complete the inventory' },
      { gap: 'No provenance', closed: 'Each rule traced to its source line in the KAG' },
      { gap: 'No compliance analysis', closed: 'Compliance agent maps rules to HIPAA, Pub 1075 and MARS-E controls' },
      { gap: 'No data-layout analysis', closed: 'Layout agent resolves REDEFINES and copybooks' },
      { gap: 'No non-COBOL analysis', closed: 'JCL, CICS and utility steps analysed alongside the COBOL' },
      { gap: 'No impact analysis', closed: 'Cross-application coupling mapped before anything changes' },
      { gap: 'Output unaudited', closed: 'Audit agent reviews each generated component' },
    ],
  }),
  ILLUSTRATIVE('The split of work across the agents'),
];

const ownership = [
  spec('data_table', {
    caption: 'What MDH owns after migration',
    columns: [
      { key: 'asset', label: 'Asset', subKey: 'detail' },
      { key: 'owner', label: 'Owner', toneKey: 'tone' },
    ],
    rows: [
      { asset: 'Semantic Context Engine (KAG)', detail: `${M.rulesRecovered} business rules, ${M.hiddenComplexities} hidden complexities, SME knowledge`, owner: 'MDH', tone: 'good' },
      { asset: 'Generated Java', detail: 'Cloud-agnostic; runs on AWS, Azure or on-prem', owner: 'MDH', tone: 'good' },
      { asset: 'Governed backlog', detail: 'A Jira board built from the KAG', owner: 'MDH', tone: 'good' },
      { asset: 'Parity evidence', detail: 'Every reconciliation run and report card', owner: 'MDH', tone: 'good' },
      { asset: 'Methodology', detail: 'Reverse, context and forward, repeatable on the next subsystem', owner: 'MDH', tone: 'good' },
    ],
  }),
];

const correlation = [chain, ILLUSTRATIVE('The times and counts')];

const summary = [
  spec('data_table', {
    caption: 'Enterprise modernization summary',
    columns: [
      { key: 'section', label: 'Section', subKey: 'detail' },
      { key: 'value', label: 'Figure', align: 'right' },
      { key: 'state', label: 'Status', kind: 'status' },
    ],
    rows: [
      { section: '1. Medicaid program under management', detail: 'MDH IT portfolio', value: PROGRAM.medicaidSpend, state: 'Info' },
      { section: '2. AWS Transform items missed', detail: `${M.subsystem} assessment`, value: num(M.transformMissed), state: 'Critical' },
      { section: '3. Business rules recovered', detail: 'Into the KAG', value: num(M.rulesRecovered), state: 'Good' },
      { section: '4. Hidden complexities surfaced', detail: 'Context Engine and agents', value: num(M.hiddenComplexities), state: 'Good' },
      { section: '5. Mainframe-to-Java reconciliation', detail: 'Parity harness', value: `${M.parityPct}%`, state: 'Good' },
      { section: '6. Live operational events', detail: 'Correlated across the estate', value: String(ESTATE.filter((e) => e.status !== 'good').length), state: 'Warning' },
      { section: '7. Federal compliance controls', detail: 'Every system', value: COMPLIANCE.join(' / '), state: 'Good' },
    ],
  }),
];

const backlog = [
  spec('data_table', {
    caption: 'Governed modernization backlog (Jira), built from the KAG',
    columns: [
      { key: 'epic', label: 'Epic' },
      { key: 'stories', label: 'Stories', align: 'right' },
      { key: 'rules', label: 'Business rules traced', align: 'right' },
      { key: 'state', label: 'Status', kind: 'status' },
    ],
    rows: BACKLOG.map((b) => ({ ...b })),
  }),
  spec('callout', { status: 'info', title: `All ${M.rulesRecovered} recovered rules are traced to a story.`, body: 'The backlog is governed: each story carries the rule, its source and the parity test that proves it.' }),
  ILLUSTRATIVE('The epics and story counts'),
];

const deepdive = [
  spec('data_table', {
    caption: 'Modernization deep-dive: draft agenda (staged, not sent)',
    columns: [
      { key: 'item', label: 'Agenda item' },
      { key: 'time', label: 'Time', align: 'right' },
    ],
    rows: [
      { item: 'What the assessment missed, and the KAG', time: '20 min' },
      { item: 'Parity proof on Provider Enrollment', time: '20 min' },
      { item: 'Cost, lock-in and portability', time: '15 min' },
      { item: 'The governed backlog and next subsystem', time: '15 min' },
    ],
  }),
  spec('callout', { status: 'warning', title: 'Waiting for your approval.', body: 'The invitation and agenda are drafted. None of it has been sent.' }),
];

const BY_FLOW: Record<string, ContractSpec[]> = {
  cio_assessment: assessment,
  cio_parity: parity,
  cio_cost: cost,
  cio_estate: estate,
  cio_governance: governance,
  cio_agents: agents,
  cio_drift: drift,
  cio_ownership: ownership,
  cio_correlation: correlation,
  cio_summary: summary,
  cio_backlog: backlog,
  cio_deepdive: deepdive,
};

/** The components each of Don's turns draws; undefined for the greeting and the default. */
export function cioAnswers(flowKey: string): ContractSpec[] | undefined {
  return BY_FLOW[flowKey];
}
