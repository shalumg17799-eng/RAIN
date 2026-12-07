/**
 * Rhea's cards drawn by shared catalog blocks (see answers.ts). Every figure
 * comes from the warehouse and revops data files.
 */
import type { ContractSpec } from '@core/contract/spec';
import { COLLECTIONS_BY_TYPE, REFUND_CYCLE_DAYS } from '@/data/md-comptroller/_shared/warehouse';
import { CORPORATE_TIMING } from '@/data/md-comptroller/revops/data';
import { block, card, group, illustrative, muted, sources } from '@/markets/sled/clients/md-comptroller/answers.lib';

const planWords = (p: number) => (p === 0 ? 'On plan' : `${p > 0 ? '+' : '−'}${Math.abs(p)}% ${p > 0 ? 'above' : 'below'} plan`);
const planStatus = (p: number) => (p > 0 ? 'good' : p < 0 ? 'warning' : 'neutral');

/** R2: collections against plan by tax type (bar: actual, marker: plan), and refund speed on each system. */
export function planVsActual(): ContractSpec {
  const maxDays = Math.max(REFUND_CYCLE_DAYS.taxConnect, REFUND_CYCLE_DAYS.legacy);
  return card({ eyebrow: 'Collections and refunds against plan', title: 'By tax type, fiscal year to date' }, [
    ...COLLECTIONS_BY_TYPE.map((t) =>
      block('target_bar', {
        value: t.actual,
        target: t.plan,
        max: Math.max(t.plan, t.actual) * 1.08,
        status: planStatus(t.planPct),
        valueLabel: `${t.label}: actual $${t.actual.toFixed(2)}B · ${planWords(t.planPct)}`,
        targetLabel: `Plan $${t.plan.toFixed(2)}B`,
      }),
    ),
    muted('Bar: actual. Marker: plan. Corporate is behind on the timing of estimated payments.'),
    group('Median days from filing to refund', [
      block('target_bar', { value: REFUND_CYCLE_DAYS.taxConnect, max: maxDays, status: 'good', valueLabel: `Tax Connect, since September 1: ${REFUND_CYCLE_DAYS.taxConnect} days` }),
      block('target_bar', { value: REFUND_CYCLE_DAYS.legacy, max: maxDays, status: 'neutral', valueLabel: `Legacy, before the cutover: ${REFUND_CYCLE_DAYS.legacy} days` }),
      muted('One question, answered across both systems through the warehouse.'),
    ]),
    sources(['Revenue mart', '6:15 AM'], ['Revenue Estimates forecast', 'Friday'], ['Refund mart', '6:15 AM'], ['Legacy extract and Tax Connect feed']),
    illustrative(),
  ]);
}

/** "Drill into corporate": the shortfall is timing, row by row. */
export function corporateTiming(): ContractSpec {
  return card({ eyebrow: 'Corporate income tax', title: `$${CORPORATE_TIMING.gapMillions} million behind plan, on timing` }, [
    block('data_table', {
      caption: 'Corporate income tax, plan against posted, in millions',
      columns: [
        { key: 'label', label: 'Payments' },
        { key: 'plan', label: 'Plan', kind: 'number' },
        { key: 'posted', label: 'Posted', kind: 'number' },
        { key: 'gap', label: 'Gap', kind: 'number', toneKey: 'tone' },
      ],
      rows: CORPORATE_TIMING.rows.map((r) => ({
        label: r.label,
        plan: `$${r.planM}M`,
        posted: `$${r.postedM}M`,
        gap: r.planM !== r.postedM ? `−$${r.planM - r.postedM}M` : '',
        tone: r.planM !== r.postedM ? 'warning' : null,
      })),
    }),
    muted(`${CORPORATE_TIMING.postedAfterClose}; no payments are missing.`),
    sources(['Revenue mart', '6:15 AM']),
    illustrative(),
  ]);
}
