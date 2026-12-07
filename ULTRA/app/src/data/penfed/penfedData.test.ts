/**
 * PenFed's figures have to agree with each other.
 *
 * Capital Markets (Sowmya), the persona PenFed owns, tells one story on
 * 2026-05-28: the PNFED 2024-A collateral pool's 60+ DQ moved 1.36% → 1.78%
 * (+42 bps) against a 1.80% early-amortization trigger. Three dealers — Metro
 * Auto Group, National Auto Finance, Premier Motors Network, 847 + 612 + 534 =
 * 1,993 loans — carry 22% of pool balance but 61% of delinquency volume, at a
 * blended 4.2% DQ against 1.1% for the rest. Swap hedge effectiveness slid
 * 96.2% → 89.7%; three of twelve positions (78.4%, 81.2%, 83.6%) drive it, with
 * $1.6M + $1.7M + $1.5M = $4.8M of earnings at risk. Capital sits at 10.32%:
 * doing nothing takes it to 9.94% (−38 bps), remediating holds it at 10.24%
 * (−8 bps). ABS outstanding is $342M + $580M + $378M = $1.3B.
 *
 * PenFed's Operations, CX and Retention personas run the financial-services
 * shared personas on PenFed's own scripts and maps. Those are the
 * financial-services files with the client name swapped, so this file pins
 * that equivalence and leaves the figure-by-figure checks (and their todos) to
 * financial-services/financialServicesData.test.ts.
 *
 * Where two places disagree, the assertion is an `it.todo` naming both values —
 * never a data edit. These are tests of the story, not of the code.
 */
import { describe, it, expect } from 'vitest';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

import swaps from './capmarkets/swaps.json';
import scenarios from './capmarkets/scenarios.json';
import dealers from './capmarkets/dealers.json';
import capmSignals from './capmarkets/signals.json';
import capmSources from './capmarkets/dataSources.json';
import capmFlowsJson from './capmarkets/chatFlows.json';
import capmConfig from './flows/penfed_capmarkets';
import capmManifest from '@/markets/financial-services/clients/penfed/personas/capmarkets/manifest';

import penfedOpsFlows from './chatFlows.json';
import penfedCxFlows from './cx/chatFlows.json';
import penfedRetentionFlows from './retention/chatFlows.json';
import penfedOpsSources from './dataSources.json';
import penfedRetentionSources from './retention/dataSources.json';
import penfedJourney from './journeyMap.json';
import penfedSegments from './segments.json';
import penfedContactCenter from './contact_center.json';
import fsOpsFlows from '@/data/financial-services/chatFlows.json';
import fsCxFlows from '@/data/financial-services/cx/chatFlows.json';
import fsRetentionFlows from '@/data/financial-services/retention/chatFlows.json';
import fsOpsSources from '@/data/financial-services/dataSources.json';
import fsRetentionSources from '@/data/financial-services/retention/dataSources.json';
import fsJourney from '@/data/financial-services/journeyMap.json';
import fsSegments from '@/data/financial-services/segments.json';
import fsContactCenter from '@/data/financial-services/contact_center.json';

type Flow = { ai_message?: string; ai_response?: string; data_sources_used?: string[] };
const flows = capmFlowsJson as Record<string, Flow>;
const say = (key: string) => {
  const f = flows[key];
  if (!f) throw new Error(`no turn ${key}`);
  return f.ai_message ?? f.ai_response ?? '';
};
const sum = (xs: number[]) => xs.reduce((n, x) => n + x, 0);
/** A rate as the prose writes it: 0.0178 → "1.78%". */
const pct2 = (r: number) => `${(r * 100).toFixed(2)}%`;
/** An effectiveness ratio as the prose writes it: 0.784 → "78.4%". */
const pct1 = (r: number) => `${(r * 100).toFixed(1)}%`;
const stat = (id: string) => {
  const s = capmManifest.ui.stats.find((x) => x.id === id);
  if (!s) throw new Error(`no stat ${id}`);
  return s;
};
const cap = scenarios.consolidated_capital_impact;
const [scnA, scnB, scnC] = scenarios.scenarios;
const atRisk = swaps.positions.filter((p) => p.status !== 'ok');

/** The demo's fixed "today" (swaps.json and dealers.json as_of). */
const DEMO_DAY = '2026-05-28';

/** The three active trusts as the collateral-overview turn states them. */
const TRUSTS = [
  { trust: 'PNFED 2022-A', dq: 1.21, cpr: 16.4, outstandingM: 342 },
  { trust: 'PNFED 2024-A', dq: 1.78, cpr: 14.2, outstandingM: 580 },
  { trust: 'PNFED 2025-A', dq: 0.74, cpr: 11.9, outstandingM: 378 },
];

describe('PenFed capital markets — the ABS trigger watch', () => {
  it('quotes the 1.78% current rate, 1.80% trigger and the +42 bps move everywhere', () => {
    expect(scenarios.current_dq_rate).toBe(capmSignals[0].metrics.current_60plus_dq);
    expect(scenarios.trigger_threshold).toBe(capmSignals[0].metrics.trigger_threshold);
    for (const key of ['signal_1_abs', 'turn_1_walkthrough']) {
      expect(say(key), key).toContain(`from 1.36% to ${pct2(scenarios.current_dq_rate)}`);
      expect(say(key), key).toContain(`set at ${pct2(scenarios.trigger_threshold)}`);
    }
    expect(Math.round((scenarios.current_dq_rate - 0.0136) * 10000)).toBe(capmSignals[0].metrics.mom_change_bps);
    expect(TRUSTS[1].dq / 100).toBe(scenarios.current_dq_rate);
  });

  it('puts the current rate below the trigger, by the gap the greeting and signal quote', () => {
    expect(scenarios.current_dq_rate).toBeLessThan(scenarios.trigger_threshold);
    const gap = Math.round((scenarios.trigger_threshold - scenarios.current_dq_rate) * 10000); // 1.80% − 1.78% = 2 bps
    expect(say('greeting')).toContain(`within ${gap} bps of the ${pct2(scenarios.trigger_threshold)} trigger threshold`);
    expect(capmSignals[0].description).toContain(`within ${gap} bps of the ${pct2(scenarios.trigger_threshold)} early-amortization trigger threshold`);
    expect(say('greeting')).not.toMatch(/crossed/);
    expect(capmSignals[0].description).not.toMatch(/crossing/);
  });

  it('marks each scenario’s trigger status by its projected rate against the trigger', () => {
    for (const s of scenarios.scenarios) {
      const breaches = s.projected_dq_rate > scenarios.trigger_threshold;
      expect(s.trigger_status.startsWith('BREACH'), s.id).toBe(breaches);
      expect(s.breach_month === null, s.id).toBe(!breaches);
    }
    expect(scnA.breach_month).toBe(capmSignals[0].metrics.projected_breach_month);
    expect(say('signal_1_abs')).toContain(`breach by ${scnA.breach_month}`);
  });

  it('quotes each scenario’s fixture figures in the scenario turn', () => {
    const msg = say('turn_3_trigger_scenarios');
    expect(msg).toContain(`reaches ${pct2(scnA.projected_dq_rate)} by ${scnA.breach_month}`);
    expect(msg).toContain(`$${scnA.reinvestment_capacity_locked_usd / 1e6}M reinvestment capacity locked`);
    expect(msg).toContain(`stabilizes at ${pct2(scnB.projected_dq_rate)}`);
    expect(msg).toContain(`~$${scnB.estimated_charge_offs_usd / 1e6}M accelerated charge-offs`);
    expect(msg).toContain('47 loans currently 60-89 DPD');
    expect(scnB.narrative).toContain('47 loans');
    expect(msg).toContain(`${scnC.timeline_weeks} weeks`);
    expect(scenarios.scenarios.filter((s) => s.recommended).map((s) => s.id)).toEqual(['SCN-B']);
  });
});

describe('PenFed capital markets — the three dealers', () => {
  it('adds the three dealers’ loans to the 1,993 the signals and brief count', () => {
    const loans = sum(dealers.dealers.map((d) => d.loans_in_pool));
    expect(loans).toBe(1993);
    expect(capmSignals[0].affected_count).toBe(loans);
    expect(capmSignals[2].affected_count).toBe(loans);
    expect(say('review_dealer_brief')).toContain('1,993 loans');
  });

  it('blends the dealers’ rates to the 4.2% the prose quotes, against 1.1% for the rest', () => {
    const blended =
      sum(dealers.dealers.map((d) => d.loans_in_pool * d.delinquency_rate)) / sum(dealers.dealers.map((d) => d.loans_in_pool));
    expect((blended * 100).toFixed(1)).toBe('4.2');
    expect(dealers.pool_baseline.non_flagged_dealer_dq_rate).toBe(0.011);
    for (const key of ['signal_1_abs', 'delinquency_drivers']) {
      expect(say(key), key).toContain('4.2% delinquency rate versus 1.1%');
    }
  });

  it('quotes each dealer’s loans, rate and health in the breakdown', () => {
    const msg = say('turn_2_dealer_breakdown');
    for (const d of dealers.dealers) {
      expect(msg, d.name).toContain(d.name);
      expect(msg, d.name).toContain(`${(d.delinquency_rate * 100).toFixed(1)}% delinquency rate`);
      expect(msg, d.name).toContain(d.id === 'DLR-001' ? `${d.loans_in_pool} loans in the 2024-A pool` : `${d.loans_in_pool} loans`);
    }
    const metro = dealers.dealers[0];
    expect(msg).toContain(`from ${metro.prior_health_score} to ${metro.financial_health_score}`);
  });

  it('keeps the 22% balance / 61% delinquency concentration identical in fixture, signal and prose', () => {
    expect(capmSignals[2].metrics.pool_balance_pct_from_top3).toBe(dealers.concentration.share_of_pool_balance);
    expect(capmSignals[2].metrics.dq_volume_pct_from_top3).toBe(dealers.concentration.share_of_delinquency_volume);
    expect(say('turn_2_dealer_breakdown')).toContain('22% of the 2024-A pool by balance but 61% of the delinquency volume');
    expect(say('q_underperforming_dealers')).toContain('22% of pool balance, 61% of delinquency volume');
  });

  it('counts two declining dealers and all three in the 2025-B pipeline', () => {
    const declining = dealers.dealers.filter((d) => d.health_trend === 'declining');
    expect(declining).toHaveLength(capmSignals[2].metrics.dealers_with_declining_health as number);
    expect(declining.map((d) => d.name)).toEqual(['Metro Auto Group', 'National Auto Finance']);
    expect(dealers.dealers.every((d) => d.in_2025b_pipeline)).toBe(true);
    expect(say('dealers_in_2025b')).toContain('Yes — all three');
  });
});

describe('PenFed capital markets — the hedge book', () => {
  it('holds twelve swaps with exactly three driving the drift, one below the 80% minimum', () => {
    expect(swaps.positions).toHaveLength(12);
    expect(atRisk).toHaveLength(capmSignals[1].metrics.positions_at_risk as number);
    expect(atRisk.filter((p) => p.effectiveness < swaps.fasb_minimum)).toHaveLength(1);
    for (const p of swaps.positions) {
      const expected = p.effectiveness < swaps.fasb_minimum ? 'fails_80' : p.status === 'near_threshold' ? 'near_threshold' : 'ok';
      expect(p.status, p.id).toBe(expected);
    }
    expect(say('turn_4_hedge_anomaly')).toContain('Three of your twelve active swap positions');
  });

  it('makes the three at-risk swaps the 5-year Q1 2025 entries the prose describes, at the quoted ratios', () => {
    const msg = say('turn_4_hedge_anomaly');
    for (const p of atRisk) {
      expect(p.tenor, p.id).toBe('5Y');
      expect(p.entered, p.id).toBe('2025-Q1');
      expect(msg, p.id).toContain(pct1(p.effectiveness));
    }
  });

  it('quotes 96.2% → 89.7% and 47 bps of steepening in fixture, signal, prose and tile', () => {
    expect(capmSignals[1].metrics.current_effectiveness).toBe(swaps.portfolio_effectiveness_current);
    expect(capmSignals[1].metrics.prior_effectiveness).toBe(swaps.portfolio_effectiveness_prior);
    expect(capmSignals[1].metrics.yield_curve_steepening_bps).toBe(swaps.yield_curve_2_10_steepening_bps_since_march);
    for (const key of ['signal_2_hedge', 'turn_4_hedge_anomaly']) {
      expect(say(key), key).toMatch(
        new RegExp(`${pct1(swaps.portfolio_effectiveness_prior)} (down )?to ${pct1(swaps.portfolio_effectiveness_current)}`.replace(/\./g, '\\.')),
      );
      expect(say(key), key).toContain('47 bps');
    }
    expect(stat('hedge').value).toBe(pct1(swaps.portfolio_effectiveness_current));
    const drop = Math.round((swaps.portfolio_effectiveness_prior - swaps.portfolio_effectiveness_current) * 1000) / 10;
    expect(stat('hedge').trend).toBe(`-${drop} pts (90d)`);
  });

  it.todo(
    'portfolio effectiveness: swaps.json states 89.7%, but its twelve positions give 90.6% weighted by notional ($705M) and 90.9% unweighted — left: 89.7% is quoted on the golden path, the signal and the tile, so the positions are the odd one out, and re-rating them would mean new per-position figures',
  );

  it('sums the per-position P&L steps to the $4.8M at risk', () => {
    const steps = [...say('pnl_no_hedge_accounting').matchAll(/\$(\d+\.\d)M/g)].map((m) => Number(m[1]));
    expect(steps.slice(0, 3)).toEqual([1.6, 1.7, 1.5]);
    expect(sum(steps.slice(0, 3))).toBeCloseTo(swaps.at_risk_pnl_if_dedesignated_usd / 1e6, 5);
    expect(capmSignals[1].metrics.at_risk_pnl_usd).toBe(swaps.at_risk_pnl_if_dedesignated_usd);
    // The +50 bps turn's "~$3.3M" is the first two positions failing.
    expect(say('q_rate_scenario_50bps')).toContain(`~$${(1.6 + 1.7).toFixed(1)}M`);
  });

  it('puts the next failure 15 bps of steepening away, and breakage at $340K, everywhere', () => {
    expect(swaps.next_curve_shift_to_breach_005_bps).toBe(15);
    expect(say('turn_4_hedge_anomaly')).toContain('another 15 bps');
    expect(say('pnl_no_hedge_accounting')).toContain('15 bps more');
    expect(swaps.restructure_breakage_estimate_usd).toBe(cap.swap_restructure_breakage_usd);
    for (const key of ['turn_5_capital_impact', 'hedge_fix_options']) expect(say(key), key).toContain('$340K');
  });
});

describe('PenFed capital markets — capital impact', () => {
  it('derives the do-nothing ratio from the 38 bps reduction and the waterfall’s two losses', () => {
    const { abs_trigger, hedge_loss } = cap.waterfall_steps_bps;
    expect(-(abs_trigger + hedge_loss)).toBe(cap.do_nothing_buffer_reduction_bps);
    expect(Math.round((cap.current_capital_ratio - cap.do_nothing_capital_ratio) * 10000)).toBe(cap.do_nothing_buffer_reduction_bps);
    expect(Math.round((cap.current_capital_ratio - cap.remediate_capital_ratio) * 10000)).toBe(cap.remediate_buffer_reduction_bps);
  });

  it('quotes 10.32%, 9.94%, 10.24%, 38 bps and 8 bps in the capital turns and tile', () => {
    for (const key of ['turn_5_capital_impact', 'q_capital_sensitivity']) {
      const msg = say(key);
      expect(msg, key).toContain(pct2(cap.current_capital_ratio));
      expect(msg, key).toContain(pct2(cap.do_nothing_capital_ratio));
      expect(msg, key).toContain(pct2(cap.remediate_capital_ratio));
      expect(msg, key).toContain(`${cap.do_nothing_buffer_reduction_bps} bps`);
      expect(msg, key).toContain(`${cap.remediate_buffer_reduction_bps} bps`);
      expect(msg, key).toContain('$1.04B');
      expect(msg, key).toContain(`$${cap.do_nothing_buffer_usd / 1e6}M`);
    }
    expect(stat('capital_ratio').value).toBe(pct2(cap.current_capital_ratio));
    expect(cap.current_buffer_usd).toBe(1.04e9);
  });

  it('scales the do-nothing buffer from the current one by the room left above 7%', () => {
    // $1.04B × (9.94% − 7%) / (10.32% − 7%) = $920.96M → $921M.
    const floor = cap.well_capitalized_threshold;
    const derived = (cap.current_buffer_usd * (cap.do_nothing_capital_ratio - floor)) / (cap.current_capital_ratio - floor);
    expect(cap.do_nothing_buffer_usd).toBe(Math.round(derived / 1e6) * 1e6);
    expect(cap.do_nothing_buffer_usd).toBe(921e6);
  });

  it.todo(
    'capital waterfall: scenarios.json waterfall_steps_bps takes 10.32% down 30 + 8 bps to 9.94%, then up 22 + 6 bps to 10.22%, but remediate_capital_ratio (and turn_5_capital_impact) is 10.24% — an 8 bps reduction, not 10 — left: 10.24% / 8 bps are on the golden path, and nothing says which recovery step carries the missing 2 bps',
  );
});

describe('PenFed capital markets — the trusts and the KPI tiles', () => {
  it('adds the three trusts to the $1.3B outstanding on the tile and in prose', () => {
    const total = sum(TRUSTS.map((t) => t.outstandingM));
    expect(total).toBe(1300);
    expect(stat('abs_outstanding').value).toBe('$1.3B');
    expect(stat('abs_outstanding').trend).toBe(`${TRUSTS.length} active trusts`);
    for (const t of TRUSTS) {
      expect(say('q_abs_collateral_overview'), t.trust).toContain(`$${t.outstandingM}M outstanding`);
      expect(say('kpi_abs_outstanding'), t.trust).toContain(`$${t.outstandingM}M`);
      expect(say('q_abs_collateral_overview'), t.trust).toContain(`${t.dq.toFixed(2)}% 60+ DQ`);
      expect(say('q_abs_collateral_overview'), t.trust).toContain(`${t.cpr}% CPR`);
    }
  });

  it('quotes the same 60+ DQ, CPR, hedge and capital figures on tiles and in the portfolio summary', () => {
    const msg = say('full_portfolio_summary');
    for (const id of ['dq_60plus', 'cpr', 'nim', 'hedge', 'capital_ratio']) {
      expect(msg, id).toContain(String(stat(id).value));
    }
    expect(say('q_abs_collateral_overview')).toContain(`weighted-average DQ is ${stat('dq_60plus').value}`);
  });

  it('weights the three trusts by balance to the 60+ DQ and CPR on the tiles and in the summaries', () => {
    const out = sum(TRUSTS.map((t) => t.outstandingM));
    const dq = `${(sum(TRUSTS.map((t) => t.dq * t.outstandingM)) / out).toFixed(2)}%`; // 1.33%
    const cpr = `${(sum(TRUSTS.map((t) => t.cpr * t.outstandingM)) / out).toFixed(1)}%`; // 14.1%
    expect(stat('dq_60plus').value).toBe(dq);
    expect(stat('cpr').value).toBe(cpr);
    expect(say('full_portfolio_summary')).toContain(`Weighted average 60+ DQ: ${dq}. Weighted CPR: ${cpr}.`);
    expect(say('q_abs_collateral_overview')).toContain(`Aggregate weighted-average DQ is ${dq}.`);
  });

  it('compares 2024-A’s prepayment speed with a faster trust when it calls it slower', () => {
    const [t22, t24, t25] = TRUSTS;
    const msg = say('q_cpr_compare');
    expect(t24.cpr).toBeLessThan(t22.cpr);
    expect(msg).toContain(`PNFED 2024-A: ${t24.cpr}% CPR — slower than 2022-A`);
    expect(t25.cpr).toBeLessThan(t24.cpr);
    expect(msg).toContain(`PNFED 2025-A: ${t25.cpr}% CPR — even slower`);
    expect(msg).toContain(`PNFED 2022-A is running at ${t22.cpr}% CPR`);
  });

  it('counts seven connected sources on the tile, in prose and on the Data Sources page', () => {
    expect(capmSources).toHaveLength(7);
    expect(stat('sources').value).toBe(String(capmSources.length));
    expect(say('kpi_data_sources_overview')).toContain('Seven sources connected');
    expect(say('full_portfolio_summary')).toContain('Seven data sources connected');
  });

  it('greets with the number of signals the feed holds', () => {
    expect(say('greeting')).toContain(`${capmSignals.length} signals`);
    expect(capmConfig.signalSequence).toHaveLength(capmSignals.length);
  });
});

describe('PenFed capital markets — routes, sources and dates', () => {
  it('routes every chip and sequence step to a turn that exists', () => {
    for (const [chip, key] of Object.entries(capmConfig.chipToFlowKey as Record<string, string>)) {
      if (key.startsWith('__')) continue;
      expect(flows[key], chip).toBeDefined();
    }
    for (const key of [...capmConfig.signalSequence, ...capmConfig.askTurnSequence]) expect(flows[key], key).toBeDefined();
  });

  it('stamps every fixture, sync and signal on or before the demo day', () => {
    expect(swaps.as_of).toBe(DEMO_DAY);
    expect(dealers.as_of).toBe(DEMO_DAY);
    for (const d of capmSources) expect(d.lastSync.slice(0, 10) <= DEMO_DAY, d.name).toBe(true);
    for (const s of capmSignals) expect(s.timestamp.slice(0, 10) <= DEMO_DAY, s.id).toBe(true);
  });

  /** Workflow tools the action turns cite that are not data systems on the Data Sources page. */
  const KNOWN_UNLISTED = ['Calendar', 'Document Generator', 'Legal Workflow System', 'Salesforce AgentForce'];

  it('cites only Data Sources systems, apart from the pinned workflow tools', () => {
    const names = capmSources.map((d) => d.name);
    const cited = new Set<string>();
    for (const f of Object.values(flows)) for (const s of f.data_sources_used ?? []) cited.add(s);
    for (const s of capmSignals) for (const x of s.sources) cited.add(x);
    const unlisted = [...cited].filter((c) => !names.some((n) => n.startsWith(c))).sort();
    expect(unlisted).toEqual(KNOWN_UNLISTED);
  });

  it.todo(
    'data-source coverage: capmarkets action turns cite Salesforce AgentForce, Calendar, Legal Workflow System and Document Generator, none of which is in capmarkets/dataSources.json — left: not a figure; changing the Data Sources page is a product decision',
  );
});

describe('PenFed — the shared personas run the financial-services story under PenFed’s name', () => {
  /**
   * PenFed's copy of a financial-services file, with the client name swapped
   * back and PenFed's own phone number taken out (the generic financial-services
   * draft, shown under other clients' names, gives none).
   */
  const asFs = (x: unknown) =>
    JSON.parse(JSON.stringify(x).replace(/PenFed/g, 'USSFCU').replace(/penfed\.org/g, 'ussfcu.org').replace(/ at 1-800-247-5626/g, '')) as unknown;

  /** The words and sources a turn shows; chip lists are each client's own choice. */
  const spoken = (flows: Record<string, Flow>) =>
    Object.fromEntries(
      Object.entries(flows).map(([k, f]) => [k, { ai_message: f.ai_message, ai_response: f.ai_response, data_sources_used: f.data_sources_used }]),
    );

  /** The financial-services draft's USSFCU web address, which PenFed's copy leaves out. */
  const withoutUssfcuLink = (x: unknown) => JSON.parse(JSON.stringify(x).replace(/ at ussfcu\.org\/mortgage/g, '')) as unknown;

  it('keeps every Operations, CX and Retention figure identical to the financial-services scripts', () => {
    expect(asFs(spoken(penfedOpsFlows as Record<string, Flow>))).toEqual(withoutUssfcuLink(spoken(fsOpsFlows as Record<string, Flow>)));
    expect(asFs(spoken(penfedCxFlows as Record<string, Flow>))).toEqual(spoken(fsCxFlows as Record<string, Flow>));
    expect(asFs(spoken(penfedRetentionFlows as Record<string, Flow>))).toEqual(spoken(fsRetentionFlows as Record<string, Flow>));
  });

  it('keeps the data sources, journey map, segments and contact-center fixture identical too', () => {
    expect(asFs(penfedOpsSources)).toEqual(fsOpsSources);
    expect(asFs(penfedRetentionSources)).toEqual(fsRetentionSources);
    expect(asFs(penfedJourney)).toEqual(fsJourney);
    expect(asFs(penfedSegments)).toEqual(fsSegments);
    expect(asFs(penfedContactCenter)).toEqual(fsContactCenter);
  });

  it('names no other credit union in PenFed’s own scripts', () => {
    for (const [name, f] of Object.entries({ penfedOpsFlows, penfedCxFlows, penfedRetentionFlows, penfedOpsSources, penfedJourney })) {
      const hits = JSON.stringify(f).match(/USSFCU|ussfcu[\w./]*/g) ?? [];
      expect(hits, name).toEqual([]);
    }
  });

  it('keeps the outreach draft’s resume line without a web address PenFed’s data does not hold', () => {
    const msg = (penfedOpsFlows as Record<string, Flow>).draft_outreach.ai_response ?? '';
    expect(msg).toContain('— Resume your application online\n');
    expect(JSON.stringify(penfedOpsFlows)).not.toMatch(/penfed\.org/);
  });
});

describe('assets', () => {
  it('points the client’s logo and favicon at files that exist under public/', () => {
    const manifest = readFileSync(join(process.cwd(), 'src/markets/financial-services/clients/penfed/client.manifest.ts'), 'utf8');
    const paths = manifest.match(/'\/[\w./-]+\.(?:svg|png|webp|jpe?g|ico)'/g) ?? [];
    expect(paths.length).toBeGreaterThan(0);
    for (const p of paths) expect(existsSync(join(process.cwd(), 'public', p.slice(1, -1))), p).toBe(true);
  });
});
