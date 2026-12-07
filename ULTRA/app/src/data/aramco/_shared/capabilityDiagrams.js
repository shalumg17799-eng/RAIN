/**
 * TrackLynk.AI (Aramco) — content for the six capability deep-dive diagrams, by kind.
 *
 * The diagrams are shared; what each one says for this tenant is data, passed
 * in through the persona manifest's `capabilityDiagrams` (standard rule 9: no
 * client branches in shared code). Moved verbatim from the diagrams' former
 * per-tenant branches.
 */
const capabilityDiagrams = {
  proactive: {
    ...{
        sourcesLabel: 'ARAMCO DATA SOURCES',
        primarySources: ['Permit-to-Work', 'Gate Access-Control', 'Location & Tag Data', 'CCTV & Presence'],
        secondarySources: ['Contractor Timesheets', 'HSE Action Tracker', 'Maintenance Work Orders', 'HSE Reporting'],
        deployedAt: 'Radiant Solutions Lab',
        deployedDesc: 'Multi-agent orchestration across network ops',
        bodyText: 'Your permit system reasons within its own data. This capability reads across permits, gate, location, CCTV, timesheets and the action tracker — surfacing the riskiest jobs, permit gaps and headcount conflicts, grouped by risk bucket, before you ask.',
        gapText: 'The morning question — where do things stand, and what is the riskiest thing happening right now? — takes hours to assemble by hand from phone calls, radio checks, and walking the unit.',
        withText: 'One validated briefing before the first coffee: the riskiest jobs first, every figure sourced, and the two or three actions that matter already drafted.',
      },
    predictiveAI: [
                    { name: 'Signal Correlation', desc: 'Fuses permit validity with live worker and asset location, gate events, and camera presence' },
                    { name: 'Anomaly Scoring', desc: 'Scores permit breaches, condition lapses, and headcount divergence by consequence' },
                    { name: 'Priority Ranking', desc: 'Risk-bucket weighting — safety, health, equipment, compliance — with live occupancy as the multiplier' },
                  ],
    responsibleAI: ['Data Observability', 'Compliance & Regulation (permit-to-work regime, national regulator, board safety committee)', 'Role-Based Access Control', 'Bias Removal'],
  },
  converged: {
    sourcesLabel: 'ARAMCO DATA SOURCES',
    primarySources: ['Permit-to-Work', 'Gate Access-Control', 'Location & Tag Data', 'CCTV & Presence'],
    secondarySources: ['Contractor Timesheets', 'HSE Action Tracker', 'Maintenance Work Orders', 'HSE Reporting'],
    deployedAt: 'Radiant Solutions Lab',
    deployedDesc: 'Multi-agent orchestration across network ops',
    connectorDesc: 'Permits, gate, location, CCTV, timesheets',
    piiDesc: 'Worker and contractor data masking',
    bodyText: 'Ask one question in plain language and get a sourced answer drawn at once from permits, location, gate, CCTV and timesheets — permit conditions and real conditions in the same view, without a radio call or a walk to the unit.',
    gapText: 'Permits live in one system and people\'s real locations are unknown or on paper. Verifying whether a job is running where and how the permit says takes phone calls, radio checks, and walking the unit.',
    withText: 'Natural-language querying across every HSE source — occupancy, gas-test status and standby confirmation next to the permit that authorized them.',
  },
  friction: {
    sourcesLabel: 'ARAMCO DATA SOURCES',
    primarySources: ['Permit-to-Work', 'Gate Access-Control', 'Location & Tag Data', 'CCTV & Presence'],
    secondarySources: ['Contractor Timesheets', 'HSE Action Tracker', 'Maintenance Work Orders', 'HSE Reporting'],
    deployedAt: 'Radiant Solutions Lab',
    deployedDesc: 'Multi-agent orchestration across network ops',
    bodyText: 'This capability shows where sources disagree and reconciles them rather than picking a favourite — the headcount gap, the permit-versus-location gap, the verification queues where crews wait — instead of reporting one system\'s number as if it were the truth.',
    adpSubtitle: 'Unified HSE data across permits, gate, location, CCTV, timesheets and the action tracker',
    ontologyDesc: "'On site' means one thing",
    enrichmentDesc: 'Adds permit, zone and evidence context',
    gapText: 'Headcount from the gate, the permit system, and the contractor timesheets can tell three different stories on the same day, and reconciling them is somebody\'s afternoon.',
    withText: 'One defensible figure for muster and audit, with every unmatched record held as an exception rather than quietly counted or dropped.',
  },
  predictive: {
    sourcesLabel: 'ARAMCO DATA SOURCES',
    primarySources: ['Permit-to-Work', 'Gate Access-Control', 'Location & Tag Data', 'CCTV & Presence'],
    secondarySources: ['Contractor Timesheets', 'HSE Action Tracker', 'Maintenance Work Orders', 'HSE Reporting'],
    deployedAt: 'Radiant Solutions Lab',
    deployedDesc: 'Multi-agent orchestration across network ops',
    bodyText: 'Projects muster completion from the live check-in rate, models the turnaround surge that will outrun manual verification, and predicts where the next permit-versus-location mismatch is likely — so the intervention lands before the exposure does.',
    predCards: [
      { name: 'Muster Completion Forecast', desc: 'Projects time to full accounting from the live per-zone check-in rate' },
      { name: 'Surge Load Model', desc: 'Contractor headcount and permit volume against available verification capacity' },
      { name: 'Mismatch Prediction', desc: 'Which units and shifts are most likely to produce the next permit-versus-location gap' },
    ],
    signalSubtitle: 'Permit-to-work and gate history extended by the Agentic Data Platform across location, timesheets and turnaround plans',
    existingCard: { title: 'Permit-to-Work System (site existing)', desc: 'Permit issue, validity windows, conditions and sign-off in the system of record' },
    agenticCardDesc: 'Extends permit and gate signals with live location, turnaround resource plans and dwell history',
    gapText: 'A mismatch surfaces only after a near-miss, an incident, or an audit finding. By then the exposure has already happened.',
    withText: 'Muster completion, surge load, and the next likely mismatch projected while there is still time to act.',
  },
  anomaly: {
    sourcesLabel: 'ARAMCO SIGNAL SOURCES',
    primarySources: ['Permit-to-Work', 'Gate Access-Control', 'Location & Tag Data', 'CCTV & Presence'],
    secondarySources: ['Contractor Timesheets', 'HSE Action Tracker', 'Maintenance Work Orders', 'HSE Reporting'],
    deployedAt: 'Radiant Solutions Lab',
    deployedDesc: 'Multi-agent orchestration across network ops',
    bodyText: 'Flags any job running in a hazard zone without a valid permit, the moment it happens, with the evidence behind each flag — the permit record, the location trail, and the time stamps. An expired permit looks like a closed record until live location sits next to it.',
    monitorAgents: [
      { name: 'Permit Validity Monitor', desc: 'Watches expiry, extension and zone-scope breaches on open permits' },
      { name: 'Hazard Zone Monitor', desc: 'Detects entry into a hazard envelope without matching authorization' },
      { name: 'Condition Monitor', desc: 'Gas-test intervals, standby presence, occupancy limits' },
      { name: 'Pattern Correlator', desc: 'Links permit, location and camera evidence into one flag' },
      { name: 'Evidence Assembler', desc: 'Packages the trail behind every flag for audit' },
    ],
    gapText: 'Permits live in one system and people\'s real locations are unknown or on paper. The gap between authorized work and actual work is invisible exactly when contractor density, and therefore risk, is highest.',
    withText: 'Every job outside its permit conditions flagged in the moment, not after a near-miss or an audit finding.',
  },
  action: {
    targetsLabel: 'ARAMCO EXECUTION TARGETS',
    primaryTargets: ['Permit-to-Work', 'HSE Action Tracker', 'Shift Supervisors', 'Zone Wardens'],
    secondaryTargets: ['Maintenance Work Orders', 'Incident Log', 'Shift Handover Report', 'Audit Export'],
    deployedAt: 'Radiant Solutions Lab',
    deployedDesc: 'Multi-agent orchestration across network ops',
    bodyText: 'Drafts the two or three actions that matter before the next shift, ranks them by risk bucket, attaches the evidence to each, and hands them to the named shift supervisors — plus permit-issuer notifications, warden messages, audit exports and the incident log.',
    gapText: 'Permits live in one system and people\'s real locations are unknown or on paper. The gap between authorized work and actual work is invisible exactly when contractor density, and therefore risk, is highest.',
    withText: 'Prioritized actions handed to supervisors with the evidence attached — and anything unacknowledged escalates back.',
  },
};

export default capabilityDiagrams;
