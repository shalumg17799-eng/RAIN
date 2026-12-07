/**
 * The CX Director's views → the KPI kit: an index direction as the kit's
 * status and trend, and the shading of a journey stage. Every word sits
 * beside its colour, never colour alone.
 */
import { LANGUAGES, QUARTER_LABELS, fmtIndex, scopeName, type CxScope, type Direction, type Language } from '@/data/sclac/kpi/experience';
import type { KitStatus, KitTrend, TrendTone } from '@/components/kpi/tone';

const cap = (t: string) => t.charAt(0).toUpperCase() + t.slice(1);

/** "improving" → the kit's tone and status. */
export const toneOf = (direction: Direction): TrendTone => (direction === 'improving' ? 'improving' : direction === 'declining' ? 'worsening' : 'steady');
export const statusOf = (direction: string): KitStatus => (direction === 'improving' ? 'good' : direction === 'declining' ? 'bad' : 'neutral');
export const directionWord = (direction: Direction) => cap(direction);

/** An index series as the kit's trend: its distance from the baseline of 100. */
export function indexTrend(series: number[], direction: Direction): KitTrend {
  const last = Math.round(series[series.length - 1]);
  const d = last - 100;
  return { dir: d > 0 ? 'up' : d < 0 ? 'down' : 'flat' as const, tone: toneOf(direction), delta: `${d > 0 ? '+' : d < 0 ? '−' : '±'}${Math.abs(d)}`, vs: 'vs baseline 100', word: directionWord(direction) };
}

/** A stage or measure index → a status for its shading: 2 points either side of 100 is level. */
export type Level = 'good' | 'neutral' | 'warn' | 'bad';
export const levelOf = (v: number): Level => (v >= 102 ? 'good' : v <= 95 ? 'bad' : v < 98 ? 'warn' : 'neutral');
export const LEVEL_WORD: Record<Level, string> = { good: 'Better than baseline', neutral: 'Near baseline', warn: 'Below baseline', bad: 'Well below baseline' };
export const LEVEL_SURFACE: Record<Level, string> = {
  good: 'border-success/40 bg-success/[0.07]',
  neutral: 'border-border bg-surface',
  warn: 'border-warning/45 bg-warning/[0.08]',
  bad: 'border-critical/45 bg-critical/[0.08]',
};

export const quarterRange = () => `${QUARTER_LABELS[0]} to ${QUARTER_LABELS[QUARTER_LABELS.length - 1]}`;
export const LATEST_Q = QUARTER_LABELS[QUARTER_LABELS.length - 1];

/** "Family Law · Other languages". */
export const selectionLabel = (scope: CxScope, lang?: Language) => `${scopeName(scope)}${lang && lang !== 'all' ? ` · ${LANGUAGES.find((l) => l.id === lang)?.label}` : ''}`;

export { fmtIndex };
