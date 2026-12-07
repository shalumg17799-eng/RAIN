/**
 * USSFCU Finance (Fiona) — content for the six capability deep-dive diagrams, by kind.
 *
 * The diagrams are shared; what each one says for this tenant is data, passed
 * in through the persona manifest's `capabilityDiagrams` (standard rule 9: no
 * client branches in shared code). Moved verbatim from the diagrams' former
 * per-tenant branches.
 */
const capabilityDiagrams = {
  proactive: {
    sourcesLabel: 'USSFCU DATA SOURCES',
    primarySources: ['Core banking system', 'Third-party models', 'General ledger', 'Board playbooks'],
    secondarySources: ['Data warehouse', 'Reporting tools', 'Excel'],
    deployedAt: 'Radiant Solutions Lab',
    deployedDesc: 'Multi-agent orchestration across network ops',
    bodyText: 'Surfaces the portfolio signals overnight, before any question: a delinquency pool outside tolerance, a portfolio nearing a board limit, and building rate and liquidity pressure.',
    gapText: 'Balances, delinquency, and deposits are exported from the core banking system and assembled in Excel, so drift is caught late, in the monthly review.',
    withText: 'Three portfolio signals correlated across sources and waiting before the ALCO prep.',
  },
  converged: {
    sourcesLabel: 'USSFCU DATA SOURCES',
    primarySources: ['Core banking system', 'Third-party models', 'General ledger', 'Board playbooks'],
    secondarySources: ['Data warehouse', 'Reporting tools', 'Excel'],
    deployedAt: 'Radiant Solutions Lab',
    deployedDesc: 'Multi-agent orchestration across network ops',
    connectorDesc: 'Core banking system, general ledger, models',
    piiDesc: 'Role-based access control',
    gapText: 'No one screen shows a portfolio against its board limit: balances from the core banking system, the capital position from the general ledger, lined up by hand in a spreadsheet.',
    withText: 'Answers a plain-language portfolio question across the core banking system, the general ledger, and the models at once, returning one reconciled figure against the board limit.',
  },
  friction: {
    bodyText: 'Reconciles capital and liquidity across the core banking system, the general ledger, and the models so the team can trust the cushion before citing it.',
    adpSubtitle: 'Unified capital and liquidity position across the core banking system, the general ledger, and the models',
    ontologyDesc: "'Net worth' means one thing",
    enrichmentDesc: 'Adds source-to-figure lineage',
    gapText: 'Figures arrive on different refresh schedules from systems that count things differently, so as much time goes to proving a number as producing it.',
    withText: 'The capital position tied to all three sources, so the cushion is provable rather than chased.',
    sourcesLabel: 'USSFCU DATA SOURCES',
    primarySources: ['Core banking system', 'Third-party models', 'General ledger', 'Board playbooks'],
    secondarySources: ['Data warehouse', 'Reporting tools', 'Excel'],
    deployedAt: 'Radiant Solutions Lab',
    deployedDesc: 'Multi-agent orchestration across network ops',
  },
  predictive: {
    bodyText: 'Models what-if scenarios on the portfolio, including a government-shutdown employment shock, and projects the impact on delinquency, loss, net worth, and liquidity.',
    predCards: [
      { name: 'Shutdown Employment Shock', desc: 'Calibrated to our own members, not industry averages' },
      { name: 'Delinquency and Loss', desc: 'Projects 60-day delinquency by segment and loan loss over two quarters' },
      { name: 'Capital and Liquidity', desc: 'Projects net worth, liquidity to spare, and loan-to-share under the scenario' },
    ],
    signalSubtitle: 'Existing scenario models extended by the Agentic Data Platform with core banking member and portfolio history',
    existingCard: { title: 'Third-party models (USSFCU existing)', desc: 'Asset-liability and scenario modeling' },
    agenticCardDesc: 'Extends the models with core banking member behavior and portfolio history',
    gapText: 'Rebuilding a scenario in the modeling tools and hand-carrying it into a board deck takes hours, and a generic model misses how our own members behave.',
    withText: 'The shutdown scenario modeled in seconds, calibrated to our members, ready for the board.',
    sourcesLabel: 'USSFCU DATA SOURCES',
    primarySources: ['Core banking system', 'Third-party models', 'General ledger', 'Board playbooks'],
    secondarySources: ['Data warehouse', 'Reporting tools', 'Excel'],
    deployedAt: 'Radiant Solutions Lab',
    deployedDesc: 'Multi-agent orchestration across network ops',
  },
  anomaly: {
    bodyText: 'Flags the pool trending outside the aligned delinquency parameter and the payroll group crossing the deposit-outflow trigger.',
    monitorAgents: [
      { name: 'Delinquency Monitor', desc: 'Watches each segment against its aligned parameter' },
      { name: 'Limit Monitor', desc: 'Tracks every portfolio against its board cap' },
      { name: 'Deposit Monitor', desc: 'Watches SEG outflow against the 3% trigger' },
      { name: 'Pattern Correlator', desc: 'Links drift to vintage and channel' },
      { name: 'Liquidity Monitor', desc: 'Tracks loan-to-share against the funding-review trigger' },
    ],
    sourcesLabel: 'USSFCU SIGNAL SOURCES',
    primarySources: ['Core banking system', 'Third-party models', 'General ledger', 'Board playbooks'],
    secondarySources: ['Data warehouse', 'Reporting tools', 'Excel'],
    deployedAt: 'Radiant Solutions Lab',
    deployedDesc: 'Multi-agent orchestration across network ops',
    gapText: 'When a delinquency pool drifts or a payroll group starts pulling deposits, the team usually catches it late, in the monthly review.',
    withText: 'The drifting pool and the payroll group past its trigger are flagged the morning it starts.',
  },
  action: {
    bodyText: 'Pulls the pre-set board playbook action for each rate move and fires the SEG attrition alert, with the evidence attached — every action confirmed by the user before it leaves the conversation.',
    targetsLabel: 'USSFCU EXECUTION TARGETS',
    primaryTargets: ['Board playbooks', 'Core banking system', 'Models', 'ALCO'],
    secondaryTargets: ['Reporting tools', 'Board deck', 'Email'],
    gapText: 'The playbook that says what to do lives in a policy document, not next to the analysis, so the decision waits on someone finding and reading it.',
    withText: 'The pre-agreed action sits next to the number, and the SEG alert fires with its detail attached.',
    deployedAt: 'Radiant Solutions Lab',
    deployedDesc: 'Multi-agent orchestration across network ops',
  },
};

export default capabilityDiagrams;
