/** Declarations split out of measures.ts to keep it under 400 lines; behaviour unchanged. */
import { type Freq, type Point, type Rule, baselineOf, yearAgo } from './bands';

/** The three Ask AI views: the CX Director (Oct 30 requirements), Nancy and Jeff. */
export type PersonaKey = 'cx' | 'jeff' | 'nancy';

/** The two views with a SET presentation, a KRI panel and a note for Mina. */
export type DeckPersona = Exclude<PersonaKey, 'cx'>;

/** Each view's flow-key prefix. */
export const PREFIX: Record<PersonaKey, string> = { cx: 'kc_', jeff: 'kj_', nancy: 'kn_' };

/** Persona id → view key. */
export const PERSONA_ID: Record<PersonaKey, string> = { cx: 'sclac_cx', jeff: 'sclac_jeff', nancy: 'sclac_nancy' };

export type FocusAreaId = 'FA1' | 'FA2' | 'FA3' | 'FA4' | 'FA5';

/**
 * The Court's Strategic Plan goals, with the Court's numbering. The ids keep
 * their FA codes internally (URLs, data); every screen says "Goal 1 · …", the
 * same vocabulary as the Strategy and Transformation tracker (Oct 23 feedback:
 * one plan, one vocabulary).
 */
export const FOCUS_AREAS: Array<{ id: FocusAreaId; name: string }> = [
  { id: 'FA1', name: 'Accessibility & Court User Experience' },
  { id: 'FA2', name: 'Public Trust in the Court' },
  { id: 'FA3', name: 'Streamline Case Resolution & Operations' },
  { id: 'FA4', name: 'Workforce & Judicial Bench' },
  { id: 'FA5', name: 'Innovative, Agile & Forward-Looking Court' },
];

export const goalNumber = (id: FocusAreaId) => id.slice(2);

export const faLabel = (id: FocusAreaId) => `Goal ${goalNumber(id)} · ${FOCUS_AREAS.find((f) => f.id === id)?.name}`;

/**
 * Documented threats toward judicial officers, Court-wide, by year. One table
 * feeds the KRI's breakdown and every sentence about it, so a year and a
 * month are never compared (Oct 23 feedback): 2025 and 2026 are both said as
 * a monthly average.
 */
export const JUDICIAL_THREATS = {
  byYear: [['2023', 88], ['2024', 181], ['2025', 138]] as Array<[string, number]>,
  ytd: { label: '2026, January to July', count: 64, months: 7 },
};

/** Nancy's scorecard groups, in the order the requirements list them. */
export const HR_PROGRAMS = [
  'Organizational Development',
  'Recruitment and Staffing',
  'Learning and Development',
  'Performance Management',
  'Workplace Wellness',
  'Workforce Development',
  'Labor Relations',
  'Attendance',
] as const;

export type HrProgram = (typeof HR_PROGRAMS)[number];

// ─── formats ───────────────────────────────────────────────────────
export const pct = (d = 0) => (v: number) => `${v.toFixed(d)}%`;

export const days = (v: number) => `${Math.round(v)} days`;

export const mins = (v: number) => `${Math.round(v)} minutes`;

export const num = (v: number) => Math.round(v).toLocaleString('en-US');

export const pts = (v: number) => `${v.toFixed(1)} points`;

/** What each scope of the scorecard filter can show for a measure. */
export interface Scopes {
  division?: boolean;
  site?: boolean;
}

export interface Measure {
  id: string;
  name: string;
  fa: FocusAreaId;
  /**
   * KPIs and KRIs are Jeff's and Nancy's. An index measure is an input to the
   * Court Experience Index that is neither (Oct 30 requirements): it has no
   * band, and it never counts toward a KPI or KRI total.
   */
  type: 'KPI' | 'KRI' | 'Index';
  calculation: string;
  target: string;
  bands: string;
  frequency: string;
  freq: Freq;
  /** The table's Owner column, then split into area and unit for the registry. */
  owner: string;
  area: string;
  unit: string;
  /** Where the number comes from, in plain words. */
  instrument: string;
  /** The measure (or context figure) it is read with, by id, or null for "None". */
  readWith: string | null;
  /** One line on why the two are read together. */
  readWithWhy?: string;
  breakdowns: string;
  personas: PersonaKey[];
  program?: HrProgram;
  format: (v: number) => string;
  series: Point[];
  rule: Rule;
  /** Higher values are better (drives "up"/"down" wording). */
  higherIsBetter: boolean;
  scopes?: Scopes;
  /** Shown Court-wide only (security, labor-sensitive, small-group rules). */
  courtWideOnly?: boolean;
  /** Labor-sensitive: shown as a trend, never as a proposed change. */
  trendOnly?: boolean;
  /** Overrides for the latest value and period on cards. */
  latestText?: string;
  periodText?: string;
  /** Reported per case type (clearance, time to disposition, cost per case). */
  caseTypes?: boolean;
  /** What the trend line plots, when that is narrower than the measure (one case type). */
  trendLabel?: string;
  /**
   * The division whose case type is the measure's headline row (Time to
   * Disposition: Division Two, Family Law). Its pair and its district table
   * read the same case type, so a Family Law number is never read beside a
   * civil one (Oct 30 review, fix 14).
   */
  headlineDivision?: 'D1' | 'D2' | 'D3' | 'D4' | 'D5' | 'D6';
  /** The comparison period in words, when "a year earlier" is not the series label (a fiscal-year-to-date share). */
  vsLabel?: string;
}

export const J: PersonaKey[] = ['jeff'];

export const N: PersonaKey[] = ['nancy'];

export const JN: PersonaKey[] = ['jeff', 'nancy'];

export const C: PersonaKey[] = ['cx'];

export const CJ: PersonaKey[] = ['cx', 'jeff'];

export const CN: PersonaKey[] = ['cx', 'nancy'];

export const CJN: PersonaKey[] = ['cx', 'jeff', 'nancy'];

/** Upskilling is a fiscal-year-to-date share: held to the same point last year plus 5. */
export const fyToDate: Rule = (s, i) => {
  const prior = yearAgo(s, i);
  if (prior == null) return { band: null, target: null, targetText: 'Baseline year' };
  const t = prior + 5;
  const v = s[i].value;
  return { band: v >= t - 1e-9 ? 'green' : v >= t - 5 - 1e-9 ? 'yellow' : 'red', target: t, targetText: `Target ${t.toFixed(0)}% (same point last year +5)` };
};

/** Students reached: 10% more than the prior year; yellow up to 10% below that. */
export const tenPctMore: Rule = (s, i) => {
  if (i === 0) return { band: null, target: null, targetText: '10% more than prior year' };
  const t = s[i - 1].value * 1.1;
  const v = s[i].value;
  return { band: v >= t - 0.5 ? 'green' : v >= t * 0.9 ? 'yellow' : 'red', target: t, targetText: `Target ${num(t)}` };
};

/** Virtual hearings: at or above baseline; yellow up to 5 points below. */
export const atOrAboveBaseline: Rule = (s, i) => {
  const base = baselineOf(s);
  if (i < 12) return { band: null, target: base, targetText: 'Baseline year' };
  const v = s[i].value;
  return { band: v >= base - 1e-9 ? 'green' : v >= base - 5 ? 'yellow' : 'red', target: base, targetText: `Baseline ${base.toFixed(1)}%` };
};

/** Satisfaction gap: 5 points or less green; 5 to 10 yellow. */
export const gapRule: Rule = (s, i) => {
  const v = s[i].value;
  return { band: v <= 5 ? 'green' : v <= 10 ? 'yellow' : 'red', target: 5, targetText: 'Gap of 5 points or less' };
};

/** Languages: no net loss on a year ago. */
export const noNetLoss: Rule = (s, i) => {
  const prior = yearAgo(s, i);
  if (prior == null) return { band: null, target: null, targetText: 'No net loss year over year' };
  const lost = Math.max(0, prior - s[i].value);
  return { band: lost === 0 ? 'green' : lost === 1 ? 'yellow' : 'red', target: prior, targetText: 'No net loss year over year' };
};

/** Community engagement: an event every quarter and every district each year. */
export const COMMUNITY_EVENTS = [20, 22, 18, 21, 23, 22, 24, 21, 19, 22, 23, 23, 24, 22, 25, 26, 21, 23, 24, 25, 23, 22, 24, 25];

export const DISTRICTS_REACHED = 12;

export const bothMet: Rule = () => ({
  band: DISTRICTS_REACHED === 12 ? 'green' : 'yellow',
  target: null,
  targetText: '1 event a quarter; every district each year',
});

/** Technology delivery: 90% or more; below it shows an explanation of variance, in watch. */
export const onTime90: Rule = (s, i) => {
  const v = s[i].value;
  return v >= 90
    ? { band: 'green', target: 90, targetText: 'Target 90% or more' }
    : { band: 'yellow', target: 90, targetText: 'Target 90% or more', note: 'Below 90%: explanation of variance attached' };
};

/** Training effect: complaints on the course theme fell after rollout. */
export const declineAfter: Rule = (s, i) => {
  const v = s[i].value;
  return { band: v < -0.5 ? 'green' : v <= 0.5 ? 'yellow' : 'red', target: 0, targetText: 'A decline after each targeted course' };
};
