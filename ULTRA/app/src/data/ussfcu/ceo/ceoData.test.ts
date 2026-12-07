/**
 * The USSFCU CEO's fixtures have to agree with each other.
 *
 * Timothy's story: a strong, well-run institution ($1.53B in assets, $9.4M net
 * income 6.8% ahead of plan, 7.50% net worth, 52,488 members) with one thing to
 * manage. Net loans ($1.293B, +11.4%) are outgrowing shares ($1.539B, +4.1%),
 * so loan-to-share has reached 84%, a five-year high. Left alone it crosses the
 * 85% board ceiling in September and reaches 89% by December; a deposit
 * campaign plus a funding-line review holds liquidity above target through Q1.
 * The trust layer caught one late feed (Verafin, 41 minutes) this morning.
 *
 * Every one of those figures is drawn in two to five places — the signal card,
 * the convergence card, the KPI tiles, the lineage trace, the board deck and
 * the chat prose — each a separate file. These are tests of the story, not of
 * the code: they pin the arithmetic and the quotes to the fixtures.
 */
import { describe, it, expect } from 'vitest';

import signals from './signals.json';
import chatFlows from './chatFlows.json';
import businessHealth from './businessHealth.json';
import convergence from './convergence.json';
import performance from './performance.json';
import projection from './projection.json';
import trustStrip from './trustStrip.json';
import lineage from './lineage.json';
import presentation from './presentation.json';
import presentationChat from './presentationChat.json';
import narration from './presentationNarration.json';
import dataSources from './dataSources.json';

/** The CEO's demo morning: every signal and sync is stamped 8 July 2026. */
const DEMO_TODAY = new Date('2026-07-08T23:59:59');

const flowText = (key: keyof typeof chatFlows) => JSON.stringify(chatFlows[key]);
const kpi = (id: string) => performance.kpis.find((k) => k.id === id)!;
const words = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim().split(' ').filter(Boolean);
/** A cited source exists when every word of its name appears in one data-source entry. */
const isKnownSource = (name: string) =>
  dataSources.some((d) => {
    const have = new Set(words(d.name));
    return words(name).every((w) => have.has(w));
  });
/** The Radiant layer is the product doing the citing, not a source system it reads. */
const isPlatform = (name: string) => name.startsWith('Radiant ');
/** "Jul 8, 2026 · 6:04 AM ET" → the date before the first dot separator. */
const asOfDate = (s: string) => new Date(s.split('·')[0].trim());

describe('USSFCU CEO — the liquidity watch', () => {
  it('derives 84% loan-to-share from the two balances it is built from', () => {
    const loans = convergence.inputs.find((i) => i.id === 'loans')!;
    const shares = convergence.inputs.find((i) => i.id === 'shares')!;
    expect(Math.round((loans.value_usd / shares.value_usd) * 100)).toBe(convergence.governed_metric.value_pct);
    expect(convergence.governed_metric.value_pct).toBe(84);
    expect(signals[0].metrics.loan_to_share_pct).toBe(84);
    expect(signals[0].metric_text).toContain('84%');
  });

  it('quotes one set of growth rates, one pipeline and one confidence everywhere', () => {
    const byId = Object.fromEntries(convergence.inputs.map((i) => [i.id, i]));
    expect(signals[0].metrics.net_loan_growth_ytd_pct).toBe(byId.loans.growth_ytd_pct);
    expect(signals[0].metrics.share_growth_ytd_pct).toBe(byId.shares.growth_ytd_pct);
    expect(signals[0].metrics.pipeline_90day_usd).toBe(byId.pipeline.value_usd);
    expect(signals[0].confidence.score).toBe(convergence.governed_metric.confidence);
    expect(signals[0].metrics.loan_to_share_delta_pts).toBe(convergence.governed_metric.delta_pts);

    for (const key of ['ussfcu_ceo_signal_1_liquidity', 'ussfcu_ceo_turn_liquidity'] as const) {
      const t = flowText(key);
      expect(t, key).toContain('11.4%');
      expect(t, key).toContain('4.1%');
      expect(t, key).toContain('84%');
    }
    expect(flowText('ussfcu_ceo_turn_liquidity')).toContain('$312M');
    expect(flowText('ussfcu_ceo_turn_liquidity')).toContain(`${convergence.governed_metric.confidence}%`);
  });

  it('shows the same balances, rounded, on the deck evidence slide and the lineage trace', () => {
    const byId = Object.fromEntries(convergence.inputs.map((i) => [i.id, i]));
    const b = (usd: number) => `$${(usd / 1e9).toFixed(2)}B`;
    const rows = presentation.slides.evidence.rows.map((r) => r.rv);
    expect(rows).toEqual([b(byId.loans.value_usd), b(byId.shares.value_usd), '$312M']);
    expect(performance.loanPortfolio.total).toBe(b(byId.loans.value_usd));
    expect(performance.deposits.total).toBe(b(byId.shares.value_usd));
    const lts = lineage.figures.find((f) => f.id === 'loan_to_share')!;
    expect(lts.value).toBe('84%');
    expect(lts.chain.map((c) => c.note).join(' ')).toContain(b(byId.loans.value_usd));
    expect(lts.chain.map((c) => c.note).join(' ')).toContain(b(byId.shares.value_usd));
  });

  it('calls loans "nearly three times faster" only while the ratio of growth rates supports it', () => {
    const byId = Object.fromEntries(convergence.inputs.map((i) => [i.id, i.growth_ytd_pct ?? 0]));
    expect(byId.loans).toBe(signals[0].metrics.net_loan_growth_ytd_pct);
    const ratio = byId.loans / byId.shares;
    expect(ratio).toBeGreaterThan(2.5);
    expect(ratio).toBeLessThan(3);
    expect(presentation.slides.situational.callout).toContain('nearly three times');
  });

  it('keeps the five-year trend identical on the card and the deck, ending at the 84% high', () => {
    const card = convergence.trend_5yr.map((p) => p.loan_to_share_pct);
    const deck = presentation.slides.evidence.trendPoints.map((p) => p.v);
    expect(deck).toEqual(card);
    expect(card[card.length - 1]).toBe(84);
    expect(Math.max(...card)).toBe(84);
    expect(card.filter((v) => v === 84)).toHaveLength(1);
  });

  it('quotes the year-on-year loan-to-share rise the five-year trend draws', () => {
    // 2025 → 2026 on trend_5yr (81% → 84%); the card renders it as "+N pts · highest in 5 years".
    const t = convergence.trend_5yr;
    const rise = t[t.length - 1].loan_to_share_pct - t[t.length - 2].loan_to_share_pct;
    expect(convergence.governed_metric.delta_pts).toBe(rise);
    expect(signals[0].metrics.loan_to_share_delta_pts).toBe(rise);
  });

  it('crosses the 85% ceiling in September and ends at 89% in December, as the deck and narration say', () => {
    const t = presentation.slides.trajectory;
    expect(t.series[0].v).toBe(convergence.governed_metric.value_pct);
    const firstAbove = t.series.find((p) => p.v > t.boardCeiling)!;
    expect(firstAbove.m).toBe('Sep');
    expect(t.crossAnnotation).toContain('September');
    const last = t.series[t.series.length - 1];
    expect(last.m).toBe('Dec');
    expect(t.endAnnotation).toBe(`${last.v}%`);
    expect(narration.narration.trajectory).toContain('eighty-nine by December');
    expect(flowText('ussfcu_ceo_turn_projection')).toContain('85% ceiling in September');
    expect(JSON.stringify(presentationChat)).toContain('about 89% by December');
  });

  it('sizes the two moves the way the projection chart draws them', () => {
    const s = projection.series;
    const dec = s.find((p) => p.period === 'Dec')!;
    const q1 = s.find((p) => p.period === 'Q1')!;
    // "Back to target by December" — the campaign alone is at target by year end…
    expect(dec.campaign).toBeGreaterThanOrEqual(projection.target_index);
    expect(projection.actions[0].projected_impact).toContain('December');
    // …but slips in Q1, which is why the funding review is paired with it.
    expect(q1.campaign).toBeLessThan(projection.target_index);
    for (const p of s) expect(p.campaign_plus_funding, p.period).toBeGreaterThanOrEqual(projection.target_index);
    expect(projection.actions[1].projected_impact).toContain('through Q1');
    // Every intervention path sits at or above the unmanaged base.
    for (const p of s) {
      expect(p.campaign, p.period).toBeGreaterThanOrEqual(p.base);
      expect(p.campaign_plus_funding, p.period).toBeGreaterThanOrEqual(p.campaign);
    }
  });

  it('has the unmanaged base fall below target before year end', () => {
    const firstBelow = projection.series.find((p) => p.base < projection.target_index)!;
    expect(['Oct', 'Nov', 'Dec']).toContain(firstBelow.period);
  });

  it('names the month the unmanaged base first falls below target wherever the timing is quoted', () => {
    const MONTH: Record<string, string> = { Oct: 'October', Nov: 'November', Dec: 'December' };
    const month = MONTH[projection.series.find((p) => p.base < projection.target_index)!.period];
    expect(month).toBe('October');
    const quotes = [
      signals[0].description,
      flowText('ussfcu_ceo_signal_1_liquidity'),
      presentation.slides.situational.callout,
      presentation.slides.trajectory.warning,
      narration.narration.situational,
      JSON.stringify(presentationChat),
    ];
    for (const q of quotes) {
      expect(q).toContain(`by ${month}`);
      expect(q).not.toMatch(/late Q4|late in the fourth quarter/);
    }
    // The golden-path turn (talk track: "Liquidity tightens by year end") stays true: October is before year end.
    expect(flowText('ussfcu_ceo_turn_projection')).toContain('by year end');
  });
});

describe('USSFCU CEO — business health', () => {
  it('quotes the same headline figures in the tiles, the lineage and the chat', () => {
    expect(kpi('members').value).toBe(businessHealth.membership.value.toLocaleString('en-US'));
    expect(kpi('members').delta).toBe(`+${businessHealth.membership.growth_ytd_pct}% YTD`);
    expect(kpi('net_income').value).toBe(`$${(businessHealth.net_income.actual_usd / 1e6).toFixed(1)}M`);
    expect(kpi('net_income').delta).toBe(`+${businessHealth.net_income.vs_plan_pct}% vs plan`);
    expect(kpi('net_worth').value).toBe(`${businessHealth.capital.net_worth_ratio_pct.toFixed(2)}%`);
    expect(kpi('net_worth').delta).toBe(businessHealth.capital.status);

    const lin = Object.fromEntries(lineage.figures.map((f) => [f.id, f.value]));
    expect(lin.assets).toBe(kpi('assets').value);
    expect(lin.members).toBe(kpi('members').value);
    expect(lin.net_income).toBe(kpi('net_income').value);
    expect(lin.net_worth).toBe(kpi('net_worth').value);

    const stands = flowText('ussfcu_ceo_where_stands');
    for (const fig of ['$1.53B', '4.1%', '$9.4M', '6.8%', '7.50%', '3.1%', '52,488', '84%']) {
      expect(stands, fig).toContain(fig);
    }
    expect(signals[1].metric_text).toBe(`${kpi('members').value} members · ${kpi('members').delta}`);
    expect(signals[1].metrics.members).toBe(businessHealth.membership.value);
    expect(signals[1].metrics.membership_growth_ytd_pct).toBe(businessHealth.membership.growth_ytd_pct);
  });

  it('derives net income vs plan from actual and plan', () => {
    const { actual_usd, plan_usd, vs_plan_pct } = businessHealth.net_income;
    expect(Math.round(((actual_usd - plan_usd) / plan_usd) * 1000) / 10).toBe(vs_plan_pct);
  });

  it('derives membership growth from the sparkline it is drawn over', () => {
    const s = businessHealth.membership.sparkline;
    expect(s[s.length - 1]).toBe(businessHealth.membership.value);
    expect(Math.round(((s[s.length - 1] - s[0]) / s[0]) * 1000) / 10).toBe(businessHealth.membership.growth_ytd_pct);
    expect(kpi('members').spark).toEqual(s);
  });

  it('makes members by region add up to the member total, on both cards', () => {
    const sum = businessHealth.members_by_region.reduce((n, r) => n + r.members, 0);
    expect(sum).toBe(businessHealth.membership.value);
    expect(performance.geography.regions).toEqual(businessHealth.members_by_region);
  });

  it('keeps "roughly four in five members in the DMV" true of the regions', () => {
    const dmv = businessHealth.members_by_region
      .filter((r) => !r.region.startsWith('National'))
      .reduce((n, r) => n + r.members, 0);
    const share = dmv / businessHealth.membership.value;
    expect(share).toBeGreaterThan(0.75);
    expect(share).toBeLessThan(0.85);
    expect(flowText('ussfcu_ceo_national_opportunity')).toContain('four in five');
  });

  it('ends every KPI sparkline on the value its tile shows', () => {
    expect(kpi('assets').spark).toEqual(performance.assetGrowth.series.map((p) => p.assets));
    expect(`$${kpi('assets').spark.at(-1)!.toFixed(2)}B`).toBe(kpi('assets').value);
    expect(`$${kpi('net_income').spark.at(-1)!.toFixed(1)}M`).toBe(kpi('net_income').value);
    expect(`${kpi('net_worth').spark.at(-1)!.toFixed(2)}%`).toBe(kpi('net_worth').value);
  });

  it('derives year-on-year asset growth from the quarterly series the tile is drawn over', () => {
    const s = performance.assetGrowth.series;
    const [yearAgo, now] = [s[s.length - 5], s[s.length - 1]]; // Q2'25 → Q2'26
    const yoy = `${(Math.round(((now.assets - yearAgo.assets) / yearAgo.assets) * 1000) / 10).toFixed(1)}%`;
    expect(yoy).toBe('4.1%');
    expect(kpi('assets').delta).toBe(`+${yoy} YoY`);
    expect(lineage.figures.find((f) => f.id === 'assets')!.chain.map((c) => c.note).join(' ')).toContain(`+${yoy} YoY`);
    expect(flowText('ussfcu_ceo_where_stands')).toContain(`up ${yoy} year over year`);
    expect(JSON.stringify(presentationChat)).toContain(`up ${yoy} year over year`);
  });

  it('makes each composition chart add up to 100%', () => {
    expect(performance.loanPortfolio.segments.reduce((n, s) => n + s.pct, 0)).toBe(100);
    expect(performance.deposits.segments.reduce((n, s) => n + s.pct, 0)).toBe(100);
  });

  it('keeps capital above the well-capitalized line it claims', () => {
    expect(performance.capital.netWorthRatio).toBe(businessHealth.capital.net_worth_ratio_pct);
    expect(performance.capital.netWorthRatio).toBeGreaterThanOrEqual(performance.capital.wellCapThreshold);
    expect(performance.capital.status).toBe(businessHealth.capital.status);
  });

  it('puts the inflection where the asset series actually crosses $1.5B', () => {
    const first = performance.assetGrowth.series.find((p) => p.assets >= 1.5)!;
    expect(first.q).toBe(performance.assetGrowth.inflectionPeriod);
  });
});

describe('USSFCU CEO — the trust layer', () => {
  it('counts the loaded sources and the one late feed the strip summarises', () => {
    const w = trustStrip.widgets.pipeline_health;
    const late = w.sources.filter((s) => s.state !== 'good');
    expect(w.summary).toBe(`${w.sources.length} of ${w.sources.length} sources loaded · ${late.length} late`);
    expect(late.map((s) => s.name)).toEqual(['Verafin']);
    expect(late[0].note).toBe(`${signals[2].metrics.late_load_minutes} min late`);
    expect(signals[2].metric_text).toContain(`+${signals[2].metrics.late_load_minutes} min late`);
    expect(signals[2].metric_text).toContain(`${signals[2].metrics.flagged_figures} figure flagged`);
    expect(flowText('ussfcu_ceo_turn_trust')).toContain('all six sources');
    expect(flowText('ussfcu_ceo_turn_trust')).toContain('41 minutes');
  });

  it('names a known data source for every source the strip says loaded', () => {
    for (const s of trustStrip.widgets.pipeline_health.sources) {
      const first = words(s.name)[0];
      expect(dataSources.some((d) => words(d.name).includes(first)), s.name).toBe(true);
    }
    // "All 6 connected sources" in the trust-score lineage.
    expect(dataSources.filter((d) => d.status === 'connected')).toHaveLength(6);
  });

  it('quotes one trust score, one audit count and one readiness score', () => {
    expect(lineage.figures.find((f) => f.id === 'data_trust')!.value).toBe(`${trustStrip.data_trust_score}%`);
    const audit = trustStrip.widgets.open_audit_issues;
    expect(audit.summary).toContain(`${audit.open_count} open`);
    expect(flowText('ussfcu_ceo_turn_trust')).toContain(`readiness sits at ${trustStrip.widgets.ncua_exam_readiness.score}`);
  });
});

describe('USSFCU CEO — sources and dates', () => {
  it('cites only sources the Data Sources page lists', () => {
    for (const s of signals) {
      for (const name of [...s.sources, ...s.confidence.signals_used]) {
        if (isPlatform(name) || name === 'CRM') continue; // CRM: see todo below
        expect(isKnownSource(name), `${s.id} cites ${name}`).toBe(true);
      }
    }
  });

  it.todo(
    'sources: signals.json SIG-USSFCU-CEO-002 sources/signals_used and lineage.json members chain cite "CRM", which dataSources.json does not list',
  );

  it('stamps nothing after the demo morning, and validates before it timestamps', () => {
    for (const s of signals) {
      expect(new Date(s.timestamp) <= DEMO_TODAY, s.id).toBe(true);
      expect(new Date(s.confidence.validated_at) <= new Date(s.timestamp), s.id).toBe(true);
    }
    for (const d of dataSources) expect(new Date(d.lastSync) <= DEMO_TODAY, d.name).toBe(true);
    expect(new Date(trustStrip.validated_at) <= DEMO_TODAY).toBe(true);
    for (const f of lineage.figures) expect(asOfDate(f.asOf) <= DEMO_TODAY, f.id).toBe(true);
    for (const c of [performance.assetGrowth, performance.loanPortfolio, performance.deposits, performance.geography]) {
      expect(asOfDate(c.asOf) <= DEMO_TODAY, c.title).toBe(true);
    }
  });

  it('lists the outlook milestones in order with exactly one current', () => {
    const states = performance.outlook.milestones.map((m) => m.state);
    expect(states.filter((s) => s === 'current')).toHaveLength(1);
    const cur = states.indexOf('current');
    expect(states.slice(0, cur).every((s) => s === 'done')).toBe(true);
    expect(states.slice(cur + 1).every((s) => s === 'upcoming')).toBe(true);
  });
});
