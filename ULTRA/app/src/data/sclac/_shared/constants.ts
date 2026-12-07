/**
 * SCLAC Talk to Data (Insights Factory) — the tenant's fixed facts.
 *
 * Identity, product name, demo clock and the four demo courthouses live here and
 * nowhere else, so a rename (the final Insights Factory name, or the alias set
 * if the Court prefers no real names on screen) is a one-file change.
 *
 * Every figure the demo shows is computed from the workbook seed in ./seed by
 * ./selectors.ts — never typed here.
 */

/**
 * The CX build (Mina, the CX Program view, Meet Dana, Feedback Loop,
 * Architecture, Data Sources) is hidden while the demo is the Ask AI
 * dashboard for Jeff and Nancy (Oct 18 requirements: the CX content lives only
 * in the CX demo; Mina's view follows in its own requirements). Its code stays;
 * set this to true, and add Mina back to the client's persona list, to show it.
 */
export const SHOW_CX_BUILD = false;

/**
 * Jeff's Strategy and Transformation tracker: hidden for the next session (Oct
 * 30 review, fix 2). Its code, data and tests are kept; switch this on to
 * bring back the tab, its questions and its blue path.
 */
export const SHOW_TRACKER = false;

/** Working product name until the final one is set. Swap it here, in one place. */
export const PRODUCT_NAME = 'Insights Factory';
export const COURT_NAME = 'Superior Court of California, County of Los Angeles';
export const COURT_SHORT = 'Superior Court of Los Angeles County';

/**
 * The demo clock (spec §1.1). "Today" is pinned so every "last three weeks"
 * answer matches the seed whenever the demo is shown. It is never rendered as a
 * live date; copy says "this month" or names the seed's own dates.
 */
export const DEMO_TODAY = '2026-10-12';
/** Latest and first KPI months in the seed. */
export const LATEST_PERIOD = '2026-09';
export const BASELINE_PERIOD = '2025-10';
/** Start of the scene 2 window: three weeks before DEMO_TODAY. */
export const RECENT_WINDOW_START = '2026-09-21';

/** The four sample courthouses (of the Court's 36), in the order every table and chart uses. */
export const COURTHOUSES = ['Stanley Mosk', 'Long Beach', 'Compton', 'Van Nuys'] as const;
export type Courthouse = (typeof COURTHOUSES)[number];

/** Approximate locations, for the county map (public addresses). */
export const COURTHOUSE_COORDS: Record<Courthouse, [number, number]> = {
  'Stanley Mosk': [-118.2445, 34.0548],
  'Long Beach': [-118.1934, 33.7681],
  Compton: [-118.2221, 33.8961],
  'Van Nuys': [-118.4477, 34.1851],
};

/** Groups under this many responses are suppressed (guardrail 2). */
export const MIN_CELL = 30;

/**
 * The three personas. Real stakeholder names (decided Oct 15); the spec's
 * fallback aliases are Kira "KPI", Stella "Strategy" and Hana "HR".
 */
export const PEOPLE = {
  // A future role (Oct 30 requirements): the persona has no name, and the
  // screens don't say whether one office, a council or a hybrid runs the program.
  cx: {
    id: 'sclac_cx',
    name: 'CX Director',
    initials: 'CX',
    role: 'Customer Experience Program',
    greeting: 'CX Director',
  },
  mina: {
    id: 'sclac_mina',
    name: 'Mina',
    initials: 'M',
    role: 'Enterprise Risk Management',
    greeting: 'Mina',
  },
  jeff: {
    id: 'sclac_jeff',
    name: 'Jeff Rinard',
    initials: 'JR',
    role: 'Chief Strategy Officer',
    greeting: 'Jeff',
  },
  nancy: {
    id: 'sclac_nancy',
    name: 'Nancy Griffin',
    initials: 'NG',
    role: 'Chief Human Resources Officer',
    greeting: 'Nancy',
  },
} as const;

/**
 * The five voices of Radiant's enterprise CX framework (CX program feedback):
 * court users, operations, digital, staff and judges, and strategy. The keys
 * are the framework's names; screens show VOICE_LABEL.
 */
export const VOICES = ['Customer', 'Process', 'Digital', 'Employee', 'Business'] as const;
export type Voice = (typeof VOICES)[number];

export const VOICE_LABEL: Record<Voice, string> = {
  Customer: 'Court users',
  Process: 'Operations',
  Digital: 'Digital',
  Employee: 'Staff and judges',
  Business: 'Strategy',
};

/**
 * A KPI's voice is the voice of its primary source. Kiosks, reminders and the
 * remote appearance platform are the Court's digital channels; the public poll,
 * the portfolio and the risk register are strategy.
 */
export const SOURCE_VOICE: Record<string, Voice> = {
  S05: 'Customer',
  S06: 'Customer',
  S16: 'Customer',
  S22: 'Customer',
  S24: 'Customer',
  S07: 'Process',
  S08: 'Process',
  S09: 'Process',
  S10: 'Process',
  S11: 'Process',
  S13: 'Process',
  S15: 'Process',
  S20: 'Process',
  S04: 'Digital',
  S14: 'Digital',
  S21: 'Digital',
  S23: 'Digital',
  S02: 'Employee',
  S12: 'Employee',
  S25: 'Employee',
  S01: 'Business',
  S17: 'Business',
  S18: 'Business',
  S19: 'Business',
};

/**
 * Where a source's data stands. "Access needed" is data that exists but is not
 * shared yet (IT controls the kiosk and the warehouse; judicial officer data
 * needs a liaison agreement).
 */
export const DATA_STATUSES = ['Exists', 'Partial', 'Access needed', 'Not collected', 'Unknown'] as const;
export type DataStatus = (typeof DATA_STATUSES)[number];

/** The plain word for each status on screen. */
export const STATUS_LABEL: Record<DataStatus, string> = {
  Exists: 'Data exists',
  Partial: 'Partial',
  'Access needed': 'Access needed',
  'Not collected': 'No source yet',
  Unknown: 'To be confirmed',
};

/** The KPI program's accountable owner; system and KPI owners sit beneath her. */
export const ACCOUNTABLE_OWNER = 'Mina, Enterprise Risk Management';
export const OWNER_TBC = 'To be confirmed';

/** Systems named by their role (confirmed in the Oct 15 feedback); others stay generic until Mina or CTS confirms. */
export const SYSTEM_ROLES = [
  { role: 'Workflow', system: 'ServiceNow', note: 'Logs feedback and tracks whether it was closed out' },
  { role: 'Reporting', system: 'Power BI', note: 'Dashboards and scheduled reports' },
] as const;
