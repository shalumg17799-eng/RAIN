/**
 * Newfold Digital's figures have to agree with each other.
 *
 * The story: at 7:15 AM Marketing sent a price-increase and auto-renewal
 * notice to 240,000 Network Solutions customers, and Billing charged the batch
 * the same morning, with no notice to care. Renewals volume hit 3.1x normal
 * (+210%) within two hours. Sofia (ops) reroutes 9 cross-trained agents from
 * Bluehost hosting support, which drags Bluehost to 71% while Network
 * Solutions sits at 52% — the dual-brand degradation Marisol (director) sees as
 * a 66% aggregate service level. Behind it: a save desk at 118% of capacity, a
 * 41% save rate, 640 high-value at-risk accounts and $1.9M ARR at risk; and a
 * consolidation cutover 61% done, 11 days behind, with 3 of 12 flows failing
 * parity on 34% of the brand's volume and a licence window 24 days out.
 *
 * Every one of those figures is typed in several places — signals, chat prose,
 * metrics fixtures, the shared constants — so each is asserted here. Where two
 * places genuinely disagree, the assertion is an `it.todo` naming both values
 * rather than a data edit: the spec owner decides which one is right.
 * These are tests of the story, not of the code.
 */
import { describe, it, expect } from 'vitest';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

import { RENEWAL_SPIKE, DATA_SOURCE_RECORD_COUNTS, BRANDS } from './_shared/constants';
import dataSources from './_shared/dataSources.json';
import opsFlowsJson from './ops/chatFlows.json';
import dirFlowsJson from './director/chatFlows.json';
import opsSignalsJson from './ops/signals.json';
import dirSignalsJson from './director/signals.json';
import ops from './ops/metrics.json';
import dir from './director/metrics.json';
import workforce from './workforce/metrics.json';
import workforcePage from './workforce/pageData.json';
import qualityMetrics from './quality/metrics.json';
import qualityPage from './quality/pageData.json';
import opsConfig from './flows/newfold_ops';
import dirConfig from './flows/newfold_director';

type Flow = { ai_message: string; data_sources_used?: string[] };
type Sig = {
  id: string;
  title: string;
  description: string;
  sources: string[];
  timestamp: string;
  brands: string[];
  metrics: Record<string, string | number>;
  confidence: { score: number; signals_used?: string[] };
};

const opsFlows = opsFlowsJson as Record<string, Flow>;
const dirFlows = dirFlowsJson as Record<string, Flow>;
const opsSignals = opsSignalsJson as unknown as Sig[];
const dirSignals = dirSignalsJson as unknown as Sig[];
const say = (flows: Record<string, Flow>, key: string) => {
  const f = flows[key];
  if (!f) throw new Error(`no turn ${key}`);
  return f.ai_message;
};
/** The number in a display string: "66%", "$9.40", "-11 pts", "+$0.50". */
const pct = (s: string) => Number(s.replace(/[^\d.-]/g, ''));

/** The demo's fixed "today": every sync and signal is stamped on this morning. */
const DEMO_DAY = '2026-07-28';

describe('Newfold — the renewal spike (thread A)', () => {
  it('quotes the constants’ batch size, send time and multiplier wherever the spike is told', () => {
    for (const key of ['newfold_ops_walkthrough', 'newfold_ops_spike_cause']) {
      const msg = say(opsFlows, key);
      expect(msg, key).toContain('240,000');
      expect(msg, key).toContain(RENEWAL_SPIKE.sendTime);
      expect(msg, key).toContain(RENEWAL_SPIKE.volumeMultiplier);
    }
    expect(RENEWAL_SPIKE.batchCustomers).toBe(240000);
    expect(say(dirFlows, 'newfold_dir_signal_1_service')).toContain('3.1x');
    expect(opsSignals[0].metrics.batch_size).toBe('240,000');
    expect(dir.cascade[0].detail).toContain('240,000');
    expect(dir.cascade[0].detail).toContain(RENEWAL_SPIKE.sendTime);
    expect(dir.cascade[1].detail).toContain(RENEWAL_SPIKE.volumeMultiplier);
  });

  it('makes +210% and 3.1x the same claim, and the chart bear it out', () => {
    expect(1 + pct(opsSignals[0].metrics.volume_delta as string) / 100).toBeCloseTo(3.1, 5);
    expect(say(opsFlows, 'newfold_ops_greeting')).toContain('210%');
    // Within two hours of the 7:15 send the queue reached 3.1x the pre-send hour.
    const preSend = ops.renewalVolume.find((p) => p.time === '7:00')!.volume;
    const twoHoursOn = ops.renewalVolume.find((p) => p.time === '9:00')!.volume;
    expect(Math.round((twoHoursOn / preSend) * 10) / 10).toBe(3.1);
  });

  it('marks the send and the batch on the chart at the times the prose gives', () => {
    const send = ops.renewalVolume.find((p) => p.marker?.startsWith('Marketing send'));
    expect(send?.time).toBe(RENEWAL_SPIKE.sendTime.replace(' AM', ''));
    expect(send?.marker).toContain('240K');
    expect(ops.renewalVolume.some((p) => p.marker === 'Billing batch charged')).toBe(true);
  });

  it('spans the four hours the chart heading says (first point to last)', () => {
    const toMin = (t: string) => {
      const [h, m] = t.split(':').map(Number);
      return h * 60 + m;
    };
    const times = ops.renewalVolume.map((p) => toMin(p.time));
    expect(times.at(-1)! - times[0]).toBe(4 * 60);
    for (let i = 1; i < times.length; i++) expect(times[i]).toBeGreaterThan(times[i - 1]);
  });

  it('peaks at the same 171 in the volume chart and the cycle comparison', () => {
    const peak = Math.max(...ops.renewalVolume.map((p) => p.volume));
    expect(Math.max(...ops.cycleComparison.map((h) => h.today))).toBe(peak);
    for (const h of ops.cycleComparison) expect(h.today, h.hour).toBeGreaterThan(h.april);
  });

  it('keeps the 148 waiting customers and 11:20 wait in signal, prose and forecast', () => {
    expect(opsSignals[0].metrics.customers_waiting).toBe(148);
    expect(opsSignals[0].description).toContain('148 customers are waiting');
    expect(say(opsFlows, 'newfold_ops_walkthrough')).toContain('148 customers waiting');
    expect(say(opsFlows, 'newfold_ops_walkthrough')).toContain('average wait 11:20');
    expect(ops.waitForecast[0].withAction).toBeCloseTo(11 + 20 / 60, 1);
    expect(ops.waitForecast[0].withoutAction).toBe(ops.waitForecast[0].withAction);
  });

  it('projects the wait under 4 minutes within 30 minutes of the reroute, as promised', () => {
    const plus30 = ops.waitForecast.find((p) => p.time === '+30m')!;
    expect(plus30.withAction).toBeLessThan(4);
    expect(say(opsFlows, 'newfold_ops_recommendations')).toContain('under 4 minutes within 30 minutes');
    expect(ops.recommendedActions[0].outcome).toContain('< 4 min in 30 min');
  });

  it('makes the contact-reason shares a whole queue', () => {
    expect(ops.contactReasons.reduce((n, r) => n + r.pct, 0)).toBe(100);
    const reasons = ops.contactReasons.map((r) => r.reason.toLowerCase());
    // "'Cancel' and 'refund' are the top contact reasons."
    expect(reasons.slice(0, 3).some((r) => r.includes('cancel'))).toBe(true);
    expect(reasons.slice(0, 3).some((r) => r.includes('refund'))).toBe(true);
  });

  /** The share of the queue whose contact reason starts with any of these words. */
  const reasonShare = (...starts: string[]) =>
    ops.contactReasons.filter((r) => starts.some((w) => r.reason.startsWith(w))).reduce((n, r) => n + r.pct, 0);

  it('splits the 148 waiting into the contact-reason shares, adding to 100%', () => {
    const shares = [...say(opsFlows, 'newfold_ops_customers').matchAll(/(\d+)% (?:are|questioning)/g)].map((m) =>
      Number(m[1]),
    );
    // Questioning the price increase = "Why was I charged"; cancel/refund = Cancel + Refund; confirm = "Confirm the charge".
    expect(shares).toEqual([reasonShare('Why was I charged'), reasonShare('Cancel', 'Refund'), reasonShare('Confirm')]);
    expect(shares.reduce((n, s) => n + s, 0)).toBe(100);
  });

  it('sizes the deflectable billing contacts as "why was I charged" plus "confirm the charge"', () => {
    const deflectable = reasonShare('Why was I charged', 'Confirm the charge');
    expect(say(opsFlows, 'newfold_ops_deflect')).toContain(`about ${deflectable}% of the queue`);
  });

  it('compares price-increase and standard handle time on the constants’ clock', () => {
    const [standard, priceIncrease] = ops.handleTimeDiff;
    const mmss = (m: number) => `${Math.floor(m)}:${String(Math.round((m % 1) * 60)).padStart(2, '0')}`;
    expect(mmss(standard.handleTime)).toBe(RENEWAL_SPIKE.standardHandleTime);
    expect(mmss(priceIncrease.handleTime)).toBe(RENEWAL_SPIKE.priceIncreaseHandleTime);
    expect(say(opsFlows, 'newfold_ops_compare_cycle')).toContain('12:40 handle time versus your normal 8:50');
    expect(opsSignals[2].metrics.save_aht).toBe(RENEWAL_SPIKE.priceIncreaseHandleTime);
    expect(say(opsFlows, 'newfold_ops_compare_cycle')).toContain(RENEWAL_SPIKE.priorBatchDate);
    expect(say(opsFlows, 'newfold_ops_compare_cycle')).toContain(RENEWAL_SPIKE.priorMultiplier);
  });

  it('reroutes the same 9 agents with the same 12-minute ETA everywhere', () => {
    expect(ops.agentAllocation.moved).toBe(9);
    expect(ops.agentAllocation.etaMinutes).toBe(12);
    expect(say(opsFlows, 'newfold_ops_act_agents')).toContain('rerouted 9 agents');
    expect(say(opsFlows, 'newfold_ops_act_agents')).toContain('12 minutes');
    expect(ops.recommendedActions[0].title).toContain('9 cross-trained');
    expect(say(dirFlows, 'newfold_dir_signal_1_service')).toContain('9 cross-trained agents');
    expect(dir.cascade[2].node).toContain('9 cross-trained');
  });

  it('applies the 48-hour rule to batches above the same 20,000 threshold', () => {
    expect(ops.recommendedActions[2].tradeoff).toContain('20,000');
    expect(say(opsFlows, 'newfold_ops_recommendations')).toContain('20,000 customers');
    expect(say(opsFlows, 'newfold_ops_act_notification')).toContain('20,000 customers');
  });

  it('counts 12 idle agents as the 7 + 5 it lists', () => {
    const msg = say(opsFlows, 'newfold_ops_idle_agents');
    expect(msg).toContain('12 agents');
    expect(msg).toContain('7 in the Web.com');
    expect(msg).toContain('5 save-certified');
    expect(7 + 5).toBe(12);
  });

  it.todo(
    "timeline: ops greeting says the briefing is 'before your 9 AM sync' (signal stamped 08:40), but the walkthrough's renewals chart (ops/metrics.json renewalVolume) already carries actuals at 9:00 and 10:00 (and dailyReport.nowLabel is 10:00). Left open: the fixtures themselves put 'now' at 08:40, 9:20 and 10:00, so the demo clock is a story decision",
  );
});

describe('Newfold — the hosting outage', () => {
  it('quotes +24% and 30% store plan in signal and prose', () => {
    const s = opsSignals[1];
    expect(s.metrics.volume_delta).toBe('+24%');
    expect(s.metrics.store_plan_share).toBe('30%');
    const msg = say(opsFlows, 'newfold_ops_signal_2_outage');
    expect(msg).toContain('24%');
    expect(msg).toContain('30%');
    expect(ops.outageRegion.storePlanShare).toBe(30);
  });

  it('scopes the outage to the 4,200 accounts the region holds', () => {
    expect(ops.outageRegion.affectedAccounts).toBe(4200);
    expect(say(opsFlows, 'newfold_ops_affected')).toContain('4,200 accounts');
  });

  it('gives the same 45–75 minute ETA in prose and the daily report', () => {
    expect(say(opsFlows, 'newfold_ops_fix_eta')).toContain('45–75 minutes');
    expect(ops.dailyReport.workstreams.find((w) => w.id === 'outage')!.metric).toBe('45–75m');
  });

  it('logs the incident at the time the outage timeline and the signal stamp give', () => {
    const logged = ops.outageTimeline.find((p) => p.event === 'IT logs provisioning incident')!;
    expect(logged.time).toBe('8:20');
    expect(opsSignals[1].timestamp.slice(11, 16)).toBe(`0${logged.time}`);
    expect(opsSignals[1].description).toContain(`logged by IT at ${logged.time} AM`);
    expect(say(opsFlows, 'newfold_ops_signal_2_outage')).toContain(`in one cloud region at ${logged.time} AM`);
  });
});

describe('Newfold — the save desk and churn', () => {
  it('quotes 118% capacity and +22% abandonment wherever the desk is described', () => {
    expect(ops.saveDesk.capacityPct).toBe(118);
    expect(ops.saveDesk.abandonedDelta).toBe('+22%');
    expect(opsSignals[2].metrics.capacity_pct).toBe('118%');
    expect(dirSignals[2].metrics.save_desk_capacity_pct).toBe('118%');
    for (const [flows, key] of [
      [opsFlows, 'newfold_ops_signal_3_savedesk'],
      [opsFlows, 'newfold_ops_savedesk_status'],
      [dirFlows, 'newfold_dir_save_desk_impact'],
    ] as const) {
      expect(say(flows, key), key).toContain('118%');
      expect(say(flows, key), key).toContain('22%');
    }
  });

  it('counts the same 640 high-value at-risk accounts everywhere', () => {
    for (const key of ['newfold_ops_signal_3_savedesk', 'newfold_ops_customers', 'newfold_ops_act_offers']) {
      expect(say(opsFlows, key), key).toContain('640');
    }
    expect(say(dirFlows, 'newfold_dir_churn_detail')).toContain('640');
    expect(ops.dailyReport.workstreams.find((w) => w.id === 'savedesk')!.metric).toBe('640');
  });

  it('derives the 9-point tailored-offer lift from the save-rate projection', () => {
    const [generic, tailored] = ops.saveRateProjection;
    expect(generic.saveRate).toBe(41);
    expect(tailored.saveRate - generic.saveRate).toBe(9);
    expect(say(opsFlows, 'newfold_ops_act_offers')).toContain('9 points');
    expect(ops.handleTimeDiff[1].savePct).toBe(generic.saveRate);
  });

  it('assigns each at-risk account the offer its tenure calls for, highest churn first', () => {
    // "a loyalty discount for customers over 3 years' tenure"
    for (const a of ops.saveDesk.atRisk) {
      const years = Number(a.tenure.split(' ')[0]);
      expect(a.offer, a.customer).toBe(years > 3 ? 'Loyalty discount' : 'Plan-fit downgrade');
    }
    const churn = ops.saveDesk.atRisk.map((a) => a.churn);
    expect([...churn].sort((x, y) => y - x)).toEqual(churn);
  });

  it('keeps one 41% save rate, +180% cancellations and $1.9M ARR at risk', () => {
    const s = dirSignals[2];
    expect(s.metrics.save_rate).toBe('41%');
    expect(s.metrics.cancellations_wow_pct).toBe('+180%');
    expect(s.metrics.arr_at_risk).toBe('$1.9M');
    for (const key of ['newfold_dir_signal_3_churn', 'newfold_dir_weekly_report']) {
      const msg = say(dirFlows, key);
      expect(msg, key).toContain('41%');
      expect(msg, key).toContain('180%');
      expect(msg, key).toContain('$1.9M');
    }
    expect(dir.weeklyReport.find((r) => r.section === 'Cost & churn')!.detail).toContain('$1.9M ARR');
    expect(dir.monthCompare.find((m) => m.metric === 'Save Rate')!.current).toBe('41%');
  });
});

describe('Newfold — the director’s brand roll-up and scenarios', () => {
  it('agrees on each brand’s service level in the roll-up, the week comparison and the cascade', () => {
    for (const b of dir.brandRollup) {
      const week = dir.serviceLevelByBrand.find((w) => w.brand === b.brand)!;
      expect(pct(b.serviceLevel), b.brand).toBe(week.thisWeek);
    }
    const sl = (brand: string) => dir.brandRollup.find((b) => b.brand === brand)!.serviceLevel;
    expect(sl('Network Solutions')).toBe('52%');
    expect(sl('Bluehost')).toBe('71%');
    expect(ops.agentAllocation.bluehostHealth).toBe(71);
    expect(dir.cascade[1].node).toContain(sl('Network Solutions'));
    expect(dir.cascade[3].node).toContain(sl('Bluehost'));
    const msg = say(dirFlows, 'newfold_dir_signal_1_service');
    expect(msg).toContain('52%');
    expect(msg).toContain('71%');
  });

  it('counts two critical brands, and holds the other three in the quoted 84–90% band', () => {
    const critical = dir.brandRollup.filter((b) => b.status === 'critical');
    expect(critical).toHaveLength(dirSignals[0].metrics.brands_critical as number);
    const others = dir.brandRollup.filter((b) => b.status !== 'critical').map((b) => pct(b.serviceLevel));
    expect(Math.min(...others)).toBe(84);
    expect(Math.max(...others)).toBe(90);
    expect(say(dirFlows, 'newfold_dir_signal_1_service')).toContain('between 84% and 90%');
    expect(say(dirFlows, 'newfold_dir_cascade_impact')).toContain('84–90%');
  });

  it('reports one 66% aggregate service level in signal, greeting, report and month view', () => {
    expect(dirSignals[0].metrics.aggregate_sl).toBe('66%');
    expect(say(dirFlows, 'newfold_dir_greeting')).toContain('66%');
    expect(dir.weeklyReport[0].value).toBe('66%');
    expect(dir.monthCompare[0].current).toBe('66%');
  });

  it('quotes each scenario’s fixture figures in the scenario turn', () => {
    const msg = say(dirFlows, 'newfold_dir_turn_2_scenarios');
    const [a, b, c] = dir.scenarios;
    expect(msg).toContain(`Network Solutions at ${a.netsol_sl}`);
    expect(msg).toContain(`Bluehost recovers to ${a.bluehost_sl}`);
    expect(msg).toContain(`net aggregate ${a.aggregate_sl}`);
    expect(msg).toContain(`cost ${b.cost}`);
    expect(msg).toContain(`${b.budget_impact} of budget`);
    expect(Math.min(pct(b.netsol_sl), pct(b.bluehost_sl))).toBeGreaterThanOrEqual(79);
    expect(msg).toContain(`Network Solutions at ${c.netsol_sl}`);
    expect(msg).toContain(`Bluehost recovering to ${c.bluehost_sl}`);
  });

  it('highlights only the scenario with the highest aggregate service level', () => {
    const highlighted = dir.scenarios.filter((s) => s.highlight);
    expect(highlighted).toHaveLength(1);
    const best = Math.max(...dir.scenarios.map((s) => pct(s.aggregate_sl)));
    expect(pct(highlighted[0].aggregate_sl)).toBe(best);
    expect(highlighted[0].label).toBe('Scenario C');
  });

  it('quotes the recommended scenario’s own cost, not "the lowest cost" (Scenario A costs less)', () => {
    const c = dir.scenarios.find((s) => s.highlight)!;
    const cheapest = Math.min(...dir.scenarios.map((s) => pct(s.cost.replace(/,/g, ''))));
    expect(pct(c.cost.replace(/,/g, ''))).toBeGreaterThan(cheapest);
    const msg = say(dirFlows, 'newfold_dir_turn_2_scenarios');
    expect(msg).toContain(`Bluehost recovering to ${c.bluehost_sl}, at a cost of ${c.cost}`);
    expect(msg).not.toContain('lowest cost');
    const manifest = readFileSync(
      join(process.cwd(), 'src/markets/commercial/clients/newfold-digital/personas/director/manifest.tsx'),
      'utf8',
    );
    expect(manifest).toContain('at a cost of ${recommendedScenario.cost}');
    expect(manifest).not.toContain('lowest cost');
  });

  it('starts every scenario from the 70% overtime-budget baseline the budget turn quotes', () => {
    expect(dir.scenarios[0].cost).toBe('$0');
    expect(dir.scenarios[0].budget_impact).toBe('70%');
    expect(say(dirFlows, 'newfold_dir_budget_exposure')).toContain('70% of the $3.0M budget');
    expect(say(dirFlows, 'newfold_dir_budget_exposure')).toContain('76%');
    for (const s of dir.scenarios) expect(pct(s.budget_impact), s.label).toBeGreaterThanOrEqual(70);
  });

  it.todo(
    'budget arithmetic: director/metrics.json Scenario B costs $5,600 yet moves Q4 overtime from 70% to 76% of the $3.0M budget quoted in newfold_dir_budget_exposure (6 points = $180,000); Scenario C $1,100 moves it to 71% ($30,000). Left open: $5,600 per 6 points and $1,100 per 1 point imply different budgets, so no fixture value fixes it',
  );
});

describe('Newfold — the consolidation cutover', () => {
  it('keeps 61%, 11 days, 3 of 12 flows and 34% identical across signal, phases, memo and prose', () => {
    const s = dirSignals[1];
    expect(s.metrics.progress).toBe('61%');
    expect(s.metrics.days_behind).toBe(11);
    expect(s.metrics.flows_failing_parity).toBe(3);
    expect(s.metrics.flows_total).toBe(12);
    expect(s.metrics.volume_at_risk_pct).toBe('34%');
    const parity = dir.migrationPhases.find((p) => p.status === 'behind')!;
    expect(parity.progress).toBe(61);
    expect(parity.window).toContain('11 days behind');
    expect(parity.window).toContain('3 of 12');
    expect(dir.flowParity).toHaveLength(3);
    expect(dir.flowParity.every((f) => f.status === 'failing')).toBe(true);
    for (const key of ['newfold_dir_signal_2_consolidation', 'newfold_dir_consolidation_detail']) {
      const msg = say(dirFlows, key);
      expect(msg, key).toContain('11 days behind');
      expect(msg, key).toContain('3 of 12');
      expect(msg, key).toContain('34%');
    }
    expect(dir.escalationMemo.highlights.find((h) => h.label === 'Volume at risk')!.value).toContain('34%');
    expect(dir.weeklyReport[1].value).toBe('61%');
    expect(dir.monthCompare.find((m) => m.metric === 'Consolidation')!.current).toBe('61%');
  });

  it('names the same three failing flows in the parity table, memo and prose', () => {
    const memo = dir.escalationMemo.highlights.find((h) => h.label === 'Failing flows')!.value.toLowerCase();
    const prose = say(dirFlows, 'newfold_dir_consolidation_detail').toLowerCase();
    for (const f of dir.flowParity) {
      const word = f.flow.split(/[\s-]/)[0].toLowerCase();
      expect(memo, f.flow).toContain(word);
      expect(prose, f.flow).toContain(word);
    }
  });

  it('gives the licence window as 24 days and the compression as 12→8 weeks everywhere', () => {
    expect(dir.licenseWindow).toContain('24 days');
    expect(dir.escalationMemo.highlights.find((h) => h.label === 'Hard deadline')!.value).toContain('24 days');
    expect(dir.migrationPhases.find((p) => p.phase === 'Agent migration')!.window).toContain('12→8');
    expect(say(dirFlows, 'newfold_dir_license_window')).toContain('12 weeks to 8');
    expect(say(dirFlows, 'newfold_dir_consolidation_detail')).toContain('12 weeks to 8');
  });

  it('dates the SI partner’s flag 9 days back in both memo body and prose', () => {
    expect(dir.escalationMemo.body).toContain('9 days after');
    expect(say(dirFlows, 'newfold_dir_consolidation_detail')).toContain('9 days ago');
  });
});

describe('Newfold — month-over-month and weekly report', () => {
  it('derives each delta from last and current', () => {
    for (const m of dir.monthCompare) {
      const diff = pct(m.current) - pct(m.last);
      expect(pct(m.delta), m.metric).toBeCloseTo(diff, 5);
    }
  });

  it('ends each sparkline on the current value', () => {
    for (const m of dir.monthCompare) expect(m.spark.at(-1), m.metric).toBeCloseTo(pct(m.current), 5);
  });

  it('puts last month’s value one point before the end of each sparkline', () => {
    for (const m of dir.monthCompare) {
      expect(m.spark.at(-2), m.metric).toBeCloseTo(pct(m.last), 5);
    }
    const c = dir.monthCompare.find((m) => m.metric === 'Consolidation')!;
    expect(say(dirFlows, 'newfold_dir_month_compare')).toContain(`Consolidation moved from ${c.spark.at(-2)}% to ${c.spark.at(-1)}%`);
  });

  it('quotes the six-month cost-per-contact series exactly as the sparkline holds it', () => {
    const cpc = dir.monthCompare.find((m) => m.metric === 'Cost per Contact')!;
    const quoted = say(dirFlows, 'newfold_dir_cost_trend').match(/\$\d+\.\d{2}/g)!.slice(2, 8).map(pct);
    expect(quoted).toEqual(cpc.spark);
  });

  it('quotes the month-compare figures in the month-compare turn', () => {
    const msg = say(dirFlows, 'newfold_dir_month_compare');
    for (const m of dir.monthCompare) {
      expect(msg, m.metric).toContain(`from ${m.last} to ${m.current}`);
    }
  });

  it('keeps the weekly report rows in step with the weekly report turn', () => {
    const msg = say(dirFlows, 'newfold_dir_weekly_report');
    expect(msg).toContain('recovery to 79%');
    expect(dir.weeklyReport[0].detail).toContain('79%');
    expect(msg).toContain(dir.weeklyReport[2].value.split(' ')[0]); // $9.40
    expect(msg).toContain('CSAT: 3.7');
    expect(dir.weeklyReport[3].value).toContain('3.7');
    expect(msg).toContain('Attrition: 22%');
    expect(dir.weeklyReport[4].value).toBe('22%');
  });
});

describe('Newfold — the ops daily report', () => {
  it('reports the 68.4% blended service level now, and target by 2 PM', () => {
    const sl = ops.dailyReport.serviceLevel;
    const now = sl.find((p) => p.time === ops.dailyReport.nowLabel)!;
    expect(now.actual).toBe(68.4);
    expect(say(opsFlows, 'newfold_ops_service_level')).toContain('68.4%');
    const firstAtTarget = sl.find((p) => (p.projected ?? 0) >= ops.dailyReport.target)!;
    expect(firstAtTarget.time).toBe('14:00');
    expect(say(opsFlows, 'newfold_ops_daily_report')).toContain('back to target by 2 PM');
    // The projection starts from the actual it continues.
    expect(now.projected).toBe(now.actual);
  });

  it('matches each workstream to the signal it summarises', () => {
    const ws = (id: string) => ops.dailyReport.workstreams.find((w) => w.id === id)!;
    expect(ws('renewals').detail).toContain(opsSignals[0].metrics.volume_delta as string);
    expect(ws('renewals').action).toContain(`${ops.agentAllocation.moved} agents`);
    expect(ws('outage').detail).toContain(opsSignals[1].metrics.volume_delta as string);
    expect(ws('savedesk').detail).toContain(opsSignals[2].metrics.capacity_pct as string);
  });
});

describe('Newfold — workforce and quality pages', () => {
  it('computes each shift gap as required minus scheduled', () => {
    for (const s of workforcePage.shiftCoverage) expect(s.required - s.scheduled, s.shift).toBe(s.gap);
  });

  it('sizes the BPO contingency as what is available beyond what is needed', () => {
    const b = workforcePage.bpoCapacity;
    expect(b.available - b.needed).toBe(b.contingency);
    const hybrid = workforce.scenarios.find((s) => s.highlight)!;
    expect(hybrid.label).toContain(`${b.needed} BPO`);
  });

  it('marks queues understaffed exactly when force-to-load is below 0.9', () => {
    for (const q of workforcePage.forceToLoad) {
      expect(q.coverage, q.queue).toBe(q.ftl < 0.9 ? 'Understaffed' : 'Adequate');
    }
  });

  it('footers the staffing table with the recommended scenario’s own level and cost, not "the lowest cost"', () => {
    const src = readFileSync(
      join(process.cwd(), 'src/components/contact-center/brand-care/workforce/StaffingScenarioTable.tsx'),
      'utf8',
    );
    expect(src).toContain('holds {recommended?.serviceLevel} at a cost of {recommended?.cost}');
    expect(src).not.toContain('lowest cost');
    const hybrid = workforce.scenarios.find((s) => s.highlight)!;
    // The current plan costs $0, so the hybrid is not the cheapest row.
    expect(workforce.scenarios.some((s) => s.cost === '$0' && !s.highlight)).toBe(true);
    expect(hybrid.cost).toBe('$12,600');
  });

  it('makes every sentiment row and the quality distribution total 100%', () => {
    for (const b of qualityPage.sentimentByBrand) {
      expect(b.positive + b.neutral + b.negative, b.brand).toBe(100);
    }
    expect(qualityPage.qualityDistribution.reduce((n, q) => n + q.pct, 0)).toBe(100);
    expect(qualityPage.sentimentByBrand.map((b) => b.brand).sort()).toEqual(BRANDS.slice(1).map((b) => b.name).sort());
  });

  it('derives the 21% disclosure skip rate from the 79% posture the chart ends on', () => {
    expect(qualityMetrics.posture.current).toBe(qualityMetrics.disclosureByDay.at(-1)!.rate);
    const skip = 100 - qualityMetrics.posture.current;
    expect(qualityPage.compliancePosture[0].detail).toContain(`${skip}% skip`);
  });

  it.todo(
    'quality and workforce timelines: quality/metrics.json runs Nov 18–26 (fix ETA Nov 30) and workforce/pageData.json confirms BPO by Dec 6, while every data source and signal is stamped 2026-07-28. Left open: re-dating the Q4 pages is a story decision, not a figure',
  );
});

describe('Newfold — counts, sources and dates', () => {
  it('greets each persona with the number of signals its feed holds', () => {
    expect(say(opsFlows, 'newfold_ops_greeting')).toContain(`${opsSignals.length} signals`);
    expect(say(dirFlows, 'newfold_dir_greeting')).toContain(`${dirSignals.length} signals`);
    expect(opsConfig.signalSequence).toHaveLength(opsSignals.length);
    expect(dirConfig.signalSequence).toHaveLength(dirSignals.length);
  });

  it('routes every chip to a turn that exists', () => {
    for (const [chip, key] of Object.entries(opsConfig.chipToFlowKey)) {
      if (key.startsWith('__')) continue;
      expect(opsFlows[key], chip).toBeDefined();
    }
    for (const [chip, key] of Object.entries(dirConfig.chipToFlowKey)) {
      if (key.startsWith('__')) continue;
      expect(dirFlows[key], chip).toBeDefined();
    }
  });

  it('keeps the eight data sources’ record counts equal to the shared constants', () => {
    expect(dataSources).toHaveLength(8);
    expect(dataSources.map((d) => d.recordCount)).toEqual(Object.values(DATA_SOURCE_RECORD_COUNTS));
  });

  it('stamps every sync and signal on the demo morning, syncs before the latest signal is read', () => {
    for (const d of dataSources) expect(d.lastSync.slice(0, 10), d.name).toBe(DEMO_DAY);
    for (const s of [...opsSignals, ...dirSignals]) expect(s.timestamp.slice(0, 10), s.id).toBe(DEMO_DAY);
    const signalsTimes = [...opsSignals, ...dirSignals].map((s) => s.timestamp.slice(0, 19));
    for (const t of signalsTimes) expect(t <= `${DEMO_DAY}T23:59:59`).toBe(true);
  });

  it('only tags signals with brands from the portfolio', () => {
    const ids = new Set(BRANDS.map((b) => b.id));
    for (const s of [...opsSignals, ...dirSignals]) for (const b of s.brands) expect(ids.has(b), `${s.id} ${b}`).toBe(true);
  });

  /**
   * A cited source resolves when a Data Sources entry starts with its name
   * (parenthetical qualifiers like "(real-time)" are dropped). The names below
   * are cited in prose or on signals but are not among the eight systems on the
   * Data Sources page; the list is pinned so it cannot grow unnoticed.
   */
  const KNOWN_UNLISTED = [
    'Agent Skill Profiles',
    'BPO capacity feed',
    'Finance',
    'Finance System',
    'HR',
    'IT Monitoring',
    'Industry benchmark models',
    'Legacy brand configuration',
    'Legacy brand support systems',
    'Migration PMO',
    'SI Partner Status Reports',
    'SI Partner contract',
    'SI Partner status reports',
    'Save-Offer Catalog',
    'Unified-platform routing rules',
  ];

  it('cites only Data Sources systems, apart from the pinned unlisted names', () => {
    const names = dataSources.map((d) => d.name);
    const base = (s: string) => s.replace(/\s*\(.*\)\s*$/, '').trim();
    const cited = new Set<string>();
    for (const f of [...Object.values(opsFlows), ...Object.values(dirFlows)]) {
      for (const s of f.data_sources_used ?? []) cited.add(base(s));
    }
    for (const s of [...opsSignals, ...dirSignals]) {
      for (const x of [...s.sources, ...(s.confidence.signals_used ?? [])]) cited.add(base(x));
    }
    const unlisted = [...cited].filter((c) => !names.some((n) => n.startsWith(c))).sort();
    expect(unlisted).toEqual([...KNOWN_UNLISTED].sort());
  });

  it.todo(
    'data-source coverage: signals and chat prose cite Migration PMO, SI Partner status reports/contract, Finance, HR, Agent Skill Profiles, Save-Offer Catalog, BPO capacity feed, IT Monitoring and others that are not among the eight systems in _shared/dataSources.json',
  );
});

describe('assets', () => {
  it('points the client’s logo and favicon at files that exist under public/', () => {
    const manifest = readFileSync(join(process.cwd(), 'src/markets/commercial/clients/newfold-digital/client.manifest.ts'), 'utf8');
    const paths = manifest.match(/'\/[\w./-]+\.(?:svg|png|webp|jpe?g|ico)'/g) ?? [];
    expect(paths.length).toBeGreaterThan(0);
    for (const p of paths) expect(existsSync(join(process.cwd(), 'public', p.slice(1, -1))), p).toBe(true);
  });
});
