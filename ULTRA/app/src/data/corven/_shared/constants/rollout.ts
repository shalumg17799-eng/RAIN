/**
 * Corven figures: The PC-9 rollout itself: the demo clock, the company, the fleet by region, the generated courses, the waves, the Q3 certification cliff and the SOP rev D change.
 * Imported through `../constants`, never directly. Illustrative, like every figure here.
 */

// ─── The demo clock ────────────────────────────────────────────────────────
// Pinned so "58 days", "Q3" and "last month" stay true whenever it is shown.
// Marcus's cert (Aug 12) then lands inside the Q3 cliff, which is the point.
export const DEMO_TODAY = '2026-06-15';
export const DEMO_TODAY_LABEL = 'Monday, June 15, 2026';
/** The same day as receipts print it. */
export const DEMO_TODAY_DATE = 'June 15, 2026';
/** The same day as Marcus's lock screen shows it. */
export const DEMO_TODAY_PHONE = 'Monday, June 15';
/** The time on Marcus's phone when he opens the module, the afternoon after publication and rev D. */
export const MARCUS_PHONE_TIME = '2:10';

export const COMPANY = {
  name: 'Corven Energy Services',
  shortName: 'Corven',
  employees: 16_000,
  hq: 'Houston, Texas',
} as const;

// ─── The trigger: PC-9 rollout ─────────────────────────────────────────────
export const PC9 = {
  name: 'PC-9 pressure-pump control system',
  shortName: 'PC-9',
  rolloutStart: '2026-02-02',
  rolloutStartLabel: 'February 2',
  weeksSinceRollout: 19,
} as const;

export const SOP = {
  id: 'CES-PP-SOP-114',
  title: 'PC-9 Lockout/Tagout — Pressure-Pumping Units',
  currentRev: 'C',
  nextRev: 'D',
} as const;

/** The other two documents the PC-9 training is generated from. */
export const PC9_SOURCE_DOCS = [
  { id: SOP.id, title: `${SOP.title}, rev ${SOP.currentRev}` },
  { id: 'PC-9-OM-07', title: 'PC-9 Operator Manual, chapter 7 — Isolation and stored energy' },
  { id: 'CES-HSE-STD-009', title: 'Corven Hazardous Energy Control Standard' },
] as const;

/**
 * PC-9 fleet by region. `gap` = technicians who are unrated or overdue on the
 * PC-9; coverage is derived, never stored.
 */
export const REGIONS = [
  { id: 'permian', name: 'Permian Basin', techs: 168, gap: 71, nearMisses: 4, wave: 1 },
  { id: 'bakken', name: 'Bakken', techs: 96, gap: 44, nearMisses: 3, wave: 1 },
  { id: 'eagle_ford', name: 'Eagle Ford', techs: 104, gap: 38, nearMisses: 2, wave: 2 },
  { id: 'haynesville', name: 'Haynesville', techs: 82, gap: 27, nearMisses: 1, wave: 2 },
  { id: 'dj_basin', name: 'DJ Basin', techs: 74, gap: 19, nearMisses: 1, wave: 2 },
  { id: 'gulf_coast', name: 'Gulf Coast', techs: 88, gap: 15, nearMisses: 0, wave: 2 },
] as const;

export type Region = (typeof REGIONS)[number];

/** Share of a region's PC-9 technicians who are trained, as a whole percent. */
export function coveragePct(r: { techs: number; gap: number }): number {
  return Math.round(((r.techs - r.gap) / r.techs) * 100);
}

export function pc9Totals() {
  const techs = REGIONS.reduce((s, r) => s + r.techs, 0);
  const gap = REGIONS.reduce((s, r) => s + r.gap, 0);
  const nearMisses = REGIONS.reduce((s, r) => s + r.nearMisses, 0);
  return { techs, gap, trained: techs - gap, nearMisses, coverage: coveragePct({ techs, gap }) };
}

/** The two lowest-coverage regions and the near-misses they hold. */
export function lowestCoverageRegions(n = 2) {
  const sorted = [...REGIONS].sort((a, b) => coveragePct(a) - coveragePct(b)).slice(0, n);
  return { regions: sorted, nearMisses: sorted.reduce((s, r) => s + r.nearMisses, 0) };
}

/** Rework on PC-9 jobs vs the legacy control units, company-wide since rollout. */
export const REWORK = { pc9Pct: 11.4, legacyPct: 6.2 } as const;

// ─── Elena: the generated PC-9 training, by role ───────────────────────────
export const PC9_VARIANTS = [
  {
    id: 'tech',
    role: 'Field Service Technician',
    format: 'Mobile module',
    minutes: 12,
    detail: 'Lockout/tagout on the technician’s own unit, with a 3-question knowledge check',
    audience: 214,
  },
  {
    id: 'supervisor',
    role: 'Crew Supervisor',
    format: 'Coaching guide + micro-course',
    minutes: 7,
    detail: 'One-page toolbox talk and a 7-minute course on verifying the lockout in others',
    audience: 31,
  },
  {
    id: 'maintenance',
    role: 'Maintenance Technician',
    format: 'Module',
    minutes: 15,
    detail: 'PC-9 fault codes and lockout for maintenance access',
    audience: 44,
  },
] as const;

export const PC9_GENERATION = {
  minutes: 4,
  legacyWeeks: '4 to 6 weeks',
} as const;

export function pc9AssignmentTotal(): number {
  return PC9_VARIANTS.reduce((s, v) => s + v.audience, 0);
}

/** Deployment waves: lowest coverage first. */
export const WAVES = [
  { wave: 1, label: 'Wave 1 · Permian and Bakken', due: 'June 22' },
  { wave: 2, label: 'Wave 2 · the other four regions', due: 'June 29' },
] as const;

export function waveTechs(wave: 1 | 2): number {
  return REGIONS.filter((r) => r.wave === wave).reduce((s, r) => s + r.gap, 0);
}

/** Coverage if every assignment is completed on schedule. */
export function projectedCoverageAfterWave(wave: 1 | 2): number {
  const { techs, trained } = pc9Totals();
  const added = wave === 1 ? waveTechs(1) : waveTechs(1) + waveTechs(2);
  return Math.round(((trained + added) / techs) * 100);
}

// ─── The Q3 certification cliff ────────────────────────────────────────────
export const CERT = {
  name: 'High-Pressure Equipment Safety',
  validityYears: 3,
  originNote: 'Most holders were certified in the same 2023 push, and the cert is valid for three years.',
  window: 'July 1 – September 30',
} as const;

export const CERT_CLIFF = [
  { month: 'July', count: 121 },
  { month: 'August', count: 187 },
  { month: 'September', count: 130 },
] as const;

export function certCliffTotal(): number {
  return CERT_CLIFF.reduce((s, m) => s + m.count, 0);
}

/** Technicians who are BOTH in the PC-9 gap and in the cert cliff. */
export const CLIFF_AND_GAP_OVERLAP = 96;

/** Renewal lands this many days before each person's expiry. */
export const RENEWAL_LEAD_DAYS = 14;

// ─── The update loop: SOP rev C → rev D ────────────────────────────────────
export const SOP_CHANGE = {
  issued: 'Today, 9:12 AM',
  /** When the regenerated module (version 1.1) replaced 1.0. */
  regeneratedAt: '9:17 AM',
  issuedBy: 'Pressure-Pumping Engineering',
  step: 4,
  before:
    'Bleed the high-rate accumulator to zero before isolating control power.',
  after:
    'Bleed the high-rate accumulator to zero and confirm 0 psi on gauge PG-3 before isolating control power. Units with the high-rate accumulator package only.',
  reason: 'Issued after the Bakken near-miss review found a gauge-less bleed-down left residual pressure.',
  /** Completed rev C training and run units with the high-rate accumulator package. */
  reflagged: 142,
  /** Completed rev C training, no accumulator package: nothing changes for them. */
  noAction: 256,
  deltaMinutes: 3,
  regenerateSeconds: 90,
  supervisorsNotified: 11,
  reflagDue: 'June 22',
  lessonsChanged: 1,
  lessonsTotal: 6,
} as const;

export function untouchedByRevD(): number {
  return COMPANY.employees - pc9Totals().techs;
}
