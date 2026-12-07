/**
 * Ask AI: periods, series and the band rules of the measures tables.
 *
 * History runs October 2024 through September 2026: 24 months, 8 quarters,
 * plus each annual or survey measure's own points. Every band rule here is the
 * "Bands" column of the requirements docs, evaluated at any point in a series,
 * so the band in the data always matches the band in the table.
 */

export type Band = 'green' | 'yellow' | 'red';
export type Freq = 'monthly' | 'quarterly' | 'annual' | 'wave';

export interface Point {
  /** Sortable period key: 2026-09, 2026-Q3, FY 2025-26, 2026. */
  period: string;
  /** What the screen calls it: Sep 2026, Q3 2026, FY 2025-26, 2026 wave. */
  label: string;
  value: number;
  /** Responses behind a survey value. */
  n?: number;
}

const MONTH = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

/** October 2024 … September 2026. */
export const MONTHS = Array.from({ length: 24 }, (_, i) => {
  const m = (9 + i) % 12;
  const y = 2024 + Math.floor((9 + i) / 12);
  return { period: `${y}-${String(m + 1).padStart(2, '0')}`, label: `${MONTH[m]} ${y}`, short: MONTH[m] };
});
/** Q4 2024 … Q3 2026 (calendar quarters). */
export const QUARTERS = ['2024-Q4', '2025-Q1', '2025-Q2', '2025-Q3', '2025-Q4', '2026-Q1', '2026-Q2', '2026-Q3'].map((q) => ({
  period: q,
  label: `${q.slice(5)} ${q.slice(0, 4)}`,
}));

export const LATEST_MONTH = MONTHS[23].label;
export const LATEST_QUARTER = QUARTERS[7].label;

export const monthly = (values: number[], n?: number[]): Point[] => {
  if (values.length !== 24) throw new Error(`monthly series needs 24 values, got ${values.length}`);
  return values.map((value, i) => ({ period: MONTHS[i].period, label: MONTHS[i].label, value, ...(n ? { n: n[i] } : {}) }));
};
export const quarterly = (values: number[], n?: number[]): Point[] => {
  if (values.length !== 8) throw new Error(`quarterly series needs 8 values, got ${values.length}`);
  return values.map((value, i) => ({ period: QUARTERS[i].period, label: QUARTERS[i].label, value, ...(n ? { n: n[i] } : {}) }));
};
export const points = (rows: Array<[string, string, number, number?]>): Point[] =>
  rows.map(([period, label, value, n]) => ({ period, label, value, ...(n != null ? { n } : {}) }));

/**
 * A monthly path through anchor points ([index, value]), with a small fixed
 * wobble between anchors. Anchors are hit exactly, so the latest value is the
 * requirements' starting value.
 */
export function path(anchors: Array<[number, number]>, wobble = 0, seed = 1, decimals = 1): number[] {
  let a = seed >>> 0;
  const rand = () => {
    a = (Math.imul(a ^ (a >>> 15), 0x2c1b3c6d) + 0x9e3779b9) >>> 0;
    return a / 4294967296;
  };
  const out: number[] = [];
  const f = 10 ** decimals;
  for (let i = 0; i < 24; i += 1) {
    const k = anchors.findIndex(([x]) => x >= i);
    const exact = anchors.find(([x]) => x === i);
    if (exact) {
      out.push(exact[1]);
      continue;
    }
    const [x0, y0] = anchors[Math.max(0, k - 1)];
    const [x1, y1] = anchors[k] ?? anchors[anchors.length - 1];
    const t = x1 === x0 ? 0 : (i - x0) / (x1 - x0);
    const v = y0 + (y1 - y0) * t + (rand() - 0.5) * 2 * wobble;
    out.push(Math.round(v * f) / f);
  }
  return out;
}

export const mean = (xs: number[]) => xs.reduce((a, b) => a + b, 0) / Math.max(1, xs.length);
const EPS = 1e-9;

// ─── band rules ────────────────────────────────────────────────────

export interface BandResult {
  band: Band | null;
  /** The target or tolerance this point is held to, when it is a number. */
  target: number | null;
  /** The target in words, for the card ("Target 61%", "Tolerance 12 a month"). */
  targetText: string;
  /** A second line when the band needs one (explanation of variance). */
  note?: string;
}

/** A rule reads the series up to index i and returns that point's band. */
export type Rule = (s: Point[], i: number) => BandResult;

/** The first-year baseline: the first 12 months, the first 4 quarters, or the first point. */
export const baselineOf = (s: Point[]) => {
  const n = s.length >= 24 ? 12 : s.length >= 8 ? 4 : 1;
  return mean(s.slice(0, n).map((p) => p.value));
};
const firstYear = (s: Point[]) => (s.length >= 24 ? 12 : s.length >= 8 ? 4 : 1);
/** The same period one year earlier, or null. */
export const yearAgo = (s: Point[], i: number) => {
  const step = s.length >= 24 ? 12 : s.length >= 8 ? 4 : 1;
  return i - step >= 0 ? s[i - step].value : null;
};

/** Fixed thresholds, higher is better: green at or above g, yellow at or above y. */
export const atLeast = (g: number, y: number, fmt: (v: number) => string): Rule => (s, i) => {
  const v = s[i].value;
  return { band: v >= g - EPS ? 'green' : v >= y - EPS ? 'yellow' : 'red', target: g, targetText: `Target ${fmt(g)}` };
};

/** Baseline in the first full year, then +k a year; yellow within w below. */
export const baselineUp = (k: number, w: number, fmt: (v: number) => string): Rule => (s, i) => {
  if (i < firstYear(s)) return { band: null, target: null, targetText: 'Baseline year' };
  const t = baselineOf(s) + k;
  const v = s[i].value;
  return { band: v >= t - EPS ? 'green' : v >= t - w - EPS ? 'yellow' : 'red', target: t, targetText: `Target ${fmt(t)}` };
};

/** Baseline, then p% shorter each year; yellow up to q% above the target. */
export const baselineDownPct = (p: number, q: number, fmt: (v: number) => string): Rule => (s, i) => {
  if (i < firstYear(s)) return { band: null, target: null, targetText: 'Baseline year' };
  const t = baselineOf(s) * (1 - p);
  const v = s[i].value;
  return { band: v <= t + EPS ? 'green' : v <= t * (1 + q) + EPS ? 'yellow' : 'red', target: t, targetText: `Target ${fmt(t)} or less` };
};

/** Baseline, then k points lower each year; yellow up to w points above. */
export const baselineDownPts = (k: number, w: number, fmt: (v: number) => string): Rule => (s, i) => {
  if (i < firstYear(s)) return { band: null, target: null, targetText: 'Baseline year' };
  const t = baselineOf(s) - k;
  const v = s[i].value;
  return { band: v <= t + EPS ? 'green' : v <= t + w + EPS ? 'yellow' : 'red', target: t, targetText: `Target ${fmt(t)} or less` };
};

/**
 * Tolerance from the first 12 months' average, for monthly counts. A single
 * month of a small count says little, so the band reads the latest three
 * months' average against it.
 */
export const countTolerance = (over: number, unit: string): Rule => (s, i) => {
  const base = baselineOf(s);
  if (i < firstYear(s)) return { band: null, target: base, targetText: `Tolerance ${base.toFixed(1)} ${unit}` };
  const avg = mean(s.slice(Math.max(0, i - 2), i + 1).map((p) => p.value));
  return {
    band: avg <= base + EPS ? 'green' : avg <= base * (1 + over) + EPS ? 'yellow' : 'red',
    target: base,
    targetText: `Tolerance ${base.toFixed(1)} ${unit} (three-month average ${avg.toFixed(1)})`,
  };
};

/** Tolerance from the first year: green at or below; yellow up to w points above. */
export const tolerancePts = (w: number, fmt: (v: number) => string, scale = 1): Rule => (s, i) => {
  const base = baselineOf(s);
  if (i < firstYear(s)) return { band: null, target: base, targetText: `Tolerance ${fmt(base)}` };
  const over = (s[i].value - base) * scale;
  return { band: over <= EPS ? 'green' : over <= w + EPS ? 'yellow' : 'red', target: base, targetText: `Tolerance ${fmt(base)}` };
};

/** Tolerance from the first year: green at or below; yellow up to p% above. */
export const tolerancePct = (p: number, fmt: (v: number) => string): Rule => (s, i) => {
  const base = baselineOf(s);
  if (i < firstYear(s)) return { band: null, target: base, targetText: `Tolerance ${fmt(base)}` };
  const v = s[i].value;
  return { band: v <= base + EPS ? 'green' : v <= base * (1 + p) + EPS ? 'yellow' : 'red', target: base, targetText: `Tolerance ${fmt(base)}` };
};

/** Within w points of the baseline either way is green; within w2, yellow. */
export const nearBaseline = (w: number, w2: number, fmt: (v: number) => string): Rule => (s, i) => {
  const base = baselineOf(s);
  if (i < firstYear(s)) return { band: null, target: base, targetText: `Baseline ${fmt(base)}` };
  const d = Math.abs(s[i].value - base);
  return { band: d <= w + EPS ? 'green' : d <= w2 + EPS ? 'yellow' : 'red', target: base, targetText: `Within ${w} points of ${fmt(base)}` };
};

/** Against the same period a year earlier: green at or below; yellow up to p% above. */
export const vsPriorYear = (p: number, fmt: (v: number) => string, lowerIsBetter = true): Rule => (s, i) => {
  const prior = yearAgo(s, i);
  if (prior == null) return { band: null, target: null, targetText: 'Compared with the prior year' };
  const v = s[i].value;
  const ratio = lowerIsBetter ? v / prior - 1 : prior / v - 1;
  return { band: ratio <= EPS ? 'green' : ratio <= p + EPS ? 'yellow' : 'red', target: prior, targetText: `Prior year ${fmt(prior)}` };
};

/**
 * Direction rules (attendance, span of control): green when the value moved the
 * right way on a year ago, yellow when flat (within `flat`), red otherwise.
 */
export const direction = (flat: number, lowerIsBetter: boolean, fmt: (v: number) => string): Rule => (s, i) => {
  const prior = yearAgo(s, i);
  if (prior == null) return { band: null, target: null, targetText: 'Trend against a year ago' };
  const d = s[i].value - prior;
  const good = lowerIsBetter ? d < -flat : d > flat;
  const band: Band = Math.abs(d) <= flat ? 'yellow' : good ? 'green' : 'red';
  return { band, target: prior, targetText: `A year ago ${fmt(prior)}` };
};

/** Rising or stable share: green; down up to w points on the prior quarter: yellow. */
export const risingOrStable = (w: number, fmt: (v: number) => string): Rule => (s, i) => {
  if (i === 0) return { band: null, target: null, targetText: 'Rising or stable share' };
  const d = s[i].value - s[i - 1].value;
  return { band: d >= -EPS ? 'green' : d >= -w - EPS ? 'yellow' : 'red', target: s[i - 1].value, targetText: `Previous quarter ${fmt(s[i - 1].value)}` };
};

/** Survey and annual measures: +k on the previous point is green; flat yellow; a decline red. */
export const perWave = (k: number, fmt: (v: number) => string, flat = 0.05): Rule => (s, i) => {
  if (i === 0) return { band: null, target: null, targetText: `+${k} points each wave` };
  const prev = s[i - 1].value;
  const t = prev + k;
  const v = s[i].value;
  const band: Band = v >= t - EPS ? 'green' : v >= prev - flat ? 'yellow' : 'red';
  return { band, target: t, targetText: `Target ${fmt(t)} (+${k} points on the last wave)` };
};

/** No band: a monitoring measure shown as its trend. */
export const noBand = (text: string): Rule => () => ({ band: null, target: null, targetText: text });

/** The KPI words and the KRI words for each band. */
export const KPI_WORD: Record<Band, string> = { green: 'On target', yellow: 'Watch', red: 'Below target' };
export const KRI_WORD: Record<Band, string> = { green: 'Within tolerance', yellow: 'Watch', red: 'Outside tolerance' };
