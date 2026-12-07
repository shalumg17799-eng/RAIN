/**
 * USSFCU CFO (Sylvia Reyes) — content for the six capability deep-dive diagrams, by kind.
 *
 * The diagrams are shared; what each one says for this tenant is data, passed
 * in through the persona manifest's `capabilityDiagrams` (standard rule 9: no
 * client branches in shared code). Moved verbatim from the diagrams' former
 * per-tenant branches.
 */
const capabilityDiagrams = {
  proactive: {
    sourcesLabel: 'USSFCU DATA SOURCES',
    primarySources: ['Jack Henry Core', 'Thought Machine', 'General Ledger', 'Lending Origination'],
    secondarySources: ['Snowflake', 'Tableau', 'Audit / GRC'],
    deployedAt: 'Radiant Solutions Lab',
    deployedDesc: 'Multi-agent orchestration across network ops',
    bodyText: 'Your core, ledger, GL, and reporting systems each hold part of the financial picture. This capability reads across all of them and surfaces the governance signals slowing your audit before you ask.',
    gapText: 'Jack Henry reports within core. Thought Machine reasons within the ledger. Tableau visualizes only what it is fed. No layer connects them to surface the reconciliation, parity, and lineage breaks.',
    withText: 'Reconciliation breaks, CFO-Lending parity gaps, and lineage gaps correlated and ranked — waiting for you before your audit committee sync.',
  },
  converged: {
    sourcesLabel: 'USSFCU DATA SOURCES',
    primarySources: ['Jack Henry Core', 'Thought Machine', 'General Ledger', 'Lending Origination'],
    secondarySources: ['Snowflake', 'Tableau', 'Audit / GRC'],
    deployedAt: 'Radiant Solutions Lab',
    deployedDesc: 'Multi-agent orchestration across network ops',
    connectorDesc: 'Core, Ledger, GL, Snowflake',
    piiDesc: 'Role-based access control',
    gapText: 'Each system answers only for itself. No layer queries across the Jack Henry core, the Thought Machine ledger, Lending origination, and Snowflake at once to reconcile a single figure.',
    withText: 'One plain-language question returns one governed number, reconciled across every source — in seconds.',
  },
  friction: {
    bodyText: 'The AI maps where the audit gets stuck — which figures require manual reconciliation, which reports lack lineage, and where information is not reaching the right people.',
    adpSubtitle: 'Unified financial lineage across the Jack Henry core, the Thought Machine ledger, the GL, Snowflake, and Tableau',
    ontologyDesc: "'Loan loss' means one thing",
    enrichmentDesc: 'Adds source-to-report lineage',
    gapText: 'The time lost to manual reconciliation is invisible until the audit runs long. No native tool maps which figures lack lineage back to source.',
    withText: 'Every stuck figure and missing lineage path surfaced — with the staff hours the disconnect is costing quantified.',
    sourcesLabel: 'USSFCU DATA SOURCES',
    primarySources: ['Jack Henry Core', 'Thought Machine', 'General Ledger', 'Lending Origination'],
    secondarySources: ['Snowflake', 'Tableau', 'Audit / GRC'],
    deployedAt: 'Radiant Solutions Lab',
    deployedDesc: 'Multi-agent orchestration across network ops',
  },
  predictive: {
    bodyText: 'Surfaces what is likely to happen next: when the audit will close, how many staff hours remediation saves, and whether your next NCUA 5300 filing is governed — before the numbers confirm it.',
    predCards: [
      { name: 'Audit Completion Forecast', desc: 'Projects audit close from your audit history — manual reconstruction vs. governed lineage' },
      { name: 'Reconciliation Load', desc: 'Models the monthly staff-hour impact of governing the data flow' },
      { name: '5300 Readiness', desc: 'Projects governed reporting readiness for the next NCUA examination' },
    ],
    signalSubtitle: 'Audit / GRC history extended by the Agentic Data Platform across the core, ledger, GL, and warehouse',
    existingCard: { title: 'Audit / GRC System (USSFCU existing)', desc: 'Audit items, findings, evidence tracking, and remediation status' },
    agenticCardDesc: 'Extends audit history with Jack Henry core, Thought Machine ledger, and Snowflake lineage',
    gapText: 'No native tool projects how long the audit will take or what fixing the data flow would save.',
    withText: 'Projected close, reconciliation-hour savings, and 5300 readiness modeled before you commit budget.',
    sourcesLabel: 'USSFCU DATA SOURCES',
    primarySources: ['Jack Henry Core', 'Thought Machine', 'General Ledger', 'Lending Origination'],
    secondarySources: ['Snowflake', 'Tableau', 'Audit / GRC'],
    deployedAt: 'Radiant Solutions Lab',
    deployedDesc: 'Multi-agent orchestration across network ops',
  },
  anomaly: {
    bodyText: 'Detects where the same metric diverges across systems, where a transformation silently changes a figure between the ledger and Tableau, and which reconciliation exceptions are aging — surfaced as prioritized, actionable signals.',
    monitorAgents: [
      { name: 'Parity Monitor', desc: 'Watches CFO-vs-Lending figure divergence' },
      { name: 'Reconciliation Monitor', desc: 'Flags GL / ledger / origination breaks' },
      { name: 'Transformation Monitor', desc: 'Catches silent changes ledger-to-Tableau' },
      { name: 'Pattern Correlator', desc: 'Links anomalies across systems' },
      { name: 'Exception Ager', desc: 'Surfaces aging reconciliation exceptions' },
    ],
    sourcesLabel: 'USSFCU SIGNAL SOURCES',
    primarySources: ['Jack Henry Core', 'Thought Machine', 'General Ledger', 'Lending Origination'],
    secondarySources: ['Snowflake', 'Tableau', 'Audit / GRC'],
    deployedAt: 'Radiant Solutions Lab',
    deployedDesc: 'Multi-agent orchestration across network ops',
    gapText: 'A figure can change between the Thought Machine ledger and Tableau with nothing flagging it. Aging reconciliation exceptions stay invisible until the audit runs long.',
    withText: 'Parity breaks and silent transformations caught and scored before the auditor finds them.',
  },
  action: {
    bodyText: 'Move from insight to action inside the same conversation: generate the lineage-backed evidence package, reconcile divergent figures to one governed number, and route the right data to the right role — all confirmed by the user before execution.',
    targetsLabel: 'USSFCU EXECUTION TARGETS',
    primaryTargets: ['Audit / GRC', 'General Ledger', 'Thought Machine', 'Lending Origination'],
    secondaryTargets: ['Tableau', 'Snowflake', 'Email'],
    gapText: 'Producing audit evidence and routing governed figures is manual — days of staff time across disconnected systems.',
    withText: 'Evidence packages, governed reconciliations, and role-based routing executed in one confirmed step.',
    deployedAt: 'Radiant Solutions Lab',
    deployedDesc: 'Multi-agent orchestration across network ops',
  },
};

export default capabilityDiagrams;
