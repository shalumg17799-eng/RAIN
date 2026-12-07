/**
 * SCLAC → KPI kit: turns a measure from the registry into the kit's props
 * (status, figure and words, target bar), so every card, tile and hero reads
 * the same selectors the assistant does.
 */
import { latestBand } from '@/data/sclac/kpi/selectors';
import { splitValue } from '@/components/court-performance/kpi/scoped';

/** A band as the kit's status: green is good, yellow watch, red bad, no band neutral. */
export const statusOfBand = (band) => (band === 'green' ? 'good' : band === 'yellow' ? 'warn' : band === 'red' ? 'bad' : 'neutral');

const isPercent = (m) => m.format(1).includes('%');

/**
 * The target bar for a measure's latest value: its numeric target or
 * tolerance as the tick, percentages on a 0–100 track. None when the measure
 * has no numeric target (baseline year, monitoring).
 */
export function barFor(m, { value, valueLabel, targetText } = {}) {
  const b = latestBand(m);
  if (b.target == null) return undefined;
  // Count tolerances band on the three-month average (bands.ts), so the bar draws that average too.
  const threeMonth = value == null && /three-month average/.test(b.targetText);
  const last3 = m.series.slice(-3).map((p) => p.value);
  const v = value ?? (threeMonth ? last3.reduce((a, x) => a + x, 0) / last3.length : m.series[m.series.length - 1].value);
  return {
    value: v,
    target: b.target,
    percent: isPercent(m),
    valueLabel: valueLabel ?? (threeMonth ? `Three-month average ${v.toFixed(1)}` : m.format(v)),
    targetLabel: targetText ?? b.targetText.replace(/ \(three-month average [^)]*\)/, ''),
  };
}

/** "Civil unlimited 83%" → { figure: '83%', words: 'Civil unlimited' }. */
export const figureOf = (text) => splitValue(text);
