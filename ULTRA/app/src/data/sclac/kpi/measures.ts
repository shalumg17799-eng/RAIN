/**
 * Ask AI: the measures registry (Oct 18 requirements, "Jeff's measures"
 * and "Nancy's measures").
 *
 * 44 measures: Jeff's 32 (22 KPIs, 10 KRIs) and Nancy's 21 (15 KPIs, 6 KRIs),
 * nine of them shared (vacancy, upskilling, diversity and the six workforce
 * KRIs). A shared measure is one entry here, so both views show one value.
 * Calculation, target, bands, frequency, owner, "Read with" and breakdowns are
 * the tables' own words. Each series ends on the requirements' starting value
 * and carries its 24-month pattern; nothing else on screen types a figure.
 */
import { MEASURES } from './measures.lib2';
import { COMMUNITY_EVENTS, DISTRICTS_REACHED } from './measures.lib1';
import type { Measure, PersonaKey } from './measures.lib1';
export { FOCUS_AREAS, goalNumber, faLabel, JUDICIAL_THREATS, HR_PROGRAMS, pct, days, mins, num, pts } from './measures.lib1';
export type { PersonaKey, DeckPersona, FocusAreaId, HrProgram, Scopes, Measure } from './measures.lib1';
export { PREFIX, PERSONA_ID } from './measures.lib1';
export { MEASURES } from './measures.lib2';

/** Engagement and supervisor benchmarks (government benchmark, per wave). */
export const SURVEY_WAVES = [
  { wave: '2024', responses: 2424, participation: 52.3 },
  { wave: '2026', responses: 2215, participation: 49.6 },
];
export const BENCHMARK: Record<string, Record<string, number>> = {
  engagement: { '2024': 83.7, '2026': 83.7 },
  'supervisor-coaching': { '2024': 70.7, '2026': 80.9 },
};

// ─── lookups ───────────────────────────────────────────────────────

const BY_ID = new Map(MEASURES.map((m) => [m.id, m]));
export const measure = (id: string) => {
  const m = BY_ID.get(id);
  if (!m) throw new Error(`Unknown SCLAC measure: ${id}`);
  return m;
};
/** "Human Resources, Recruitment and Staffing"; just "Human Resources" when area and unit are the same. */
export const ownerName = (m: Measure) => (m.area === m.unit ? m.area : `${m.area}, ${m.unit}`);
export const isMeasure = (id: string | null | undefined) => !!id && BY_ID.has(id);
export const measuresFor = (p: PersonaKey) => MEASURES.filter((m) => m.personas.includes(p));
export const kpisFor = (p: PersonaKey) => measuresFor(p).filter((m) => m.type === 'KPI');
export const krisFor = (p: PersonaKey) => measuresFor(p).filter((m) => m.type === 'KRI');

/** Nancy's six SET submissions, in the order she briefs them. */
export const NANCY_SUBMISSIONS = ['engagement', 'requisition-referral', 'work-location-risk', 'students-outreach', 'attendance-compliance', 'meet-confer'];
/** Nancy's measure order: submissions, then vacancy, upskilling, diversity, then the HR measures. */
export const NANCY_ORDER = [
  ...NANCY_SUBMISSIONS,
  'vacancy-rate',
  'upskilling',
  'workforce-diversity',
  'supervisor-coaching',
  'span-of-control',
  'cs-training-coverage',
  'training-effect',
  'er-early-resolution',
  'investigation-time',
];

export const COMMUNITY = { monthlyEvents: COMMUNITY_EVENTS, districtsReached: DISTRICTS_REACHED };
