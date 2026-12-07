/**
 * The CX Director's index measures and two security KRIs (Oct 30
 * requirements). The index measures feed the Court Experience Index; they are
 * neither KPIs nor KRIs, so they carry no band and never change Jeff's or
 * Nancy's counts.
 *
 * Latest values are the spec's table. Their history is seeded so the index
 * rules (experience.lib.ts) reproduce the spec's voice table quarter by
 * quarter: in each voice one measure is solved as what the voice's average
 * needs once every other input is known (public commentary sentiment, Service
 * Desk call wait, remote hearing wait, hard-to-fill role vacancy, portfolio
 * alignment). The solver runs once, here, so nothing on screen types a figure.
 */
import { MONTHS, QUARTERS, atLeast, noBand, path, points, quarterly, type Point } from './bands';
import { C, J, pct, type Measure } from './measures.lib1';
import { PART1_MEASURES } from './measures.part1';
import { PART2_MEASURES } from './measures.part2';
import { PART3_MEASURES } from './measures.part3';
import { PART4_MEASURES } from './measures.part4';
import { INDEX_INPUTS, VOICE_TABLE, indexValues, quarterValues, rawFromIndex, type VoiceId } from './experience.lib';

const INDEX_RULE = noBand('No target: read against its own baseline (Oct 2024 to Sep 2025 = 100)');

/** A monthly series through the given quarter-end values (Dec, Mar, Jun, Sep), with a small fixed wobble between them. */
const monthlyThrough = (q: number[], wobble: number, seed: number, decimals = 1): Point[] =>
  path(q.map((v, i): [number, number] => [i * 3 + 2, v]), wobble, seed, decimals).map((value, i) => ({ period: MONTHS[i].period, label: MONTHS[i].label, value }));

const quarterlyOf = (q: number[]): Point[] => quarterly(q);

// ─── the inputs whose history is chosen ────────────────────────────

/** The quarter-end values of every input with a chosen history. */
const CHOSEN: Record<string, { q: number[]; higher: boolean; series: Point[] }> = {};
const choose = (id: string, q: number[], higher: boolean, series: Point[]) => {
  CHOSEN[id] = { q, higher, series };
  return series;
};

const fcr = [76.2, 76.6, 76.4, 76.8, 77.1, 77.4, 77.7, 78.0];
const sameDay = [54, 56, 55, 55, 57, 58, 60, 61];
const reliability = [99.0, 99.1, 98.9, 99.0, 99.1, 99.2, 99.1, 99.2];
const complaints = [2.5, 2.6, 2.7, 2.6, 2.7, 2.8, 2.9, 3.1];
const kpisOnTarget = [13, 13, 13, 13, 13, 13, 12, 12];

const SERIES_FCR = choose('first-contact-resolution', fcr, true, quarterlyOf(fcr));
const SERIES_SAME_DAY = choose('interpreter-same-day', sameDay, false, quarterlyOf(sameDay));
const SERIES_WAYFINDING = choose('wayfinding', [70, 70, 70, 70, 70, 70, 72, 72], true, points([['2025', '2025 assessment', 70], ['2026', '2026 assessment', 72]]));
const SERIES_RELIABILITY = choose('system-reliability', reliability, true, monthlyThrough(reliability, 0.05, 41, 1));
const SERIES_WELL_BEING = choose('well-being', [74, 74, 74, 74, 74, 74, 68, 68], true, points([['2024', '2024 wave', 74], ['2026', '2026 wave', 68]]));
const SERIES_SUGGESTIONS = choose('suggestions-acted-on', [60, 60, 60, 60, 60, 60, 54, 54], true, points([['2024', '2024 wave', 60], ['2026', '2026 wave', 54]]));
const SERIES_COMPLAINTS = choose('staff-complaints', complaints, false, quarterlyOf(complaints));
const SERIES_KPIS = choose('plan-kpis-on-target', kpisOnTarget, true, monthlyThrough(kpisOnTarget, 0, 1, 0));

// ─── the solved inputs ─────────────────────────────────────────────

const EXISTING = [...PART1_MEASURES, ...PART2_MEASURES, ...PART3_MEASURES, ...PART4_MEASURES];

/** Index values of every input of a voice except `skip`, by quarter. */
function others(voice: VoiceId, skip: string): number[][] {
  return INDEX_INPUTS.filter((i) => i.collected && i.voice === voice && i.id !== skip).map((i) => {
    const m = EXISTING.find((x) => x.id === i.id);
    if (m) return indexValues(quarterValues(m.series), m.higherIsBetter);
    const c = CHOSEN[i.id];
    if (!c) throw new Error(`Index input ${i.id} has no history`);
    return indexValues(c.q, c.higher);
  });
}

/** The index the solved input needs each quarter so its voice averages to the spec's table. */
function solveIndex(voice: VoiceId, id: string): number[] {
  const rest = others(voice, id);
  const n = rest.length + 1;
  return VOICE_TABLE[voice].map((t, q) => n * t - rest.reduce((a, r) => a + r[q], 0));
}

const solved = (voice: VoiceId, id: string, higher: boolean, latest: number, decimals: number) => rawFromIndex(solveIndex(voice, id), higher, latest, decimals);

const sentimentQ = solved('court_users', 'public-sentiment', true, 62, 1);
const callWaitQ = solved('operations', 'service-desk-wait', false, 2.4, 2);
const remoteWaitQ = solved('digital', 'remote-hearing-wait', false, 14, 1);
const vacancyQ = solved('staff', 'hard-to-fill-vacancy', false, 27, 1);
const portfolioQ = solved('strategy', 'portfolio-alignment', true, 100, 1);

/** Hard-to-fill role vacancy: Court interpreters, 94 of 354 positions in September 2026. */
export const INTERPRETER_POSITIONS = { vacant: 94, authorized: 354, onStaff: 260 };

// ─── the measures ──────────────────────────────────────────────────

const index = (m: Omit<Measure, 'type' | 'rule' | 'target' | 'bands' | 'readWith' | 'breakdowns'> & Partial<Measure>): Measure => ({
  type: 'Index',
  target: 'No target; indexed to its own baseline year',
  bands: 'No band: the index reads its direction against the baseline year',
  readWith: null,
  breakdowns: 'Court-wide; an input to the Court Experience Index',
  rule: INDEX_RULE,
  ...m,
});

export const PART5_MEASURES: Measure[] = [
  index({
    id: 'public-sentiment',
    name: 'Public commentary sentiment',
    fa: 'FA2',
    calculation: 'Public reviews and social media comments about the Court rated positive or neutral, divided by all comments in the quarter',
    frequency: 'Quarterly',
    freq: 'quarterly',
    owner: 'CX program',
    area: 'CX program',
    unit: 'CX program',
    instrument: 'Public reviews and social media',
    breakdowns: 'Comment theme',
    personas: C,
    format: (v) => `${Math.round(v)}% positive or neutral`,
    series: quarterlyOf(sentimentQ),
    higherIsBetter: true,
  }),
  index({
    id: 'first-contact-resolution',
    name: 'First-contact resolution',
    fa: 'FA1',
    calculation: 'Service Desk calls resolved on the first contact divided by calls received',
    frequency: 'Quarterly',
    freq: 'quarterly',
    owner: 'CTS, IT Service Desk',
    area: 'CTS',
    unit: 'IT Service Desk',
    instrument: 'ServiceNow',
    personas: C,
    format: (v) => `${Math.round(v)}% of Service Desk calls`,
    series: SERIES_FCR,
    higherIsBetter: true,
  }),
  index({
    id: 'interpreter-same-day',
    name: 'Interpreter requests made on the hearing day',
    fa: 'FA1',
    calculation: 'Family Law interpreter requests received on the day of the hearing divided by all Family Law interpreter requests',
    frequency: 'Quarterly',
    freq: 'quarterly',
    owner: 'Operations, Language Access Services',
    area: 'Operations',
    unit: 'Language Access Services',
    instrument: 'Court Assign and request portal',
    readWith: 'interpreter-requests-filled',
    readWithWhy: 'A request made on the hearing day is harder to fill; the share is read with the fill rate.',
    personas: C,
    format: (v) => `${Math.round(v)}% of Family Law requests`,
    series: SERIES_SAME_DAY,
    higherIsBetter: false,
  }),
  index({
    id: 'service-desk-wait',
    name: 'Service Desk call wait',
    fa: 'FA1',
    calculation: 'Median minutes from a call entering the queue to an agent answering',
    frequency: 'Monthly',
    freq: 'monthly',
    owner: 'CTS, IT Service Desk',
    area: 'CTS',
    unit: 'IT Service Desk',
    instrument: 'Call distribution system',
    personas: C,
    format: (v) => `${v.toFixed(1)} minutes median`,
    series: monthlyThrough(callWaitQ, 0.08, 23, 1),
    higherIsBetter: false,
  }),
  index({
    id: 'wayfinding',
    name: 'Accessibility and wayfinding score',
    fa: 'FA1',
    calculation: 'Score out of 100 from the annual accessibility and wayfinding assessment of public areas',
    frequency: 'Annual',
    freq: 'annual',
    owner: 'Operations, Facilities',
    area: 'Operations',
    unit: 'Facilities',
    instrument: 'Accessibility and wayfinding assessment',
    personas: C,
    format: (v) => `${Math.round(v)} of 100`,
    series: SERIES_WAYFINDING,
    higherIsBetter: true,
  }),
  index({
    id: 'remote-hearing-wait',
    name: 'Remote hearing wait to admission',
    fa: 'FA5',
    calculation: 'Median minutes from a party checking in to a remote hearing to being admitted',
    frequency: 'Monthly',
    freq: 'monthly',
    owner: 'CTS',
    area: 'CTS',
    unit: 'CTS',
    instrument: 'Courtroom check-in records',
    personas: C,
    format: (v) => `${Math.round(v)} minutes median`,
    series: monthlyThrough(remoteWaitQ, 0.3, 29, 1),
    higherIsBetter: false,
  }),
  index({
    id: 'system-reliability',
    name: 'System reliability',
    fa: 'FA5',
    calculation: 'Public-facing systems available divided by scheduled hours',
    frequency: 'Monthly',
    freq: 'monthly',
    owner: 'CTS',
    area: 'CTS',
    unit: 'CTS',
    instrument: 'System monitoring',
    personas: C,
    format: (v) => `${v.toFixed(1)}% uptime`,
    series: SERIES_RELIABILITY,
    higherIsBetter: true,
  }),
  index({
    id: 'well-being',
    name: 'Well-being',
    fa: 'FA4',
    calculation: 'Favorable responses to the well-being items of the employee engagement survey',
    frequency: 'Each survey wave',
    freq: 'wave',
    owner: 'HR, Organizational Development',
    area: 'Human Resources',
    unit: 'Organizational Development',
    instrument: 'Engagement survey',
    personas: C,
    format: (v) => `${Math.round(v)}% favorable`,
    series: SERIES_WELL_BEING,
    higherIsBetter: true,
  }),
  index({
    id: 'suggestions-acted-on',
    name: 'Suggestions acted on',
    fa: 'FA4',
    calculation: 'Favorable responses to the survey item on whether suggestions from staff are acted on',
    frequency: 'Each survey wave',
    freq: 'wave',
    owner: 'HR, Organizational Development',
    area: 'Human Resources',
    unit: 'Organizational Development',
    instrument: 'Engagement survey',
    personas: C,
    format: (v) => `${Math.round(v)}% favorable`,
    series: SERIES_SUGGESTIONS,
    higherIsBetter: true,
  }),
  index({
    id: 'staff-complaints',
    name: 'Complaints about staff interactions',
    fa: 'FA4',
    calculation: 'Complaints about an interaction with Court staff per 10,000 public transactions',
    frequency: 'Quarterly',
    freq: 'quarterly',
    owner: 'HR, Performance Management',
    area: 'Human Resources',
    unit: 'Performance Management',
    instrument: 'HR case system',
    readWith: 'cs-training-coverage',
    readWithWhy: 'Complaints about staff are read with how many public-facing staff have been trained.',
    personas: C,
    format: (v) => `${v.toFixed(1)} per 10,000 transactions`,
    series: SERIES_COMPLAINTS,
    higherIsBetter: false,
  }),
  index({
    id: 'hard-to-fill-vacancy',
    name: 'Hard-to-fill role vacancy',
    fa: 'FA4',
    calculation: 'Vacant court interpreter positions divided by authorized positions; court reporters shown beside it',
    frequency: 'Monthly',
    freq: 'monthly',
    owner: 'HR, Recruitment and Staffing',
    area: 'Human Resources',
    unit: 'Recruitment and Staffing',
    instrument: 'HR system',
    readWith: 'interpreter-requests-filled',
    readWithWhy: 'Interpreter vacancies are read with how many interpreter requests are filled.',
    personas: C,
    format: (v) => `${Math.round(v)}% of interpreter positions`,
    series: monthlyThrough(vacancyQ, 0.2, 31, 1),
    higherIsBetter: false,
    latestText: `Interpreters ${INTERPRETER_POSITIONS.vacant} of ${INTERPRETER_POSITIONS.authorized} positions (27%); court reporters 23%`,
  }),
  index({
    id: 'plan-kpis-on-target',
    name: 'Strategic Plan KPIs on target',
    fa: 'FA5',
    calculation: "KPIs on target on Jeff's scorecard divided by the 22 Strategic Plan KPIs",
    frequency: 'Monthly',
    freq: 'monthly',
    owner: 'Strategy office (OCSI)',
    area: 'Strategy office (OCSI)',
    unit: 'Strategy office (OCSI)',
    instrument: 'Ask AI scorecard',
    personas: C,
    format: (v) => `${Math.round(v)} of 22`,
    series: SERIES_KPIS,
    higherIsBetter: true,
  }),
  index({
    id: 'portfolio-alignment',
    name: 'Portfolio alignment',
    fa: 'FA5',
    calculation: 'EPMO projects mapped to a Strategic Plan goal divided by all projects in the portfolio',
    frequency: 'Quarterly',
    freq: 'quarterly',
    owner: 'EPMO',
    area: 'EPMO',
    unit: 'EPMO',
    instrument: 'EPMO project portfolio',
    personas: C,
    format: (v) => `${Math.round(v)}% of projects mapped`,
    series: quarterlyOf(portfolioQ),
    higherIsBetter: true,
    latestText: '100% of 114 projects mapped to a Strategic Plan goal',
  }),
  // ── two security KRIs (Oct 30 review, fix 5): Court-wide bands only ──
  {
    id: 'security-compliance',
    name: 'Courthouse Security Compliance',
    fa: 'FA2',
    type: 'KRI',
    calculation: 'Required courthouse security checks met divided by checks scheduled',
    target: 'Office of Public Safety bands',
    bands: 'Green 90% or more; Yellow 85% to 89%; Red below 85%',
    frequency: 'Monthly',
    freq: 'monthly',
    owner: 'Office of Public Safety',
    area: 'Office of Public Safety',
    unit: 'Office of Public Safety',
    instrument: 'Courthouse security compliance checks (Office of Public Safety)',
    readWith: 'security-staffing',
    readWithWhy: 'Compliance is read with staffing: checks are met only where posts are staffed.',
    breakdowns: 'Court-wide only; no courthouse or post detail',
    personas: J,
    format: pct(0),
    series: monthlyThrough([93, 92, 94, 93, 92, 93, 94, 94], 0.6, 37, 0),
    rule: atLeast(90, 85, pct(0)),
    higherIsBetter: true,
    courtWideOnly: true,
  },
  {
    id: 'emergency-preparedness',
    name: 'Emergency Preparedness',
    fa: 'FA2',
    type: 'KRI',
    calculation: 'Courthouses with a current emergency plan and a drill in the last 12 months divided by all courthouses',
    target: 'Office of Public Safety bands',
    bands: 'Green 90% or more; Yellow 80% to 89%; Red below 80%',
    frequency: 'Quarterly',
    freq: 'quarterly',
    owner: 'Office of Public Safety',
    area: 'Office of Public Safety',
    unit: 'Office of Public Safety',
    instrument: 'Emergency plan and drill records (Office of Public Safety)',
    readWith: 'security-compliance',
    readWithWhy: 'Preparedness is read with day-to-day security compliance.',
    breakdowns: 'Court-wide only',
    personas: J,
    format: pct(0),
    series: quarterly([86, 89, 89, 92, 92, 89, 92, 92]),
    rule: atLeast(90, 80, pct(0)),
    higherIsBetter: true,
    courtWideOnly: true,
  },
];

/** For tests: the quarter-end values the solver produced. */
export const SOLVED = { sentimentQ, callWaitQ, remoteWaitQ, vacancyQ, portfolioQ, quarters: QUARTERS.map((q) => q.label) };
