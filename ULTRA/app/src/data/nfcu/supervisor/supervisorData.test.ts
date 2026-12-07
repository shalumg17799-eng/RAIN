/**
 * NFCU supervisor (Priya Kapoor) — the story the numbers tell, asserted.
 *
 * Two mornings share this persona.
 *
 * April 23, 9:00 AM — the rate-promotion spike. A 2.9% promo email to 45,000
 * members drives the auto-loans queue to 127 waiting at a 12:47 average wait,
 * service level 54% on that queue and 71.3% on the floor. Priya reroutes 8
 * cross-trained agents, enables callback (43 of 127 take it, leaving 84), and
 * offers overtime to the top three mortgage-certified agents for the exposed
 * Friday evening shift. A sibling recommendation later drops to 58% confidence,
 * Marcus overrides it, and the corrected plan comes back at 88% and $3,480
 * cheaper. The KPI tiles, the queue card, the signal cards and the chat all
 * quote these figures; each is asserted against the fixture it comes from.
 *
 * May 12, 10:32 AM — the intraday dashboard. A SIP fiber cut and the same
 * kind of unannounced promo compound into 214 in queue, 18.4% abandonment and
 * service level 54%. The tiles, the inline signals, the root-cause tree and
 * the step snapshots are all one fixture (intraday.json); the chat quotes it.
 *
 * Where two places genuinely disagree, the test is an `it.todo` naming both
 * values — the data is not edited to make a test pass.
 */
import { describe, it, expect } from 'vitest';
import { existsSync } from 'node:fs';
import { join } from 'node:path';

import signals from './signals.json';
import segments from './segments.json';
import dataSources from './dataSources.json';
import chatFlowsJson from './chatFlows.json';
import intradayFlowsJson from './intradayChatFlows.json';
import intraday from './intraday.json';
import governance from './governance.json';
import agentPerformance from '../workforce/agent_performance.json';
import { QUEUE_SNAPSHOT, OVERTIME_AGENTS } from '../_shared/cards';
import manifest from '@/markets/financial-services/clients/nfcu/personas/supervisor/manifest';
import { nfcuClient } from '@/markets/financial-services/clients/nfcu/client.manifest';

type Flow = { ai_message?: string; data_sources_used?: string[]; confidence?: { validated_at?: string } };
const flows = chatFlowsJson as unknown as Record<string, Flow>;
const intradayFlows = intradayFlowsJson as unknown as Record<string, Flow>;
const say = (key: string) => {
  const msg = flows[key]?.ai_message ?? intradayFlows[key]?.ai_message;
  expect(msg, `flow ${key} has no ai_message`).toBeTruthy();
  return msg as string;
};
const sig = (id: string) => signals.find((s) => s.id === id)!;
const tile = (id: string) => manifest.ui.stats.find((s) => s.id === id)!;
const pct = (s: string) => parseFloat(s);

/** A source label resolves when a data source carries that name, or starts with or contains it. */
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

const spike = sig('SIG-NFCU-SUP-001');
const staffing = sig('SIG-NFCU-SUP-002');
const sentiment = sig('SIG-NFCU-SUP-003');
const autoLoans = QUEUE_SNAPSHOT.queues.find((q) => q.name === 'Auto Loans')!;

describe('NFCU supervisor — the April 23 auto-loan spike', () => {
  it('counts the same 127 members and 12:47 wait in the signal, the queue card and the chat', () => {
    expect(spike.affected_count).toBe(spike.metrics.members_waiting);
    expect(autoLoans.waiting).toBe(spike.metrics.members_waiting);
    expect(autoLoans.waitTime).toBe(spike.metrics.avg_wait_time);
    expect(say('nfcu_sup_turn_1_queue_health')).toContain(`${spike.metrics.members_waiting} members waiting`);
    expect(say('nfcu_sup_daily_report')).toContain(spike.metrics.wait_time_increase as string);
    expect(spike.title).toContain(spike.metrics.wait_time_increase as string);
    expect(spike.description).toContain(`${spike.metrics.members_waiting} members currently waiting`);
    expect(spike.description).toContain((spike.metrics.promotion_recipients as number).toLocaleString('en-US'));
  });

  it('greets with as many signals as the persona carries', () => {
    expect(signals).toHaveLength(3);
    expect(say('nfcu_sup_greeting')).toContain(`${signals.length} signals`);
    expect(say('nfcu_sup_greeting')).toContain(spike.metrics.wait_time_increase as string);
  });

  it('quotes every KPI tile in the queue-health turn', () => {
    const turn1 = say('nfcu_sup_turn_1_queue_health');
    expect(turn1).toContain(`**Active Calls in Queue:** ${tile('queue').value}`);
    expect(turn1).toContain(`**Service Level (80/20):** ${tile('sla').value}`);
    expect(turn1).toContain(`**Average Handle Time:** ${tile('aht').value}`);
    expect(turn1).toContain(`**Abandonment Rate:** ${tile('abandon').value}`);
    expect(turn1).toContain(`${tile('csat').value}`);
    expect(tile('sla').value).toBe(QUEUE_SNAPSHOT.overallSl);
    expect(say('nfcu_sup_service_level_now')).toContain(`${QUEUE_SNAPSHOT.overallSl} across all channels`);
    expect(say('nfcu_sup_daily_report')).toContain(`${QUEUE_SNAPSHOT.overallSl} overall`);
    expect(say('nfcu_sup_migration_status')).toContain(`(${tile('abandon').value})`);
  });

  it('keeps the promo handle time on the tile and in the comparison turn', () => {
    const promoAht = String(tile('aht').trend).match(/(\d+:\d{2})/)![1];
    expect(say('nfcu_sup_rate_promo_comparison')).toContain(`${promoAht} handle time vs. your normal ${tile('aht').value}`);
  });

  it('states each queue at the service level the queue card draws', () => {
    const now = say('nfcu_sup_service_level_now');
    for (const q of QUEUE_SNAPSHOT.queues) {
      expect(now, q.name).toContain(`${q.name}: ${q.serviceLevel}`);
    }
    const mortgage = QUEUE_SNAPSHOT.queues.find((q) => q.name === 'Mortgage Servicing')!;
    expect(say('nfcu_sup_turn_1_queue_health')).toContain(`Mortgage servicing is holding at ${mortgage.serviceLevel}`);
  });

  // Left open: no queue volumes are held, so no overall figure can be derived; 71.3% is quoted on
  // the tile, the card, the chat and the recovery timeline's first row.
  it.todo(
    'queue card footer "Overall: 71.3%" (_shared/cards.ts QUEUE_SNAPSHOT.overallSl, tile, chat) is not derivable from the per-queue rows: 54/78/87/91/83 average 78.6% unweighted; no volume weights are held to reproduce 71.3%',
  );

  it('holds the same queues in segments.json as the queue card that renders', () => {
    // segments.json is read by no runtime code; it now mirrors the card (_shared/cards.ts QUEUE_SNAPSHOT,
    // agents from nfcuQualityData.json) so it is safe to wire up.
    for (const q of QUEUE_SNAPSHOT.queues) {
      const s = segments.find((x) => x.name === q.name)!;
      expect(s, q.name).toBeDefined();
      expect(s.members_waiting, q.name).toBe(q.waiting);
      expect(s.avg_wait_time, q.name).toBe(q.waitTime);
      expect(s.sla_compliance, q.name).toBe(q.serviceLevel);
      expect(s.agents_active, q.name).toBe(q.agents);
    }
  });

  it('makes the callback arithmetic add up', () => {
    const m = say('nfcu_sup_act_callback_confirm').match(/(\d+) of (\d+) selected it, immediately reducing live queue to (\d+)/)!;
    const [took, of, left] = [Number(m[1]), Number(m[2]), Number(m[3])];
    expect(of).toBe(spike.metrics.members_waiting);
    expect(of - took).toBe(left);
    const p = say('nfcu_sup_caller_profile').match(/(\d+) currently waiting \+ (\d+) already handled \((\d+) via callback, (\d+) completed\)/)!;
    expect(Number(p[1])).toBe(spike.metrics.members_waiting);
    expect(Number(p[3]) + Number(p[4])).toBe(Number(p[2]));
    expect(Number(p[3])).toBe(took);
  });

  it('reroutes the same eight agents in the plan, the action card and the confirmation', () => {
    expect(say('nfcu_sup_turn_2_recommendations')).toContain('Activate 8 cross-trained agents');
    expect(say('nfcu_sup_act_agents_confirm')).toContain('rerouted 8 agents');
    expect(say('nfcu_sup_daily_report')).toContain('8 agents rerouted');
    const card = (chatFlowsJson.nfcu_sup_turn_2_recommendations.ui_components_to_render[0] as { actions: Array<{ title: string; impact: string }> }).actions[0];
    expect(card.title).toContain('8');
    expect(card.impact).toContain(spike.metrics.avg_wait_time as string);
  });
});

describe('NFCU supervisor — Friday evening staffing', () => {
  it('counts the PTO, the gap and the predicted service level consistently', () => {
    expect(staffing.affected_count).toBe(staffing.metrics.pto_submitted);
    expect(staffing.description).toContain(`${staffing.metrics.pto_submitted} agents submitted PTO`);
    expect(staffing.description).toContain(staffing.metrics.current_force_to_load as string);
    expect(staffing.description).toContain(staffing.metrics.predicted_service_level as string);
    expect(say('nfcu_sup_signal_2_staffing')).toContain(`${staffing.metrics.pto_submitted} agents submitted PTO`);
    expect(say('nfcu_sup_no_accept_plan')).toContain(`from ${staffing.metrics.agents_needed} to ${staffing.metrics.agents_available}`);
  });

  it('lists the overtime agents with the figures the card draws', () => {
    const list = say('nfcu_sup_overtime_agents');
    const { agents } = OVERTIME_AGENTS;
    expect(list).toContain(`${agents.length} agents have mortgage servicing certification`);
    const accepted = agents.filter((a) => a.otCount > 0).length;
    expect(list).toContain(`${accepted} of those ${agents.length} accepted overtime`);
    for (const a of agents) {
      expect(list, a.name).toContain(`**${a.name}** — Quality score ${a.quality}% | AHT ${a.aht}`);
      expect(list, a.name).toContain(`${a.otCount}x last 60 days`);
    }
    // Ranked best first, and the top three are the ones offered overtime everywhere.
    expect([...agents].sort((x, y) => y.quality - x.quality).map((a) => a.name)).toEqual(agents.map((a) => a.name));
    const top3 = agents.slice(0, 3).map((a) => a.name.replace('Agent ', ''));
    for (const name of top3) {
      expect(say('nfcu_sup_signal_2_staffing')).toContain(name);
      expect(say('nfcu_sup_act_overtime_confirm')).toContain(name);
      expect(say('nfcu_sup_recovery_t5_corrected')).toContain(name);
    }
  });

  // Left open: the talk track quotes "Torres. 94% quality" on this turn, so the prose follows it;
  // which snapshot the supervisor sees is a story decision.
  it.todo(
    'overtime card and chat show Torres 94% / 7:12, Williams 91% / 7:48, Chen 89% / 8:05 (_shared/cards.ts OVERTIME_AGENTS, nfcu_sup_overtime_agents) — those are the quality_30d_ago / aht_30d_ago values in workforce/agent_performance.json; today they are 86 / 9:45, 83 / 9:12, 82 / 9:30 (the burnout signal the workforce persona raises on the same morning)',
  );

  it('holds the same three agents in the workforce burnout list', () => {
    // Pinned so the todo above stays accurate: the card values are exactly the 30-days-ago ones.
    for (const p of agentPerformance.top_performers_at_risk) {
      const card = OVERTIME_AGENTS.agents.find((a) => a.name === p.name)!;
      expect(card, p.name).toBeDefined();
      expect(card.quality).toBe(p.quality_30d_ago);
      expect(card.aht).toBe(p.aht_30d_ago);
    }
  });
});

describe('NFCU supervisor — sentiment and the daily report', () => {
  it('quotes the sentiment rise and the outage age the signal holds', () => {
    expect(sentiment.title).toContain(sentiment.metrics.negative_sentiment_increase as string);
    expect(sentiment.description).toContain(`${sentiment.metrics.it_outage_hours_ago} hours ago`);
    expect(say('nfcu_sup_signal_3_sentiment')).toContain(`${sentiment.metrics.it_outage_hours_ago} hours ago`);
    expect(say('nfcu_sup_daily_report')).toContain(`+${sentiment.metrics.negative_sentiment_increase} negative sentiment`);
    expect(say('nfcu_sup_daily_report')).toContain(`${sentiment.metrics.it_outage_hours_ago} hrs ago`);
  });

  it('dates the daily report on the morning the signals are timestamped', () => {
    expect(say('nfcu_sup_daily_report')).toContain('April 23, 2026 | 9:00 AM');
  });
});

describe('NFCU supervisor — the failure-and-recovery path', () => {
  const audit = governance.audit_trail.find((a) => a.auditId === 'AUD-NFCU-2026-04-23-014')!;

  it('drops and recovers confidence by the amounts it states', () => {
    const drop = Number(say('nfcu_sup_recovery_t3_drop').match(/dropped to \*\*(\d+)% confidence/)![1]);
    const t5 = say('nfcu_sup_recovery_t5_corrected').match(/confidence (\d+)%\*\* \(recovered from (\d+)%, \+(\d+) pts/)!;
    expect(Number(t5[2])).toBe(drop);
    expect(Number(t5[1]) - drop).toBe(Number(t5[3]));
    expect(audit.score).toBe(drop);
    expect(audit.threshold).toBe(70);
    expect(say('nfcu_sup_recovery_t6_audit_link')).toContain(`${drop}% drop`);
    expect(say('nfcu_sup_recovery_t6_audit_link')).toContain(`${t5[1]}% corrected`);
    expect(say('nfcu_sup_recovery_t6_audit_link')).toContain(audit.auditId);
  });

  it('saves exactly the difference between the blanket and targeted overtime plans', () => {
    const m = say('nfcu_sup_recovery_t5_corrected').match(/~\$([\d,]+) OT \(was \$([\d,]+) for blanket\)[\s\S]*Saving vs\. original plan:\*\* \$([\d,]+)/)!;
    const n = (s: string) => Number(s.replace(/,/g, ''));
    expect(n(m[2]) - n(m[1])).toBe(n(m[3]));
  });

  it('climbs steadily through the recovery timeline, starting from the floor service level', () => {
    const rows = [...say('nfcu_sup_recovery_timeline').matchAll(/\| \*\*(\d{1,2}):(\d{2}) (AM|PM)\*\* \|[^|]*\| (\d+(?:\.\d+)?)% \|/g)];
    expect(rows.length).toBe(6);
    expect(`${rows[0][4]}%`).toBe(QUEUE_SNAPSHOT.overallSl);
    const minutes = rows.map((r) => ((Number(r[1]) % 12) + (r[3] === 'PM' ? 12 : 0)) * 60 + Number(r[2]));
    const sl = rows.map((r) => Number(r[4]));
    for (let i = 1; i < rows.length; i++) {
      expect(minutes[i], `row ${i} time`).toBeGreaterThan(minutes[i - 1]);
      expect(sl[i], `row ${i} service level`).toBeGreaterThanOrEqual(sl[i - 1]);
    }
  });
});

describe('NFCU supervisor — the May 12 intraday dashboard', () => {
  const sup = Object.fromEntries(intraday.tiers.supervisor.kpis.map((k) => [k.id, k]));
  const exec = Object.fromEntries(intraday.tiers.executive.kpis.map((k) => [k.id, k]));
  const agent = Object.fromEntries(intraday.tiers.agent.kpis.map((k) => [k.id, k]));
  const inline = [...intraday.priority_signals_inline, ...intraday.trend_signals_inline];
  const inlineSig = (id: string) => inline.find((s) => s.id === id)!;

  it('asks each Ask-AI question about the value its tile shows', () => {
    const ask = (id: string) => (intraday.kpi_to_tree as Record<string, { ask: string }>)[id].ask;
    expect(ask('service_level')).toContain(`${sup.service_level.value}%`);
    expect(ask('wait_time')).toContain(String(sup.wait_time.value));
    expect(ask('abandonment')).toContain(`${sup.abandonment.value}%`);
    expect(ask('ivr_containment')).toContain(`${sup.ivr_containment.value}%`);
    expect(ask('agg_sl')).toContain(`${exec.agg_sl.value}%`);
    expect(ask('queue_total')).toContain(String(exec.queue_total.delta).match(/\d+%/)![0]);
    expect(ask('agent_aht_today')).toContain(`${agent.agent_aht_today.value} min`);
  });

  it('derives the tile deltas that are arithmetic from value and baseline', () => {
    const totalUp = ((Number(exec.queue_total.value) - Number(exec.queue_total.baseline)) / Number(exec.queue_total.baseline)) * 100;
    expect(Math.abs(totalUp - 180)).toBeLessThan(2.5); // 214 vs 76 → +182%, quoted as "+180%"
    expect(String(sup.service_level.delta)).toBe(`from ${sup.service_level.baseline}%`);
    expect(String(sup.abandonment.delta)).toBe(`from ${sup.abandonment.baseline}%`);
    expect(String(agent.agent_quality.delta)).toBe(`+${Number(agent.agent_quality.value) - Number(agent.agent_quality.baseline)} vs baseline`);
  });

  it('derives the Calls in Queue delta from value and baseline', () => {
    const up = Math.round(((Number(sup.queue.value) - Number(sup.queue.baseline)) / Number(sup.queue.baseline)) * 100); // 47 vs 14 → +236%
    expect(sup.queue.delta).toBe(`+${up}%`);
  });

  it('quotes the inline signals with the tile values', () => {
    expect(inlineSig('SIG-INTRA-SUP-001').metric_text).toContain(`${exec.queue_total.value} in queue`);
    expect(inlineSig('SIG-INTRA-SUP-001').metric_text).toContain(`${sup.abandonment.value}% abandonment`);
    expect(inlineSig('SIG-INTRA-SUP-003').metric_text).toContain(`${sup.ivr_containment.value}% (was ${sup.ivr_containment.baseline}%)`);
    expect(inlineSig('TREND-SUP-003').metric_text).toContain('4 agents');
  });

  it('quotes the briefing tiles in the briefing answers', () => {
    const dual = say('nfcu_sup_brief_dual_incident');
    expect(dual).toContain(`${exec.queue_total.value} in queue`);
    expect(dual).toContain(`${sup.abandonment.value}% abandonment`);
    expect(dual).toContain(`${sup.service_level.value}%`);
    expect(say('nfcu_sup_brief_pindrop_failures')).toContain(inlineSig('SIG-INTRA-SUP-002').metric_text.match(/\d+%/)![0]);
    const ivr = say('nfcu_sup_brief_ivr_containment');
    expect(ivr).toContain(`${sup.ivr_containment.value}%`);
    expect(ivr).toContain(`${sup.ivr_containment.baseline}% baseline`);
    expect(say('nfcu_sup_brief_sentiment_trend')).toContain('+0.38 to +0.29');
    expect(inlineSig('TREND-SUP-001').metric_text).toContain('+0.38 → +0.29');
    expect(say('nfcu_sup_brief_repeat_contact')).toContain('11% → 23%');
    expect(inlineSig('TREND-SUP-002').metric_text).toContain('11% → 23%');
    expect(say('nfcu_sup_brief_agent_fatigue')).toContain('4 agents');
    expect(say('nfcu_sup_root_cause_correlation')).toContain(`${sup.service_level.value}%`);
    expect(say('nfcu_sup_root_cause_correlation')).toContain(`${sup.abandonment.value}%`);
  });

  it('lands the correlated step on the headline tile values', () => {
    const t3 = intraday.per_step_snapshots.intraday_t3_correlate.kpiOverrides;
    for (const k of ['service_level', 'wait_time', 'handle_time', 'abandonment', 'occupancy', 'ivr_containment'] as const) {
      expect(t3[k], k).toBe(sup[k].value);
    }
    const m = say('intraday_t3_correlate');
    expect(m).toContain(`only ${sup.ivr_containment.value}% of rate intents are contained — the other ${100 - Number(sup.ivr_containment.value)}%`);
    expect(m).toContain(`AHT runs ${sup.handle_time.value} versus your normal ${sup.handle_time.baseline}`);
  });

  it('describes the three plans with the projections the scenario table holds', () => {
    const [a, b, c] = intraday.scenarios;
    const t4 = say('intraday_t4_options');
    expect(t4).toContain(`recovers to ${a.projection.service_level}% within ${a.timeToImpact.replace(' min', ' minutes')}`);
    expect(t4).toContain(`projects to ${b.projection.service_level}%`);
    expect(t4).toContain(`projects to ${c.projection.service_level}%`);
    expect(b.risk).toContain('74%');
    expect(t4).toContain('general banking SL to 74%');
    expect(a.projection.service_level).toBeLessThan(b.projection.service_level);
    expect(b.projection.service_level).toBeLessThan(c.projection.service_level);
    expect(intraday.execution_steps).toHaveLength(4);
  });

  it('wires the root-cause tree, the tile links and the step snapshots to things that exist', () => {
    const nodes = new Set(intraday.root_cause_tree.nodes.map((n) => n.id));
    for (const e of intraday.root_cause_tree.edges) {
      expect(nodes.has(e.from), e.from).toBe(true);
      expect(nodes.has(e.to), e.to).toBe(true);
    }
    for (const [kpi, link] of Object.entries(intraday.kpi_to_tree)) {
      for (const n of link.nodes) expect(nodes.has(n), `${kpi} → ${n}`).toBe(true);
    }
    const inlineIds = new Set(inline.map((s) => s.id));
    for (const [step, snap] of Object.entries(intraday.per_step_snapshots)) {
      expect(intradayFlows[step], `snapshot ${step} has no flow`).toBeDefined();
      for (const id of snap.signalIds ?? []) expect(inlineIds.has(id), `${step} → ${id}`).toBe(true);
    }
    const allIds = new Set([...signals.map((s) => s.id), ...inlineIds]);
    for (const id of Object.keys(manifest.ui.signalToChip ?? {})) expect(allIds.has(id), id).toBe(true);
  });

  it('identifies the root cause in the twelve minutes the tile says', () => {
    expect(String(exec.root_cause.delta)).toBe('Confirmed T+12');
    expect(say('intraday_t7_historical')).toContain('root cause was identified in 12 minutes');
  });

  it('starts the incident 45 minutes before the dashboard baseline, as the tile says', () => {
    const started = Date.parse(intraday.incident.started_at);
    const base = Date.parse(intraday.baseline_timestamp);
    expect((base - started) / 60000).toBe(45);
    expect(String(exec.active_incidents.delta)).toContain('45 min');
  });

  // Left open: "10:23 AM" is quoted in seven places, two of them golden-path greetings, and the
  // carrier confirmation "at 10:23 AM" conflicts with T+12 whichever start is chosen — a story decision.
  it.todo(
    'fiber cut time: intradayChatFlows intraday_t1_greeting (and director intraday_dir_t1_greeting / SIG-INTRA-DIR-001) say SIP dropped "at 10:23 AM", but intraday.json incident.started_at is 2026-05-12T13:47Z (9:47 AM ET) — the 13:47Z start is the one the "New in last 45 min" tile and the baseline (14:32Z) agree with',
  );
});

describe('NFCU supervisor — dates, sources, governance, assets', () => {
  it('timestamps the morning signals before the 9 AM sync on April 23', () => {
    for (const s of signals) {
      expect(s.timestamp.startsWith(MORNING), s.id).toBe(true);
      expect(Date.parse(s.timestamp), s.id).toBeLessThanOrEqual(Date.parse(`${MORNING}T09:00:00Z`));
      expect(Date.parse(s.confidence.validated_at), s.id).toBeLessThanOrEqual(Date.parse(`${MORNING}T09:00:00Z`));
    }
  });

  it('dates every feed, flow and audit entry on or before demo today', () => {
    const dates = [
      ...dataSources.map((d) => d.lastSync),
      ...Object.values(flows).map((f) => f.confidence?.validated_at),
      ...Object.values(intradayFlows).map((f) => f.confidence?.validated_at),
      ...governance.audit_trail.map((a) => a.timestamp),
      governance.model.last_validated,
      intraday.baseline_timestamp,
    ].filter((d): d is string => !!d);
    for (const d of dates) expect(Date.parse(d.endsWith('Z') ? d : `${d}Z`), d).toBeLessThanOrEqual(Date.parse(DEMO_TODAY));
  });

  it('lists the governance audit trail newest first, each entry dated by its id', () => {
    const t = governance.audit_trail.map((a) => Date.parse(a.timestamp));
    for (let i = 1; i < t.length; i++) expect(t[i]).toBeLessThanOrEqual(t[i - 1]);
    for (const a of governance.audit_trail) expect(a.timestamp.slice(0, 10), a.auditId).toBe(a.auditId.slice(9, 19));
  });

  it('keeps the governance page arithmetic whole', () => {
    const b = governance.confidence_distribution.buckets;
    expect(b.high + b.mid + b.low).toBe(100);
    expect(governance.accuracy.spark_24h).toHaveLength(24);
    expect(governance.accuracy.spark_24h.at(-1)).toBe(governance.accuracy.score_24h);
    expect(governance.accuracy_timeline_14d).toHaveLength(14);
    expect(governance.accuracy_timeline_14d.at(-1)!.accuracy).toBe(governance.accuracy.score_24h);
    const weekly = governance.audit_trail.find((a) => a.flowKey === 'weekly-validation')!;
    expect(weekly.reason).toContain(`${governance.confidence_distribution.total_turns_7d} turns`);
  });

  // Signal and flow source labels that have no entry in dataSources.json today.
  // Pinned so a new unlisted label fails here; delete a line when its source is added.
  const UNLISTED = [
    'AI Intent Capture', 'Agent Skill Profiles', 'Agent Telemetry', 'Azure DevOps', 'CCAS', 'CCAS Forecasting',
    'CCAS Historical', 'CCAS Real-time', 'CCAS Routing', 'CCAS Routing Engine', 'CCAS Transcripts', 'CRM',
    'Change Management System', 'Compliance Knowledge Base', 'Document Service', 'Dynamics 365 Agent Profiles',
    'Dynamics 365 CRM', 'Dynamics 365 Historical Analytics', 'Dynamics 365 IVR Flow Manager',
    'Dynamics 365 IVR Template Library', 'Dynamics 365 Routing', 'Dynamics 365 Routing Engine',
    'Dynamics 365 Scheduling', 'Dynamics 365 Sentiment Analysis', 'Dynamics 365 Supervisor Queue',
    'Dynamics 365 Topic Modeling', 'Dynamics 365 Workforce Management', 'Engineering Estimates', 'Finance System',
    'Governance Workflow', 'HR System', 'HR/Workforce Management', 'Historical Incident Patterns', 'IT Ops',
    'IT Ops Incident Logs', 'Journey Analytics', 'Microsoft 365 Calendar', 'Microsoft Teams', 'Migration PMO Tracker',
    'Model Governance Audit Log', 'Operational Knowledge Base', 'Organization Chart', 'Quality Monitoring',
    'Reweighted Recommender', 'Routing Engine', 'SI Partner Status Reports', 'SIP Monitoring', 'Sentiment Analysis',
    'Workforce Policy Engine',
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
    `${UNLISTED.length} source labels cited by supervisor signals, chat flows and the intraday dashboard have no entry in supervisor/dataSources.json (e.g. the signal sources "Dynamics 365 Workforce Management", "HR System", "Dynamics 365 Sentiment Analysis", and the intraday "CCAS Real-time", "SIP Monitoring")`,
  );

  it('ships the logo the client manifest points at', () => {
    for (const p of [nfcuClient.branding.logo, nfcuClient.branding.favicon].filter(Boolean) as string[]) {
      expect(existsSync(join(__dirname, '../../../../public', p)), p).toBe(true);
    }
  });

  it('keeps the segments fixture internally whole', () => {
    // Read by no runtime code today; held to its own arithmetic so it is safe to wire up.
    for (const s of segments) {
      const under = pct(s.sla_compliance) < pct(s.sla_target);
      expect(s.status === 'healthy', s.name).toBe(!under);
    }
    expect(segments.find((s) => s.id === spike.related_segment)?.members_waiting).toBe(spike.metrics.members_waiting);
  });
});
