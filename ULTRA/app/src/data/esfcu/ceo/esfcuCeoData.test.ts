/**
 * The CEO's board briefing has to agree with itself.
 *
 * The story: a well-capitalized credit union (≈$1.36B assets, ≈84,000
 * members, 9.62% net worth — real, from the Dec 2025 call report) whose
 * loan-to-share has climbed to 89.7% ($1.04B loans ÷ $1.16B shares, also real)
 * because loans grow +6.4% a year against shares +3.1%. On the baseline it
 * crosses a 92% internal ceiling in Q1 2027 and liquidity slips under a 10%
 * floor before then. Behind it sits the Howard University division: $2.7M of
 * shares and 490 members the stalled nightly mapping never folded in, which
 * is why the consolidated figure is "reconcile before you cite".
 *
 * Each of those numbers is printed on a signal card, a chart, the trust strip,
 * a slide, the narration and the slide chat — separate JSON files. These tests
 * pin them to one another and make every ratio derivable from the series under
 * it. They are tests of the story, not of the code. Genuine disagreements left
 * open are `it.todo` naming both values.
 */
import { describe, it, expect } from 'vitest';

import kpis from './kpis.json';
import signals from './signals.json';
import chatFlows from './chatFlows.json';
import trustStrip from './trustStrip.json';
import projection from './projection.json';
import loansVsShares from './loansVsShares.json';
import reconciliation from './reconciliation.json';
import anomalies from './anomalies.json';
import businessHealth from './businessHealth.json';
import performance from './performance.json';
import lineage from './lineage.json';
import boardBriefing from './boardBriefing.json';
import presentation from './presentation.json';
import presentationChat from './presentationChat.json';
import narration from './presentationNarration.json';
import dataSources from './dataSources.json';
import ceoConfig from '../flows/esfcu_ceo.js';

type Flow = { ai_message?: string; ai_response?: string; data_sources_used?: string[] };
const flows = chatFlows as Record<string, Flow>;
const say = (k: string) => flows[k]?.ai_message ?? flows[k]?.ai_response ?? '';
const sig = (id: string) => signals.find((s) => s.id === id)!;
const sum = (xs: number[]) => xs.reduce((n, x) => n + x, 0);
const round1 = (x: number) => Math.round(x * 10) / 10;
const pct = (a: number, b: number) => round1(((a - b) / b) * 100);

const DEMO_NOW = '2026-02-10T06:02:00'; // the overnight validation the whole briefing is "as of"
const series = loansVsShares.series;
const last = series[series.length - 1];
const yearAgo = series[series.length - 5];

describe('ESFCU CEO — loan-to-share, the one board-level number', () => {
  it('derives every quarterly ratio from the loans and shares beside it', () => {
    for (const q of series) expect(round1((q.loans / q.shares) * 100), q.period).toBe(q.ratio);
  });

  it('ends on the real NCUA anchor the KPI cites', () => {
    expect(last.real).toBe(true);
    expect(last.period).toBe(loansVsShares.real_anchor_period);
    expect(last.loans).toBe(1040);
    expect(last.shares).toBe(1160);
    expect(kpis.kpis.loan_to_share.sourceCitation).toContain('$1.04B loans');
    expect(kpis.kpis.loan_to_share.sourceCitation).toContain('$1.16B shares');
  });

  it('derives the +6.4% / +3.1% growth from the series rather than asserting it', () => {
    expect(pct(last.loans, yearAgo.loans)).toBe(loansVsShares.summary.loan_growth_yoy_pct);
    expect(pct(last.shares, yearAgo.shares)).toBe(loansVsShares.summary.share_growth_yoy_pct);
    expect(round1(last.ratio - series[0].ratio)).toBe(loansVsShares.summary.loan_to_share_delta_pts);
    expect(loansVsShares.callouts[0].text).toContain(`+${loansVsShares.summary.loan_to_share_delta_pts} pts`);
    // "Loans are growing twice as fast as shares."
    expect(Math.round(loansVsShares.summary.loan_growth_yoy_pct / loansVsShares.summary.share_growth_yoy_pct)).toBe(2);
  });

  it('quotes one ratio and one growth pair on the signal, the chart, the deck and the chat', () => {
    const s = sig('SIG-ESFCU-CEO-001');
    const sum_ = loansVsShares.summary;
    expect(s.metrics.loan_to_share_pct).toBe(sum_.loan_to_share_pct);
    expect(s.metrics.loan_growth_yoy_pct).toBe(sum_.loan_growth_yoy_pct);
    expect(s.metrics.share_growth_yoy_pct).toBe(sum_.share_growth_yoy_pct);
    expect(s.metrics.on_hand_liquidity_pct).toBe(sum_.on_hand_liquidity_pct);
    expect(s.metric_text).toContain(`${sum_.loan_to_share_pct}%`);
    expect(s.metrics.policy_ceiling_pct).toBe(loansVsShares.policy_ceiling_pct);
    expect(projection.ceiling_pct).toBe(loansVsShares.policy_ceiling_pct);
    expect(presentation.slides.trajectory.ceiling).toBe(loansVsShares.policy_ceiling_pct);

    const ev = presentation.slides.evidence;
    expect(ev.result.k).toBe(`${sum_.loan_to_share_pct}%`);
    expect(ev.rows.map((r) => r.rg)).toEqual([
      `+${sum_.loan_growth_yoy_pct}% YoY`,
      `+${sum_.share_growth_yoy_pct}% YoY`,
      'drifting',
    ]);
    expect(ev.rows[2].rv).toBe(`${sum_.on_hand_liquidity_pct}%`);
    expect(ev.trend.map((t) => t.v)).toEqual(series.map((q) => q.ratio));
    expect(presentation.slides.trajectory.series.map((q) => [q.loans, q.shares, q.ratio])).toEqual(
      series.map((q) => [q.loans, q.shares, q.ratio]),
    );
    expect(ev.trendAnnotation).toBe(`+${sum_.loan_to_share_delta_pts} pts`);

    const perf = performance.kpis.find((k) => k.id === 'loan_to_share')!;
    expect(perf.value).toBe(`${sum_.loan_to_share_pct}%`);
    expect(perf.spark).toEqual(series.map((q) => q.ratio));
    expect(perf.delta).toContain(`+${sum_.loan_to_share_delta_pts} pts`);

    for (const k of ['esfcu_ceo_signal_1_liquidity', 'esfcu_ceo_turn_liquidity']) {
      expect(say(k), k).toContain(`${sum_.loan_growth_yoy_pct}%`);
      expect(say(k), k).toContain(`${sum_.share_growth_yoy_pct}%`);
    }
    expect(say('esfcu_ceo_turn_liquidity')).toContain(`${sum_.on_hand_liquidity_pct}%`);
    expect(boardBriefing.sections.find((s_) => s_.id === 'issue')!.text).toContain(`${sum_.loan_growth_yoy_pct}%`);
    expect(narration.narration.trajectory).toContain('eighty-four-point-four to eighty-nine-point-seven');
  });

  it('quotes the governed ratio as the spec words it ("near 89%") everywhere the prose says "near"', () => {
    // 1,040 ÷ 1,160 = 89.7%. The ESFCU spec says "near 89%"; 89.7% is fairly
    // near 89, so the spec's wording stands and must be the same everywhere.
    expect(loansVsShares.summary.loan_to_share_pct).toBeGreaterThan(89);
    expect(loansVsShares.summary.loan_to_share_pct).toBeLessThan(90);
    const quotes = [
      sig('SIG-ESFCU-CEO-001').description,
      ...['esfcu_ceo_greeting', 'esfcu_ceo_signal_1_liquidity', 'esfcu_ceo_where_stands', 'esfcu_ceo_turn_liquidity', 'esfcu_ceo_turn_board_briefing'].map(say),
      boardBriefing.sections.find((s_) => s_.id === 'issue')!.text,
      presentation.slides.situational.callout,
    ];
    for (const q of quotes) expect(q).toContain('near 89%');
    expect(JSON.stringify(presentationChat).match(/near (\d+)%/g)).toEqual(['near 89%', 'near 89%']);
    expect(narration.narration.situational).toContain('near eighty-nine percent');
  });
});

describe('ESFCU CEO — the projection', () => {
  const ps = projection.series;

  it('starts from the Q4 2025 actual and keeps the campaign at or under the baseline', () => {
    expect(ps[0].actual).toBe(true);
    expect(ps[0].base).toBe(last.ratio);
    expect(ps[0].campaign).toBe(last.ratio);
    for (const p of ps) {
      expect(p.campaign, p.period).toBeLessThanOrEqual(p.base);
      expect(p.band_low, p.period).toBeLessThanOrEqual(p.campaign);
      expect(p.band_high, p.period).toBeGreaterThanOrEqual(p.campaign);
    }
    for (let i = 1; i < ps.length; i++) expect(ps[i].base, ps[i].period).toBeGreaterThan(ps[i - 1].base);
  });

  it('crosses the ceiling in the quarter every label names', () => {
    const crossing = ps.find((p) => p.base >= projection.ceiling_pct)!;
    expect(crossing.period).toBe(projection.crossing_period);
    expect(projection.crossing_label).toContain(projection.crossing_period);
    expect(presentation.slides.trajectory.warning).toContain(projection.crossing_period);
    // The campaign path never reaches it.
    expect(Math.max(...ps.map((p) => p.campaign))).toBeLessThan(projection.ceiling_pct);
    // "Holds the ratio roughly flat through Q4" — within a point of the start.
    const throughQ4 = ps.slice(0, ps.findIndex((p) => p.period === 'Q4 2026') + 1);
    expect(throughQ4).toHaveLength(5);
    for (const p of throughQ4) expect(Math.abs(p.campaign - last.ratio), p.period).toBeLessThanOrEqual(1);
  });

  it('drops liquidity under the floor before the ceiling is reached, as the chat says', () => {
    const liq = projection.liquidity;
    expect(liq.series[0].base).toBe(loansVsShares.summary.on_hand_liquidity_pct);
    const firstUnder = liq.series.findIndex((p) => p.base < liq.floor_pct);
    const crossingIdx = ps.findIndex((p) => p.period === projection.crossing_period);
    expect(firstUnder).toBeGreaterThan(0);
    expect(firstUnder).toBeLessThan(crossingIdx);
    expect(say('esfcu_ceo_turn_projection')).toContain('below your comfort floor before then');
    for (const p of liq.series) expect(p.campaign, p.period).toBeGreaterThanOrEqual(liq.floor_pct);
    // The slide chat quotes "around 9.6% by Q4 against a 10% floor".
    const q4 = liq.series.find((p) => p.period === 'Q4 2026')!;
    const chat = JSON.stringify(presentationChat);
    expect(chat).toContain(`around ${q4.base}% by Q4 against a ${liq.floor_pct}% floor`);
  });

  it('recommends exactly one option, and the deck and closing marks quote its confidences', () => {
    expect(projection.options.filter((o) => o.recommended).map((o) => o.id)).toEqual(['opt-both']);
    const deck = presentation.slides.resolution.options;
    expect(deck.map((o) => o.recommended)).toEqual(projection.options.map((o) => o.recommended));
    projection.options.forEach((o, i) => {
      expect(deck[i].attrs.map((a) => a.v), o.id).toEqual([
        o.attributes.timeline,
        o.attributes.cost,
        o.attributes.liquidity_impact,
      ]);
    });
    const marks = presentation.closing.steps.map((s) => s.marks.find((m) => m.l === 'Modeled confidence')?.v);
    expect(marks[0]).toBe(`${projection.options[0].confidence}%`);
    expect(marks[1]).toBe(`${projection.options[1].confidence}%`);
    expect(presentation.slides.resolution.note2).toBe(projection.closing_note);
  });

  it('quotes the measured and modelled confidences the slide chat explains', () => {
    const chat = JSON.stringify(presentationChat);
    expect(chat).toContain(`${loansVsShares.confidence}% on the historical series`);
    expect(chat).toContain(`${projection.confidence}% on the forward path`);
  });
});

describe('ESFCU CEO — the Howard University division', () => {
  const [shares, members] = reconciliation.items;

  it('makes each delta the ledger minus what the warehouse carries', () => {
    for (const item of reconciliation.items) {
      expect(item.divisionValue - item.mappedValue, item.id).toBe(item.delta);
    }
    expect(shares.enterpriseValue + shares.delta).toBe(1163100000);
    expect(shares.trueConsolidatedDisplay).toBe('$1,163.1M');
    expect(members.enterpriseValue + members.delta).toBe(84610);
    expect(members.trueConsolidatedDisplay).toBe('84,610');
    // The enterprise share balance is the same $1.16B the ratio divides by.
    expect(Math.round(shares.enterpriseValue / 1e7) / 100).toBe(last.shares / 1000);
  });

  it('quotes one $2.7M / 490 gap on the signal, the trust strip, the deck and the closing slide', () => {
    const s = sig('SIG-ESFCU-CEO-002');
    const w = trustStrip.widgets.post_merger_reconciliation;
    expect(s.metrics.share_delta_usd).toBe(shares.delta);
    expect(s.metrics.member_delta).toBe(members.delta);
    expect(w.share_delta_usd).toBe(shares.delta);
    expect(w.member_delta).toBe(members.delta);
    expect(w.summary).toContain(shares.deltaDisplay);
    expect(w.detail).toContain(shares.deltaDisplay);
    expect(w.detail).toContain(`by ${members.delta}`);
    const close = presentation.closing.steps[2];
    expect(close.body).toContain(`${shares.deltaDisplay} share and ${members.delta}-member gap`);
    expect(close.marks.find((m) => m.l === 'Open delta')!.v).toBe(`${shares.deltaDisplay} · ${members.delta} members`);
    const consolidated = lineage.figures.find((f) => f.id === 'consolidated_deposits')!;
    expect(consolidated.chain.some((c) => c.note.includes(shares.divisionDisplay))).toBe(true);
    expect(consolidated.chain.some((c) => c.note.includes(shares.mappedDisplay))).toBe(true);
    expect(consolidated.chain.some((c) => c.note.includes(`${shares.deltaDisplay} unmapped`))).toBe(true);
    expect(consolidated.confidence).toBe(s.confidence.score);
    expect(consolidated.warning).toBe(reconciliation.cite_warning);
    expect(w.cite_warning).toBe(reconciliation.cite_warning);
  });

  it('carries the warehouse view of the division into the membership segments', () => {
    expect(sum(businessHealth.segments.map((s) => s.members))).toBe(businessHealth.segments_total);
    expect(businessHealth.segments_total).toBe(members.enterpriseValue);
    expect(businessHealth.segments.find((s) => s.segment.startsWith('Howard'))!.members).toBe(members.mappedValue);
    expect(businessHealth.division.members).toBe(members.divisionValue);
    expect(performance.membership.segments.map((s) => s.members)).toEqual(businessHealth.segments.map((s) => s.members));
    expect(performance.membership.note).toContain(members.enterpriseDisplay);
    expect(performance.membership.note).toContain(members.mappedDisplay);
    expect(performance.membership.note).toContain(`${members.delta} more`);
    // The membership system holds the legacy base: the warehouse less the division it carries.
    const ms = dataSources.find((d) => d.name === 'Membership System')!;
    expect(ms.recordCount).toBe(members.enterpriseValue - members.mappedValue);
    const ledger = dataSources.find((d) => d.name === 'Howard University Division Ledger')!;
    expect(ledger.recordCount).toBe(members.divisionValue);
    expect(ledger.status).toBe('partial');
    expect(sig('SIG-ESFCU-CEO-004').metrics.primary_depositor_rate_division_pct).toBe(
      businessHealth.division.primary_depositor_rate_pct,
    );
  });

  it('dates the two stalls consistently and before the briefing', () => {
    expect(sig('SIG-ESFCU-CEO-002').metrics.nightly_job_failures_this_month).toBe(2);
    expect(anomalies.items[0].metric_text).toBe('2 failures this month · last stall 9 Feb');
    expect(anomalies.items[0].detail).toContain('3 and 9 February');
    expect(reconciliation.cause).toContain('most recently on 9 February');
    for (const item of reconciliation.items) {
      expect(item.lineage.find((l) => l.stage === 'Mapping')!.note).toContain('last completed run 8 February');
    }
    expect(trustStrip.widgets.pipeline_health.detail).toContain('second failure this month');
  });
});

describe('ESFCU CEO — the real anchors and the tiles', () => {
  it('quotes assets, members and net worth identically everywhere', () => {
    const perf = Object.fromEntries(performance.kpis.map((k) => [k.id, k]));
    expect(perf.assets.value).toBe(businessHealth.assets.display);
    expect(perf.members.value).toBe(businessHealth.membership.display);
    expect(perf.net_worth.value).toBe(`${businessHealth.capital.net_worth_ratio_pct}%`);
    expect(perf.assets.spark[perf.assets.spark.length - 1]).toBe(businessHealth.assets.value_usd / 1e9);
    expect(performance.assetGrowth.series.map((q) => q.assets)).toEqual(perf.assets.spark);
    expect(perf.members.spark).toEqual(businessHealth.membership.sparkline);
    expect(perf.members.spark[perf.members.spark.length - 1]).toBe(businessHealth.membership.value);
    expect(perf.net_worth.spark[perf.net_worth.spark.length - 1]).toBe(businessHealth.capital.net_worth_ratio_pct);
    expect(performance.capital.netWorthRatio).toBe(businessHealth.capital.net_worth_ratio_pct);

    const capital = sig('SIG-ESFCU-CEO-005');
    expect(capital.metrics.net_worth_ratio_pct).toBe(businessHealth.capital.net_worth_ratio_pct);
    expect(capital.metrics.well_capitalized_threshold_pct).toBe(businessHealth.capital.threshold_pct);
    expect(capital.metric_text).toContain(`${capital.metrics.net_worth_ratio_pct}%`);
    expect(sig('SIG-ESFCU-CEO-004').metrics.members).toBe(businessHealth.membership.value);

    const tiles = presentation.slides.situational.tiles.map((t) => t.k);
    expect(tiles).toEqual([businessHealth.assets.display, businessHealth.membership.display, '9.62%']);
    for (const t of [say('esfcu_ceo_greeting'), say('esfcu_ceo_where_stands'), boardBriefing.sections[0].text]) {
      expect(t).toContain('9.62%');
      expect(t).toContain('$1.36B');
      expect(t).toContain('84,000');
    }
  });

  it('derives membership growth from its own sparkline', () => {
    const s = businessHealth.membership.sparkline;
    expect(pct(s[s.length - 1], s[s.length - 5])).toBe(businessHealth.membership.growth_yoy_pct);
  });

  it('makes each composition chart sum to 100%', () => {
    expect(sum(performance.loanPortfolio.segments.map((s) => s.pct))).toBe(100);
    expect(sum(performance.deposits.segments.map((s) => s.pct))).toBe(100);
    expect(performance.loanPortfolio.total).toBe(`$${last.loans / 1000}B`);
    expect(performance.deposits.total).toBe(`$${last.shares / 1000}B`);
  });

  it('counts 13 branches wherever it counts them', () => {
    expect(businessHealth.footprint.branches).toBe(13);
    expect(presentation.slides.situational.tiles[1].s).toContain('13 branches');
    expect(boardBriefing.sections[0].text).toContain('13 Maryland branches');
    expect(performance.membership.note).toContain('13 Maryland branches');
  });

  it('quotes one data-trust score on the tile, the strip and the briefing', () => {
    expect(trustStrip.data_trust_score).toBe(kpis.kpis.data_trust.confidence);
    expect(boardBriefing.confidence).toBe(trustStrip.data_trust_score);
    expect(boardBriefing.confidence_line).toContain(`${trustStrip.data_trust_score}%`);
    expect(presentation.meta.confidenceLine).toContain(`${trustStrip.data_trust_score}%`);
  });

  it('keeps the lineage values equal to the figures they trace', () => {
    const f = Object.fromEntries(lineage.figures.map((x) => [x.id, x]));
    expect(f.enterprise_deposits.value).toBe(reconciliation.items[0].enterpriseDisplay);
    expect(f.loan_to_share.value).toBe(`${last.ratio}%`);
    expect(f.assets.value).toBe(businessHealth.assets.display);
    expect(f.net_worth.value).toBe(`${businessHealth.capital.net_worth_ratio_pct}%`);
    expect(f.loan_to_share.confidence).toBe(sig('SIG-ESFCU-CEO-001').confidence.score);
    expect(f.net_worth.confidence).toBe(sig('SIG-ESFCU-CEO-005').confidence.score);
    for (const x of lineage.figures) {
      const end = x.chain[x.chain.length - 1];
      if (x.warning) expect(end.note, x.id).not.toMatch(/^Safe to cite/);
    }
    // "Loaded 05:52 · 2.1M records" is the core's own sync.
    const core = dataSources.find((d) => d.name === 'Core Banking System')!;
    expect(core.recordCount).toBe(2_100_000);
    expect(core.lastSync!.slice(11, 16)).toBe('05:52');
    expect(f.enterprise_deposits.chain[1].note).toBe('Loaded 05:52 · 2.1M records');
  });
});

describe('ESFCU CEO — seasonality and the calendar', () => {
  const months = performance.seasonality.series;

  it('puts the summer draw at the low month and the inflow at the sharpest rise', () => {
    const low = months.reduce((a, b) => (b.index < a.index ? b : a));
    expect(low.m).toBe(performance.seasonality.drawMonth);
    const rises = months.slice(1).map((m, i) => ({ m: m.m, d: m.index - months[i].index }));
    const sharpest = rises.reduce((a, b) => (b.d > a.d ? b : a));
    expect(sharpest.m).toBe(performance.seasonality.inflowMonth);
    // "summer_draw_pct 2.4" is the July dip below the annual mean of 100.
    expect(round1(100 - low.index)).toBe(sig('SIG-ESFCU-CEO-003').metrics.summer_draw_pct);
  });

  it('lands the signal’s week counts in the months the metric text names', () => {
    const s = sig('SIG-ESFCU-CEO-003');
    const from = new Date(s.timestamp);
    const at = (w: number) => new Date(from.getTime() + w * 7 * 864e5);
    const draw = at(s.metrics.weeks_to_summer_draw!);
    const inflow = at(s.metrics.weeks_to_inflow_window!);
    // ~Jul: within a fortnight of July.
    expect(draw.getTime()).toBeGreaterThanOrEqual(new Date('2026-06-17').getTime());
    expect(draw.getTime()).toBeLessThanOrEqual(new Date('2026-07-31').getTime());
    expect(inflow.getMonth()).toBe(8); // September
    expect(s.metric_text).toBe(`Summer draw ~${performance.seasonality.drawMonth} · inflow window ~${performance.seasonality.inflowMonth}`);
  });

  it('launches the campaign ahead of the inflow window it is timed to', () => {
    const ms = performance.outlook.milestones;
    const launch = ms.find((m) => m.label === 'Campaign launch')!;
    const inflow = ms.find((m) => m.label === 'Fall inflow window')!;
    expect(launch.when).toBe('Aug');
    expect(inflow.when).toBe(performance.seasonality.inflowMonth);
    expect(boardBriefing.recommended_actions[0].timeframe).toContain('August');
    expect(narration.narration.nextSteps).toContain('launches in August');
    expect(narration.narration.nextSteps).toContain('September inflow');
    expect(ms.filter((m) => m.state === 'current')).toHaveLength(1);
  });
});

describe('ESFCU CEO — signals, dates, wiring and sources', () => {
  it('carries five signals with exactly one primary and one critical', () => {
    expect(signals).toHaveLength(5);
    expect(signals.filter((s) => s.primary).map((s) => s.id)).toEqual(['SIG-ESFCU-CEO-001']);
    expect(signals.filter((s) => s.severity === 'critical')).toHaveLength(1);
    for (const s of signals) {
      expect(s.action, s.id).toBeTruthy();
      expect(s.timestamp <= DEMO_NOW, s.id).toBe(true);
      expect(s.confidence.validated_at <= s.timestamp, s.id).toBe(true);
    }
  });

  it('keeps every sync and validation on or before the briefing morning', () => {
    for (const d of dataSources) if (d.lastSync) expect(d.lastSync <= DEMO_NOW, d.name).toBe(true);
    for (const v of [kpis.validated_at, trustStrip.validated_at, reconciliation.validated_at]) {
      expect(v <= DEMO_NOW, v).toBe(true);
    }
    // The trust strip's load times match each source's own last sync.
    const loaded = Object.fromEntries(trustStrip.widgets.pipeline_health.sources.map((s) => [s.name, s.loaded_at]));
    expect(dataSources.find((d) => d.name === 'Core Banking System')!.lastSync!.slice(11, 16)).toBe(loaded['Core Banking']);
    for (const name of ['Finance & ALM Workbook', 'Membership System', 'Enterprise Data Warehouse']) {
      expect(dataSources.find((d) => d.name === name)!.lastSync!.slice(11, 16), name).toBe(loaded[name]);
    }
  });

  it('counts six of seven sources loaded, with the division the one stalled', () => {
    const src = trustStrip.widgets.pipeline_health.sources;
    expect(src).toHaveLength(7);
    expect(src.filter((s) => s.state === 'good')).toHaveLength(6);
    expect(trustStrip.widgets.pipeline_health.summary).toBe('6 of 7 sources loaded · 1 stalled');
    expect(src.find((s) => s.state === 'critical')!.name).toBe('Howard University Division Ledger');
    expect(narration.narration.assurance).toContain('Six of seven sources');
    expect(trustStrip.widgets.open_audit_issues.open_count).toBe(4);
    expect(trustStrip.widgets.open_audit_issues.summary).toContain('4 open');
  });

  it.todo(
    'The trust strip lists "BI & Reporting Layer" as the seventh loaded source; dataSources.json has no such source and lists "Governance & Lineage Layer" instead — the two seven-source lists differ',
  );

  it('routes every chip and sequence entry to a turn that exists', () => {
    const keys = new Set(Object.keys(flows));
    for (const [chip, key] of Object.entries(ceoConfig.chipToFlowKey)) {
      if (key.startsWith('__')) continue;
      expect(keys.has(key), chip).toBe(true);
    }
    for (const k of [...ceoConfig.signalSequence, ...ceoConfig.askTurnSequence, ceoConfig.actionTurnKey]) {
      expect(keys.has(k), k).toBe(true);
    }
    const ids = new Set(boardBriefing.recommended_actions.map((a) => a.id));
    for (const id of Object.keys(ceoConfig.actionConfirmMap)) expect(ids.has(id), id).toBe(true);
  });

  it('cites only listed data sources — bar the pinned names', () => {
    const norm = (s: string) => s.toLowerCase().replace(/\s+system$/, '').trim();
    const known = new Set(dataSources.map((d) => norm(d.name)));
    const cited = new Set<string>();
    for (const f of Object.values(flows)) for (const s of f.data_sources_used ?? []) cited.add(s);
    for (const s of signals) for (const x of [...s.sources, ...s.confidence.signals_used]) cited.add(x);
    const walk = (o: unknown): void => {
      if (Array.isArray(o)) o.forEach(walk);
      else if (o && typeof o === 'object') {
        for (const [k, v] of Object.entries(o)) {
          if (k === 'sources' && Array.isArray(v)) v.forEach((x) => typeof x === 'string' && cited.add(x));
          else walk(v);
        }
      }
    };
    walk(presentationChat);
    // "Public record" cites the real, published facts (founding year, awards), not a system.
    const unknown = [...cited].filter((s) => s !== 'Public record' && !known.has(norm(s))).sort();
    // Pinned so a new unlisted name fails; see the todo below.
    expect(unknown).toEqual([
      'Branch Deposit Data',
      'Finance & Call Report',
      'Historical Deposit Patterns',
      'Lending System',
      'Radiant Intelligence Layer',
    ]);
  });

  it.todo(
    'Chat, signals and slide chat cite "Lending System", "Finance & Call Report", "Historical Deposit Patterns", "Branch Deposit Data" and "Radiant Intelligence Layer"; dataSources.json lists none of them by that name (its lending source is "Loan Origination & Servicing")',
  );
});
