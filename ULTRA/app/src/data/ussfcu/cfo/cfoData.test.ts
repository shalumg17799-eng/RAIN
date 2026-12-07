/**
 * The USSFCU CFO's fixtures have to agree with each other.
 *
 * Sylvia's story is an audit that stalls on proof, not on errors. The
 * allowance for loan losses reads $14.62M in the GL, $14.41M in the Thought
 * Machine ledger and $14.88M in Lending origination; the governed figure is
 * $14.49M. The board portfolio balance ($1.42B) sits 1.4% above Lending's
 * ($1.40B). 47 board and regulatory figures have no lineage across 4
 * undocumented transformation points, costing 3.5 hours each to reconstruct.
 * Governing the flow takes the audit from 31 days to 12 (−61%) and
 * reconciliation from 164 hours a month to 38 (−77%), traceability 53% → 100%.
 *
 * The signals, the reconciliation cards, the lineage map and the chat prose
 * each restate those figures; this file pins them to one another.
 */
import { describe, it, expect } from 'vitest';

import signalsJson from './signals.json';
import chatFlows from './chatFlows.json';
import reconciliation from './reconciliation.json';
import lineage from './dataFlowLineage.json';
import dataSources from './dataSources.json';

/** The CFO's demo morning: every signal and sync is stamped 24 June 2026. */
const DEMO_TODAY = new Date('2026-06-24T23:59:59');

type Signal = (typeof signalsJson)[number];
/** Each card carries its own metric shape; read them as one numeric record. */
const signals = signalsJson.map((s) => ({ ...s, metrics: s.metrics as unknown as Record<string, number> })) as Array<
  Omit<Signal, 'metrics'> & { metrics: Record<string, number> }
>;

const flowText = (key: keyof typeof chatFlows) => JSON.stringify(chatFlows[key]);
const allFlows = JSON.stringify(chatFlows);
const usdM = (n: number) => `$${(n / 1e6).toFixed(2)}M`;
const words = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim().split(' ').filter(Boolean);
const isKnownSource = (name: string) =>
  dataSources.some((d) => {
    const have = new Set(words(d.name));
    return words(name).every((w) => have.has(w));
  });
const isPlatform = (name: string) => name.startsWith('Radiant ');

const w = reconciliation.waterfall;
const bar = (label: string) => w.bars.find((b) => b.label === label)!;

describe('USSFCU CFO — the loan-loss reconciliation', () => {
  it('quotes the same three source figures and governed figure on the signal, the card and in chat', () => {
    const m = signals[0].metrics;
    expect(m.gl_figure_usd).toBe(bar('GL').value_usd);
    expect(m.ledger_figure_usd).toBe(bar('Thought Machine').value_usd);
    expect(m.lending_figure_usd).toBe(bar('Lending').value_usd);
    expect(m.governed_figure_usd).toBe(w.governed_usd);
    expect(bar('Governed').value_usd).toBe(w.governed_usd);
    expect(m.spread_usd).toBe(w.spread_usd);

    for (const key of ['ussfcu_cfo_turn_show_break', 'ussfcu_cfo_reconcile_now'] as const) {
      const t = flowText(key);
      for (const v of [m.gl_figure_usd, m.ledger_figure_usd, m.lending_figure_usd, m.governed_figure_usd]) {
        expect(t, `${key} ${usdM(v)}`).toContain(usdM(v));
      }
    }
    expect(flowText('ussfcu_cfo_signal_1_loanloss')).toContain('$460K');
    expect(signals[0].metric_text).toContain(`$${w.spread_usd / 1000}K spread`);
  });

  it('counts three sources, three numbers', () => {
    const sources = w.bars.filter((b) => b.type === 'source');
    expect(sources).toHaveLength(3);
    expect(new Set(sources.map((b) => b.value_usd)).size).toBe(3);
    expect(signals[0].metric_text).toContain('3 sources, 3 numbers');
  });

  it('puts the governed figure inside the range of its sources', () => {
    const vals = w.bars.filter((b) => b.type === 'source').map((b) => b.value_usd);
    expect(w.governed_usd).toBeGreaterThanOrEqual(Math.min(...vals));
    expect(w.governed_usd).toBeLessThanOrEqual(Math.max(...vals));
  });

  it.todo(
    'loan-loss spread: reconciliation.json spread_usd 460000 (signals.json metric_text "$460K spread", chatFlows signal_1 and turn_show_break "$460K") vs the bars it summarises: Lending $14.88M − Thought Machine $14.41M = $470K. Left: Talk Track v4 speaks both "$460K spread" and all four bar figures (fourteen-six-two / -four-one / -eight-eight / -four-nine), so neither side can move without changing the talk track',
  );

  it('keeps the staff-hours figure the greeting and the signal both quote', () => {
    expect(signals[0].metrics.staff_hours_this_week).toBe(22);
    expect(flowText('ussfcu_cfo_greeting')).toContain('22 hours');
    expect(flowText('ussfcu_cfo_signal_1_loanloss')).toContain('22 hours');
  });

  it('names the charge-offs and sold loans the bar notes give as the cause', () => {
    expect(bar('Thought Machine').note).toContain('2 charge-offs');
    expect(bar('Lending').note).toContain('3 loans sold');
    expect(flowText('ussfcu_cfo_turn_show_break')).toContain('two charge-offs');
    expect(flowText('ussfcu_cfo_turn_show_break')).toContain('three loans');
  });
});

describe('USSFCU CFO — the CFO/Lending parity gap', () => {
  const d = reconciliation.divergence;
  const last = d.series[d.series.length - 1];

  it('ends the nine-month series on the balances the signal quotes', () => {
    expect(d.series).toHaveLength(9);
    expect(last.cfo * 1e9).toBeCloseTo(signals[1].metrics.cfo_board_balance_usd, -6);
    expect(last.lending * 1e9).toBeCloseTo(signals[1].metrics.lending_balance_usd, -6);
    expect(signals[1].metric_text).toBe(`${d.current_gap_pct}% gap · $${last.cfo.toFixed(2)}B vs $${last.lending.toFixed(2)}B`);
  });

  it('derives the 1.4% gap from the two balances', () => {
    const m = signals[1].metrics;
    const pct = ((m.cfo_board_balance_usd - m.lending_balance_usd) / m.lending_balance_usd) * 100;
    expect(Math.round(pct * 10) / 10).toBe(m.variance_pct);
    expect(m.variance_pct).toBe(d.current_gap_pct);
    expect(flowText('ussfcu_cfo_signal_2_parity')).toContain(`${d.current_gap_pct}% gap`);
  });

  it('quotes one recurrence figure in the card, the signal and the chat', () => {
    expect(d.recurrence).toBe(`${signals[1].metrics.recurrence_months} months`);
    expect(flowText('ussfcu_cfo_signal_2_parity')).toContain('7 of the last 9 months');
    expect(flowText('ussfcu_cfo_turn_parity_gap')).toContain('7 of the last 9 months');
  });

  it.todo(
    'parity recurrence: reconciliation.json divergence.recurrence "7 of last 9 months" (signals.json, chatFlows) vs the divergence.series itself, where CFO and Lending differ in 8 of the 9 months (only Oct is equal). Left: Talk Track v4 speaks "7 of the last 9 months", and no single-month change to the series is derivable from the fixture',
  );

  it('never has Lending above the CFO figure, which is the direction the drivers explain', () => {
    for (const p of d.series) expect(p.cfo, p.month).toBeGreaterThanOrEqual(p.lending);
  });

  it('lands the reconciled balance between the two it reconciles', () => {
    const t = flowText('ussfcu_cfo_reconcile_parity');
    expect(t).toContain('$1.41B');
    expect(1.41).toBeGreaterThan(last.lending);
    expect(1.41).toBeLessThan(last.cfo);
  });
});

describe('USSFCU CFO — the lineage gap and the forecast', () => {
  const f = reconciliation.forecast;

  it('counts the undocumented transformation points it draws', () => {
    const undocumented = lineage.transformations.filter((t) => !t.documented);
    expect(undocumented).toHaveLength(lineage.summary.undocumented_points);
    expect(signals[2].metrics.undocumented_transformation_points).toBe(undocumented.length);
    expect(flowText('ussfcu_cfo_turn_data_flow')).toContain(`${undocumented.length} transformation points`);
    // Each transformation joins two stages that exist, in order.
    const ids = lineage.stages.map((s) => s.id);
    for (const t of lineage.transformations) {
      expect(ids.indexOf(t.to) - ids.indexOf(t.from), t.id).toBe(1);
    }
  });

  it('quotes one lineage-gap count, reconstruction time and coverage everywhere', () => {
    const s = lineage.summary;
    const m = signals[2].metrics;
    expect(m.figures_lacking_lineage).toBe(s.figures_lacking_lineage);
    expect(m.avg_reconstruction_hours_each).toBe(s.avg_reconstruction_hours);
    expect(m.traceability_coverage_pct).toBe(s.traceability_coverage_pct);
    expect(f.traceability_before_pct).toBe(s.traceability_coverage_pct);
    expect(signals[2].metric_text).toContain(`${s.figures_lacking_lineage} figures`);
    for (const key of ['ussfcu_cfo_signal_3_lineage', 'ussfcu_cfo_turn_data_flow', 'ussfcu_cfo_time_cost'] as const) {
      expect(flowText(key), key).toContain(`${s.figures_lacking_lineage}`);
      expect(flowText(key), key).toContain(`${s.avg_reconstruction_hours} hours`);
    }
    expect(flowText('ussfcu_cfo_whats_open')).toContain(`from ${f.traceability_before_pct}% to ${f.traceability_after_pct}%`);
  });

  it('lists the six highest-risk figures as three high and three medium', () => {
    const g = lineage.top_gap_figures;
    expect(g).toHaveLength(6);
    expect(g.filter((x) => x.risk === 'high')).toHaveLength(3);
    expect(g.filter((x) => x.risk === 'medium')).toHaveLength(3);
    const t = flowText('ussfcu_cfo_highest_risk_figures');
    for (const x of g) expect(t, x.figure).toContain(x.figure);
  });

  it('derives the audit-close and reconciliation reductions from their before and after', () => {
    expect(Math.round(((f.manual_days - f.governed_days) / f.manual_days) * 100)).toBe(f.reduction_pct);
    expect(Math.round(((f.recon_hours_before - f.recon_hours_after) / f.recon_hours_before) * 100)).toBe(
      f.recon_hours_reduction_pct,
    );
    for (const key of ['ussfcu_cfo_turn_full_lineage', 'ussfcu_cfo_audit_timeline'] as const) {
      const t = flowText(key);
      expect(t, key).toContain(`${f.manual_days} days`);
      expect(t, key).toContain(`${f.governed_days} days`);
      expect(t, key).toContain(`${f.reduction_pct}%`);
    }
    expect(flowText('ussfcu_cfo_time_cost')).toContain(`${f.recon_hours_before} hours`);
    expect(flowText('ussfcu_cfo_time_cost')).toContain(`${f.recon_hours_after}`);
    expect(flowText('ussfcu_cfo_budget_estimate')).toContain(`${f.recon_hours_reduction_pct}%`);
  });

  it('makes the open audit items add up', () => {
    // "26 of the original 64 audit items remain open. Of those, 19 … and 7 …"
    const t = flowText('ussfcu_cfo_whats_open');
    expect(t).toContain('26 of the original 64');
    expect(19 + 7).toBe(26);
    expect(t).toContain('19 are reconciliation breaks');
    expect(t).toContain('7 are lineage-documentation tasks');
  });

  it('greets with the number of signals it has', () => {
    expect(flowText('ussfcu_cfo_greeting')).toContain(`${signals.length} governance signals`);
  });
});

describe('USSFCU CFO — sources and dates', () => {
  it('cites only sources the Data Sources page lists', () => {
    for (const s of signals) {
      for (const name of [...s.sources, ...s.confidence.signals_used]) {
        if (isPlatform(name)) continue;
        expect(isKnownSource(name), `${s.id} cites ${name}`).toBe(true);
      }
    }
    for (const st of lineage.stages) {
      expect(isKnownSource(st.subtitle) || isKnownSource(st.name), st.id).toBe(true);
    }
    expect(allFlows).not.toContain('Greenplum'); // the CFO's warehouse is Snowflake
  });

  it('stamps nothing after the demo morning, and validates before it timestamps', () => {
    for (const s of signals) {
      expect(new Date(s.timestamp) <= DEMO_TODAY, s.id).toBe(true);
      expect(new Date(s.confidence.validated_at) <= new Date(s.timestamp), s.id).toBe(true);
    }
    for (const d of dataSources) expect(new Date(d.lastSync) <= DEMO_TODAY, d.name).toBe(true);
  });
});
