/**
 * The six capability tags and the architecture deep-dive copy (spec: Radiant AI
 * Capabilities Mapping and Architecture and Capability Slide Notes).
 *
 * The spec names the observability capability "Service Observability"; it draws
 * the platform's Friction Observability diagram (`diagram`), as SCLAC's own
 * labels do.
 */

const PRIMARY = ['MMIS', 'LTSSMaryland', 'E&E', 'MCO encounter', 'Pharmacy', 'CRISP'];
const SECONDARY = ['Constituent Portal', 'Provider Portal', 'Enterprise Data Warehouse', 'KAG', 'Migration Factory', 'Compliance & Routing'];

/** Responsible AI sidebar (spec: Architecture and Capability Slide Notes). */
const RESPONSIBLE_AI = ['Data Observability', 'HIPAA, Pub 1075, MARS-E, NIST/CMS, FHIR', 'Role-Based Access Control', 'Bias & Hallucination Removal'];

/** Predictive AI layer (spec: Architecture and Capability Slide Notes). */
const PREDICTIVE_AI = [
  { name: 'Signal Correlation', desc: 'Cross-system pattern detection across MMIS, LTSSMaryland, E&E, MCO encounter, Pharmacy, CRISP, and the data warehouse' },
  { name: 'Anomaly Scoring', desc: 'Enrollment drop-off, denial and fraud patterns, modernization drift' },
  { name: 'Priority Ranking', desc: 'Business-impact weighting: constituent access, program integrity, compliance risk, operational and modernization risk' },
];

const COMMON = {
  sourcesLabel: 'MDH LTSS & MEDICAID DATA SOURCES',
  primarySources: PRIMARY,
  secondarySources: SECONDARY,
  deployedAt: 'Deployed at',
  deployedDesc:
    'Assistant pattern live at a state court. Semantic context engine in production at a Tier-1 operator. Platform in delivery at credit unions. Mainframe modernization proven on a live Medicaid Provider Enrollment estate, reconciled mainframe-to-Java to the penny.',
  gapText:
    'LTSS runs across many systems and several agencies, with no single view of the whole person. Eligibility sits in one system and the rest of the case in others. When a constituent stalls between systems, a case has no owner across a handoff, or a modernization quietly drifts from the mainframe, no native tool connects those signals.',
  withText:
    'Cross-system intelligence that reads across MMIS, LTSSMaryland, E&E, MCO encounter, Pharmacy, CRISP, and the data warehouse to surface the stuck case, the lost enrollment, and the modernization risk, and to act on them, before anyone asks.',
};

/** What each capability means at MDH (spec), one line per tag. */
export const CAPABILITY_TEXT = {
  proactive: 'Surfaces LTSS and Medicaid signals before the user asks: stuck eligibility cases, procedural denials, missing reviews, enrollment funnel drop-off, and modernization risk.',
  converged: 'A single plain-language interface that reasons across MMIS, LTSSMaryland, E&E, MCO encounter, Pharmacy, CRISP, and the Enterprise Data Warehouse at once.',
  observability: 'Shows where constituents experience delays in the enrollment-to-service journey and where inter-system handoffs break, before they escalate.',
  predictive: 'Forecasts enrollment drop-off, waitlist growth, denial risk, and modernization effort and parity that single platforms cannot see alone.',
  anomaly: 'Catches fraud and program-integrity patterns across claims, providers, and programs, with CMS and Chapter 175 reporting built in.',
  action: 'Agents answer and act in a single flow, trained on your specialists’ work, while people approve, correct, and roll back (Cockpit.ai AI-Ops).',
} as const;

/** One callout per capability; `trigger` is what each turn's tag opens. */
export const MDH_CAPABILITY_CALLOUTS = [
  { trigger: 'proactive', capabilityName: 'Proactive Intelligence', eyebrow: 'RADIANT AI CAPABILITY', description: CAPABILITY_TEXT.proactive },
  { trigger: 'converged', capabilityName: 'Converged Conversation', eyebrow: 'RADIANT AI CAPABILITY', description: CAPABILITY_TEXT.converged },
  { trigger: 'observability', capabilityName: 'Service Observability', diagram: 'Friction Observability', eyebrow: 'RADIANT AI CAPABILITY', description: CAPABILITY_TEXT.observability },
  { trigger: 'predictive', capabilityName: 'Predictive Intelligence', eyebrow: 'RADIANT AI CAPABILITY', description: CAPABILITY_TEXT.predictive },
  { trigger: 'anomaly', capabilityName: 'Anomaly Detection', eyebrow: 'RADIANT AI CAPABILITY', description: CAPABILITY_TEXT.anomaly },
  { trigger: 'action', capabilityName: 'Automated Action', eyebrow: 'RADIANT AI CAPABILITY', description: CAPABILITY_TEXT.action },
];

/** The flow's `capability` id → its callout trigger. */
export const TRIGGER_BY_CAPABILITY: Record<string, string> = {
  'Proactive Intelligence': 'proactive',
  'Converged Conversation': 'converged',
  'Friction Observability': 'observability',
  'Predictive Intelligence': 'predictive',
  'Anomaly Detection': 'anomaly',
  'Automated Action': 'action',
};

export const MDH_CAPABILITY_DIAGRAMS = {
  proactive: {
    ...COMMON,
    bodyText: CAPABILITY_TEXT.proactive,
    predictiveAI: PREDICTIVE_AI,
    responsibleAI: RESPONSIBLE_AI,
  },
  converged: {
    ...COMMON,
    connectorDesc: 'MMIS, LTSSMaryland, E&E, MCO encounter, Pharmacy, CRISP',
    piiDesc: 'PHI and PII held in-environment under HIPAA, Pub 1075, MARS-E',
    bodyText: CAPABILITY_TEXT.converged,
  },
  friction: {
    ...COMMON,
    title: 'Service Observability',
    bodyText: CAPABILITY_TEXT.observability,
    topLabel: 'SERVICE OBSERVABILITY',
    topSubtitle: 'The enrollment journey, traced across systems',
    topCards: [
      { name: 'Journey Tracing', desc: 'Invitation to first service, across systems' },
      { name: 'Handoff Monitoring', desc: 'Steps no system owns, and the wait there' },
      { name: 'Delay Attribution', desc: 'Each delay tied to step, region, staffing' },
    ],
    responsibleAI: RESPONSIBLE_AI,
    adpSubtitle: 'One view of the constituent across every system',
    ontologyDesc: '"Enrolled" means one thing: services started',
    enrichmentDesc: 'Adds handoff, owner and region context to every case',
  },
  predictive: {
    ...COMMON,
    bodyText: CAPABILITY_TEXT.predictive,
    predCards: [
      { name: 'Enrollment Drop-Off Risk', desc: 'Scores every applicant by the chance they never reach services' },
      { name: 'Waitlist and Denial Risk', desc: 'Projects waitlist growth and procedural-denial risk weeks out' },
      { name: 'Modernization Effort and Parity', desc: 'Forecasts conversion effort and where parity is at risk' },
    ],
    signalSubtitle: 'LTSSMaryland and E&E signals extended across Pharmacy, CRISP and the data warehouse',
    existingCard: { title: 'Program reporting (MDH existing)', desc: 'Each system reports within itself: E&E on eligibility, LTSSMaryland on cases, MMIS on claims' },
    agenticCardDesc: 'Joins the systems on the person, so drop-off is predicted across the whole journey',
  },
  anomaly: {
    ...COMMON,
    bodyText: CAPABILITY_TEXT.anomaly,
    predictiveAI: PREDICTIVE_AI,
    responsibleAI: RESPONSIBLE_AI,
    monitorAgents: [
      { name: 'Inspector Agent', desc: 'Watches claims, encounters and case records for what changed' },
      { name: 'Cleaning Agent', desc: 'Reconciles identities and records across systems' },
      { name: 'Ontology Agent', desc: 'Holds one meaning for case, plan, provider and enrollment' },
      { name: 'Enrichment Agent', desc: 'Adds program, region and provider context' },
      { name: 'Cypher Agent', desc: 'Queries the Semantic Context Engine (KAG) for patterns across programs' },
    ],
  },
  action: {
    ...COMMON,
    targetsLabel: 'MDH EXECUTION TARGETS',
    primaryTargets: ['LTSSMaryland', 'E&E', 'Constituent Portal', 'Workflow System'],
    secondaryTargets: ['MMIS', 'Provider Portal', 'Jira', 'Audit Logs'],
    bodyText: CAPABILITY_TEXT.action,
  },
};
