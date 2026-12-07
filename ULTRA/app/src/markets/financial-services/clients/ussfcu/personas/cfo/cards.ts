/**
 * Sylvia's reconciliation cards as shared blocks. Every figure is read from
 * her data file (data/ussfcu/cfo/reconciliation.json), never retyped here.
 */
import { spec } from '@core/catalog/bespoke';
import recon from '@/data/ussfcu/cfo/reconciliation.json';

const usdM = (n: number) => `$${(n / 1e6).toFixed(2)}M`;
const muted = (text: string) => ({ type: 'text', props: { tone: 'muted', size: 'sm', text } });

const w = recon.waterfall;

/** Loan-loss allowance: the three source systems against the governed number, on the spread's own scale. */
export const reconciliationWaterfallCard = spec('stack', {
  gap: 'sm',
  title: w.title,
  children: [
    { type: 'status_badge', props: { status: 'critical', label: `${usdM(w.spread_usd)} spread` } },
    {
      type: 'chart',
      props: {
        kind: 'bar',
        title: 'Allowance by source ($M)',
        unit: 'M',
        height: 210,
        yMin: 14.2,
        yMax: 15.0,
        colors: ['brand'],
        target: { value: w.governed_usd / 1e6, label: `Governed (${usdM(w.governed_usd)})` },
        pointStatus: Object.fromEntries(w.bars.filter((b) => b.type === 'governed').map((b) => [b.label, 'good'])),
        series: [{ name: 'Allowance', points: w.bars.map((b) => ({ label: b.label, value: b.value_usd / 1e6 })) }],
      },
    },
    {
      type: 'grid',
      props: {
        columns: 3,
        gap: 'sm',
        children: w.bars.filter((b) => b.type === 'source').map((b) => ({ type: 'stat', props: { label: b.system, value: usdM(b.value_usd), caption: b.note } })),
      },
    },
  ],
});

const d = recon.divergence;

/** CFO against Lending portfolio balance over nine months, and why they diverge. */
export const portfolioDivergenceCard = spec('stack', {
  gap: 'sm',
  title: d.title,
  children: [
    { type: 'status_badge', props: { status: 'critical', label: `${d.current_gap_pct}% gap · ${d.recurrence}` } },
    {
      type: 'chart',
      props: {
        kind: 'line',
        unit: 'B',
        height: 210,
        yMin: 1.3,
        yMax: 1.45,
        colors: ['brand', 'critical-700'],
        series: [
          { name: 'CFO board figure (GL)', points: d.series.map((m) => ({ label: m.month, value: m.cfo })) },
          { name: 'Lending (Origination)', points: d.series.map((m) => ({ label: m.month, value: m.lending })) },
        ],
      },
    },
    { type: 'text', props: { size: 'sm', text: 'Why they diverge' } },
    ...d.drivers.map((driver) => muted(`· ${driver}`)),
  ],
});

const f = recon.forecast;

/** Audit close: manual reconstruction against governed lineage, and the three measures that move. */
export const auditForecastCard = spec('stack', {
  gap: 'sm',
  title: f.title,
  children: [
    { type: 'status_badge', props: { status: 'good', label: `−${f.reduction_pct}% close time` } },
    { type: 'target_bar', props: { value: f.manual_days, max: f.manual_days, status: 'neutral', valueLabel: `Manual reconstruction (today) · ${f.manual_days} days` } },
    muted('Reconstructing lineage by hand on every auditor request'),
    { type: 'target_bar', props: { value: f.governed_days, max: f.manual_days, status: 'good', valueLabel: `Governed lineage · ${f.governed_days} days` } },
    muted('Every reported figure traceable to source on demand'),
    {
      type: 'grid',
      props: {
        columns: 3,
        gap: 'sm',
        children: [
          { type: 'stat', props: { label: 'Recon hours / mo', value: `${f.recon_hours_before} → ${f.recon_hours_after}`, caption: `−${f.recon_hours_reduction_pct}%` } },
          { type: 'stat', props: { label: 'Audit close', value: `${f.manual_days} → ${f.governed_days} d`, caption: `−${f.reduction_pct}%` } },
          { type: 'stat', props: { label: '5300 traceability', value: `${f.traceability_before_pct}% → ${f.traceability_after_pct}%`, caption: 'examination-ready' } },
        ],
      },
    },
  ],
});
