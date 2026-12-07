/**
 * NFCU contact-center personas — content for the six capability deep-dive diagrams, by kind.
 *
 * The diagrams are shared; what each one says for this tenant is data, passed
 * in through the persona manifest's `capabilityDiagrams` (standard rule 9: no
 * client branches in shared code). Moved verbatim from the diagrams' former
 * per-tenant branches.
 */
const capabilityDiagrams = {
  proactive: {
    sourcesLabel: 'NFCU DATA SOURCES',
    primarySources: ['Dynamics 365', 'Quality Mgmt', 'Marketing Cloud', 'Workday'],
    secondarySources: ['Genesys Bridge', 'Snowflake', 'Azure AI', 'ServiceNow'],
    deployedAt: 'Radiant Solutions Lab',
    deployedDesc: 'Multi-agent orchestration across network ops',
    bodyText: 'Your platforms generate signals independently. This capability reads across Dynamics 365, Genesys, HR, and QA data and tells you what matters — before your 9 AM sync.',
    gapText: 'Dynamics 365 generates its own signals. Genesys, HR, and QA data sit in separate systems. No layer connects them before your 9 AM leadership sync.',
    withText: 'Queue spikes, staffing shortfalls, and compliance risks correlated and ranked — waiting for you before the day starts.',
  },
  converged: {
    sourcesLabel: 'NFCU DATA SOURCES',
    primarySources: ['Dynamics 365', 'Quality Mgmt', 'Marketing Cloud', 'Workday'],
    secondarySources: ['Genesys Bridge', 'Snowflake', 'Azure AI', 'ServiceNow'],
    deployedAt: 'Radiant Solutions Lab',
    deployedDesc: 'Multi-agent orchestration across network ops',
    connectorDesc: 'D365, Genesys, Snowflake',
    piiDesc: 'Agent data masking',
    gapText: 'Queue health is in Dynamics 365. Staffing history is in HR. Volume trends are in Snowflake. One answer requires pulling three separate reports.',
    withText: 'One plain-language question returns a sourced answer across Dynamics 365, Genesys, Snowflake, and HR — in seconds.',
  },
  friction: {
    bodyText: 'The AI identifies which agents are showing quality gaps, compliance risk, or early burnout signals — without manual report-building or dashboard-switching.',
    adpSubtitle: 'Unified workforce data across Dynamics 365 and connected workforce systems',
    ontologyDesc: "'Agent' means one thing",
    enrichmentDesc: 'Adds performance context',
    gapText: 'Coaching plans are built manually in Dynamics 365. No cross-platform quality pattern detection.',
    withText: 'AI continuously surfaces where quality is declining and which agents need coaching.',
    sourcesLabel: 'NFCU DATA SOURCES',
    primarySources: ['Dynamics 365', 'Quality Mgmt', 'Marketing Cloud', 'Workday'],
    secondarySources: ['Genesys Bridge', 'Snowflake', 'Azure AI', 'ServiceNow'],
    deployedAt: 'Radiant Solutions Lab',
    deployedDesc: 'Multi-agent orchestration across network ops',
  },
  predictive: {
    bodyText: 'Surfaces what is likely to happen next: where staffing gaps will emerge, how quality scores will trend, and which agents are approaching burnout risk — before the numbers confirm it.',
    predCards: [
      { name: 'Staffing Forecasting', desc: 'Projects headcount gaps at 15-minute interval resolution, 6 days out' },
      { name: 'Quality Forecasting', desc: 'Predicts where next compliance or quality score decline will emerge by queue' },
      { name: 'Burnout Risk', desc: 'Flags top-performer fatigue before attrition or quality decline occurs' },
    ],
    signalSubtitle: 'Dynamics 365 WFM (existing) extended by Agentic Data Platform across HR and workforce systems',
    existingCard: { title: 'Dynamics 365 WFM (NFCU existing)', desc: 'Workforce forecasts, scheduling, and adherence tracking in D365' },
    agenticCardDesc: 'Extends D365 signals with Workday, Snowflake, and QA scoring data',
    gapText: 'Dynamics 365 WFM forecasts inside Microsoft stack only. It cannot score burnout risk using QA or HR signals.',
    withText: 'Forward-looking signals span the full workforce ecosystem — staffing, quality, and retention — not just one platform.',
    sourcesLabel: 'NFCU DATA SOURCES',
    primarySources: ['Dynamics 365', 'Quality Mgmt', 'Marketing Cloud', 'Workday'],
    secondarySources: ['Genesys Bridge', 'Snowflake', 'Azure AI', 'ServiceNow'],
    deployedAt: 'Radiant Solutions Lab',
    deployedDesc: 'Multi-agent orchestration across network ops',
  },
  anomaly: {
    bodyText: 'Detects unusual patterns across quality scores, contact center volume, compliance flags, and agent performance in real time — and surfaces them as prioritized, actionable signals.',
    monitorAgents: [
      { name: 'Quality Monitor', desc: 'Watches QA scores and compliance flag rates' },
      { name: 'Volume Monitor', desc: 'Contact center and channel call spikes' },
      { name: 'Adherence Monitor', desc: 'Script and process deviation detection' },
      { name: 'Pattern Correlator', desc: 'Links anomalies across systems' },
      { name: 'Compliance Scanner', desc: 'BSA/AML pattern detection' },
    ],
    sourcesLabel: 'NFCU SIGNAL SOURCES',
    primarySources: ['Dynamics 365', 'Quality Mgmt', 'Marketing Cloud', 'Workday'],
    secondarySources: ['Genesys Bridge', 'Snowflake', 'Azure AI', 'ServiceNow'],
    deployedAt: 'Radiant Solutions Lab',
    deployedDesc: 'Multi-agent orchestration across network ops',
    gapText: 'BSA/AML skip rates are buried in process adherence reports. Quality dips go undetected until QA review cycles complete. Cross-system anomalies are invisible.',
    withText: 'Real-time compliance flag detection across all shifts — automatically correlated with script changes, IT incidents, and agent performance patterns.',
  },
  action: {
    bodyText: 'Move from insight to action inside the same conversation: reroute agents in Dynamics 365, assign coaching tasks, update schedules in Workday — all confirmed by the user before execution.',
    targetsLabel: 'NFCU EXECUTION TARGETS',
    primaryTargets: ['Dynamics 365', 'Teams / Coaching', 'Workday', 'ServiceNow'],
    secondaryTargets: ['Genesys Bridge', 'Azure AI', 'Email', 'Slack'],
    gapText: 'Insight lives in Dynamics 365. Action happens in Workday or coaching portals. Manual handoff between both.',
    withText: 'From conversation to coaching assignment, schedule update, or Dynamics 365 case in one confirmed step.',
    deployedAt: 'Radiant Solutions Lab',
    deployedDesc: 'Multi-agent orchestration across network ops',
  },
};

export default capabilityDiagrams;
