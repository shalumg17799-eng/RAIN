/**
 * SCLAC selectors — every figure the demo shows, computed from the workbook seed.
 *
 * Components and scripted answers both read through these functions, and
 * `sclac.seed.test.ts` asserts the scripted text against them, so a number on a
 * card and the same number in the AI's sentence cannot drift apart. This is also
 * the swap point for a live feed later: replace the JSON imports, keep the API.
 *
 * Roll-ups follow the workbook's Demo_Scorecard tab exactly: the sample-wide
 * value is the plain average of the four sample courthouses for a month. Screens
 * never call it "court-wide": the Court has 36 courthouses.
 */

import kpiDictionaryJson from './seed/kpiDictionary.json';
import sourcesJson from './seed/sources.json';
import kpiValuesJson from './seed/kpiValues.json';
import feedbackJson from './seed/feedback.json';
import strategicPlanJson from './seed/strategicPlan.json';
import { BASELINE_PERIOD, COURTHOUSES, DATA_STATUSES, LATEST_PERIOD, MIN_CELL, RECENT_WINDOW_START, SOURCE_VOICE, type Courthouse, type DataStatus, type Voice } from './constants';
import type { KpiDef, Source, KpiValue } from './selectors.lib';
export type { KpiDef, Source, KpiValue } from './selectors.lib';

export interface FeedbackSignal {
  signalId: number;
  sourceId: string;
  channel: string;
  receivedAt: string;
  courthouse: Courthouse;
  caseArea: string;
  language: string;
  theme: string;
  sentiment: 'Negative' | 'Neutral' | 'Positive' | string;
  text: string;
  loopStatus: 'New' | 'Reviewed' | 'Assigned' | 'Closed';
  flag: string;
}

export interface FocusArea {
  id: string;
  name: string;
  description: string;
  kpisPrimary: number;
  kpisSecondary: number;
  mvpKpis: number;
}

export const KPIS = kpiDictionaryJson as KpiDef[];
export const SOURCES = sourcesJson as Source[];
export const KPI_VALUES = kpiValuesJson as KpiValue[];
export const FEEDBACK = feedbackJson as FeedbackSignal[];
export const FOCUS_AREAS = strategicPlanJson.focusAreas as FocusArea[];
export const CORE_VALUES = strategicPlanJson.coreValues as Array<{ name: string; description: string; kpis: number }>;

// ─── dictionary and registry ────────────────────────────────────────

export const kpi = (kpiId: string): KpiDef => {
  const k = KPIS.find((x) => x.kpiId === kpiId);
  if (!k) throw new Error(`Unknown KPI ${kpiId}`);
  return k;
};

export const source = (sourceId: string): Source => {
  const s = SOURCES.find((x) => x.sourceId === sourceId);
  if (!s) throw new Error(`Unknown source ${sourceId}`);
  return s;
};

export const focusArea = (id: string): FocusArea => FOCUS_AREAS.find((f) => f.id === id) as FocusArea;

/** Short focus-area names for chips and column headers. */
export const FOCUS_AREA_SHORT: Record<string, string> = {
  FA1: 'Accessibility and User Experience',
  FA2: 'Public Trust and Confidence',
  FA3: 'Case Resolution and Modern Operations',
  FA4: 'Innovation and Agility',
  FA5: 'Future-Ready Judiciary and Workforce',
};

/** A KPI's listening voice: the voice of its primary source. */
export const voiceOf = (kpiId: string): Voice => SOURCE_VOICE[kpi(kpiId).sourceId] ?? 'Business';

/** The 12 first-scorecard (MVP) KPIs, in dictionary order. */
export const MVP_KPIS = KPIS.filter((k) => k.tier === 'MVP');

/** KPIs that have monthly values in the seed. */
export const SEEDED_KPI_IDS = [...new Set(KPI_VALUES.map((v) => v.kpiId))];
export const isSeeded = (kpiId: string) => SEEDED_KPI_IDS.includes(kpiId);

export const kpiStatusCounts = (list: KpiDef[] = KPIS): Record<DataStatus, number> => {
  const out = Object.fromEntries(DATA_STATUSES.map((s) => [s, 0])) as Record<DataStatus, number>;
  for (const k of list) out[k.dataStatus] += 1;
  return out;
};

export const sourcesByStatus = (): Record<DataStatus, Source[]> => {
  const out = Object.fromEntries(DATA_STATUSES.map((s) => [s, [] as Source[]])) as Record<DataStatus, Source[]>;
  for (const s of SOURCES) out[s.status].push(s);
  return out;
};

/** Sources the tool cannot answer from yet: no source, to be confirmed, or waiting on access (criterion 9). */
export const gapSources = () => SOURCES.filter((s) => s.status === 'Not collected' || s.status === 'Unknown' || s.status === 'Access needed');

/** Sources grouped by owning department, in a fixed order. */
export const DEPARTMENTS = ['IT', 'HR', 'Operations', 'Call centers', 'EPMO', 'CX program', 'Strategy', 'Judicial officers', 'Judicial Council'] as const;
export const sourcesByDepartment = () =>
  DEPARTMENTS.map((d) => ({ department: d, sources: SOURCES.filter((s) => s.department === d) })).filter((g) => g.sources.length);

/**
 * Measurement readiness for the first scorecard (Jeff persona feedback): what
 * can be reported today (its source exists), what needs a baseline first (a
 * partial or unconfirmed source), and what needs a source.
 */
export type Readiness = 'report' | 'baseline' | 'source';
export const READINESS_LABEL: Record<Readiness, string> = {
  report: 'Can report today',
  baseline: 'Needs a baseline',
  source: 'Needs a source',
};
export const readinessOf = (kpiId: string): Readiness => {
  const st = kpi(kpiId).dataStatus;
  return st === 'Exists' ? 'report' : st === 'Not collected' ? 'source' : 'baseline';
};
export const readiness = () => ({
  report: MVP_KPIS.filter((k) => readinessOf(k.kpiId) === 'report'),
  baseline: MVP_KPIS.filter((k) => readinessOf(k.kpiId) === 'baseline'),
  source: MVP_KPIS.filter((k) => readinessOf(k.kpiId) === 'source'),
});

/** KPIs with a named owner. None yet: every owner is to be confirmed under Mina. */
export const namedOwnerCount = () => MVP_KPIS.filter((k) => k.ownerRole && !/to be confirmed/i.test(k.ownerRole)).length;

/** KPIs paired with a given risk indicator in the dictionary. */
export const kpisForKri = (kri: string) => KPIS.filter((k) => k.kri === kri);

// ─── values and roll-ups ────────────────────────────────────────────

const mean = (xs: number[]) => xs.reduce((a, b) => a + b, 0) / xs.length;

export const periodsFor = (kpiId: string) =>
  [...new Set(KPI_VALUES.filter((v) => v.kpiId === kpiId).map((v) => v.period))].sort();

export const valueAt = (kpiId: string, courthouse: Courthouse, period: string = LATEST_PERIOD): KpiValue | undefined =>
  KPI_VALUES.find((v) => v.kpiId === kpiId && v.courthouse === courthouse && v.period === period);

/** Court-wide value for a month: the plain average of the four courthouses (as Demo_Scorecard). */
export const courtWide = (kpiId: string, period: string = LATEST_PERIOD): number | null => {
  const rows = KPI_VALUES.filter((v) => v.kpiId === kpiId && v.period === period);
  return rows.length ? mean(rows.map((r) => r.value)) : null;
};

/** Total responses behind a court-wide month. */
export const courtWideN = (kpiId: string, period: string = LATEST_PERIOD): number | null => {
  const rows = KPI_VALUES.filter((v) => v.kpiId === kpiId && v.period === period && v.n != null);
  return rows.length ? rows.reduce((a, r) => a + (r.n as number), 0) : null;
};

/** Court-wide monthly series (or one courthouse's), oldest first. */
export const series = (kpiId: string, courthouse?: Courthouse) =>
  periodsFor(kpiId).map((period) => ({
    period,
    value: courthouse ? (valueAt(kpiId, courthouse, period)?.value ?? null) : courtWide(kpiId, period),
  }));

export type TargetStatus = 'Below' | 'On target' | 'No target yet';

export const targetStatus = (kpiId: string, value = courtWide(kpiId)): TargetStatus => {
  const k = kpi(kpiId);
  if (k.target == null || value == null) return 'No target yet';
  const meets = k.betterWhen === 'Lower' ? value <= k.target : value >= k.target;
  return meets ? 'On target' : 'Below';
};

/** True when the change from baseline to latest is an improvement. */
export const improving = (kpiId: string) => {
  const a = courtWide(kpiId, BASELINE_PERIOD);
  const b = courtWide(kpiId, LATEST_PERIOD);
  if (a == null || b == null) return null;
  return kpi(kpiId).betterWhen === 'Lower' ? b < a : b > a;
};

/** The seeded KPIs that have a target and miss it this month (scene 1). */
export const belowTarget = () => SEEDED_KPI_IDS.filter((id) => targetStatus(id) === 'Below');

/** Courthouses ranked for a KPI in a month, worst first. */
export const rankCourthouses = (kpiId: string, period: string = LATEST_PERIOD) => {
  const lowerIsBetter = kpi(kpiId).betterWhen === 'Lower';
  return COURTHOUSES.map((c) => ({ courthouse: c, value: valueAt(kpiId, c, period)?.value ?? null }))
    .filter((r) => r.value != null)
    .sort((a, b) => (lowerIsBetter ? (b.value as number) - (a.value as number) : (a.value as number) - (b.value as number)));
};

/**
 * The courthouse with the LOWEST raw value. Distinct from "worst": for wait time
 * and rejections the lowest value is the best, which is exactly the anomaly
 * scene 3 calls out at Stanley Mosk.
 */
export const lowestRaw = (kpiId: string, period: string = LATEST_PERIOD) =>
  [...COURTHOUSES].sort((a, b) => (valueAt(kpiId, a, period)?.value ?? Infinity) - (valueAt(kpiId, b, period)?.value ?? Infinity))[0];

/** Count of seeded KPIs on which a courthouse has the lowest raw value. */
export const lowestOnCount = (courthouse: Courthouse) => SEEDED_KPI_IDS.filter((id) => lowestRaw(id) === courthouse);

/** Cell suppression (guardrail 2): never show a figure behind fewer than 30 responses. */
export const suppressed = (n: number | null | undefined) => n != null && n < MIN_CELL;

// ─── feedback signals ───────────────────────────────────────────────

export const signalsSince = (iso: string = RECENT_WINDOW_START) => FEEDBACK.filter((s) => s.receivedAt >= iso);

export const countBy = <T,>(xs: T[], key: (x: T) => string) => {
  const out: Record<string, number> = {};
  for (const x of xs) out[key(x)] = (out[key(x)] ?? 0) + 1;
  return out;
};

/** Themes by count, largest first (ties keep workbook order). */
export const themeCounts = (xs: FeedbackSignal[] = FEEDBACK) =>
  Object.entries(countBy(xs, (s) => s.theme))
    .map(([theme, count]) => ({ theme, count }))
    .sort((a, b) => b.count - a.count);

const LOOP_ORDER = ['New', 'Reviewed', 'Assigned', 'Closed'] as const;
const atOrBeyond = (s: FeedbackSignal, stage: (typeof LOOP_ORDER)[number]) =>
  LOOP_ORDER.indexOf(s.loopStatus) >= LOOP_ORDER.indexOf(stage);

/** Scene 4 / Nancy step 3 funnel: received, reviewed or beyond, assigned or beyond, closed. */
export const loopFunnel = (xs: FeedbackSignal[] = FEEDBACK) => ({
  received: xs.length,
  reviewed: xs.filter((s) => atOrBeyond(s, 'Reviewed')).length,
  assigned: xs.filter((s) => atOrBeyond(s, 'Assigned')).length,
  closed: xs.filter((s) => s.loopStatus === 'Closed').length,
});

export const loopStatusCounts = (xs: FeedbackSignal[] = FEEDBACK) =>
  Object.fromEntries(LOOP_ORDER.map((st) => [st, xs.filter((s) => s.loopStatus === st).length])) as Record<
    (typeof LOOP_ORDER)[number],
    number
  >;

export const newSignals = () => FEEDBACK.filter((s) => s.loopStatus === 'New');

export const signal = (id: number) => FEEDBACK.find((s) => s.signalId === id) as FeedbackSignal;

// ─── formatting ─────────────────────────────────────────────────────

/** Format a KPI value in its unit, at the precision the scripts quote. */
export const fmt = (kpiId: string, v: number | null | undefined): string => {
  if (v == null) return '—';
  const unit = kpi(kpiId).unit;
  if (unit === '%') return `${(v * 100).toFixed(1)}%`;
  if (unit === 'Minutes') return `${Math.round(v)} min`;
  if (unit.startsWith('Score')) return v.toFixed(2);
  return String(Math.round(v * 10) / 10);
};

/** Target in the KPI's unit, or the dictionary's "set after baseline". */
export const fmtTarget = (kpiId: string) => {
  const t = kpi(kpiId).target;
  if (t == null) return 'Set after baseline';
  // Targets are quoted as the dictionary states them: 4.1, not 4.10.
  const unit = kpi(kpiId).unit;
  if (unit.startsWith('Score')) return String(t);
  if (unit === '%') return `${Math.round(t * 1000) / 10}%`;
  return fmt(kpiId, t);
};

export const monthLabel = (period: string, style: 'short' | 'long' = 'short') => {
  const [y, m] = period.split('-').map(Number);
  const d = new Date(Date.UTC(y, m - 1, 1));
  return d.toLocaleDateString('en-US', { month: style === 'long' ? 'long' : 'short', year: 'numeric', timeZone: 'UTC' });
};

export const dayLabel = (iso: string) => {
  const d = new Date(`${iso.slice(0, 10)}T00:00:00Z`);
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', timeZone: 'UTC' });
};

/** The home KPI strip (spec §1.7): the eight dashboard KPIs, in the spec's order. */
export const STRIP_KPIS = ['K03', 'K05', 'K32', 'K33', 'K19', 'K11', 'K12'];

// ─── plan altitude (Jeff) ───────────────────────────────────────────

/** Per focus area: first-scorecard KPIs, how many have a target, how many run on data that exists. */
export const planCoverage = () =>
  FOCUS_AREAS.map((fa) => {
    const mvp = MVP_KPIS.filter((k) => k.focusArea === fa.id);
    return {
      id: fa.id,
      name: FOCUS_AREA_SHORT[fa.id],
      kpis: mvp.length,
      withTarget: mvp.filter((k) => k.target != null).length,
      dataExists: mvp.filter((k) => k.dataStatus === 'Exists').length,
      dictionary: fa.kpisPrimary,
    };
  });

const monthIndex = (period: string) => {
  const [y, m] = period.split('-').map(Number);
  return y * 12 + (m - 1);
};
const periodFromIndex = (i: number) => `${Math.floor(i / 12)}-${String((i % 12) + 1).padStart(2, '0')}`;

/** Average monthly change, first month to latest (the spec's "current pace"). */
export const monthlyPace = (kpiId: string) => {
  const a = courtWide(kpiId, BASELINE_PERIOD) as number;
  const b = courtWide(kpiId, LATEST_PERIOD) as number;
  return (b - a) / (monthIndex(LATEST_PERIOD) - monthIndex(BASELINE_PERIOD));
};

/** Months from the latest month until a straight line at the current pace reaches `goal`. */
export const monthsToGoal = (kpiId: string, goal = kpi(kpiId).target as number) => {
  const pace = monthlyPace(kpiId);
  const now = courtWide(kpiId) as number;
  return pace === 0 ? Infinity : (goal - now) / pace;
};

export const goalPeriod = (kpiId: string, goal?: number) =>
  periodFromIndex(monthIndex(LATEST_PERIOD) + Math.ceil(monthsToGoal(kpiId, goal)));

/** Actuals then a dashed straight-line projection to `endPeriod` (illustrative). */
export const projectionSeries = (kpiId: string, endPeriod = '2028-12') => {
  const pace = monthlyPace(kpiId);
  const start = monthIndex(BASELINE_PERIOD);
  const last = monthIndex(LATEST_PERIOD);
  const end = monthIndex(endPeriod);
  const now = courtWide(kpiId) as number;
  const out: Array<{ period: string; actual: number | null; projected: number | null }> = [];
  for (let i = start; i <= end; i += 1) {
    const period = periodFromIndex(i);
    const actual = i <= last ? courtWide(kpiId, period) : null;
    const projected = i >= last ? now + pace * (i - last) : null;
    out.push({ period, actual, projected });
  }
  return out;
};

/** The ten seeded KPIs by courthouse, each cell ranked 1 (best) to 4 (worst). */
export const heatGrid = () =>
  SEEDED_KPI_IDS.map((kpiId) => {
    const ranked = rankCourthouses(kpiId); // worst first
    return {
      kpiId,
      cells: COURTHOUSES.map((c) => ({
        courthouse: c,
        value: valueAt(kpiId, c)?.value ?? null,
        rank: ranked.length - ranked.findIndex((r) => r.courthouse === c),
      })),
    };
  });

// ─── feedback loop (Nancy) ──────────────────────────────────────────

/** Theme × loop status counts, themes in count order. */
export const themeStatusMatrix = () =>
  themeCounts().map(({ theme, count }) => {
    const xs = FEEDBACK.filter((s) => s.theme === theme);
    return {
      theme,
      count,
      sentiment: xs[0]?.sentiment ?? 'Negative',
      status: Object.fromEntries((['New', 'Reviewed', 'Assigned', 'Closed'] as const).map((st) => [st, xs.filter((s) => s.loopStatus === st).length])) as Record<
        'New' | 'Reviewed' | 'Assigned' | 'Closed',
        number
      >,
    };
  });

/** Signals that sit on both sides of the counter: employees entering ahead of a waiting public line. */
export const crossVoiceSignals = () => FEEDBACK.filter((s) => /employees went in first/i.test(s.text));
