/**
 * NFCU chat cards drawn by shared blocks (stack, data_table, callout, text).
 * Each builder reads its figures from the client's data — the member signals,
 * director_metrics.json and data/nfcu/_shared/cards.ts — so a card cannot
 * disagree with the chat text or the tiles that quote the same number.
 */
import { spec } from '@core/catalog/bespoke';
import { toStatus } from '@core/contract/status';

import memberSignals from '@/data/nfcu/member/signals.json';
import directorMetrics from '@/data/nfcu/director/director_metrics.json';
import {
  MEMBER_CASE, QUEUE_SNAPSHOT, OVERTIME_AGENTS,
} from '@/data/nfcu/_shared/cards';

import { FIELD_LEDGER } from '@/data/nfcu/platform-admin/governanceData';

// ── Helpers ───────────────────────────────────────────────────────────────

type Row = Record<string, string | number | null>;
type Child = { type: string; props: Record<string, unknown> };
const block = (type: string, props: Record<string, unknown>): Child => ({ type, props });
const text = (t: string): Child => block('text', { text: t });
const muted = (t: string): Child => block('text', { text: t, tone: 'muted', size: 'sm' });
const callout = (status: string, title: string, body?: string): Child => block('callout', body ? { status, title, body } : { status, title });

/** A signal's metrics by id, from one persona's signals file. */
function metricsOf<T>(signals: Array<{ id: string; metrics?: unknown }>, id: string): T {
  return (signals.find((s) => s.id === id)?.metrics ?? {}) as T;
}
const pct = (s: string) => parseInt(s, 10);
const usd2 = (n: number) => `$${n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
const parseUsd = (s: string) => Number(s.replace(/[$,]/g, ''));

// ── Agent and member: Elena Ruiz's declined auto loan payment ─────────────

const declined = metricsOf<{ payment_amount: string; declined_date: string; balance_at_draw: string }>(memberSignals, 'SIG-NFCU-MEM-001');
const held = metricsOf<{ held_amount: string }>(memberSignals, 'SIG-NFCU-MEM-002');
const lateFee = metricsOf<{ late_fee: string; days_remaining: number }>(memberSignals, 'SIG-NFCU-MEM-003');
const payment = declined.payment_amount;
const heldAmount = held.held_amount;

/** Agent step 6: the three completed steps, then who did what. */
export const agentActionLog = () => spec('stack', {
  eyebrow: 'Executed — with a full audit trail',
  gap: 'sm',
  children: [
    callout('good', 'Direct deposit routing added', "Elena's checking account"),
    callout('good', `${heldAmount} early salary credit scheduled`, 'Applies within one business day'),
    callout('good', `${payment} auto loan payment queued`, 'Retries automatically once funds post'),
    muted('AI vs. Human — who did what'),
    block('data_table', {
      caption: 'AI vs. Human — who did what',
      columns: [{ key: 'action', label: 'Action' }, { key: 'who', label: 'Who' }],
      rows: [
        { action: 'Identity verification (BSA/AML)', who: 'Agent' },
        { action: 'Direct deposit routing change', who: 'Agent + AI' },
        { action: 'Payment retry automated', who: 'AI' },
      ],
    }),
  ],
});

/** Member step 5: with the fix against doing nothing. */
export const memberFixForecast = () => spec('stack', {
  eyebrow: 'With the fix vs. without',
  gap: 'sm',
  children: [
    block('data_table', {
      caption: 'With the fix vs. without',
      columns: [
        { key: 'item', label: 'Item' },
        { key: 'fix', label: 'Fix the routing now', toneKey: 'fixTone' },
        { key: 'none', label: 'Do nothing', toneKey: 'noneTone' },
      ],
      rows: ([
        { item: 'Held salary credit', fix: `${heldAmount} posts within 1 business day`, none: 'Stays held — routing still missing' },
        { item: 'Available balance', fix: `Recovers to ${usd2(MEMBER_CASE.currentBalance + parseUsd(heldAmount))}`, none: `Stays at ${usd2(MEMBER_CASE.currentBalance)}` },
        { item: 'Auto loan payment', fix: `${payment} retries and clears`, none: 'Likely re-declines next cycle' },
        { item: `Late fee (${lateFee.late_fee.replace(/\.00$/, '')})`, fix: 'Avoided — clears inside grace window', none: 'At risk after grace period' },
      ] as Row[]).map((r) => ({ ...r, fixTone: 'good', noneTone: 'critical' })),
    }),
    callout('info', `Grace window closes in ${lateFee.days_remaining} days — the fix resolves everything before the deadline with no fee.`),
  ],
});

/** Member step 6: the three completed steps and the no-fee confirmation. */
export const memberActionConfirm = () => spec('stack', {
  eyebrow: 'Done — here is exactly what I did',
  gap: 'sm',
  children: [
    callout('good', 'Direct deposit routing added', 'Applies to your primary checking account, now and every future pay cycle'),
    callout('good', `${heldAmount} salary credit scheduled`, 'Posts within one business day'),
    callout('good', `${payment} auto loan payment queued`, 'Retries automatically once funds post, before the grace period ends'),
    callout('good', 'You’re all set — no late fee will apply.'),
  ],
});

// ── Supervisor ────────────────────────────────────────────────────────────

const QUEUE_WORD: Record<string, string> = { critical: 'Critical', warning: 'Warning', ok: 'On Target' };

/** The live queue snapshot. */
export const queueHealth = () => spec('stack', {
  title: 'Live Queue Snapshot — Dynamics 365',
  gap: 'sm',
  children: [
    muted('Updated just now'),
    block('data_table', {
      caption: 'Live queue snapshot',
      columns: [
        { key: 'queue', label: 'Queue', subKey: 'note' },
        { key: 'status', label: 'Status', kind: 'status', toneKey: 'statusTone' },
        { key: 'waiting', label: 'Waiting', kind: 'number', toneKey: 'alert' },
        { key: 'wait', label: 'Avg Wait', align: 'right', toneKey: 'alert' },
        { key: 'sl', label: 'SL (80/20)', align: 'right', toneKey: 'slTone' },
        { key: 'agents', label: 'Agents', kind: 'number' },
      ],
      rows: QUEUE_SNAPSHOT.queues.map((q) => ({
        queue: q.name, note: q.note, status: QUEUE_WORD[q.status], waiting: q.waiting, wait: q.waitTime,
        sl: q.serviceLevel, agents: q.agents, statusTone: toStatus(q.status), alert: q.status === 'critical' ? 'critical' : null, slTone: toStatus(q.status),
      })),
    }),
    muted(`Target service level: 80/20 across all queues · Overall: ${QUEUE_SNAPSHOT.overallSl}`),
  ],
});

/** Mortgage-certified agents for overtime, best fit first. */
export const overtimeAgents = () => spec('stack', {
  title: 'Available Agents — Mortgage Certification + Overtime History',
  gap: 'sm',
  children: [
    muted('Cross-referenced from Dynamics 365 Agent Profiles × HR System'),
    block('data_table', {
      caption: 'Available agents',
      columns: [
        { key: 'agent', label: 'Agent' },
        { key: 'quality', label: 'Quality Score', align: 'right', toneKey: 'qualityTone' },
        { key: 'aht', label: 'AHT', align: 'right' },
        { key: 'ot', label: 'OT (60 days)', align: 'right' },
        { key: 'fit', label: 'Fit', toneKey: 'fitTone' },
      ],
      rows: OVERTIME_AGENTS.agents.map((a) => ({
        agent: a.name,
        quality: `${a.quality}/100`,
        qualityTone: a.quality >= 90 ? 'good' : a.quality >= 85 ? null : 'warning',
        aht: a.aht,
        ot: `${a.otCount}× accepted`,
        fit: a.fit,
        fitTone: a.fit === 'Best fit' ? 'good' : a.fit === 'Strong fit' ? 'info' : null,
      })),
    }),
    callout('warning', `Certification: ${OVERTIME_AGENTS.certification} — all ${OVERTIME_AGENTS.agents.length} agents verified via Dynamics 365`),
  ],
});

/** A model change the supervisor's override caused: version, trigger and the reweighted features. */
export interface ModelAdjust {
  title?: string;
  description?: string;
  trigger?: string;
  modelVersion?: string;
  weights?: Array<{ feature: string; from: number; to: number }>;
}
export const modelAdjust = ({
  title = 'Model Adjusted — Feature Reweighting Applied',
  description = 'Override captured. Future recommendations updated.',
  trigger, modelVersion, weights = [],
}: ModelAdjust) => spec('stack', {
  ...(modelVersion ? { eyebrow: modelVersion } : {}),
  title,
  gap: 'sm',
  children: [
    text(description),
    ...(trigger ? [muted(`Trigger: ${trigger}`)] : []),
    ...(weights.length ? [block('data_table', {
      caption: 'Feature weights before and after',
      columns: [
        { key: 'feature', label: 'Feature' },
        { key: 'from', label: 'From', kind: 'number' },
        { key: 'to', label: 'To', kind: 'number' },
        { key: 'change', label: 'Change', align: 'right', toneKey: 'tone' },
      ],
      rows: weights.map((w) => {
        const delta = (w.to - w.from).toFixed(2);
        return { feature: w.feature, from: w.from.toFixed(2), to: w.to.toFixed(2), change: `${Number(delta) > 0 ? '+' : ''}${delta}`, tone: w.to > w.from ? 'good' : 'critical' };
      }),
    })] : []),
  ],
});

/** A link to the Model Governance page. */
export const governanceLink = ({ label = 'Open Model Governance', description = 'View the audit trail and model performance live.', to = '/governance' }: { label?: string; description?: string; to?: string }) =>
  spec('callout', { status: 'info', title: description, action: { label, href: to } });

// ── Director ──────────────────────────────────────────────────────────────

const slTone = (v: number) => (v >= 80 ? 'good' : v >= 75 ? 'warning' : 'critical');
const budgetTone = (v: number) => (v >= 95 ? 'critical' : v >= 85 ? 'warning' : 'good');

/** Three cross-team stabilization scenarios, the recommended one emphasised. */
export const stabilizationScenarios = () => {
  const scenarios = directorMetrics.scenarios;
  const best = scenarios.find((s) => s.highlight) ?? scenarios[scenarios.length - 1];
  return spec('stack', {
    title: 'Cross-Team Stabilization Scenarios — Today',
    gap: 'sm',
    children: [
      muted('Source: Dynamics 365 WFM forecasting · Agent skill profiles · Finance budget model'),
      block('data_table', {
        caption: 'Cross-team stabilization scenarios',
        columns: [
          { key: 'scenario', label: 'Scenario', subKey: 'notes' },
          { key: 'auto', label: 'Auto Loans', align: 'right', toneKey: 'autoTone' },
          { key: 'banking', label: 'Gen. Banking', align: 'right', toneKey: 'bankingTone' },
          { key: 'aggregate', label: 'Aggregate', align: 'right', toneKey: 'aggregateTone' },
          { key: 'cost', label: 'Cost', align: 'right' },
          { key: 'budget', label: 'Q2 Budget %', kind: 'bar', max: 100, toneKey: 'budgetTone' },
        ],
        rows: scenarios.map((s) => ({
          scenario: s.label, notes: s.notes,
          auto: s.auto_loans_sl, autoTone: slTone(pct(s.auto_loans_sl)),
          banking: s.general_banking_sl, bankingTone: slTone(pct(s.general_banking_sl)),
          aggregate: s.aggregate_sl, aggregateTone: slTone(pct(s.aggregate_sl)),
          cost: s.cost,
          budget: pct(s.budget_impact), budgetTone: budgetTone(pct(s.budget_impact)),
        })),
        highlightRows: scenarios.flatMap((s, i) => (s.highlight ? [i] : [])),
      }),
      callout('info', `Scenario ${best.label.charAt(0)} delivers the highest aggregate SL (${best.aggregate_sl}) at ${best.cost} cost — recommended.`),
    ],
  });
};

// ── Platform admin (governance) ───────────────────────────────────────────

const SENSITIVITY_TONE: Record<string, string> = { PII: 'critical', 'Sensitive-Internal': 'warning' };

/** Turn 2: every field's sensitivity and the model that resolved it, and the one frontier task. */
export const fieldLedger = (subtitle = "Priya's auto loan spike response · every field resolved in-environment") => {
  const { fields, frontierTask, badge } = FIELD_LEDGER;
  return spec('stack', {
    title: 'Field Sovereignty Ledger',
    gap: 'sm',
    children: [
      muted(subtitle),
      block('data_table', {
        caption: 'Field sovereignty ledger',
        columns: [
          { key: 'field', label: 'Field' },
          { key: 'sensitivity', label: 'Sensitivity', toneKey: 'tone' },
          { key: 'model', label: 'Model' },
          { key: 'reason', label: 'Reason' },
        ],
        rows: fields.map((f) => ({ field: f.field, sensitivity: f.sensitivity, model: f.model, reason: f.reason, tone: SENSITIVITY_TONE[f.sensitivity] ?? null })),
      }),
      callout('info', `Frontier task · 1 — ${frontierTask.task}`, `${frontierTask.model} · ${frontierTask.inputs} · ${frontierTask.pii} PII`),
      callout('good', badge, 'Fields never route to the frontier model — tasks do. Every field above stayed in the in-environment SLM; the single frontier task ran on non-PII signals only.'),
    ],
  });
};
