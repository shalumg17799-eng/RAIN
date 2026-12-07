/**
 * Maryland Department of Health: canonical figures, each defined once (the ultra-mock-data skill).
 *
 * Every number this client's chat, tiles, cards and charts show is declared
 * here and imported wherever it appears, so no two places can disagree. All of
 * the tenant's mock data lives in this folder, src/data/mdh/.
 *
 * Source: the MDH LTSS & Medicaid Intelligence Prototype Specification v1
 * (November 2026). A figure the spec states is marked `spec`; one it does not
 * give is marked `illustrative` and is chosen to reconcile with the spec's own
 * figures. The Data Sources page lists what is illustrative.
 */

/** `1234` → `1,234`. */
export const num = (n: number): string => n.toLocaleString('en-US');

/** Persona ids: shared by the manifests, the flows and the tests. */
export const PERSONAS = { ltss: 'mdh_ltss', cio: 'mdh_cio' } as const;

// ─── The program (spec) ──────────────────────────────────────────────────────

export const PROGRAM = {
  /** Maryland's Medicaid program, approximately. */
  medicaidSpend: '$14B',
  /** LTSS spend under Eric's management, roughly. */
  ltssSpend: '$1.2B',
} as const;

// ─── The enrollment funnel, last year ────────────────────────────────────────

/**
 * Invited, applied and enrolled are the spec's. The two middle stages are
 * illustrative, chosen so the spec's other figures hold: 1,100 applicants who
 * reached eligibility never received a service plan, and 310 were denied for
 * procedural reasons.
 */
export const FUNNEL = {
  invited: 8435, // spec
  applied: 2183, // spec
  eligible: 1402, // illustrative: eligibility approved in E&E
  servicePlan: 302, // illustrative: service plan in place in LTSSMaryland
  enrolled: 128, // spec: services started
  /** Approved in E&E, never received a service plan (spec). */
  noServicePlan: 1100,
  /** Denied or withdrawn before eligibility, other than procedural denials (illustrative). */
  ineligibleOrWithdrew: 471,
  /** Service plan in place, no provider started services (illustrative). */
  noProvider: 174,
} as const;

/** 128 of 8,435, to one decimal: 1.5% (spec). */
export const CONVERSION_PCT = Math.round((FUNNEL.enrolled / FUNNEL.invited) * 1000) / 10;

/** Share lost at each stretch, whole percent. */
export const pctLost = (from: number, to: number): number => Math.round(((from - to) / from) * 100);

// ─── Stuck cases, denials and reviews (spec) ─────────────────────────────────

export const STUCK = {
  /** Eligibility-approved in E&E, no service plan or provider in LTSSMaryland after this many days. */
  days: 45,
  cases: 640,
  /** Median wait at the E&E-to-LTSSMaryland manual re-key. */
  handoffMedianDays: 23,
} as const;

export const DENIALS = {
  /** Denied this year for procedural reasons, not eligibility. */
  procedural: 310,
  /** Active cases overdue for their level-of-care review. */
  overdueReviews: 180,
  /** Procedural denials by reason (illustrative split of the 310). */
  byReason: [
    { reason: 'Missing documentation', count: 164 },
    { reason: 'Lapsed response deadline', count: 97 },
    { reason: 'Unreturned level-of-care forms', count: 31 },
    { reason: 'Unreachable at the address on file', count: 18 },
  ],
} as const;

/** Average days from application to first service (spec). */
export const APP_TO_SERVICE_DAYS = 112;

// ─── The journey, step by step (illustrative except the 23-day handoff) ──────

export const HANDOFF_STEPS = [
  { id: 'h1', label: 'Application to eligibility decision', short: 'Eligibility', system: 'E&E', medianDays: 21, state: 'system' },
  { id: 'h2', label: 'Re-key into LTSSMaryland', short: 'Re-key', system: 'Manual handoff', medianDays: STUCK.handoffMedianDays, state: 'gap' },
  { id: 'h3', label: 'Case manager assigned', short: 'Case manager', system: 'LTSSMaryland', medianDays: 11, state: 'system' },
  { id: 'h4', label: 'Level-of-care assessment', short: 'Level of care', system: 'LTSSMaryland', medianDays: 16, state: 'system' },
  { id: 'h5', label: 'Service plan and provider', short: 'Plan + provider', system: 'LTSSMaryland', medianDays: 19, state: 'system' },
  { id: 'h6', label: 'First service billed', short: 'First service', system: 'MMIS', medianDays: 8, state: 'system' },
] as const;

/** The 640 stuck cases by Maryland region (illustrative split; sums to 640). */
export const REGIONS = [
  { region: 'Eastern Shore', stuck: 118, medianWaitDays: 34, casesPerManager: 68, status: 'critical' },
  { region: 'Western Maryland', stuck: 82, medianWaitDays: 31, casesPerManager: 64, status: 'critical' },
  { region: 'Southern Maryland', stuck: 58, medianWaitDays: 26, casesPerManager: 55, status: 'warning' },
  { region: 'Central Maryland', stuck: 214, medianWaitDays: 19, casesPerManager: 47, status: 'neutral' },
  { region: 'Capital Region', stuck: 168, medianWaitDays: 18, casesPerManager: 44, status: 'neutral' },
] as const;

/** The oldest stuck cases, by case id only (illustrative; no constituent names). */
export const STUCK_CASES = [
  { id: 'LTSS-24-08812', region: 'Eastern Shore', program: 'Community care', days: 96, missing: 'Re-key into LTSSMaryland' },
  { id: 'LTSS-24-09107', region: 'Western Maryland', program: 'Home care', days: 88, missing: 'Case manager assignment' },
  { id: 'LTSS-24-09344', region: 'Eastern Shore', program: 'Nursing care', days: 81, missing: 'Re-key into LTSSMaryland' },
  { id: 'LTSS-24-09561', region: 'Southern Maryland', program: 'Community care', days: 74, missing: 'Level-of-care assessment' },
  { id: 'LTSS-24-09730', region: 'Central Maryland', program: 'Home care', days: 69, missing: 'Re-key into LTSSMaryland' },
  { id: 'LTSS-24-09916', region: 'Capital Region', program: 'Home care', days: 63, missing: 'Provider assignment' },
] as const;

/** Stuck cases by how long they have waited (illustrative; sums to 640). */
export const STUCK_AGING = [
  { band: '45 to 60 days', count: 286 },
  { band: '61 to 90 days', count: 231 },
  { band: 'Over 90 days', count: 123 },
] as const;

// ─── Drop-off risk and the projection ────────────────────────────────────────

export const RISK = {
  scored: FUNNEL.applied, // spec: all 2,183 applicants scored
  high: 420, // spec
  medium: 690, // illustrative
  standard: 1073, // illustrative
  drivers: ['Chronic care needs', 'A prior coverage lapse', 'A deadline inside 30 days'], // spec
  horizonDays: 60, // spec
} as const;

/** High-risk cohort enrolled over 60 days, without and with outreach (illustrative; "roughly triples"). */
export const PROJECTION = {
  days: ['Day 0', 'Day 15', 'Day 30', 'Day 45', 'Day 60'],
  without: [0, 4, 8, 11, 14],
  withOutreach: [0, 9, 20, 32, 42],
} as const;

/** The top of the priority outreach list (illustrative case ids). */
export const PRIORITY_CASES = [
  { id: 'LTSS-24-10204', score: 94, driver: 'Deadline in 6 days', next: 'Missing-document outreach' },
  { id: 'LTSS-24-10377', score: 92, driver: 'Prior lapse, chronic care', next: 'Service-plan initiation' },
  { id: 'LTSS-24-10419', score: 91, driver: 'Deadline in 9 days', next: 'Missing-document outreach' },
  { id: 'LTSS-24-10552', score: 89, driver: 'Chronic care, no case manager', next: 'Route the re-key' },
  { id: 'LTSS-24-10688', score: 88, driver: 'Prior lapse', next: 'Level-of-care review' },
  { id: 'LTSS-24-10731', score: 86, driver: 'Deadline in 14 days', next: 'Missing-document outreach' },
] as const;

// ─── The agent's work (illustrative counts; nothing sent until approved) ─────

export const AGENT = {
  cases: RISK.high,
  outreachDrafts: 262,
  plansPrefilled: RISK.high,
  handoffsRouted: RISK.high,
  reviewsFlagged: 57,
} as const;

/** Compliance boundaries the sensitive data stays inside (spec). */
export const COMPLIANCE = ['HIPAA', 'Pub 1075', 'MARS-E'] as const;

// ═══ Don Horan, Chief Information Officer ═══════════════════════════════════

/** The modernization pilot on the Provider Enrollment (PEM) subsystem (spec). */
export const MODERNIZATION = {
  subsystem: 'Provider Enrollment',
  /** Items AWS Transform's own run left missing. */
  transformMissed: 62,
  /** Business rules the KAG recovered on the pilot. */
  rulesRecovered: 403,
  /** Hidden complexities surfaced. */
  hiddenComplexities: 16,
  /** Radiant's custom agents that completed and audited the Transform output. */
  agents: 9,
  /** Mainframe-to-Java reconciliation on the pilot. */
  parityPct: 100,
  /** What the Transform run had no analysis of. */
  transformLacks: ['provenance', 'compliance analysis', 'data-layout analysis', 'non-COBOL analysis', 'impact analysis'],
} as const;

/**
 * The hidden complexities the spec names (6 of 16), and how each is caught.
 * The spec names these six; who catches each is illustrative. The other ten
 * are catalogued in the KAG and not named here (a decision recorded in the
 * Data Sources posture).
 */
export const COMPLEXITIES = [
  { name: 'Self-modifying ALTER code', risk: 'Control flow changes at run time', caughtBy: 'Agents' },
  { name: 'REDEFINES', risk: 'One storage area read as several layouts', caughtBy: 'Tooling + agents' },
  { name: 'Dynamic CALLs resolved only at runtime', risk: 'Call targets invisible to static analysis', caughtBy: 'Agents' },
  { name: 'Two-digit-year date traps', risk: 'Century windows that convert silently wrong', caughtBy: 'Agents' },
  { name: 'Cross-application coupling', risk: 'Other systems depend on undocumented outputs', caughtBy: 'Human (SME)' },
  { name: 'DB2-VSAM desync', risk: 'Two stores of the same record drift apart', caughtBy: 'Agents' },
] as const;

/** The three modernization phases and where AWS Transform alone stands (spec: strong forward, weak reverse and context). */
export const PHASES = [
  { phase: 'Reverse', transform: 'Partial', status: 'warning', detail: `${MODERNIZATION.transformMissed} items missing in its own run, no provenance`, factory: 'Completed and audited by nine agents' },
  { phase: 'Context', transform: 'Not produced', status: 'critical', detail: 'No KAG, and no compliance, data-layout, non-COBOL or impact analysis', factory: `${MODERNIZATION.rulesRecovered} rules and ${MODERNIZATION.hiddenComplexities} hidden complexities in an owned KAG` },
  { phase: 'Forward', transform: 'Strong', status: 'good', detail: 'Generates Java from COBOL', factory: 'Uses Transform where it is strong, proven by the parity harness' },
] as const;

/** Parity harness on the pilot: the same inputs through COBOL and Java (illustrative values; 100% is the spec's). */
export const RECONCILIATION = [
  { measure: 'Provider records processed', cobol: '43,000', java: '43,000', diff: '0' },
  { measure: 'Enrollment decisions', cobol: '41,862', java: '41,862', diff: '0' },
  { measure: 'Application fees assessed', cobol: '$1,284,615.40', java: '$1,284,615.40', diff: '$0.00' },
  { measure: 'Revalidation notices generated', cobol: '6,217', java: '6,217', diff: '0' },
] as const;

/** Agent report cards per component (illustrative). One is held at the quality gate. */
export const REPORT_CARDS = [
  { component: 'Provider application intake', agent: 'Build agent 2', confidence: 97, parity: 'Reconciled', state: 'Shipped' },
  { component: 'Credential verification', agent: 'Build agent 4', confidence: 95, parity: 'Reconciled', state: 'Shipped' },
  { component: 'Enrollment status update', agent: 'Build agent 1', confidence: 96, parity: 'Reconciled', state: 'Shipped' },
  { component: 'Provider file extract', agent: 'Build agent 3', confidence: 93, parity: 'Reconciled', state: 'Shipped' },
  { component: 'Revalidation scheduler', agent: 'Build agent 5', confidence: 81, parity: 'Drift found', state: 'Held at gate' },
] as const;

/** The drift the gate caught (illustrative): a two-digit-year window. */
export const DRIFT = {
  component: 'Revalidation scheduler',
  field: 'Revalidation due date',
  cobol: '2031-03-01',
  java: '1931-03-01',
  cause: 'A two-digit year read without the mainframe’s century window',
} as const;

/** The estate, system by system, right now (statuses illustrative; the three live events are the spec's). */
export const ESTATE = [
  { system: 'MMIS (mainframe)', status: 'good', state: 'Healthy', event: 'Claims cycle on schedule' },
  { system: 'LTSSMaryland', status: 'warning', state: 'Degraded', event: 'Handoff queue delayed' },
  { system: 'E&E', status: 'warning', state: 'Degraded', event: 'Overnight batch slipped' },
  { system: 'MCO encounter (EDI)', status: 'critical', state: 'Backlog', event: 'Encounter submissions backlogged' },
  { system: 'Pharmacy', status: 'good', state: 'Healthy', event: 'Claims current' },
  { system: 'CRISP (State HIE)', status: 'good', state: 'Healthy', event: 'ADT feed current' },
  { system: 'Enterprise Data Warehouse', status: 'good', state: 'Healthy', event: 'Loads current' },
] as const;

/** The figures in the correlated chain (illustrative). */
export const CORRELATION = { slip: '3 h 40 min', heldCases: 212, stillPending: 38 } as const;

/** One correlated chain: the system events behind a constituent-facing failure (illustrative times and counts). */
export const EVENT_CHAIN = [
  { id: 'c1', label: 'E&E overnight batch slipped', system: 'E&E', detail: `Finished ${CORRELATION.slip} late (05:50, due 02:10)`, state: 'gap' },
  { id: 'c2', label: 'Handoff queue not refreshed', system: 'LTSSMaryland', detail: `${CORRELATION.heldCases} approved cases missed the morning re-key`, state: 'gap' },
  { id: 'c3', label: 'Outreach did not trigger', system: 'Constituent Portal', detail: `${CORRELATION.stillPending} constituents still saw “pending” at noon`, state: 'gap' },
  { id: 'c4', label: 'Case surfaced on Eric’s stuck list', system: 'Intelligence layer', detail: 'Tied back to the batch slip in one view', state: 'system' },
] as const;

/** Governance posture across the estate (illustrative statuses; the frameworks are the spec's). */
export const POSTURE_SYSTEMS = ['MMIS', 'LTSSMaryland', 'E&E', 'MCO encounter', 'Pharmacy', 'CRISP', 'Data warehouse'] as const;

/** Agents under one governance layer (illustrative inventory; the agent families are the spec's). */
export const AGENT_INVENTORY = [
  { agent: 'Migration Factory agents (9)', area: 'Modernization', model: 'In-environment', audit: 'Every action' },
  { agent: 'LTSS outreach agent (Cockpit.ai)', area: 'Operations', model: 'In-environment', audit: 'Every action' },
  { agent: 'Inspector, Cleaning, Ontology agents', area: 'Data platform', model: 'In-environment', audit: 'Every action' },
  { agent: 'Enrichment and Cypher agents', area: 'Data platform', model: 'In-environment', audit: 'Every action' },
] as const;

/** The governed modernization backlog built from the KAG (illustrative epics and counts). */
export const BACKLOG = [
  { epic: 'Provider application intake', stories: 38, rules: 112, state: 'Ready' },
  { epic: 'Credential verification', stories: 31, rules: 87, state: 'Ready' },
  { epic: 'Revalidation scheduling', stories: 27, rules: 74, state: 'In review' },
  { epic: 'Enrollment status and notices', stories: 24, rules: 69, state: 'Ready' },
  { epic: 'Provider file extracts', stories: 19, rules: 61, state: 'Ready' },
] as const;

// ═══ The two intelligence pages ═════════════════════════════════════════════

/**
 * Program-integrity and anomaly alerts across claims, providers and programs.
 * The spec names the capability but gives no figures: every row is illustrative.
 */
export const PI_ALERTS = [
  { pattern: 'Services billed after a recorded date of death', systems: 'MMIS + CRISP', cases: 14, status: 'critical' },
  { pattern: 'Personal-care hours billed above the service plan', systems: 'MMIS + LTSSMaryland', cases: 37, status: 'critical' },
  { pattern: 'Provider billing while revalidation lapsed', systems: 'MMIS + Provider Portal', cases: 9, status: 'warning' },
  { pattern: 'Duplicate claims across fee-for-service and MCO encounters', systems: 'MMIS + MCO encounter', cases: 52, status: 'warning' },
] as const;

/** CMS and Chapter 175 reporting readiness (illustrative statuses; the report families are the spec's). */
export const REPORTING = [
  { report: 'Chapter 175 report', source: 'Enterprise Data Warehouse', state: 'On track', status: 'good', note: 'All source feeds reconciled' },
  { report: 'CMS federal reporting: monthly data submission', source: 'MMIS + E&E', state: 'At risk', status: 'warning', note: 'E&E overnight batch slip delays the extract' },
  { report: 'CMS federal reporting: quarterly expenditure', source: 'MMIS + Finance', state: 'On track', status: 'good', note: 'Reconciled to MMIS' },
  { report: 'LTSS waiver reporting', source: 'LTSSMaryland', state: 'At risk', status: 'warning', note: `${DENIALS.overdueReviews} level-of-care reviews overdue` },
] as const;
