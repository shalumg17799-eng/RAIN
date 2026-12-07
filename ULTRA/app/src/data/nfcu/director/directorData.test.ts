/**
 * NFCU director (Marcus Tillman) — the story the numbers tell, asserted.
 *
 * April 23. Marcus sees the floor Priya sees, one level up: five teams, two of
 * them critical at once for the first time in 90 days. Aggregate service level
 * 68%. Priya's reroute of 8 agents fixed auto loans but cascaded general
 * banking from 87% to 72%; mortgage servicing sits at 64% on its own (3 agents
 * on leave). Three stabilization scenarios are modeled; C wins at 79% for $0.
 * Behind that sit the Genesys migration (Phase 2 at 64%, 12 days behind, 3 of
 * 14 IVR flows failing parity, 31% of volume) and the Q2 overtime budget
 * ($287K of $412K spent, $568K projected — 138%).
 *
 * Every figure lives once in director_metrics.json or signals.json; the tiles,
 * the roll-up card, the scenario card and the chat quote it. May 12 adds the
 * intraday dashboard (intraday.json), held to the same rule.
 *
 * Genuine disagreements are `it.todo` entries naming both values.
 */
import { describe, it, expect } from 'vitest';

import signals from './signals.json';
import metrics from './director_metrics.json';
import dataSources from './dataSources.json';
import chatFlowsJson from './chatFlows.json';
import intradayFlowsJson from './intradayChatFlows.json';
import intraday from './intraday.json';
import governance from './governance.json';
import supGovernance from '../supervisor/governance.json';
import anaGovernance from '../analyst/governance.json';
import wfGovernance from '../workforce/governance.json';
import supSignals from '../supervisor/signals.json';
import { QUEUE_SNAPSHOT } from '../_shared/cards';
import manifest from '@/markets/financial-services/clients/nfcu/personas/director/manifest';
import { DIRECTOR_OVERTIME_BUDGET } from '@/data/nfcu/director/overtimeBudget';

type Flow = { ai_message?: string; data_sources_used?: string[]; confidence?: { validated_at?: string } };
const flows = chatFlowsJson as unknown as Record<string, Flow>;
const intradayFlows = intradayFlowsJson as unknown as Record<string, Flow>;
const say = (key: string) => {
  const msg = flows[key]?.ai_message ?? intradayFlows[key]?.ai_message;
  expect(msg, `flow ${key} has no ai_message`).toBeTruthy();
  return msg as string;
};
const sig = <M>(id: string) => {
  const s = signals.find((x) => x.id === id)!;
  return { ...s, metrics: s.metrics as unknown as M };
};
const tile = (id: string) => manifest.ui.stats.find((s) => s.id === id)!;
const kpi = (id: string) => metrics.kpis.find((k) => k.id === id)!;
const pct = (s: string) => parseFloat(s);
const k$ = (n: number) => `$${Math.round(n / 1000)}K`;

const norm = (s: string) => s.toLowerCase().replace(/\([^)]*\)/g, '').replace(/\s+[—-]\s+.*$/, '').replace(/\s+/g, ' ').trim();
const listed = (label: string) => {
  const n = norm(label);
  return dataSources.some((d) => {
    const dn = norm(d.name);
    return dn === n || dn.startsWith(n) || n.startsWith(dn) || dn.includes(n);
  });
};

const MORNING = '2026-04-23';
const DEMO_TODAY = '2026-05-12T23:59:59Z';
const service = sig<{ aggregate_sl: string; teams_critical: number; teams_warning: number; teams_healthy: number; days_since_last_dual_critical: number }>('SIG-NFCU-DIR-001');
const migration = sig<{ phase_2_progress: string; days_behind: number; flows_failing_parity: number; flows_total: number; volume_at_risk_pct: string; hard_deadline: string }>('SIG-NFCU-DIR-002');
const budgetSig = sig<{ budget_consumed_pct: string; weeks_remaining: number; projected_end_pct: string; spend_to_date: string; budget_total: string }>('SIG-NFCU-DIR-003');
const teams = metrics.team_rollup;
const team = (name: string) => teams.find((t) => t.name === name)!;
const { budget } = metrics;

describe('NFCU director — the five-team roll-up', () => {
  it('quotes every team row in the roll-up turn', () => {
    const turn1 = say('nfcu_dir_turn_1_team_rollup');
    for (const t of teams) {
      expect(turn1, t.name).toContain(`**${t.name} (${t.manager.split(' ')[0]}):** ${t.service_level}% SL`);
      expect(turn1, t.name).toContain(`${t.agents} agents`);
    }
    expect(turn1).toContain(`${team('Auto Loans').members_waiting} waiting`);
    expect(turn1).toContain(`${team('Mortgage Servicing').members_waiting} waiting`);
    expect(turn1).toContain(`**Aggregate: ${kpi('agg_sl').value}**`);
  });

  it('names each team’s service level in the signal walkthrough', () => {
    const s1 = say('nfcu_dir_signal_1_service');
    expect(s1).toContain(`dropped to ${team('Auto Loans').service_level}% service level`);
    expect(s1).toContain(`**general banking is now at ${team('General Banking').service_level}% service level`);
    expect(s1).toContain(`**mortgage servicing is at ${team('Mortgage Servicing').service_level}%**`);
    expect(s1).toContain(`**${team('Member Onboarding').service_level}%** and **${team('Digital Banking').service_level}%**`);
    expect(teams).toHaveLength(5);
    expect(s1).toContain('Two of your five teams');
  });

  it('counts the critical, warning and healthy teams the signal counts', () => {
    expect(teams.filter((t) => t.status === 'critical')).toHaveLength(service.metrics.teams_critical);
    expect(teams.filter((t) => t.status === 'warning')).toHaveLength(service.metrics.teams_warning);
    expect(teams.filter((t) => t.status === 'healthy')).toHaveLength(service.metrics.teams_healthy);
    expect(service.metrics.days_since_last_dual_critical).toBe(90);
    expect(say('nfcu_dir_greeting')).toContain(`first time in ${service.metrics.days_since_last_dual_critical} days`);
  });

  it('quotes one aggregate service level on the tile, the signal, the KPI list and the chat', () => {
    expect(tile('agg_sl').value).toBe(service.metrics.aggregate_sl);
    expect(kpi('agg_sl').value).toBe(service.metrics.aggregate_sl);
    expect(say('nfcu_dir_greeting')).toContain(`dropped to ${service.metrics.aggregate_sl}`);
    expect(say('nfcu_dir_weekly_report')).toContain(`**${service.metrics.aggregate_sl}**`);
  });

  // Left open: the 68% aggregate is talk-track-quoted and reproduces only over four teams, so
  // changing "four" to "five" would leave it underivable — a story decision, not a figure fix.
  it.todo(
    'team count: SIG-NFCU-DIR-001 says "all four teams" (affected_count 4, source "4-team roll-up", roll-up card caption "4-team aggregation") but director_metrics.json team_rollup holds five teams and nfcu_dir_signal_1_service and the talk track say five. The 68% aggregate (talk track) reproduces only as the agent-weighted mean of the four non-Digital teams (67.9%); over all five it is 71.4% weighted, 73.4% unweighted',
  );

  it('carries the same auto-loans and mortgage queues as Priya’s card', () => {
    const auto = QUEUE_SNAPSHOT.queues.find((q) => q.name === 'Auto Loans')!;
    expect(team('Auto Loans').service_level).toBe(pct(auto.serviceLevel));
    expect(team('Auto Loans').members_waiting).toBe(auto.waiting);
    expect(team('Auto Loans').agents).toBe(auto.agents);
    const mortgage = QUEUE_SNAPSHOT.queues.find((q) => q.name === 'Mortgage Servicing')!;
    expect(team('Mortgage Servicing').members_waiting).toBe(mortgage.waiting);
    expect(team('Mortgage Servicing').agents).toBe(mortgage.agents);
    expect(team('Auto Loans').members_waiting).toBe(supSignals[0].metrics.members_waiting);
  });

  it('explains the general-banking drop from Priya’s figure to Marcus’s', () => {
    const gb = QUEUE_SNAPSHOT.queues.find((q) => q.name === 'General Banking')!;
    expect(say('nfcu_dir_cascade_impact')).toContain(`from ${gb.serviceLevel} to ${team('General Banking').service_level}% service level`);
    expect(say('nfcu_dir_cascade_impact')).toContain(`running at ${team('Mortgage Servicing').service_level}%`);
  });

  // Left open: a story difference between two personas' views of the same morning (the talk
  // track quotes the director's Digital 91%), not a typo on one side.
  it.todo(
    'same-morning queue service levels differ between personas with no cascade to explain them: Mortgage Servicing 64% (director_metrics.json team_rollup) vs 78% (supervisor queue card _shared/cards.ts, nfcu_sup_service_level_now); Member Onboarding 86% vs 91%; Digital 91% vs 83%',
  );
});

describe('NFCU director — stabilization scenarios', () => {
  const [a, b, c] = metrics.scenarios;

  it('recommends the scenario with the highest aggregate', () => {
    const best = metrics.scenarios.reduce((x, y) => (pct(y.aggregate_sl) > pct(x.aggregate_sl) ? y : x));
    expect(metrics.scenarios.filter((s) => s.highlight)).toEqual([best]);
    expect(best).toBe(c);
  });

  it('describes each scenario with the figures the scenario card draws', () => {
    const t2 = say('nfcu_dir_turn_2_scenarios');
    expect(t2).toContain(`Auto loans projects to ${a.auto_loans_sl}`);
    expect(t2).toContain(`general banking recovers to ${a.general_banking_sl}`);
    expect(t2).toContain(`Net aggregate: ${a.aggregate_sl}`);
    expect(t2).toContain(`Both teams above ${b.aggregate_sl}`);
    expect(t2).toContain(`Cost: ${b.cost} today, pushes Q2 OT to ${b.budget_impact} of budget`);
    expect(t2).toContain(`Auto loans projects to ${c.auto_loans_sl}, general banking holds at ${c.general_banking_sl}`);
    expect(t2).toContain(`Net aggregate: **${c.aggregate_sl}**`);
    expect(t2).toContain(`(currently at ${team('Digital Banking').service_level}%)`);
    expect(a.budget_impact).toBe(budgetSig.metrics.budget_consumed_pct);
    expect(c.budget_impact).toBe(budgetSig.metrics.budget_consumed_pct);
  });

  it('lands the executed scenario where it was projected', () => {
    expect(say('nfcu_dir_act_scenario_c')).toContain(`**${c.aggregate_sl} by 9:45 AM**`);
    expect(say('nfcu_dir_act_scenario_c')).toContain(`from ${team('Auto Loans').members_waiting} to`);
    expect(say('nfcu_dir_weekly_report')).toContain(`**${c.aggregate_sl} by EOD**`);
    expect(say('nfcu_dir_priority_call')).toContain(`costs ${b.cost} today`);
  });
});

describe('NFCU director — the migration', () => {
  const phases = metrics.migration_phases;
  const phase2 = phases.find((p) => p.id === 'PHASE-2')!;

  it('runs the four phases back to back, in order', () => {
    for (const p of phases) expect(Date.parse(p.start), p.id).toBeLessThan(Date.parse(p.end));
    for (let i = 1; i < phases.length; i++) {
      const gap = (Date.parse(phases[i].start) - Date.parse(phases[i - 1].end)) / 86400000;
      expect(gap, phases[i].id).toBe(1);
    }
  });

  it('quotes one Phase 2 progress and deadline everywhere', () => {
    expect(`${phase2.progress}%`).toBe(migration.metrics.phase_2_progress);
    expect(tile('migration').value).toBe(migration.metrics.phase_2_progress);
    expect(kpi('migration').value).toBe(migration.metrics.phase_2_progress);
    expect(phase2.end).toBe(migration.metrics.hard_deadline);
    expect(tile('migration').trend).toContain(`${migration.metrics.days_behind} days behind`);
    expect(phase2.note).toContain(`${migration.metrics.days_behind} days behind`);
    expect(phase2.note).toContain(`${migration.metrics.flows_failing_parity} of ${migration.metrics.flows_total}`);
  });

  it('makes the failing flows add up to the volume at risk', () => {
    const fails = metrics.ivr_parity_failures;
    expect(fails).toHaveLength(migration.metrics.flows_failing_parity);
    expect(`${fails.reduce((n, f) => n + f.volume_pct, 0)}%`).toBe(migration.metrics.volume_at_risk_pct);
    const detail = say('nfcu_dir_migration_detail');
    for (const f of fails) expect(detail, f.flow).toContain(`Volume: ${f.volume_pct}% of total calls`);
    expect(say('nfcu_dir_signal_2_migration')).toContain(`**${migration.metrics.volume_at_risk_pct} of your total call volume**`);
    expect(say('nfcu_dir_phase_2_options')).toContain(`Move the ${migration.metrics.flows_total - migration.metrics.flows_failing_parity} working IVR flows`);
  });

  it('counts the days to the hard deadline from the demo morning', () => {
    const days = (Date.parse(migration.metrics.hard_deadline) - Date.parse(MORNING)) / 86400000;
    expect(say('nfcu_dir_priority_week')).toContain(`${days} days out`);
  });
});

describe('NFCU director — the Q2 overtime budget', () => {
  it('makes the drivers add up to the spend to date, and their shares to 100', () => {
    expect(budget.drivers.reduce((n, d) => n + d.amount, 0)).toBe(budget.spent_to_date);
    expect(budget.drivers.reduce((n, d) => n + d.share, 0)).toBe(100);
    for (const d of budget.drivers) expect(Math.round((d.amount / budget.spent_to_date) * 100), d.team).toBe(d.share);
  });

  it('derives the 138% trajectory and the overrun from the run-rate', () => {
    expect(Math.round((budget.projected_end / budget.q2_total) * 100)).toBe(budget.projected_pct);
    expect(`${budget.projected_pct}%`).toBe(budgetSig.metrics.projected_end_pct);
    expect(tile('ot').trend).toContain(`${budget.projected_pct}%`);
    expect(tile('ot').value).toBe(`${k$(budget.spent_to_date)} / ${k$(budget.q2_total)}`);
    expect(budgetSig.metrics.spend_to_date).toBe(k$(budget.spent_to_date));
    expect(budgetSig.metrics.budget_total).toBe(k$(budget.q2_total));
    expect(budgetSig.metrics.weeks_remaining).toBe(budget.weeks_remaining);
    const exposure = say('nfcu_dir_budget_exposure');
    expect(exposure).toContain(`$${budget.q2_total.toLocaleString('en-US')}`);
    expect(exposure).toContain(`$${budget.spent_to_date.toLocaleString('en-US')}`);
    expect(exposure).toContain(`$${budget.projected_end.toLocaleString('en-US')} — **${budget.projected_pct}% of budget**, ${k$(budget.projected_end - budget.q2_total)} over`);
    for (const d of budget.drivers.slice(0, 3)) expect(exposure, d.team).toContain(`${k$(d.amount)}`);
  });

  it('sums the three budget levers it says it sums', () => {
    const m = say('nfcu_dir_budget_cuts');
    const lever = [...m.matchAll(/projects \$(\d+)K savings|pushes ~\$(\d+)K|Net Q2 saving: \$(\d+)K/g)].map((x) => Number(x[1] ?? x[2] ?? x[3]));
    expect(lever).toEqual([28, 22, 33]);
    expect(m).toContain(`Combined: $${lever.reduce((n, v) => n + v, 0)}K`);
    expect(m).toMatch(/\$15K accelerated-fix cost vs\. ~\$48K/);
    expect(48 - 15).toBe(lever[2]);
  });

  it('quotes the share of the Q2 budget spent as spend to date over budget', () => {
    const used = `${Math.round((budget.spent_to_date / budget.q2_total) * 100)}%`; // $287,000 / $412,000 = 69.7% → 70%
    expect(budgetSig.metrics.budget_consumed_pct).toBe(used);
    expect(budgetSig.description).toContain(`at ${used} of Q2 budget`);
    expect(say('nfcu_dir_signal_3_budget')).toContain(`at **${used} of Q2 budget`);
    expect(say('nfcu_dir_budget_exposure')).toContain(`$${budget.spent_to_date.toLocaleString('en-US')} — **${used}**`);
    expect(say('nfcu_dir_weekly_report')).toContain(`Q2 overtime at **${used} of budget**`);
    expect(JSON.stringify(flows.nfcu_dir_turn_3_actions)).toContain(`Q2 OT at ${used},`);
    for (const s of metrics.scenarios.filter((x) => x.cost === '$0')) expect(s.budget_impact, s.label).toBe(used);
  });

  it('states the overrun as the run-rate less the budget', () => {
    expect(say('nfcu_dir_signal_3_budget')).toContain(`${budget.projected_pct}% of budget by quarter end** — a ${k$(budget.projected_end - budget.q2_total)} overrun`);
  });

  it('draws the overtime card in its director variant, from the dollar budget, under the budget turns', () => {
    for (const flowKey of ['nfcu_dir_signal_3_budget', 'nfcu_dir_brief_staffing_outlook']) {
      const card = (manifest.answers!({ flowKey }, []) ?? []).find((c) => c.type === 'nfcu.overtime_budget_bar');
      expect(card, flowKey).toBeTruthy();
      expect((card!.props as { variant?: string }).variant, flowKey).toBe('director');
    }
    const used = Math.round((budget.spent_to_date / budget.q2_total) * 100);
    expect(DIRECTOR_OVERTIME_BUDGET.usedPct).toBe(used);
    expect(DIRECTOR_OVERTIME_BUDGET.projectedPct).toBe(budget.projected_pct);
    expect(DIRECTOR_OVERTIME_BUDGET.over).toBe(k$(budget.projected_end - budget.q2_total));
    expect(DIRECTOR_OVERTIME_BUDGET.drivers.map((d) => d.label)).toEqual(budget.drivers.map((d) => d.team));
  });

  // Left open: no calendar reproduces 7 weeks elapsed, 10 remaining and the 138% run-rate at once
  // (April 23 is about 3 weeks into Q2 with about 10 left); choosing one is a story decision.
  it.todo(
    'Q2 calendar: director_metrics.json budget has weeks_elapsed 7 + weeks_remaining 10 = 17 weeks (signal DIR-003 also says "10 weeks remaining"), while nfcu_dir_budget_exposure says "week 7 of 13"',
  );
});

describe('NFCU director — the KPI tiles and the comparisons', () => {
  it('reads every tile value from director_metrics.json', () => {
    for (const [tileId, kpiId] of [['agg_sl', 'agg_sl'], ['cost', 'cost_per_contact'], ['csat', 'csat'], ['attrition', 'attrition'], ['migration', 'migration']]) {
      expect(tile(tileId).value, tileId).toBe(kpi(kpiId).value);
    }
  });

  it('derives the tile trends from the comparison turns', () => {
    const month = say('nfcu_dir_month_compare');
    const [, before, after] = month.match(/Cost per Contact:\*\* \$(\d+\.\d+) → \*\*\$(\d+\.\d+)\*\* \(\+(\d+\.\d+)%\)/)!;
    expect(`$${after}`).toBe(kpi('cost_per_contact').value);
    expect(tile('cost').trend).toBe(`+${(((Number(after) - Number(before)) / Number(before)) * 100).toFixed(1)}% MoM`);
    const q = say('nfcu_dir_quarter_compare').match(/Q1 average \$(\d+\.\d+)\. Q2 trending \*\*\$(\d+\.\d+)\*\* — (\d+\.\d+)% increase/)!;
    expect(`$${q[2]}`).toBe(kpi('cost_per_contact').value);
    expect((((Number(q[2]) - Number(q[1])) / Number(q[1])) * 100).toFixed(1)).toBe(q[3]);
    const att = month.match(/Attrition:\*\* (\d+\.\d+)% → \*\*(\d+\.\d+)%\*\* \(\+(\d+\.\d+)pts\)/)!;
    expect(`${att[2]}%`).toBe(kpi('attrition').value);
    expect((Number(att[2]) - Number(att[1])).toFixed(1)).toBe(att[3]);
    expect(tile('attrition').trend).toBe(`+${att[3]}pts QoQ`);
    expect(month).toContain(`**${kpi('fcr').value}**`);
    expect(month).toContain(`**${migration.metrics.phase_2_progress}**`);
    expect(say('nfcu_dir_attrition_detail')).toContain(`${kpi('attrition').value} (up from ${att[1]}% last quarter)`);
  });
});

describe('NFCU director — the May 12 intraday dashboard', () => {
  const exec = Object.fromEntries(intraday.tiers.executive.kpis.map((k) => [k.id, k]));
  const pool = Object.fromEntries(intraday.tiers.agent.kpis.map((k) => [k.id, k]));
  const inline = [...intraday.priority_signals_inline, ...intraday.trend_signals_inline];
  const inlineSig = (id: string) => inline.find((s) => s.id === id)!;
  const ask = (id: string) => (intraday.kpi_to_tree as Record<string, { ask: string }>)[id].ask;

  it('asks each Ask-AI question about the value its tile shows', () => {
    expect(ask('agg_sl')).toContain(`${exec.agg_sl.value}%`);
    expect(ask('agent_pool_oncall')).toContain(`${pool.agent_pool_oncall.value} agents`);
    expect(ask('agent_pool_idle_routing')).toContain(`${pool.agent_pool_idle_routing.value} agents`);
    expect(ask('agent_pool_aht')).toContain(`${pool.agent_pool_aht.value} minutes`);
    expect(ask('agent_pool_adherence')).toContain(`${pool.agent_pool_adherence.value}%`);
  });

  it('derives the supervisor-tier queue delta from value and baseline', () => {
    const q = intraday.tiers.supervisor.kpis.find((k) => k.id === 'queue')!;
    const up = Math.round(((Number(q.value) - Number(q.baseline)) / Number(q.baseline)) * 100); // 47 vs 14 → +236%
    expect(q.delta).toBe(`+${up}%`);
  });

  it('derives the agent-pool deltas from value and baseline', () => {
    expect(pool.agent_pool_oncall.delta).toBe(`+${Number(pool.agent_pool_oncall.value) - Number(pool.agent_pool_oncall.baseline)} vs base`);
    const ahtUp = Math.floor(((Number(pool.agent_pool_aht.value) - Number(pool.agent_pool_aht.baseline)) / Number(pool.agent_pool_aht.baseline)) * 100);
    expect(pool.agent_pool_aht.delta).toBe(`+${ahtUp}% vs base`);
  });

  it('quotes the dashboard in the inline signals and the briefing answers', () => {
    expect(inlineSig('SIG-INTRA-DIR-001').metric_text).toBe(`${exec.queue_total.value} in queue · ${pool.agent_pool_idle_routing.value} agents idle`);
    expect(say('nfcu_dir_brief_sip_degradation')).toContain(`${exec.queue_total.value} members in queue, ${pool.agent_pool_idle_routing.value} agents idle`);
    expect(say('nfcu_dir_root_cause_correlation')).toContain(`${exec.agg_sl.value}%`);
    expect(say('nfcu_dir_root_cause_correlation')).toContain(`${exec.lobs_impacted.value}`);
    expect(say('nfcu_dir_brief_sentiment_trend')).toContain('+0.41 to +0.27');
    expect(inlineSig('TREND-DIR-001').metric_text).toContain('+0.41 → +0.27');
    expect(say('nfcu_dir_brief_mortgage_repeat')).toContain('14% to 21%');
    expect(inlineSig('TREND-DIR-002').metric_text).toContain('14% → 21%');
    expect(say('nfcu_dir_brief_staffing_outlook')).toContain('5 of the next 8 weeks');
    expect(inlineSig('TREND-DIR-003').metric_text).toContain('5 of next 8 weeks');
  });

  // Left open: on May 12 general banking is 71% in four places (this answer, SIG-INTRA-DIR-003,
  // intraday_dir_explain_agg_sl, intraday_dir_explain_lobs_impacted); the 72% card is the April 23
  // roll-up drawn under a May 12 answer, so the fix is which card to draw, not a figure.
  it.todo(
    'nfcu_dir_brief_cascade_risk and SIG-INTRA-DIR-003 say general banking dropped "to 71%", but the roll-up card drawn under that answer (director manifest teamRollup ← director_metrics.json) shows General Banking at 72%',
  );

  it('opens and plans on the figures the step snapshots set', () => {
    const t1 = intraday.per_step_snapshots.intraday_dir_t1_greeting.kpiOverrides;
    expect(say('intraday_dir_t1_greeting')).toContain(`Aggregate service level is ${t1.agg_sl}%`);
    const [a, b, c] = intraday.scenarios;
    const t4 = say('intraday_dir_t4_options');
    expect(t4).toContain(`recovers to ${a.projection.service_level}% within ${a.timeToImpact}`);
    expect(t4).toContain(`projects to ${b.projection.service_level}%`);
    expect(t4).toContain(`projects to ${c.projection.service_level}% aggregate`);
    expect(t4).toContain(`reroute the ${pool.agent_pool_idle_routing.value} idle agents`);
    const t3 = intraday.per_step_snapshots.intraday_dir_t3_correlate.kpiOverrides;
    expect(t3.agg_sl).toBe(exec.agg_sl.value);
    expect(t3.queue_total).toBe(exec.queue_total.value);
  });

  it('wires the root-cause tree, tile links and step snapshots to things that exist', () => {
    const nodes = new Set(intraday.root_cause_tree.nodes.map((n) => n.id));
    for (const e of intraday.root_cause_tree.edges) expect(nodes.has(e.from) && nodes.has(e.to), `${e.from}→${e.to}`).toBe(true);
    for (const [k, link] of Object.entries(intraday.kpi_to_tree)) for (const n of link.nodes) expect(nodes.has(n), `${k} → ${n}`).toBe(true);
    const ids = new Set(inline.map((s) => s.id));
    for (const [step, snap] of Object.entries(intraday.per_step_snapshots)) {
      expect(intradayFlows[step], `snapshot ${step} has no flow`).toBeDefined();
      for (const id of snap.signalIds ?? []) expect(ids.has(id), `${step} → ${id}`).toBe(true);
    }
    const all = new Set([...signals.map((s) => s.id), ...ids]);
    for (const id of Object.keys(manifest.ui.signalToChip ?? {})) expect(all.has(id), id).toBe(true);
  });
});

describe('NFCU director — dates, sources, governance', () => {
  it('timestamps the morning signals before the 9 AM briefing on April 23', () => {
    for (const s of signals) {
      expect(s.timestamp.startsWith(MORNING), s.id).toBe(true);
      expect(Date.parse(s.timestamp), s.id).toBeLessThanOrEqual(Date.parse(`${MORNING}T09:00:00Z`));
    }
    expect(say('nfcu_dir_weekly_report')).toContain('Week of April 23, 2026');
    expect(say('nfcu_dir_act_pdf_export')).toContain(`_${MORNING}.pdf`);
  });

  it('dates every feed, flow and audit entry on or before demo today', () => {
    const dates = [
      ...dataSources.map((d) => d.lastSync),
      ...Object.values(flows).map((f) => f.confidence?.validated_at),
      ...Object.values(intradayFlows).map((f) => f.confidence?.validated_at),
      ...governance.audit_trail.map((a) => a.timestamp),
      intraday.baseline_timestamp,
    ].filter((d): d is string => !!d);
    for (const d of dates) expect(Date.parse(d.endsWith('Z') ? d : `${d}Z`), d).toBeLessThanOrEqual(Date.parse(DEMO_TODAY));
    for (const a of governance.audit_trail) expect(a.timestamp.slice(0, 10), a.auditId).toBe(a.auditId.slice(9, 19));
  });

  it('rolls the three managers’ governance turns up into the director total', () => {
    const b = governance.confidence_distribution.buckets;
    expect(b.high + b.mid + b.low).toBe(100);
    expect(governance.accuracy.spark_24h.at(-1)).toBe(governance.accuracy.score_24h);
    expect(governance.accuracy_timeline_14d).toHaveLength(14);
    expect(governance.accuracy_timeline_14d.at(-1)!.accuracy).toBe(governance.accuracy.score_24h);
    const parts = [supGovernance, anaGovernance, wfGovernance].reduce((n, g) => n + g.confidence_distribution.total_turns_7d, 0);
    expect(governance.confidence_distribution.total_turns_7d).toBe(parts);
  });

  it('shows each manager’s escalation exactly as that manager’s audit trail records it', () => {
    const others = [...supGovernance.audit_trail, ...anaGovernance.audit_trail, ...wfGovernance.audit_trail];
    for (const a of governance.audit_trail.filter((x) => x.persona !== 'nfcu_director')) {
      const src = others.find((o) => o.auditId === a.auditId);
      expect(src, a.auditId).toBeDefined();
      expect(src!.timestamp, a.auditId).toBe(a.timestamp);
      expect(src!.score, a.auditId).toBe(a.score);
      expect(src!.flowKey, a.auditId).toBe(a.flowKey);
    }
  });

  it('lists the governance audit trail newest first, like the other personas', () => {
    const t = governance.audit_trail.map((a) => Date.parse(a.timestamp));
    for (let i = 1; i < t.length; i++) expect(t[i], governance.audit_trail[i].auditId).toBeLessThanOrEqual(t[i - 1]);
  });

  const UNLISTED = [
    'AI Intent Capture', 'Agent Skill Profiles', 'Agent Skill Profiles (cross-team)', 'CCAS', 'CCAS Forecasting',
    'CCAS Historical', 'CCAS Real-time', 'CCAS Routing', 'CCAS Routing Engine', 'CCAS Transcripts', 'Dynamics 365 CRM',
    'Dynamics 365 Historical Analytics', 'Dynamics 365 IVR Flow Manager', 'Dynamics 365 IVR Template Library',
    'Dynamics 365 Routing', 'Dynamics 365 Routing Engine', 'Dynamics 365 Routing Rules', 'Dynamics 365 WFM (forecasting)',
    'Exit Interview Database', 'Finance System', 'Finance System (budget modeling)', 'Genesys Historical (Fabric archive)',
    'Historical Incident Patterns', 'IT Incident Management', 'IT Ops', 'IT Ops Incident Logs', 'Journey Analytics',
    'Reporting Engine', 'Routing Engine', 'SI Partner Contract', 'SI Partner Contracts', 'SI Partner Remediation Plan',
    'SI Partner Status Reports', 'SI Partner Test Reports', 'SIP Monitoring', 'Sentiment Analysis', 'Training Calendar',
    'Workforce Planning',
  ];

  it('resolves every cited source to dataSources.json, apart from the pinned unlisted labels', () => {
    const labels = new Set<string>();
    for (const s of signals) [...s.sources, ...s.confidence.signals_used].forEach((l) => labels.add(l));
    for (const f of [...Object.values(flows), ...Object.values(intradayFlows)]) (f.data_sources_used ?? []).forEach((l) => labels.add(l));
    for (const t of Object.values(intraday.tiers)) for (const k of t.kpis) (k.sources ?? []).forEach((l) => labels.add(l));
    for (const s of [...intraday.priority_signals_inline, ...intraday.trend_signals_inline]) s.sources.forEach((l) => labels.add(l));
    expect([...labels].filter((l) => !listed(l)).sort()).toEqual([...UNLISTED].sort());
  });

  it.todo(
    `${UNLISTED.length} source labels cited by director signals, chat flows and the intraday dashboard have no entry in director/dataSources.json (e.g. signal sources "Finance System", "Dynamics 365 Routing", "SI Partner Status Reports"; dataSources names "Budget & Financial Planning System" instead)`,
  );
});
