/**
 * NFCU workforce planning analyst (Derek Whitfield) — the story the numbers tell.
 *
 * Tax season is coming. Three years of history say volume rises 45% at the
 * April 12–17 peak; the schedule has 48 agents where 70 are needed — a
 * 22-agent gap and a projected 62% service level. Three staffing scenarios
 * are compared: do nothing (62%), 15 overtime shifts (76%, $18,400, 96% of
 * the Q2 overtime budget) and the recommended hybrid of 8 OT shifts plus 10
 * cross-trained agents (79%, $11,200, 85%) — $7,200 cheaper. Behind that, the
 * March cohort of 12 is stuck at 14:30 AHT against a 9:00 target because KB
 * adherence is 62% (they skip the guided flow 38% of the time), and Q2
 * overtime has used 342 hours — 78% of budget, heading for 140%.
 *
 * The figures live in workforce_metrics.json and signals.json; the tiles and
 * the chat quote them. Genuine disagreements are `it.todo` entries.
 */
import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

import signals from './signals.json';
import wm from './workforce_metrics.json';
import dataSources from './dataSources.json';
import chatFlowsJson from './chatFlows.json';
import governance from './governance.json';
import manifest from '@/markets/financial-services/clients/nfcu/personas/analyst/manifest';

type Flow = { ai_message?: string; data_sources_used?: string[]; confidence?: { validated_at?: string } };
const flows = chatFlowsJson as unknown as Record<string, Flow>;
const say = (key: string) => {
  const msg = flows[key]?.ai_message;
  expect(msg, `flow ${key} has no ai_message`).toBeTruthy();
  return msg as string;
};
const sig = <M>(id: string) => {
  const s = signals.find((x) => x.id === id)!;
  return { ...s, metrics: s.metrics as unknown as M };
};
const tile = (id: string) => manifest.ui.stats.find((s) => s.id === id)!;
const usd = (n: number) => `$${n.toLocaleString('en-US')}`;
const mmss = (s: string) => {
  const [m, sec] = s.split(':').map(Number);
  return m * 60 + sec;
};

const norm = (s: string) => s.toLowerCase().replace(/\([^)]*\)/g, '').replace(/\s+[—-]\s+.*$/, '').replace(/\s+/g, ' ').trim();
const listed = (label: string) => {
  const n = norm(label);
  return dataSources.some((d) => {
    const dn = norm(d.name);
    return dn === n || dn.startsWith(n) || n.startsWith(dn) || dn.includes(n);
  });
};

const DEMO_TODAY = '2026-05-12T23:59:59Z';
const tax = sig<{ volume_increase_predicted: string; agents_needed_peak: number; agents_scheduled_peak: number; days_until_impact: number }>('SIG-NFCU-ANA-001');
const cohort = sig<{ cohort_size: number; current_aht: string; target_aht: string; kb_adherence: string; kb_benchmark: string; weeks_behind: number }>('SIG-NFCU-ANA-002');
const ot = sig<{ budget_used_pct: string; weeks_remaining: number; projected_budget_pct: string; top_driver: string; q2_ot_hours_mtd: number }>('SIG-NFCU-ANA-003');
const [current, otOnly, hybrid] = wm.scenario_comparison;

describe('NFCU analyst — the tax-season gap', () => {
  it('makes the gap the difference between needed and scheduled agents', () => {
    const gap = tax.metrics.agents_needed_peak - tax.metrics.agents_scheduled_peak;
    expect(gap).toBe(tax.affected_count);
    expect(tax.description).toContain(`${gap}-agent gap`);
    expect(say('nfcu_ana_greeting')).toContain(`${gap}-agent gap`);
    const t1 = say('nfcu_ana_turn_1_tax_season');
    expect(t1).toContain(`${tax.metrics.agents_scheduled_peak} agents across those queues`);
    expect(t1).toContain(`You need: ${tax.metrics.agents_needed_peak} agents`);
    expect(t1).toContain(`Gap: **${gap} agents**`);
    expect(t1).toContain(`${tax.metrics.volume_increase_predicted} increase`);
    expect(t1).toContain(`projected service level: ${current.service_level_pct}%`);
  });

  it('counts the same days to impact in the signal and the chat', () => {
    expect(tax.description).toContain(`${tax.metrics.days_until_impact} days until impact`);
    expect(say('nfcu_ana_greeting')).toContain(`${tax.metrics.days_until_impact} days out`);
    expect(say('nfcu_ana_signal_1_tax_season')).toContain(`${tax.metrics.days_until_impact} days before impact`);
  });

  it('keeps every year rising and the peak above capacity in the volume chart', () => {
    for (const w of wm.tax_season_volume) {
      expect(w['2025'], w.week).toBeGreaterThan(w['2024']);
      expect(w['2026_projected'], w.week).toBeGreaterThan(w['2025']);
    }
    const peak = wm.tax_season_volume.reduce((a, b) => (b['2026_projected'] > a['2026_projected'] ? b : a));
    expect(peak.week).toContain('Peak');
    expect(peak['2026_projected']).toBeGreaterThan(peak.staffing_capacity);
  });

  // Left open: the chart draws a whole indexed dataset of its own; plotting the absolute fixture
  // changes what the card shows (and its catalog description) — a product decision.
  it.todo(
    'tax-season chart: the card drawn (components/contact-center/workforce-analytics/TaxSeasonChart.tsx) plots its own indexed series (2024 Apr 1–5 = 100, 2026 peak 195, capacity flat at 100) instead of analyst/workforce_metrics.json tax_season_volume (absolute calls, 2026 peak 7,440 vs capacity 3,840); the two disagree on the shape and the capacity line',
  );
});

describe('NFCU analyst — the staffing scenarios', () => {
  it('describes each scenario with the figures the scenario table holds', () => {
    const t2 = say('nfcu_ana_turn_2_what_if');
    expect(t2).toContain(`**Current plan:** ${current.service_level_pct}% service level`);
    expect(t2).toContain(`${otOnly.service_level_pct}% service level, still ${80 - otOnly.service_level_pct} points short`);
    expect(t2).toContain(`Cost ~${usd(otOnly.cost_usd)}, which puts Q2 overtime at **${otOnly.budget_impact_pct}%**`);
    expect(t2).toContain(`Service level: **${hybrid.service_level_pct}%**, within ${80 - hybrid.service_level_pct} point of target`);
    expect(t2).toContain(`Cost: **${usd(hybrid.cost_usd)}** — Q2 overtime at **${hybrid.budget_impact_pct}%**`);
    expect(t2).toContain(`Saves **${usd(otOnly.cost_usd - hybrid.cost_usd)}**`);
  });

  it('adds up the hybrid plan’s agents and keeps the scenarios ranked', () => {
    const m = hybrid.scenario.match(/(\d+) OT \+ (\d+) Cross-Train/)!;
    expect(Number(m[1]) + Number(m[2])).toBe(hybrid.agents_added);
    expect(otOnly.agents_added).toBe(15);
    expect(current.service_level_pct).toBeLessThan(otOnly.service_level_pct);
    expect(otOnly.service_level_pct).toBeLessThan(hybrid.service_level_pct);
    expect(hybrid.cost_usd).toBeLessThan(otOnly.cost_usd);
    expect(`${current.budget_impact_pct}%`).toBe(ot.metrics.budget_used_pct);
  });

  it('activates the hybrid at the projection it was modeled at', () => {
    const act = say('nfcu_ana_act_hybrid_confirm');
    expect(act).toContain(`**${hybrid.service_level_pct}%** at a cost of ${usd(hybrid.cost_usd)}`);
    expect(act).toContain(`**${hybrid.budget_impact_pct}%** utilized`);
    const [ga, ms] = [...act.matchAll(/general banking \((\d+)\) and mortgage servicing \((\d+)\)/g)][0].slice(1).map(Number);
    expect(ga + ms).toBe(8);
    const report = say('nfcu_ana_weekly_report');
    expect(report).toContain(`${hybrid.budget_impact_pct}% of Q2 budget committed`);
    expect(report).toContain(`projected ${hybrid.service_level_pct}% service level`);
    expect(report).toContain(`${usd(otOnly.cost_usd - hybrid.cost_usd)} of headroom`);
  });

  it('repeats the first three rows of the four-scenario table unchanged', () => {
    const table = say('nfcu_ana_fourth_scenario');
    expect(table).toContain(`| Current plan | ${current.service_level_pct}% | — | ${current.budget_impact_pct}% |`);
    expect(table).toContain(`| 15 OT shifts | ${otOnly.service_level_pct}% | ${usd(otOnly.cost_usd)} | ${otOnly.budget_impact_pct}% |`);
    expect(table).toContain(`| Hybrid (OT + cross-train) | ${hybrid.service_level_pct}% | ${usd(hybrid.cost_usd)} | ${hybrid.budget_impact_pct}% |`);
    expect(table).toContain(`${current.service_level_pct}% → **82%** — 2 points above the 80% target`);
  });

  it('quotes the hybrid plan’s Q2 budget landing wherever the overtime turns mention it', () => {
    expect(ot.description).toContain(`can stay within ${hybrid.budget_impact_pct}% of budget`);
    expect(say('nfcu_ana_signal_3_ot_budget')).toContain(`stays within ${hybrid.budget_impact_pct}% of budget`);
    expect(say('nfcu_ana_ot_trajectory')).toContain(`would land Q2 at ${hybrid.budget_impact_pct}% of budget`);
  });

  it('compares the hybrid to 15 OT shifts in the scenario card footer by the figures it holds', () => {
    const src = readFileSync(join(__dirname, '../../../components/contact-center/workforce-analytics/TaxSeasonScenarioTable.tsx'), 'utf8');
    const gap = hybrid.service_level_pct - otOnly.service_level_pct; // 79 − 76 = 3 points, in the hybrid's favour
    expect(gap).toBeGreaterThan(0);
    expect(src).toContain(`saves ${usd(otOnly.cost_usd - hybrid.cost_usd)} vs. 15 OT shifts with a ${gap}-point higher service level projection`);
    for (const s of wm.scenario_comparison) {
      expect(src, s.scenario).toContain(`serviceLevel: '${s.service_level_pct}%'`);
      expect(src, s.scenario).toContain(`budget: '${s.budget_impact_pct}%'`);
    }
  });
});

describe('NFCU analyst — the March cohort', () => {
  const now = wm.cohort_ramp.at(-1)!;

  it('ends the ramp chart on the AHT the signal quotes', () => {
    expect(now.week).toContain('Week 6');
    expect(now.cohort_aht).toBe(cohort.metrics.current_aht);
    expect(now.benchmark_aht).toBe(cohort.metrics.target_aht);
    expect(cohort.title).toContain(`${cohort.metrics.current_aht} vs. ${cohort.metrics.target_aht}`);
    expect(say('nfcu_ana_turn_3_cohort')).toContain(`${cohort.metrics.current_aht} vs. the ${cohort.metrics.target_aht} target`);
  });

  it('keeps the cohort size, adherence and skip rate consistent', () => {
    expect(cohort.affected_count).toBe(cohort.metrics.cohort_size);
    expect(cohort.description).toContain(`${cohort.metrics.cohort_size} agents`);
    expect(say('nfcu_ana_turn_3_cohort')).toContain(`${cohort.metrics.cohort_size} agents`);
    const kb = Number.parseInt(cohort.metrics.kb_adherence, 10);
    expect(cohort.description).toContain(`flow ${100 - kb}% of the time`);
    expect(say('nfcu_ana_turn_3_cohort')).toContain(`flow ${100 - kb}% of the time`);
    expect(say('nfcu_ana_turn_3_cohort')).toContain(`only ${cohort.metrics.kb_adherence}`);
    expect(say('nfcu_ana_turn_3_cohort')).toContain(`**${cohort.metrics.weeks_behind} additional weeks**`);
    expect(say('nfcu_ana_weekly_report')).toContain(`AHT at ${cohort.metrics.current_aht} (target ${cohort.metrics.target_aht})`);
  });

  it('improves the cohort every week, and never beats the benchmark', () => {
    for (let i = 1; i < wm.cohort_ramp.length; i++) {
      expect(mmss(wm.cohort_ramp[i].cohort_aht)).toBeLessThan(mmss(wm.cohort_ramp[i - 1].cohort_aht));
    }
    for (const w of wm.cohort_ramp) expect(mmss(w.cohort_aht), w.week).toBeGreaterThanOrEqual(mmss(w.benchmark_aht));
  });

  // Left open: as with the tax-season chart, the card draws its own nine-week dataset; replacing it is
  // a change to what the card shows, not a single figure.
  it.todo(
    'cohort chart: the card drawn (components/contact-center/workforce-analytics/CohortChart.tsx) plots its own nine-week series in decimal minutes (week 1 cohort 22.5 vs benchmark 18.0, week 6 14.5 vs 9.0) while analyst/workforce_metrics.json cohort_ramp and the signal give week 1 18:20 vs 18:00 and week 6 14:30 vs 9:00',
  );
});

describe('NFCU analyst — overtime and the tiles', () => {
  it('quotes one overtime position on the tile, the signal and the chat', () => {
    expect(tile('ot').value).toBe(`${ot.metrics.q2_ot_hours_mtd} hrs`);
    expect(tile('ot').trend).toContain(ot.metrics.budget_used_pct);
    expect(ot.title).toContain(ot.metrics.budget_used_pct);
    expect(ot.title).toContain(ot.metrics.projected_budget_pct);
    expect(ot.description).toContain(`${ot.metrics.weeks_remaining} weeks remaining`);
    const t = say('nfcu_ana_ot_trajectory');
    expect(t).toContain(`${ot.metrics.q2_ot_hours_mtd} hours`);
    expect(t).toContain(`${ot.metrics.budget_used_pct} of Q2 overtime budget consumed`);
    expect(t).toContain(`**Weeks remaining:** ${ot.metrics.weeks_remaining}`);
    expect(t).toContain(`${ot.metrics.projected_budget_pct} of budget`);
  });

  it('prices the month’s overtime hours at the rate it states', () => {
    const m = say('nfcu_ana_ot_trajectory').match(/(\d+) hours at \$(\d+) average cost\/hour = \$([\d,]+)/)!;
    expect(Number(m[1]) * Number(m[2])).toBe(Number(m[3].replace(/,/g, '')));
  });

  it('names mortgage PTO as the top driver with the same share everywhere', () => {
    expect(say('nfcu_ana_signal_3_ot_budget')).toContain('44% of all Q2 overtime hours');
    expect(say('nfcu_ana_ot_trajectory')).toContain('Mortgage Servicing: 44% of all OT hours');
    expect(ot.metrics.top_driver).toContain('Mortgage Servicing');
  });

  it('repeats the tiles in the weekly report', () => {
    const r = say('nfcu_ana_weekly_report');
    expect(r).toContain(`**Force-to-Load Ratio:** ${tile('ftl').value}`);
    expect(r).toContain(`**Schedule Adherence:** ${tile('adherence').value}`);
    expect(r).toContain(`**Forecast Accuracy (30 days):** ${tile('forecast').value}`);
    expect(r).toContain(`**Agent Attrition (trailing 90 days):** ${tile('attrition').value}`);
    expect(say('nfcu_ana_schedule_adherence')).toContain(`**${tile('adherence').value}** overall`);
  });

  // Left open (here and below): no queue or team weights are held, so no overall figure can be derived.
  it.todo(
    'force-to-load tile 0.94 (analyst manifest, weekly report) is not derivable from workforce_metrics.json force_to_load_by_queue (0.98, 0.89, 0.63, 1.10, 0.97 — unweighted mean 0.91); no queue weights are held',
  );
  it.todo(
    'schedule adherence 87.3% overall (tile, nfcu_ana_schedule_adherence) is not derivable from the five team figures in the same answer (91.2, 83.4, 85.7, 92.1, 89.4 — unweighted mean 88.4%); no team weights are held',
  );
});

describe('NFCU analyst — dates, sources, governance', () => {
  // Left open: which day the analyst's morning is (April 4 by the prose, April 23 by the timestamps)
  // is a story decision across many turns, not one figure.
  it.todo(
    'analyst "today": signals.json timestamps and dataSources lastSync are 2026-04-23, but SIG-NFCU-ANA-001 puts the surge start (April 10) 6 days out and the peak at April 12–17 (i.e. today ≈ April 4), and nfcu_ana_weekly_report is headed "Week of April 6, 2026" — the signals are timestamped after the peak they predict',
  );

  it('dates every feed, flow and audit entry on or before demo today', () => {
    const dates = [
      ...signals.map((s) => s.timestamp),
      ...dataSources.map((d) => d.lastSync),
      ...Object.values(flows).map((f) => f.confidence?.validated_at),
      ...governance.audit_trail.map((a) => a.timestamp),
    ].filter((d): d is string => !!d);
    for (const d of dates) expect(Date.parse(d.endsWith('Z') ? d : `${d}Z`), d).toBeLessThanOrEqual(Date.parse(DEMO_TODAY));
  });

  it('keeps the governance page arithmetic whole', () => {
    const b = governance.confidence_distribution.buckets;
    expect(b.high + b.mid + b.low).toBe(100);
    expect(governance.accuracy.spark_24h).toHaveLength(24);
    expect(governance.accuracy.spark_24h.at(-1)).toBe(governance.accuracy.score_24h);
    expect(governance.accuracy_timeline_14d.at(-1)!.accuracy).toBe(governance.accuracy.score_24h);
    const t = governance.audit_trail.map((a) => Date.parse(a.timestamp));
    for (let i = 1; i < t.length; i++) expect(t[i]).toBeLessThanOrEqual(t[i - 1]);
    for (const a of governance.audit_trail) expect(a.timestamp.slice(0, 10), a.auditId).toBe(a.auditId.slice(9, 19));
    const weekly = governance.audit_trail.find((a) => a.flowKey === 'weekly-validation')!;
    expect(weekly.reason).toContain(`${governance.confidence_distribution.total_turns_7d} turns`);
  });

  const UNLISTED = [
    'Agent Skill Profiles', 'Budget System', 'Dynamics 365 Agent Profiles', 'Dynamics 365 Process Adherence',
    'Dynamics 365 Routing', 'Training System', 'Training System (8 prior cohorts)', 'Workforce Planning Constraint Library',
  ];

  it('resolves every cited source to dataSources.json, apart from the pinned unlisted labels', () => {
    const labels = new Set<string>();
    for (const s of signals) [...s.sources, ...s.confidence.signals_used].forEach((l) => labels.add(l));
    for (const f of Object.values(flows)) (f.data_sources_used ?? []).forEach((l) => labels.add(l));
    expect([...labels].filter((l) => !listed(l)).sort()).toEqual([...UNLISTED].sort());
  });

  it.todo(
    `${UNLISTED.length} source labels cited by analyst signals and chat flows have no entry in analyst/dataSources.json: ${UNLISTED.join(', ')}`,
  );
});
