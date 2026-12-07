/**
 * NFCU contact-center agent (David Torres, with Agent-Assist) — the story the
 * numbers tell, asserted.
 *
 * Elena Ruiz calls about her declined $412.00 auto loan payment. Agent-Assist
 * has already correlated four systems: the draw hit a $208.14 balance, and a
 * $3,140.00 early salary credit is held for want of direct deposit routing.
 * David verifies identity (BSA/AML) before the account change, adds the
 * routing, and the payment retries once her balance reaches $4,987.20 — no
 * $25 late fee. The call closes in 6:12, under his 7:48 average.
 *
 * This is the member persona's case from the other side of the call, so every
 * money figure is read from the member signals and the shared card data — the
 * agent's chat must never quote a different amount than Elena hears.
 */
import { describe, it, expect } from 'vitest';

import signals from './signals.json';
import dataSources from './dataSources.json';
import chatFlowsJson from './chatFlows.json';
import memberSignals from '../member/signals.json';
import { MEMBER_CASE } from '../_shared/cards';
import manifest from '@/markets/financial-services/clients/nfcu/personas/agent/manifest';
import memberManifest from '@/markets/financial-services/clients/nfcu/personas/member/manifest';

type Flow = { ai_message?: string; data_sources_used?: string[]; confidence?: { validated_at?: string } };
const flows = chatFlowsJson as unknown as Record<string, Flow>;
const say = (key: string) => {
  const msg = flows[key]?.ai_message;
  expect(msg, `flow ${key} has no ai_message`).toBeTruthy();
  return msg as string;
};
const sig = (id: string) => signals.find((s) => s.id === id)!;
const tile = (id: string) => manifest.ui.stats.find((s) => s.id === id)!;
const num = (s: string) => Number(s.replace(/[$,]/g, ''));
const usd2 = (n: number) => `$${n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
const secs = (mmss: string) => {
  const [m, s] = mmss.split(':').map(Number);
  return m * 60 + s;
};

const norm = (s: string) => s.toLowerCase().replace(/\([^)]*\)/g, '').replace(/\s+[—-]\s+.*$/, '').replace(/\s+/g, ' ').trim();
const listed = (label: string) => {
  const n = norm(label);
  return dataSources.some((d) => {
    const dn = norm(d.name);
    return dn === n || dn.startsWith(n) || n.startsWith(dn) || dn.includes(n);
  });
};

const DEMO_TODAY = '2026-07-01T23:59:59Z';
const m = (id: string) => memberSignals.find((s) => s.id === id)!.metrics as unknown as Record<string, string | number>;
const payment = m('SIG-NFCU-MEM-001').payment_amount as string;
const declinedOn = m('SIG-NFCU-MEM-001').declined_date as string;
const atDraw = m('SIG-NFCU-MEM-001').balance_at_draw as string;
const heldAmount = m('SIG-NFCU-MEM-002').held_amount as string;
const lateFee = (m('SIG-NFCU-MEM-003').late_fee as string).replace(/\.00$/, '');
const grace = m('SIG-NFCU-MEM-003').grace_period_days as number;
const balance = usd2(MEMBER_CASE.currentBalance);
const recovered = usd2(MEMBER_CASE.currentBalance + num(heldAmount));
const memberTile = (id: string) => memberManifest.ui.stats.find((s) => s.id === id)!;

describe('NFCU agent — the same case Elena sees', () => {
  it('opens the call on the member’s payment and decline date', () => {
    const call = sig('SIG-NFCU-AGT-001');
    expect(call.metrics.reason).toBe(`Auto loan payment ${payment} declined ${declinedOn}`);
    expect(call.description).toContain(`${payment} declined ${declinedOn}`);
    expect(call.metric_text).toContain(payment.replace(/\.00$/, ''));
    expect(call.metrics.member).toBe(memberManifest.identity.name);
    expect(say('nfcu_agent_greeting')).toContain(`${payment} that was declined on ${declinedOn}`);
  });

  it('quotes every money figure exactly as the member persona does', () => {
    const b = say('nfcu_agent_step2_breakdown');
    expect(b).toContain(`The ${payment} auto loan payment drew on ${declinedOn} when her available balance was ${atDraw}`);
    expect(b).toContain(`a ${heldAmount} early salary credit`);
    const outlook = say('nfcu_agent_step5_identity');
    expect(outlook).toContain(`the ${heldAmount} credit posts`);
    expect(outlook).toContain(`her balance recovers to ${recovered}`);
    expect(outlook).toContain(`the ${payment} payment clears before the ${grace}-day grace period`);
    expect(say('nfcu_agent_late_fee_risk')).toContain(`${grace}-day grace period, so the ${lateFee} late fee`);
    expect(say('nfcu_agent_retry_only')).toContain(`current ${balance} balance`);
    const summary = say('nfcu_agent_account_summary');
    expect(summary).toContain(`Available checking balance ${balance}`);
    expect(summary).toContain(`next payment ${payment} due ${String(memberTile('next_payment').trend).replace('Due ', '').replace('Jul', 'July')}`);
    expect(summary).toContain(`A ${heldAmount} early salary credit is held`);
    expect(summary).toContain(`Credit card statement balance ${memberTile('card_balance').value}`);
    expect(summary).toContain(`${memberTile('pending').value} pending items`);
    expect(summary).toContain(`the ${declinedOn} draw declined`);
  });

  it('executes the same three steps the member is told were done', () => {
    const exec = say('nfcu_agent_step6_execute');
    expect(exec).toContain(`Scheduled the ${heldAmount} early salary credit`);
    expect(exec).toContain(`Queued the ${payment} auto loan payment`);
    expect(say('nfcu_agent_compliant_resolution')).toContain(`retry the ${payment} payment`);
  });

  it('logs the verification to the agent on the call', () => {
    expect(say('nfcu_agent_step6_execute')).toContain(`identity verified by agent ${manifest.identity.name}`);
    expect(say('nfcu_agent_action_log')).toContain(`performed by agent ${manifest.identity.name} (human)`);
    expect(say('nfcu_agent_step4_verify')).toContain(`completed by you, ${manifest.identity.greeting}`);
  });

  it('ends the grace period the stated number of days after the decline, after the call', () => {
    const end = new Date(Date.parse(`${declinedOn}, 2026 UTC`) + grace * 86400000); // June 27 + 5 days = July 2
    const words = end.toLocaleDateString('en-US', { month: 'long', day: 'numeric', timeZone: 'UTC' });
    expect(say('nfcu_agent_step5_identity')).toContain(`${grace}-day grace period ends on ${words}`);
    for (const s of signals) expect(Date.parse(s.timestamp), s.id).toBeLessThan(end.getTime() + 86400000);
  });
});

describe('NFCU agent — the call itself', () => {
  it('closes the call under the agent’s average handle time, as it says', () => {
    const ht = say('nfcu_agent_step7_wrapup').match(/Handle time on this call: (\d+:\d{2})/)![1];
    expect(say('nfcu_agent_step7_wrapup')).toContain('under your daily average');
    expect(secs(ht)).toBeLessThan(secs(tile('aht').value));
    expect(say('nfcu_agent_save_close')).toContain(`Handle time ${ht}`);
  });

  it('quotes the sentiment window and the pending verification the signals carry', () => {
    const mood = sig('SIG-NFCU-AGT-002');
    expect(mood.metric_text).toContain(String(mood.metrics.window));
    expect(mood.description).toContain(String(mood.metrics.window));
    expect(tile('sentiment').trend).toContain(String(mood.metrics.window).replace('last ', '').replace(' seconds', 's'));
    const verify = sig('SIG-NFCU-AGT-003');
    expect(verify.metric_text).toContain('BSA/AML');
    expect(verify.metrics.status).toContain('pending');
  });

  it('timestamps the call signals in the order they fire, on demo day', () => {
    const t = signals.map((s) => Date.parse(s.timestamp));
    expect(t[0]).toBeLessThanOrEqual(t[2]); // call opens, then verification flag
    expect(t[2]).toBeLessThanOrEqual(t[1]); // then sentiment over the 90-second window
    expect((t[1] - t[0]) / 1000).toBe(90);
    const dates = [
      ...signals.map((s) => s.timestamp),
      ...dataSources.map((d) => d.lastSync),
      ...Object.values(flows).map((f) => f.confidence?.validated_at),
    ].filter((d): d is string => !!d);
    for (const d of dates) expect(Date.parse(d.endsWith('Z') ? d : `${d}Z`), d).toBeLessThanOrEqual(Date.parse(DEMO_TODAY));
  });
});

describe('NFCU agent — sources', () => {
  const UNLISTED = [
    'CRM Member Records', 'Compliance Engine', 'Direct Deposit Configuration', 'Dynamics 365 Historical Analytics',
    'Dynamics 365 Process Adherence', 'Dynamics 365 Quality Management', 'Dynamics 365 Sentiment Analysis',
    'Employer Direct Deposit File', 'Historical Callback Patterns', 'Loan Servicing', 'SOP/MOP Repository',
  ];

  it('resolves every cited source to dataSources.json, apart from the pinned unlisted labels', () => {
    const labels = new Set<string>();
    for (const s of signals) [...s.sources, ...s.confidence.signals_used].forEach((l) => labels.add(l));
    for (const f of Object.values(flows)) (f.data_sources_used ?? []).forEach((l) => labels.add(l));
    expect([...labels].filter((l) => !listed(l)).sort()).toEqual([...UNLISTED].sort());
  });

  it.todo(
    `${UNLISTED.length} source labels cited by agent signals and chat flows have no entry in agent/dataSources.json (e.g. SIG-NFCU-AGT-002 "Dynamics 365 Sentiment Analysis", SIG-NFCU-AGT-003 "Compliance Engine", "CRM Member Records"; the knowledge base is listed as "SOP/MOP Knowledge Base", cited as "SOP/MOP Repository")`,
  );
});
