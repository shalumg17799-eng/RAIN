/**
 * NFCU member (Elena Ruiz) — the story the numbers tell, asserted.
 *
 * Elena's $412.00 auto loan payment drew on June 27 against a $208.14
 * balance and was declined. The real cause: a $3,140.00 early salary credit
 * is held because direct deposit routing was never set up. Her available
 * balance is $1,847.20; once the routing is added the credit posts and she
 * has $4,987.20. A $25 late fee applies after a 5-day grace period; the fix
 * lands inside it.
 *
 * The member signals hold the payment, the held credit and the fee; the
 * shared card data holds the balance; the KPI tiles and every chat turn quote
 * them. The agent persona (David Torres) works the same case from the other
 * side of the call and is asserted in agent/agentData.test.ts.
 */
import { describe, it, expect } from 'vitest';

import signals from './signals.json';
import dataSources from './dataSources.json';
import chatFlowsJson from './chatFlows.json';
import { MEMBER_CASE } from '../_shared/cards';
import manifest from '@/markets/financial-services/clients/nfcu/personas/member/manifest';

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

const norm = (s: string) => s.toLowerCase().replace(/\([^)]*\)/g, '').replace(/\s+[—-]\s+.*$/, '').replace(/\s+/g, ' ').trim();
const listed = (label: string) => {
  const n = norm(label);
  return dataSources.some((d) => {
    const dn = norm(d.name);
    return dn === n || dn.startsWith(n) || n.startsWith(dn) || dn.includes(n);
  });
};

const DEMO_TODAY = '2026-07-01T23:59:59Z';
const declined = sig('SIG-NFCU-MEM-001');
const held = sig('SIG-NFCU-MEM-002');
const fee = sig('SIG-NFCU-MEM-003');
const payment = declined.metrics.payment_amount as string;
const heldAmount = held.metrics.held_amount as string;
const recovered = usd2(MEMBER_CASE.currentBalance + num(heldAmount));

describe('NFCU member — the declined payment and the held credit', () => {
  it('declines because the balance at the draw was below the payment', () => {
    expect(num(declined.metrics.balance_at_draw as string)).toBeLessThan(num(payment));
    expect(say('nfcu_member_step3_decline')).toContain(`your available balance was ${declined.metrics.balance_at_draw}`);
  });

  it('recovers the balance by exactly the held credit', () => {
    expect(recovered).toBe('$4,987.20');
    expect(say('nfcu_member_step5_latefee')).toContain(`brings your balance to ${recovered}`);
    expect(say('nfcu_member_step7_anything_else')).toContain(`will be ${recovered}`);
    expect(num(recovered)).toBeGreaterThan(num(payment));
  });

  it('quotes one payment, held amount and decline date across signals and chat', () => {
    expect(declined.title).toContain(`${payment} on ${declined.metrics.declined_date}`);
    expect(declined.metric_text).toContain(payment);
    expect(held.title).toContain(heldAmount);
    expect(held.metric_text).toContain(heldAmount);
    expect(held.metrics.root_cause_of).toBe(declined.id);
    for (const key of ['nfcu_member_greeting', 'nfcu_member_step3_decline', 'nfcu_member_step6_fix', 'nfcu_member_next_payment']) {
      expect(say(key), key).toContain(payment);
    }
    for (const key of ['nfcu_member_step3_decline', 'nfcu_member_step5_latefee', 'nfcu_member_step6_fix', 'nfcu_member_held_funds', 'nfcu_member_retry_only']) {
      expect(say(key), key).toContain(heldAmount);
    }
    expect(say('nfcu_member_greeting')).toContain(`declined on ${declined.metrics.declined_date}`);
  });

  it('lists the decline and the held credit in the transactions answer', () => {
    const t = say('nfcu_member_transactions');
    expect(t).toContain(`Auto Loan Payment ${payment} — Declined`);
    expect(t).toContain(`Early Salary Credit ${heldAmount} — Held`);
    const days = [...t.matchAll(/• Jun (\d+) —/g)].map((m) => Number(m[1]));
    expect(days.length).toBe(4);
    for (let i = 1; i < days.length; i++) expect(days[i]).toBeLessThanOrEqual(days[i - 1]);
  });
});

describe('NFCU member — the late-fee window', () => {
  it('states the same fee, grace period and days remaining everywhere', () => {
    const feeShort = (fee.metrics.late_fee as string).replace(/\.00$/, '');
    expect(fee.title).toContain(`${fee.metrics.days_remaining} Days Remaining`);
    expect(fee.metric_text).toBe(`${feeShort} fee · ${fee.metrics.days_remaining} days to resolve`);
    expect(fee.description).toContain(`${fee.metrics.grace_period_days}-day grace period`);
    expect(declined.metrics.grace_days_remaining).toBe(fee.metrics.days_remaining);
    for (const key of ['nfcu_member_step4_salary', 'nfcu_member_step5_latefee']) {
      expect(say(key), key).toContain(`next ${fee.metrics.days_remaining} days`);
      expect(say(key), key).toContain(`${fee.metrics.grace_period_days}-day grace period`);
      expect(say(key), key).toContain(`${feeShort}`);
    }
    expect(say('nfcu_member_remind_tomorrow')).toContain(`closes in ${fee.metrics.days_remaining} days`);
  });

  // Left open: "3 days remaining" is quoted across the golden path; it holds on June 29, not on the
  // July 1 the feeds are dated — which day the member's demo is set on is a story decision.
  it.todo(
    'grace window timing: member/signals.json SIG-NFCU-MEM-003 (timestamped 2026-07-01, the demo day of the member and agent feeds) says 3 of 5 grace days remain, but a 5-day grace from the June 27 decline ends July 2 (the date the agent now quotes) — 1 day left on July 1',
  );
});

describe('NFCU member — the KPI tiles', () => {
  it('reads each tile from the signal or card data it summarises', () => {
    expect(tile('balance').value).toBe(usd2(MEMBER_CASE.currentBalance));
    expect(say('nfcu_member_step2_balance')).toContain(`${tile('balance').value}, with ${tile('pending').value} pending transactions`);
    expect(tile('next_payment').value).toBe(payment);
    expect(say('nfcu_member_next_payment')).toContain(`${payment}, due ${String(tile('next_payment').trend).replace('Due ', '').replace('Jul', 'July')}`);
    expect(tile('early_credit').value).toBe(heldAmount);
    expect(say('nfcu_member_creditcard')).toContain(tile('card_balance').value);
    expect(tile('declined').value).toBe(String(signals.filter((s) => s.id === declined.id).length));
  });
});

describe('NFCU member — dates and sources', () => {
  it('orders the story: decline, then the held credit flagged, then the fee warning — all by demo day', () => {
    const t = (s: { timestamp: string }) => Date.parse(s.timestamp);
    expect(t(held)).toBeLessThan(t(declined)); // the credit arrived before the draw failed
    expect(t(declined)).toBeLessThan(t(fee));
    const dates = [
      ...signals.map((s) => s.timestamp),
      ...dataSources.map((d) => d.lastSync),
      ...Object.values(flows).map((f) => f.confidence?.validated_at),
    ].filter((d): d is string => !!d);
    for (const d of dates) expect(Date.parse(d.endsWith('Z') ? d : `${d}Z`), d).toBeLessThanOrEqual(Date.parse(DEMO_TODAY));
    expect(declined.timestamp.slice(5, 10)).toBe('06-27');
  });

  const UNLISTED = ['Direct Deposit Configuration', 'Employer Direct Deposit File', 'Loan Servicing'];

  it('resolves every cited source to dataSources.json, apart from the pinned unlisted labels', () => {
    const labels = new Set<string>();
    for (const s of signals) [...s.sources, ...s.confidence.signals_used].forEach((l) => labels.add(l));
    for (const f of Object.values(flows)) (f.data_sources_used ?? []).forEach((l) => labels.add(l));
    expect([...labels].filter((l) => !listed(l)).sort()).toEqual([...UNLISTED].sort());
  });

  it.todo(
    `member signals and flows cite ${UNLISTED.join(', ')} — none is in member/dataSources.json (SIG-NFCU-MEM-001 and -003 cite "Loan Servicing"; -002 cites "Employer Direct Deposit File")`,
  );
});
