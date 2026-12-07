/**
 * Ask AI: what a trend means for the Court, not which way the line points
 * (Oct 23 review: "at first glance this looks like it's getting better, but
 * it's getting worse"). A rising custody case age or regrettable-separation
 * share is worsening and reads red; a falling self-help wait is improving and
 * reads green. Every card, tile, chart and slide reads its tone from here.
 *
 * The comparison is the one the cards already state: the same period a year
 * earlier for monthly and quarterly series, the previous point for annual and
 * survey measures.
 */
import { CLEARANCE } from './caseTypes';
import type { Measure } from './measures';
import { bandWord, latestBand } from './selectors';

export type TrendDir = 'up' | 'down' | 'flat';
/** improving and worsening follow `higherIsBetter`; neutral is a measure with no good direction. */
export type TrendTone = 'improving' | 'worsening' | 'steady' | 'neutral';

export interface Trend {
  dir: TrendDir;
  tone: TrendTone;
  /** "+30 defendants", "−3 pts"; empty when there is nothing to compare. */
  delta: string;
  /** "vs Sep 2025"; empty when the comparison period is unknown. */
  vs: string;
  /** The word on screen: Improving, Worsening, Steady, or Changed for a neutral measure. */
  word: string;
  /** One line for screen readers and chart summaries. */
  sentence: string;
}

/**
 * Measures with no better direction: monitoring only (diversity), or banded as
 * "within so many points of the baseline, either way" (internal fill rate).
 */
const NEUTRAL = new Set(['workforce-diversity', 'internal-fill']);

/** A year back for monthly (24) and quarterly (8) series; one point back otherwise. */
export const stepFor = (n: number) => (n >= 24 ? 12 : n >= 8 ? 4 : 1);

const decimalsOf = (m: Measure) => (m.format(1.23456).match(/\d+(?:\.(\d+))?/)?.[1] ?? '').length;

/** A change in the measure's own unit: percentages become points, counts keep their noun. */
export function deltaText(m: Measure, d: number): string {
  const dec = decimalsOf(m);
  const abs = Math.abs(d);
  const sign = d > 0 ? '+' : d < 0 ? '−' : '';
  const sample = m.format(1);
  if (sample.includes('%') || sample.startsWith('Index')) {
    const n = abs.toFixed(dec || (abs < 1 ? 1 : 0));
    return `${sign}${n} ${n === '1' ? 'pt' : 'pts'}`;
  }
  const t = m.format(abs).replace(/ median$/, '');
  // "1 days" reads "1 day".
  return `${sign}${/^1 [a-z]+s\b/.test(t) ? t.replace(/^1 ([a-z]+)s\b/, '1 $1') : t}`;
}

const WORD: Record<TrendTone, string> = { improving: 'Improving', worsening: 'Worsening', steady: 'Steady', neutral: 'Changed' };

export interface TrendOptions {
  /** A scoped series (a division or a courthouse) of the same shape as the measure's. */
  values?: number[];
  /** The periods of `values`, when they are not the measure's own. */
  labels?: string[];
  /** Compare with this point instead (an annual figure the series smooths away). */
  prior?: { value: number; label: string };
}

/**
 * Clearance is reported by fiscal year; its monthly line is a rolling twelve
 * months that sits flat on the latest year. Its trend is the year on year
 * change the cards state ("FY 2023-24 92%").
 */
const DEFAULT_PRIOR: Record<string, () => { value: number; label: string }> = {
  'clearance-rate': () => ({ value: CLEARANCE.civil_unlimited.fy2324, label: 'FY 2023-24' }),
};

/** The trend of a measure, Court-wide by default. */
export function trendOf(m: Measure, opts: TrendOptions = {}): Trend {
  const s = opts.values ?? m.series.map((p) => p.value);
  const names = opts.labels ?? (s.length === m.series.length ? m.series.map((p) => p.label) : []);
  const i = s.length - 1;
  const prior = opts.prior ?? (opts.values ? undefined : DEFAULT_PRIOR[m.id]?.());
  const j = prior ? -1 : i - stepFor(s.length);
  const before = prior ? prior.value : s[j];
  if ((!prior && j < 0) || s[i] == null || before == null) return { dir: 'flat', tone: 'steady', delta: '', vs: '', word: 'No comparison yet', sentence: `${m.name}: no earlier period to compare.` };
  const d = s[i] - before;
  // A move too small to show at the card's precision, or under half a percent, is steady.
  const shown = Number(Math.abs(d).toFixed(decimalsOf(m)));
  const small = shown === 0 || Math.abs(d) < Math.abs(before) * 0.005;
  const dir: TrendDir = small ? 'flat' : d > 0 ? 'up' : 'down';
  const tone: TrendTone = NEUTRAL.has(m.id) ? (small ? 'steady' : 'neutral') : small ? 'steady' : (d > 0) === m.higherIsBetter ? 'improving' : 'worsening';
  const vs = prior ? `vs ${prior.label}` : m.vsLabel ? `vs ${m.vsLabel}` : names[j] ? `vs ${names[j]}` : '';
  const delta = small ? '' : deltaText(m, d);
  const word = WORD[tone];
  const sentence = `${m.name} ${dir === 'flat' ? 'held steady' : `${dir === 'up' ? 'rose' : 'fell'} ${delta.replace(/^[+−]/, '')}`}${vs ? ` ${vs.replace('vs', 'against')}` : ''}${tone === 'improving' || tone === 'worsening' ? `: ${tone}` : ''}.`;
  return { dir, tone, delta, vs, word, sentence };
}

// ─── priority ──────────────────────────────────────────────────────

/** Severity by the word on screen, so "Below target" in the watch tone (technology delivery) counts as below target. */
const SEVERITY: Record<string, number> = { 'Below target': 3, 'Outside tolerance': 3, Watch: 2 };

/**
 * How hard a measure should pull the eye (Oct 23 review: "show the things you
 * need to be watching for in one view"). Band first, then a worsening trend,
 * then how far it sits from its target. `ownArea` wins a tie: Jeff's
 * snapshot leans to the measures his office owns.
 */
export function priorityOf(m: Measure, ownArea?: string): number {
  const b = latestBand(m);
  const sev = SEVERITY[bandWord(m, b.band)] ?? 0;
  const t = trendOf(m);
  const v = m.series[m.series.length - 1].value;
  const gap = b.target ? Math.min(1, Math.abs(v - b.target) / Math.max(1, Math.abs(b.target))) : 0;
  return sev * 10 + (t.tone === 'worsening' ? 3 : 0) + gap + (ownArea && m.area === ownArea ? 0.5 : 0);
}

/** Each persona's own office: Jeff's snapshot leans to the measures his office owns (Oct 23 review). */
export const OWN_AREA: Record<'jeff' | 'nancy', string | undefined> = { jeff: 'Strategy office (OCSI)', nancy: undefined };

/** Measures in priority order, most pressing first; ties keep their given order. */
export const byPriority = (ms: Measure[], ownArea?: string) =>
  ms.map((m, i) => ({ m, i, p: priorityOf(m, ownArea) })).sort((a, b) => b.p - a.p || a.i - b.i).map((x) => x.m);
