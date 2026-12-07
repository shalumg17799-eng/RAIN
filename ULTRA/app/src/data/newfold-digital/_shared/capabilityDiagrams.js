/**
 * Newfold Digital — content for the six capability deep-dive diagrams, by kind.
 *
 * The diagrams are shared; what each one says for this tenant is data, passed
 * in through the persona manifest's `capabilityDiagrams` (standard rule 9: no
 * client branches in shared code). Moved verbatim from the diagrams' former
 * per-tenant branches.
 */
const capabilityDiagrams = {
  proactive: {
    ...{
        sourcesLabel: 'NEWFOLD DATA SOURCES',
        primarySources: ['Genesys Cloud', 'Billing & Subscriptions', 'Domain Registrar', 'Hosting Control Panel'],
        secondarySources: ['Customer 360', 'Marketing Cloud', 'IT Monitoring', 'Snowflake'],
        deployedAt: 'Radiant Solutions Lab',
        deployedDesc: 'Multi-agent orchestration across network ops',
        bodyText: 'Your contact center platform reasons within its own data. This capability reads across Genesys Cloud, Billing, Domains, Hosting, Marketing, and IT — and every brand — surfacing the care signals that matter before you ask.',
        gapText: 'The contact center platform reports within its own data. When a renewal batch, a marketing price-increase notice, a hosting outage, and a churn signal collide across brands, no native tool connects those signals.',
        withText: 'Cross-brand, cross-system intelligence — queue spikes, renewal-driven billing surges, outage-correlated volume, and churn risk correlated and ranked before the day starts.',
      },
    predictiveAI: [
                    { name: 'Signal Correlation', desc: 'Cross-brand, cross-system pattern detection across Genesys Cloud, Billing, Domains, Hosting, Marketing, and IT' },
                    { name: 'Anomaly Scoring', desc: 'Time-series analysis on queue metrics, billing and dunning, sentiment, and compliance' },
                    { name: 'Priority Ranking', desc: 'Business-impact weighting for care operations, including revenue-at-risk and churn' },
                  ],
    responsibleAI: ['Data Observability', 'Compliance & Regulation (PCI-DSS, auto-renewal & negative-option, GDPR/WHOIS)', 'Role-Based Access Control', 'Bias Removal'],
  },
  converged: {
    sourcesLabel: 'NEWFOLD DATA SOURCES',
    primarySources: ['Genesys Cloud', 'Billing & Subscriptions', 'Domain Registrar', 'Hosting Control Panel'],
    secondarySources: ['Customer 360', 'Marketing Cloud', 'IT Monitoring', 'Snowflake'],
    deployedAt: 'Radiant Solutions Lab',
    deployedDesc: 'Multi-agent orchestration across network ops',
    connectorDesc: 'Genesys Cloud, Billing, Domains, Hosting',
    piiDesc: 'Customer & registrant data masking',
    bodyText: 'Ask one question in plain language and get a sourced answer drawn at once from Genesys Cloud, Billing, Marketing Cloud, Domains, and Hosting — across every brand, without knowing which system holds which fact.',
    gapText: 'The contact center platform reports within its own data. When a renewal batch, a marketing price-increase notice, a hosting outage, and a churn signal collide across brands, no native tool connects those signals.',
    withText: 'Natural-language querying across all connected care and business data — one answer, many systems, every brand.',
  },
  friction: {
    sourcesLabel: 'NEWFOLD DATA SOURCES',
    primarySources: ['Genesys Cloud', 'Billing & Subscriptions', 'Domain Registrar', 'Hosting Control Panel'],
    secondarySources: ['Customer 360', 'Marketing Cloud', 'IT Monitoring', 'Snowflake'],
    deployedAt: 'Radiant Solutions Lab',
    deployedDesc: 'Multi-agent orchestration across network ops',
    bodyText: 'This capability maps where customers and agents get stuck across brands and systems — the renewal, migration, and cancellation journeys where friction lives — instead of showing one queue metric at a time.',
    adpSubtitle: 'Unified care data across Genesys Cloud, Billing, Domains, Hosting, Marketing, and IT',
    ontologyDesc: "'Renewal' means one thing",
    enrichmentDesc: 'Adds cross-brand journey context',
    gapText: 'The contact center platform reports within its own data. When a renewal batch, a marketing price-increase notice, a hosting outage, and a churn signal collide across brands, no native tool connects those signals.',
    withText: 'Friction in renewal, migration, and cancellation journeys mapped across brands and systems, with the drivers ranked.',
  },
  predictive: {
    sourcesLabel: 'NEWFOLD DATA SOURCES',
    primarySources: ['Genesys Cloud', 'Billing & Subscriptions', 'Domain Registrar', 'Hosting Control Panel'],
    secondarySources: ['Customer 360', 'Marketing Cloud', 'IT Monitoring', 'Snowflake'],
    deployedAt: 'Radiant Solutions Lab',
    deployedDesc: 'Multi-agent orchestration across network ops',
    bodyText: 'Forecasts contact volume, staffing needs, churn and save likelihood, and renewal-driven spikes using history across the contact center platform and the legacy brand systems — and models what-if scenarios for care planning.',
    predCards: [
      { name: 'Volume & Staffing Forecast', desc: 'Projects contact volume by 30-minute interval and the headcount gap, weeks out' },
      { name: 'Churn & Save Likelihood', desc: 'Predicts which renewal-cohort customers will cancel and which offer saves them' },
      { name: 'Renewal-Spike Prediction', desc: 'Correlates Marketing sends and Billing batches to the volume spike they will drive' },
    ],
    signalSubtitle: 'Genesys Cloud (existing) extended by the Agentic Data Platform across Billing, Marketing, and Snowflake',
    existingCard: { title: 'Genesys Cloud WFM (Newfold existing)', desc: 'Real-time queue metrics, forecasting, scheduling, and adherence in the contact center platform' },
    agenticCardDesc: 'Extends Genesys Cloud signals with Billing, Marketing Cloud, and 3-year Snowflake history',
    gapText: 'The contact center platform reports within its own data. When a renewal batch, a marketing price-increase notice, a hosting outage, and a churn signal collide across brands, no native tool connects those signals.',
    withText: 'What-if care planning — staffing, deflection, and save-offer scenarios modeled before the surge lands.',
  },
  anomaly: {
    sourcesLabel: 'NEWFOLD DATA SOURCES',
    primarySources: ['Genesys Cloud', 'Billing & Subscriptions', 'Domain Registrar', 'Hosting Control Panel'],
    secondarySources: ['Customer 360', 'Marketing Cloud', 'IT Monitoring', 'Snowflake'],
    deployedAt: 'Radiant Solutions Lab',
    deployedDesc: 'Multi-agent orchestration across network ops',
    bodyText: 'Flags unusual patterns across brands and systems — dunning and billing anomalies, refund spikes, outage-correlated volume, and compliance gaps like a skipped auto-renewal disclosure — before they show up in a report.',
    monitorAgents: [
      { name: 'Billing & Dunning Monitor', desc: 'Watches billing anomalies, refund spikes, and dunning failures' },
      { name: 'Volume Monitor', desc: 'Renewal-batch and outage-correlated contact spikes' },
      { name: 'Adherence Monitor', desc: 'Disclosure and process-deviation detection' },
      { name: 'Pattern Correlator', desc: 'Links anomalies across brands and systems' },
      { name: 'Compliance Scanner', desc: 'Auto-renewal and negative-option disclosure gaps' },
    ],
    gapText: 'The contact center platform reports within its own data. When a renewal batch, a marketing price-increase notice, a hosting outage, and a churn signal collide across brands, no native tool connects those signals.',
    withText: 'Billing anomalies, refund spikes, outage-correlated volume, and disclosure gaps flagged before they escalate.',
  },
  action: {
    targetsLabel: 'NEWFOLD EXECUTION TARGETS',
    primaryTargets: ['Genesys Cloud', 'Billing & Subscriptions', 'Hosting Control Panel', 'Marketing Cloud'],
    secondaryTargets: ['Domain Registrar', 'Loyalty Engine', 'IT / Incident', 'Email'],
    deployedAt: 'Radiant Solutions Lab',
    deployedDesc: 'Multi-agent orchestration across network ops',
    bodyText: 'Executes operational actions across brands and systems — reroute agents between queues, enable callback and chat deflection, draft save offers, open refund and incident tickets, and restore suspended accounts on approval.',
    gapText: 'The contact center platform reports within its own data. When a renewal batch, a marketing price-increase notice, a hosting outage, and a churn signal collide across brands, no native tool connects those signals.',
    withText: 'Reroute agents, enable deflection, draft save offers, and restore accounts — executed from the conversation, with an audit trail.',
  },
};

export default capabilityDiagrams;
