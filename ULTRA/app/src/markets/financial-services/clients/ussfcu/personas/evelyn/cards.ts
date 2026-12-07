/**
 * Evelyn's complaint-trend and deep-query cards as shared blocks. Every figure is read
 * from her data files (data/ussfcu/evelyn/*.json), never retyped here.
 */
import { spec } from '@core/catalog/bespoke';
import trends from '@/data/ussfcu/evelyn/trends.json';
import population from '@/data/ussfcu/evelyn/population.json';

const muted = (text: string) => ({ type: 'text', props: { tone: 'muted', size: 'sm', text } });

/** The fixtures' own tone words → the standard status vocabulary. */
const TONE: Record<string, string> = { good: 'good', warn: 'warning', info: 'info' };

/** Complaint trend: quarter-over-quarter change against the KRI line, the bars past it in red. */
export const complaintTrendCard = spec('stack', {
  gap: 'sm',
  title: trends.title,
  children: [
    muted(trends.subtitle),
    {
      type: 'chart',
      props: {
        kind: 'bar',
        unit: '%',
        height: 170,
        yMin: 0,
        yMax: 8,
        target: { value: trends.kri_threshold_pct, label: `KRI ${trends.kri_threshold_pct}%` },
        colors: ['warning-500'],
        pointStatus: Object.fromEntries(trends.series.map((s) => [s.period, s.qoq >= trends.kri_threshold_pct ? 'critical' : 'warning'])),
        series: [{ name: 'QoQ change', points: trends.series.map((s) => ({ label: s.period, value: s.qoq })) }],
      },
    },
    muted(trends.normalized_note),
    { type: 'callout', props: { status: 'critical', title: trends.kri_note } },
    { type: 'callout', props: { status: 'neutral', title: trends.pattern.verdict, body: trends.pattern.detail } },
  ],
});

/** The deep-query result: the matched count, its top-line split, and the breakdown by product type. */
export const deepQueryCard = spec('stack', {
  gap: 'sm',
  title: population.title,
  children: [
    muted(population.query_summary),
    {
      type: 'grid',
      props: {
        columns: 4,
        gap: 'sm',
        children: [
          { type: 'stat', props: { label: 'Members match', value: String(population.total_match) } },
          ...population.counts.map((c) => ({ type: 'stat', props: { label: c.label, value: String(c.value), status: TONE[c.tone] ?? 'neutral' } })),
        ],
      },
    },
    {
      type: 'data_table',
      props: {
        caption: `${population.title}: breakdown by product type`,
        columns: [
          { key: 'product', label: 'Product type' },
          { key: 'matched', label: 'Matched', kind: 'number' },
          { key: 'originated', label: 'Originated', kind: 'number', toneKey: 'originatedTone' },
          { key: 'withdrawn', label: 'Withdrawn', kind: 'number', toneKey: 'withdrawnTone' },
          { key: 'denied', label: 'Denied', kind: 'number' },
        ],
        rows: population.breakdown.map((r) => ({
          product: r.product_type,
          matched: r.matched,
          originated: r.originated,
          withdrawn: r.withdrawn,
          denied: r.denied,
          originatedTone: 'good',
          withdrawnTone: 'warning',
        })),
      },
    },
    muted(population.footnote),
  ],
});
