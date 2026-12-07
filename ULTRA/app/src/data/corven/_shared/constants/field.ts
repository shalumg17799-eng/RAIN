/**
 * Corven figures: the field: Dana Whitfield's crew, Marcus Bell's overdue module and the lockout course he takes.
 * Imported through `../constants`, never directly. Illustrative, like every figure here.
 */

import { DEMO_TODAY } from './rollout';

// ─── Dana's crew ───────────────────────────────────────────────────────────
export const DANA = {
  district: 'Permian District',
  yard: 'Midland yard',
  promoted: 'March 2026',
  previousSpan: 6,
  crewSize: 14,
  toolboxTalk: 'Tuesday, June 16 · 6:30 AM safety meeting · Midland yard',
} as const;

export type Pc9Status = 'Unrated' | 'Overdue' | 'Proficient';

export const CREW: ReadonlyArray<{
  name: string;
  unit: string;
  pc9: Pc9Status;
  due?: string;
  certExpires: string;
  nearMiss?: string;
}> = [
  { name: 'Marcus Bell', unit: 'PP-417', pc9: 'Unrated', due: 'June 22', certExpires: 'August 12', nearMiss: 'HSE-NM-2026-0512' },
  { name: 'Ruben Ortega', unit: 'PP-409', pc9: 'Overdue', due: 'June 22', certExpires: 'September 3', nearMiss: 'HSE-NM-2026-0414' },
  { name: 'Kayla Simmons', unit: 'PP-421', pc9: 'Unrated', due: 'June 22', certExpires: 'March 2027' },
  { name: 'Tomás Reyes', unit: 'PP-412', pc9: 'Overdue', due: 'June 22', certExpires: 'July 28' },
  { name: 'Jared Pruitt', unit: 'PP-417', pc9: 'Unrated', due: 'June 22', certExpires: 'January 2027' },
  { name: 'Alicia Moreno', unit: 'PP-409', pc9: 'Proficient', certExpires: 'November 2026' },
  { name: 'Devon Hart', unit: 'PP-412', pc9: 'Proficient', certExpires: 'August 30' },
  { name: 'Luis Castañeda', unit: 'PP-421', pc9: 'Proficient', certExpires: 'April 2027' },
  { name: 'Brandon Kowalski', unit: 'PP-409', pc9: 'Proficient', certExpires: 'December 2026' },
  { name: 'Shay Nguyen', unit: 'PP-417', pc9: 'Proficient', certExpires: 'October 2026' },
  { name: 'Cody Whitaker', unit: 'PP-412', pc9: 'Proficient', certExpires: 'February 2027' },
  { name: 'Erin Blake', unit: 'PP-421', pc9: 'Proficient', certExpires: 'May 2027' },
  { name: 'Hector Villarreal', unit: 'PP-409', pc9: 'Proficient', certExpires: 'January 2027' },
  { name: 'Nate Dunlap', unit: 'PP-412', pc9: 'Proficient', certExpires: 'June 2027' },
];

export function crewGap() {
  return CREW.filter((c) => c.pc9 !== 'Proficient');
}

export const CREW_NEAR_MISSES = [
  {
    id: 'HSE-NM-2026-0414',
    date: 'April 14',
    who: 'Ruben Ortega',
    unit: 'PP-409',
    what: 'Control power isolated before the accumulator was bled. Valve actuator moved during tagout.',
  },
  {
    id: 'HSE-NM-2026-0512',
    date: 'May 12',
    who: 'Marcus Bell',
    unit: 'PP-417',
    what: 'Control power isolated before the accumulator was bled. Residual pressure found at try-out.',
  },
] as const;

// ─── Marcus ────────────────────────────────────────────────────────────────
export const MARCUS = {
  region: 'Permian Basin',
  yard: 'Midland yard',
  unit: 'PP-417',
  tenureYears: 3,
  certExpires: 'August 12',
  certDaysLeft: 58,
  nearMissId: 'HSE-NM-2026-0512',
  nearMissDate: 'May 12',
  pc9Jobs: 17,
  pc9Reworked: 3,
  crewReworkOneIn: 11,
} as const;

export const MARCUS_OVERDUE = [
  {
    title: 'PC-9 Introduction, vendor e-learning',
    minutes: 48,
    dueSince: 'April 30',
    due: '2026-04-30',
    status: 'Superseded. Cleared when you pass the new PC-9 module',
  },
  {
    title: 'Hand and Finger Injury Prevention refresher',
    minutes: 20,
    dueSince: 'May 31',
    due: '2026-05-31',
    status: 'Still due',
  },
] as const;

/** Whole days from the pinned demo date to an ISO date. Negative = in the past. */
export function daysFromToday(iso: string): number {
  return Math.round((Date.parse(`${iso}T00:00:00Z`) - Date.parse(`${DEMO_TODAY}T00:00:00Z`)) / 86_400_000);
}

/** The PC-9 module's assignment: wave 1, so it is due with the rest of the Permian. */
export const MODULE_DUE = { iso: '2026-06-22', label: 'June 22' } as const;

/** His cert expiry as a date the dashboard can count down to. */
export const MARCUS_CERT_EXPIRES_ISO = '2026-08-12';

/** The six lessons of Marcus's module. Minutes must total MODULE_MINUTES. */
export const MODULE_LESSONS = [
  { title: 'The step that matters', minutes: 1.5, note: 'Starts from your May 12 near-miss', source: 'HSE-NM-2026-0512 · CES-HSE-STD-009 §3.1' },
  { title: 'Your unit: PP-417 panel tour', minutes: 2, note: 'The Midland yard PC-9, isolation points marked', source: 'PC-9-OM-07 §7.2 · unit PP-417 photo set' },
  { title: 'Bleed the accumulator before control power', minutes: 2.5, note: 'The step that was reversed', source: 'CES-PP-SOP-114 step 4 · PC-9-OM-07 §7.4' },
  { title: 'The full 8-step lockout', minutes: 3, note: 'From the SOP, in order', source: 'CES-PP-SOP-114 steps 1–8' },
  { title: 'Tag, then try-out', minutes: 1.5, note: 'Prove zero energy before you touch it', source: 'CES-PP-SOP-114 steps 7–8 · CES-HSE-STD-009 §5' },
  { title: 'Knowledge check', minutes: 1.5, note: '3 questions', source: 'Generated from lessons 1–5' },
] as const;

/** 1-based: the lesson rev D regenerates (and the check question it updates). */
export const REV_D_LESSON = 3;
export const REV_D_QUESTION = 2;

export const MODULE_MINUTES = 12;

/** What the generator skipped because Marcus is already rated on it. */
export const MODULE_SKIPPED = [
  { title: 'General lockout/tagout principles', minutes: 20, basis: 'Rated Proficient, 2025' },
  { title: 'Pressure-pump fundamentals', minutes: 16, basis: 'Rated Proficient, 2024' },
] as const;

/** The vendor course the generated module replaces. */
export const VENDOR_COURSE_MINUTES = 48;

/** Marcus sees the module AFTER rev D landed, so his step 4 carries the PG-3 check. */
export const LOCKOUT_STEPS = [
  'Notify the crew and the treater that the unit is coming down',
  'Stop the pump from the PC-9 console and confirm zero rate',
  'Close and lock the suction and discharge valves',
  'Bleed the high-rate accumulator to zero and confirm 0 psi on gauge PG-3',
  'Isolate control power at the PC-9 cabinet disconnect',
  'Isolate the engine',
  'Apply your personal lock and tag at every isolation point',
  'Try-out: attempt a start from the console and confirm no response',
] as const;

/** 1-based: the step Marcus did out of order (he did step 5 before it). */
export const MARCUS_MISSED_STEP = 4;

export const KNOWLEDGE_CHECK = [
  {
    q: 'You have stopped the pump and closed both valves. What comes next on the PC-9?',
    options: ['Isolate control power at the cabinet', 'Bleed the high-rate accumulator to zero', 'Apply your lock and tag'],
    answer: 1,
    why: 'With control power off the PC-9 cannot vent the accumulator, so stored pressure stays on the valve actuators.',
  },
  {
    q: 'Where do you confirm the accumulator is at zero on PP-417?',
    options: ['The console rate display', 'Gauge PG-3 on the accumulator skid', 'The engine tachometer'],
    answer: 1,
    why: 'PG-3 reads accumulator pressure directly. The console shows pump rate, not stored energy.',
  },
  {
    q: 'Try-out fails: the console still responds. What do you do?',
    options: ['Stop, keep everyone clear and re-check each isolation point', 'Pull the tag and restart the sequence', 'Carry on, the valves are closed'],
    answer: 0,
    why: 'A console response means energy is still present somewhere. Nobody works on the unit until try-out is clean.',
  },
] as const;

/**
 * Lockout is a critical task under the Hazardous Energy Control Standard, so
 * the pass mark is every question, with as many attempts as it takes.
 */
export const PASS_MARK = { correct: 3, of: 3, retries: 'unlimited' } as const;

/** Dana's field verification: the step that rates him, not the quiz. */
export const FIELD_VERIFICATION = {
  when: 'Tuesday 6:30 AM',
  short: 'Tue 6:30 AM',
  steps: '4 and 5',
} as const;

export const CERT_RENEWAL = {
  standardMinutes: 120,
  tailoredMinutes: 36,
  creditedNote: 'Three topics are credited from your PC-9 module, so you are not taught them twice.',
  lessons: [
    { title: 'Pressure ratings and working limits', minutes: 9, date: 'June 29' },
    { title: 'Iron inspection and certification tags', minutes: 9, date: 'July 6' },
    { title: 'Line-of-fire and exclusion zones', minutes: 9, date: 'July 13' },
    { title: 'Emergency depressurisation', minutes: 9, date: 'July 20' },
  ],
  practical: 'July 24 · field evaluation with Dana Whitfield',
  practicalDate: 'July 24',
  daysBeforeExpiry: 19,
} as const;
