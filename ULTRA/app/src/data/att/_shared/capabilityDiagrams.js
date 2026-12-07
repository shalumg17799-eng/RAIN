/**
 * The AI Billing Workbench (AT&T) — content for the six capability deep-dive diagrams, by kind.
 *
 * The diagrams are shared; what each one says for this tenant is data, passed
 * in through the persona manifest's `capabilityDiagrams` (standard rule 9: no
 * client branches in shared code). Moved verbatim from the diagrams' former
 * per-tenant branches.
 */
const capabilityDiagrams = {
  proactive: {
    ...{
        sourcesLabel: 'BILLING DATA SOURCES',
        primarySources: ['Billing System', 'Rate Card & Plan Catalog', 'Tax-Rule Engine', 'Account & Payment History'],
        secondarySources: ['Usage-Rating Engine', 'Device-Loan Ledger', 'Confidence-Scoring Agent', 'Rebilling API'],
        deployedAt: 'Radiant Solutions Lab',
        deployedDesc: 'Multi-agent orchestration across network ops',
        bodyText: 'Your billing system reasons within its own charges. This capability reads across billing, the rate card, the tax tables, account payment-method history and the usage-rating engine — surfacing 207 anomalies already grouped into six resolvable patterns, ranked by dollar impact and confidence, before you ask.',
        gapText: 'The cycle opens with a few hundred anomalies buried in 12.4 million accounts, and no grouping. Four reports that do not reconcile with each other, and a 36-hour window to make sense of them.',
        withText: 'One briefing at cycle open: 207 anomalies in six patterns, $4,830.14 at risk, 90.1% average confidence, and the SLA clock in the same frame.',
      },
    predictiveAI: [
                    { name: 'Signal Correlation', desc: 'Groups anomalies by shared root cause across billing, rate card, tax tables and payment-method history' },
                    { name: 'Anomaly Scoring', desc: 'Per-account confidence against the tier thresholds that decide auto-resolve, review or SME escalation' },
                    { name: 'Priority Ranking', desc: 'Dollar impact against accounts affected — the two orders disagree, and both are shown' },
                  ],
    responsibleAI: ['Data Observability', 'Compliance & Regulation (billing accuracy, state tax jurisdictions, consumer-protection rules)', 'Role-Based Access Control', 'Bias Removal'],
  },
  converged: {
    sourcesLabel: 'BILLING DATA SOURCES',
    primarySources: ['Billing System', 'Rate Card & Plan Catalog', 'Tax-Rule Engine', 'Account & Payment History'],
    secondarySources: ['Usage-Rating Engine', 'Device-Loan Ledger', 'CGCM Sync Log', 'Agent Observability'],
    deployedAt: 'Radiant Solutions Lab',
    deployedDesc: 'Multi-agent orchestration across network ops',
    connectorDesc: 'Billing, rate cards, tax tables, entitlements, rebilling',
    piiDesc: 'Customer account and payment data masking',
    bodyText: 'Ask in plain language and get a sourced answer drawn at once from billing, the account\'s payment-method history, the discount-eligibility rules and the CGCM sync log. "Why is this charge wrong?" is answered in one sentence with the systems named — the reconciliation that used to be the job.',
    gapText: 'Four exports that were never designed to reconcile with each other. Answering one question about one account means opening all of them and holding the differences in your head.',
    withText: 'Natural-language querying across every billing source at once — the charge as billed, the charge as it should have been, and the reason for the gap in the same answer.',
  },
  friction: {
    sourcesLabel: 'BILLING DATA SOURCES',
    primarySources: ['Billing System', 'Rate Card & Plan Catalog', 'Tax-Rule Engine', 'Account & Payment History'],
    secondarySources: ['Usage-Rating Engine', 'Device-Loan Ledger', 'CGCM Sync Log', 'Resolution History'],
    deployedAt: 'Radiant Solutions Lab',
    deployedDesc: 'Multi-agent orchestration across network ops',
    bodyText: 'This capability shows where the sources disagree and reconciles them rather than picking a favourite. Current minus corrected equals the exact charge that should not have applied — per account, with its own confidence — so a bulk correction is a reversal of a named failure, not a model\'s opinion about the right amount.',
    adpSubtitle: 'Unified billing view across charges, rate cards, tax versions, entitlements and payment-method history',
    ontologyDesc: "'Overcharged' means one thing",
    enrichmentDesc: 'Adds eligibility, rate-card version and sync-window context',
    gapText: 'The billing system says one charge, the rate card implies another, the tax table is on a different version, and the account\'s payment-method history has to be checked by hand to know whether a missing discount is an error or a legitimate change.',
    withText: 'One reconciled figure per account with its own confidence score, and the weakest rows surfaced as a choice — exclude, escalate, or accept — rather than buried inside a bulk action.',
  },
  predictive: {
    sourcesLabel: 'BILLING DATA SOURCES',
    primarySources: ['Billing System', 'Rate Card & Plan Catalog', 'Tax-Rule Engine', 'Account & Payment History'],
    secondarySources: ['Historical Call-Driver Data', 'SLA Clock', 'Model Registry', 'Retraining Feedback Loop'],
    deployedAt: 'Radiant Solutions Lab',
    deployedDesc: 'Multi-agent orchestration across network ops',
    bodyText: 'Projects what deferring costs — roughly 63 support calls and 19 hours of customer hold time on the hero pattern alone — against the SLA time remaining, and forecasts the accuracy lift the next model retrain will deliver. The point is preventing the downstream event rather than discovering it next cycle.',
    predCards: [
      { name: 'Downstream Impact Model', desc: 'Support calls and hold time a deferred pattern will generate, from historical call-driver data' },
      { name: 'SLA Completion Forecast', desc: 'Whether the remaining patterns fit the hours left in the 36-hour BRN window' },
      { name: 'Retraining Lift Forecast', desc: 'Projected +6–8% confidence from 1,847 captured corrections, shown beside four retrains of history' },
    ],
    signalSubtitle: 'Billing and cycle history extended by the Agentic Data Platform across call drivers, SLA state and model performance',
    existingCard: { title: 'Billing System of Record (existing)', desc: 'Charges as billed for the active cycle, per account and per charge type' },
    agenticCardDesc: 'Extends billing signals with call-driver history, SLA state and the model registry',
    gapText: 'You find out downstream, when call volume spikes or a supervisor asks why 87 customers were overbilled. By then the cycle is closed and you are issuing credits instead of preventing the problem.',
    withText: 'Calls prevented, hold time avoided and dollars at risk projected against the hours remaining — while the correction is still cheaper than the credit.',
  },
  anomaly: {
    sourcesLabel: 'BILLING SIGNAL SOURCES',
    primarySources: ['Billing System', 'Rate Card & Plan Catalog', 'Tax-Rule Engine', 'Account & Payment History'],
    secondarySources: ['Usage-Rating Engine', 'Device-Loan Ledger', 'CGCM Sync Log', 'Plan-Feature Entitlements'],
    deployedAt: 'Radiant Solutions Lab',
    deployedDesc: 'Multi-agent orchestration across network ops',
    bodyText: 'Detects out-of-policy charges — missing discounts, duplicate installments, stale tax rates, roaming overcharges — and groups them by shared root cause. The grouping is what matters: 207 individual investigations become six decisions, and the residue that fits no pattern is separated out rather than averaged in.',
    monitorAgents: [
      { name: 'Rule Layer', desc: 'Deterministic policy checks on discounts, tax rates and entitlements — 40% of detections' },
      { name: 'ML Layer', desc: 'Learned detection for the breaks no rule was written for — 30%' },
      { name: 'LLM Edge Review', desc: 'The residue neither layer resolves: edge cases needing a written explanation — 12%' },
      { name: 'Pattern Grouping', desc: 'Collapses anomalies into groups by shared root cause, not by charge type' },
      { name: 'Root Cause Analysis', desc: 'Names the cause in plain language — a CGCM sync failure, a stale tax-rule version' },
    ],
    gapText: 'Detection was never the hard part. Anomalies arrive individually flagged with no shared cause, so every one becomes a small investigation across four systems that do not reconcile — and there are more anomalies than hours in the window.',
    withText: 'Six patterns with a named root cause, a confidence score and a dollar figure each — plus the five edge cases held out where they can get real attention.',
  },
  action: {
    targetsLabel: 'BILLING EXECUTION TARGETS',
    primaryTargets: ['Rebilling API', 'Resolution History', 'SME Review Queue', 'Governance Log'],
    secondaryTargets: ['Model Registry', 'Retraining Feedback Loop', 'Platform Configuration', 'Operator Notifications'],
    deployedAt: 'Radiant Solutions Lab',
    deployedDesc: 'Multi-agent orchestration across network ops',
    bodyText: 'Executes the reviewed decision — 87 accounts, $850.14, one action — through the rebilling API, and writes each correction to Resolution History with its rebill ID, before and after amounts, confidence tier, operator ID and timestamp. Escalate, defer and mark-false-positive write the same trail; a decision not to act is still a decision.',
    gapText: 'Corrections are made one account at a time, and the audit trail is reconstructed afterwards from systems that do not agree — so nobody can answer "who corrected what, and why?" a week later.',
    withText: 'Bulk correction in one reviewed action, with the governance record produced as the operator acts rather than assembled after the fact.',
  },
};

export default capabilityDiagrams;
