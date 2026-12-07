import { scoped } from '@/data/sclac/kpi/breakdowns';
import { bandForValue, latestBand, latestOf } from '@/data/sclac/kpi/selectors';
import { trendOf } from '@/data/sclac/kpi/trend';

/**
 * What a card or tile shows for a measure in the scorecard's current scope
 * (Court-wide, a division or a courthouse): value, period, band, history and
 * trend, read from the same data as the assistant.
 */

export const valueText = (m, v, sv) => {
  if (m.id === 'clearance-rate') return `${sv.subject ?? 'Civil unlimited'} ${v}%`;
  if (m.id === 'time-to-disposition') return `${sv.subject ?? 'Civil unlimited'} ${v}% within goal`;
  return m.format(v);
};

/** The value the card shows for the current scope, with what it rests on. */
export function scopedView(m, scope) {
  const sv = scoped(m, scope);
  const court = { value: latestOf(m).value, period: latestOf(m).period, band: latestBand(m).band, series: m.series.map((p) => p.value), trend: trendOf(m) };
  if (!scope || scope.kind === 'court' || typeof sv === 'string') return { ...court, note: typeof sv === 'string' && scope?.kind !== 'court' ? `${sv}: Court-wide value shown` : null };
  return {
    value: valueText(m, sv.value, sv),
    period: latestOf(m).period,
    band: sv.band !== undefined ? sv.band : bandForValue(m, sv.value),
    series: sv.series,
    // Clearance is annual: a courthouse has no prior-year figure of its own, so it shows no trend.
    trend: m.id === 'clearance-rate' && !sv.prior ? null : trendOf(m, { values: sv.series, prior: sv.prior }),
    note: sv.n ? `${sv.n.toLocaleString('en-US')} responses${sv.n < 100 ? ' · small sample' : ''}` : null,
    // A case type's own time goal (Family Law is held to Rule 5.83, not the civil goal).
    targetText: m.id === 'time-to-disposition' ? sv.goalText : null,
    scoped: true,
  };
}


/**
 * A value split for large display: the figure, and the words around it
 * ("Civil unlimited 83%" → "83%" and "Civil unlimited"; "412 defendants" →
 * "412" and "defendants"), so tiles and the hero can show the number at full
 * size without wrapping a sentence at 40px.
 */
export function splitValue(text) {
  const t = String(text ?? '');
  const lead = t.match(/^([~+−-]?\d[\d,.]*\+?%?)\s*(.*)$/);
  if (lead) return { figure: lead[1], words: lead[2] };
  const inner = t.match(/([~+−-]?\d[\d,.]*\+?%?)/);
  if (inner) return { figure: inner[1], words: t.replace(inner[1], '').replace(/\s{2,}/g, ' ').trim() };
  return { figure: t, words: '' };
}
