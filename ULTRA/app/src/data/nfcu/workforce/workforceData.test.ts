/**
 * NFCU quality & member experience analyst (Janelle Moreau) — the story the
 * numbers tell, asserted.
 *
 * April 23. A script update on April 17 moved the BSA/AML identity step from
 * 3 to 7; the skip rate jumped from a 4% baseline to 23% (5.75x), so
 * verification completion fell from 96% to 77%. 142 new accounts are exposed:
 * 134 auto-resolvable, 8 needing callbacks. Separately, bill-pay first-contact
 * resolution fell from 81% to 54% after an IT sync issue on April 14 — 180
 * extra agent-hours a week at $28 ($5,040). And three top mortgage agents
 * (Torres, Williams, Chen) are sliding on quality, AHT and sentiment.
 *
 * The workforce fixture (agent_performance.json) and the Quality Signals page
 * (nfcuQualityData.json) hold the same queue scores and FCR trend; the tiles
 * and the chat quote them. Genuine disagreements are `it.todo` entries.
 */
import { describe, it, expect } from 'vitest';

import signals from './signals.json';
import perf from './agent_performance.json';
import dataSources from './dataSources.json';
import chatFlowsJson from './chatFlows.json';
import governance from './governance.json';
import quality from '../nfcuQualityData.json';
import { complianceTimeline } from './complianceTimeline';
import manifest from '@/markets/financial-services/clients/nfcu/personas/workforce/manifest';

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
const int = (s: string) => Number.parseInt(s, 10);
const num = (s: string) => Number(s.replace(/[$,]/g, ''));

const norm = (s: string) => s.toLowerCase().replace(/\([^)]*\)/g, '').replace(/\s+[—-]\s+.*$/, '').replace(/\s+/g, ' ').trim();
const listed = (label: string) => {
  const n = norm(label);
  return dataSources.some((d) => {
    const dn = norm(d.name);
    return dn === n || dn.startsWith(n) || n.startsWith(dn) || dn.includes(n);
  });
};

const DEMO_TODAY = '2026-05-12T23:59:59Z';
const bsa = sig<{ skip_rate_this_week: string; skip_rate_baseline: string; accounts_at_risk: number; accounts_auto_resolvable: number; accounts_needing_callback: number; script_change_date: string }>('SIG-NFCU-WF-001');
const repeat = sig<{ repeat_contact_increase: string; fcr_bill_pay_now: string; fcr_bill_pay_before: string; it_issue_date: string; it_fix_eta: string; pct_repeat_callers_citing_sync: string }>('SIG-NFCU-WF-002');
const burnout = sig<{ agents_declining: number; queue: string }>('SIG-NFCU-WF-003');
const qSig = (id: string) => quality.qualitySignals.find((s) => s.id === id)!;

describe('NFCU workforce — the BSA/AML verification gap', () => {
  it('splits the 142 accounts into the auto-resolvable and the callbacks', () => {
    const m = bsa.metrics;
    expect(m.accounts_auto_resolvable + m.accounts_needing_callback).toBe(m.accounts_at_risk);
    expect(bsa.affected_count).toBe(m.accounts_at_risk);
    for (const key of ['nfcu_wf_signal_1_compliance', 'nfcu_wf_turn_1_compliance_detail', 'nfcu_wf_turn_2_remediation', 'nfcu_wf_act_remediation', 'nfcu_wf_act_compliance_report']) {
      expect(say(key), key).toContain(String(m.accounts_at_risk));
      expect(say(key), key).toContain(String(m.accounts_auto_resolvable));
    }
    expect(qSig(bsa.id).affectedCount).toBe(m.accounts_at_risk);
    expect(qSig(bsa.id).description).toContain(`${m.accounts_at_risk} accounts at risk — ${m.accounts_auto_resolvable} auto-resolvable, ${m.accounts_needing_callback} require callbacks`);
    expect(quality.ncuaCompliance.keyRisk).toContain(`${m.accounts_at_risk} accounts`);
  });

  it('derives the spike multiple from the two skip rates', () => {
    const ratio = int(bsa.metrics.skip_rate_this_week) / int(bsa.metrics.skip_rate_baseline);
    expect(bsa.description).toContain(`${ratio}x spike`);
    expect(say('nfcu_wf_turn_1_compliance_detail')).toContain(`${bsa.metrics.skip_rate_this_week} (${ratio}x spike)`);
    expect(tile('adherence').value).toBe(`${100 - int(bsa.metrics.skip_rate_this_week)}%`);
  });

  it('draws a completion line that mirrors the skip rates', () => {
    const tl = perf.compliance_timeline;
    const last = tl.at(-1)!;
    expect(last.verification_completion_rate).toBe(100 - int(bsa.metrics.skip_rate_this_week));
    for (const d of tl) expect(d.baseline, d.date).toBe(100 - int(bsa.metrics.skip_rate_baseline));
    const change = tl.findIndex((d) => d.date.includes('script change'));
    expect(tl[change].date).toContain(bsa.metrics.script_change_date.replace(/, 2026$/, '').replace('April', 'Apr'));
    for (const d of tl.slice(0, change)) expect(d.verification_completion_rate, d.date).toBeGreaterThanOrEqual(95);
    for (const d of tl.slice(change)) expect(d.verification_completion_rate, d.date).toBeLessThan(85);
    expect(tl.map((d) => Number(d.date.match(/Apr (\d+)/)![1]))).toEqual(tl.map((_, i) => 10 + i));
  });

  it('draws the compliance chart from the timeline, the script-change day flagged', () => {
    // ComplianceChart reads complianceTimeline, which maps agent_performance.json compliance_timeline.
    expect(complianceTimeline.map((d) => d.rate)).toEqual(perf.compliance_timeline.map((d) => d.verification_completion_rate));
    expect(complianceTimeline.filter((d) => d.scriptChange).map((d) => d.day)).toEqual([
      bsa.metrics.script_change_date.replace(/, 2026$/, '').replace('April', 'Apr'),
    ]);
    // The week since the change averages to the skip rate the signal quotes (81, 78, 76, 74, 77, 75, 77 → 76.9%).
    const since = perf.compliance_timeline.slice(perf.compliance_timeline.findIndex((d) => d.date.includes('script change')));
    const mean = since.reduce((n, d) => n + d.verification_completion_rate, 0) / since.length;
    expect(Math.round(100 - mean)).toBe(int(bsa.metrics.skip_rate_this_week));
  });

  it('counts the days since the script change in the greeting', () => {
    const days = (Date.parse(bsa.timestamp.slice(0, 10)) - Date.parse(`${bsa.metrics.script_change_date} UTC`)) / 86400000; // April 17 → April 23
    expect(say('nfcu_wf_greeting')).toContain(`started ${days} days ago`);
  });
});

describe('NFCU workforce — bill-pay repeat contacts', () => {
  it('ends the FCR trend at the figures the signal and tiles quote', () => {
    const last = perf.fcr_trend.at(-1)!;
    expect(`${last.bill_pay_fcr}%`).toBe(repeat.metrics.fcr_bill_pay_now);
    expect(perf.fcr_trend.some((w) => `${w.bill_pay_fcr}%` === repeat.metrics.fcr_bill_pay_before)).toBe(true);
    expect(`${last.overall_fcr}%`).toBe(tile('fcr').value);
    expect(tile('fcr').trend).toContain(repeat.metrics.fcr_bill_pay_now);
    expect(repeat.description).toContain(`from ${repeat.metrics.fcr_bill_pay_before} to ${repeat.metrics.fcr_bill_pay_now}`);
    expect(say('nfcu_wf_turn_3_repeat_contacts')).toContain(`${repeat.metrics.fcr_bill_pay_before} → **${repeat.metrics.fcr_bill_pay_now}**`);
    expect(say('nfcu_wf_turn_3_repeat_contacts')).toContain(`up ${repeat.metrics.repeat_contact_increase}`);
    expect(say('nfcu_wf_turn_3_repeat_contacts')).toContain(`fails for ${repeat.metrics.pct_repeat_callers_citing_sync} of callers`);
  });

  it('holds the same FCR trend on the workforce chart and the Quality Signals page', () => {
    expect(perf.fcr_trend.map((w) => [w.bill_pay_fcr, w.overall_fcr])).toEqual(quality.fcrTrend.map((w) => [w.bill_pay_fcr, w.overall_fcr]));
    const bill = quality.qualityPosture.metrics.find((m) => m.label === 'Bill Pay FCR')!;
    const overall = quality.qualityPosture.metrics.find((m) => m.label === 'Overall FCR')!;
    expect(bill.value).toBe(repeat.metrics.fcr_bill_pay_now);
    expect(overall.value).toBe(tile('fcr').value);
  });

  it('marks the IT issue inside the week it happened, before the fix date', () => {
    expect(perf.fcr_trend.find((w) => w.week.includes('IT issue'))!.week).toContain(repeat.metrics.it_issue_date.replace(/, 2026$/, '').replace('April', 'Apr'));
    expect(Date.parse(repeat.metrics.it_issue_date)).toBeLessThan(Date.parse(repeat.metrics.it_fix_eta));
    expect(say('nfcu_wf_signal_2_repeat_contact')).toContain(`fix ${repeat.metrics.it_fix_eta.replace(/, 2026$/, '')}`);
  });

  it('prices the wasted agent time at the rates it states', () => {
    const c = say('nfcu_wf_cost_impact');
    const hours = Number(c.match(/(\d+) additional agent-hours/)![1]);
    const rate = Number(c.match(/fully-loaded cost of \$(\d+)\/hour/)![1]);
    expect(c).toContain(`**$${(hours * rate).toLocaleString('en-US')} in wasted agent capacity`);
    const [members, attr] = c.match(/~(\d+) impacted members × (\d+)%/)!.slice(1).map(Number);
    expect(c).toContain(`= **${Math.round((members * attr) / 100)} members at elevated churn risk**`);
    const recov = c.match(/recovers ~(\d+)–(\d+) agent-hours/)!.slice(1).map(Number);
    expect(recov).toEqual([hours * 0.4, hours * 0.5]);
    const week2 = num(c.match(/another ~\$([\d,]+)/)![1]);
    expect(Math.round((hours * rate + week2) / 500) * 500).toBe(num(c.match(/Total exposure before April 25:\*\* ~\$([\d,]+)/)![1]));
    expect(say('nfcu_wf_turn_3_repeat_contacts')).toContain(`${hours} additional agent-hours`);

    const r = say('nfcu_wf_cost_impact_resolved');
    const newRate = Number(r.match(/\(\$(\d+\.\d+)\/hr, up from \$(\d+)\)/)![1]);
    const newAttr = Number(r.match(/\(now (\d+)%, down from (\d+)%\)/)![1]);
    expect(r).toContain(`**$${(hours * newRate).toLocaleString('en-US')}** (was $${(hours * rate).toLocaleString('en-US')})`);
    expect(r).toContain(`**${Math.round((members * newAttr) / 100)}** (was ${Math.round((members * attr) / 100)})`);
  });
});

describe('NFCU workforce — top-performer burnout', () => {
  const at = perf.top_performers_at_risk;

  it('lists as many declining agents as the signal counts, all in its queue', () => {
    expect(at).toHaveLength(burnout.metrics.agents_declining);
    expect(burnout.affected_count).toBe(burnout.metrics.agents_declining);
    expect(qSig(burnout.id).affectedCount).toBe(burnout.metrics.agents_declining);
    for (const a of at) {
      expect(a.queue, a.name).toBe(burnout.metrics.queue);
      expect(a.quality_now, a.name).toBeLessThan(a.quality_30d_ago);
      expect(int(a.aht_now.replace(':', '')), a.name).toBeGreaterThan(int(a.aht_30d_ago.replace(':', '')));
      expect(int(a.positive_sentiment_now), a.name).toBeLessThan(int(a.positive_sentiment_30d_ago));
    }
  });

  it('averages the quality drop from the three agents’ rows', () => {
    const drop = (at.reduce((n, a) => n + (a.quality_30d_ago - a.quality_now), 0) / at.length).toFixed(1); // (8 + 8 + 7) / 3 = 7.7
    expect((burnout.metrics as unknown as { avg_quality_score_drop: string }).avg_quality_score_drop).toBe(`${drop} points (30 days)`);
    expect(qSig(burnout.id).description).toContain(`avg −${drop} pts over 30 days`);
  });
});

describe('NFCU workforce — quality scores and tiles', () => {
  it('holds the same queue scores on the workforce chart and the Quality Signals page', () => {
    expect(perf.quality_scores_by_queue.map((q) => [q.queue, q.score, q.target])).toEqual(
      quality.agentQualityByQueue.map((q) => [q.queue, q.score, q.target]),
    );
  });

  it('quotes each queue score and every tile in the quality overview', () => {
    const o = say('nfcu_wf_quality_scores');
    for (const q of perf.quality_scores_by_queue) expect(o, q.queue).toContain(`${q.queue}: ${q.score}/100`);
    expect(o).toContain(`**Overall floor average:** ${tile('quality').value}`);
    expect(o).toContain(`**Process adherence rate:** ${tile('adherence').value}`);
    expect(o).toContain(`**First contact resolution:** ${tile('fcr').value}`);
    expect(o).toContain(`**Negative sentiment rate:** ${tile('sentiment').value}`);
    expect(o).toContain(`**Repeat contact rate (48hr):** ${tile('repeat').value}`);
    expect(tile('quality').value).toBe(`${quality.qualityPosture.overallScore}/${quality.qualityPosture.overallMaxScore}`);
    const card = say('nfcu_wf_quality_scorecard');
    expect(card).toContain(`**Quality Score (30-day trailing):** ${tile('quality').value}`);
    expect(card).toContain(`**Process Adherence:** ${tile('adherence').value}`);
    expect(card).toContain(`**First Contact Resolution:** ${tile('fcr').value}`);
    expect(card).toContain(`**Negative Sentiment Rate:** ${tile('sentiment').value}`);
    expect(card).toContain(`**Repeat Contact Rate (48hr):** ${tile('repeat').value}`);
    expect(card).toContain(`${bsa.metrics.accounts_at_risk} accounts remediated`);
  });

  // Left open: neither 189 nor 0 can be derived from the fixture (the cost turn speaks of ~340
  // impacted members, a different measure).
  it.todo(
    'repeat-contact signal reach: nfcuQualityData.json (Quality Signals page) gives SIG-NFCU-WF-002 affectedCount 189, while workforce/signals.json gives the same signal affected_count 0',
  );
});

describe('NFCU workforce — dates, sources, governance', () => {
  it('dates every signal, feed, flow and audit entry on or before demo today', () => {
    const dates = [
      ...signals.map((s) => s.timestamp),
      ...dataSources.map((d) => d.lastSync),
      ...Object.values(flows).map((f) => f.confidence?.validated_at),
      ...governance.audit_trail.map((a) => a.timestamp),
    ].filter((d): d is string => !!d);
    for (const d of dates) expect(Date.parse(d.endsWith('Z') ? d : `${d}Z`), d).toBeLessThanOrEqual(Date.parse(DEMO_TODAY));
    expect(Date.parse(bsa.metrics.script_change_date)).toBeLessThan(Date.parse(bsa.timestamp));
    expect(say('nfcu_wf_act_compliance_report')).toContain('April 17–23, 2026');
  });

  it('keeps the governance page arithmetic whole', () => {
    const b = governance.confidence_distribution.buckets;
    expect(b.high + b.mid + b.low).toBe(100);
    expect(governance.accuracy.spark_24h.at(-1)).toBe(governance.accuracy.score_24h);
    expect(governance.accuracy_timeline_14d.at(-1)!.accuracy).toBe(governance.accuracy.score_24h);
    const t = governance.audit_trail.map((a) => Date.parse(a.timestamp));
    for (let i = 1; i < t.length; i++) expect(t[i]).toBeLessThanOrEqual(t[i - 1]);
    for (const a of governance.audit_trail) expect(a.timestamp.slice(0, 10), a.auditId).toBe(a.auditId.slice(9, 19));
    const weekly = governance.audit_trail.find((a) => a.flowKey === 'weekly-validation')!;
    expect(weekly.reason).toContain(`${governance.confidence_distribution.total_turns_7d} turns`);
  });

  const UNLISTED = [
    'Compliance Engine', 'Digital Banking Platform', 'Dynamics 365 Contact Center', 'Dynamics 365 Script Management',
    'Finance Cost-Model (Q1 closed)', 'HR System', 'Microsoft Teams',
  ];

  it('resolves every cited source to dataSources.json, apart from the pinned unlisted labels', () => {
    const labels = new Set<string>();
    for (const s of signals) [...s.sources, ...s.confidence.signals_used].forEach((l) => labels.add(l));
    for (const f of Object.values(flows)) (f.data_sources_used ?? []).forEach((l) => labels.add(l));
    expect([...labels].filter((l) => !listed(l)).sort()).toEqual([...UNLISTED].sort());
  });

  it.todo(
    `${UNLISTED.length} source labels cited by workforce signals and chat flows have no entry in workforce/dataSources.json: ${UNLISTED.join(', ')} (SIG-NFCU-WF-002 cites "Dynamics 365 Contact Center")`,
  );
});
