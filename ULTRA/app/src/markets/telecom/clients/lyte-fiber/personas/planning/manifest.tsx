/**
 * Persona: Director of Network Planning (Parker P.), Lyte Corporate
 * Intelligence.
 *
 * Act 3, market and expansion selection (spec §10 Steps 8 and 9), then the
 * closing turn on the shared data foundation (Step 10): where the next
 * construction dollar goes on the recalibrated take-rate curve, build or buy
 * in E-07, and the acquired operator in the same views. Representative and
 * illustrative.
 */
import type { ComponentType } from 'react';
import { parkerFlows, CHIP } from '@/data/lyte-fiber/_shared/script';
import { OVERBUILD, num } from '@/data/lyte-fiber/_shared/constants';
import { ParkerKpiRow } from '@/components/network-intelligence/shared/KpiRow';
import { DATA_SOURCES } from '@/data/lyte-fiber/_shared/sources';
import { buildLytePersona } from '@/markets/telecom/clients/lyte-fiber/buildPersona';

const manifest = buildLytePersona({
  key: 'planning',
  identity: { name: 'Parker P.', initials: 'PP', role: 'Director of Network Planning', greeting: 'Parker' },
  own: parkerFlows(),
  dataSources: DATA_SOURCES,
  greetingFlowKey: 'lp_brief',
  askTurnSequence: ['lp_rank', 'lp_buy', 'x_onboard'],
  initialChips: [CHIP.bestReturn, CHIP.whyTakeRate, CHIP.grantC03],
  navSlots: ['ask', 'marketExpansion', 'acquisitionOnboarding', 'platformArchitecture', 'dataSources'],
  statsComponent: ParkerKpiRow as ComponentType<Record<string, unknown>>,
  inputPlaceholder: 'Ask about candidate markets, cost per passing, take rates, or build or buy…',
  greetingSubtitle: 'The market model, updated with what churn and competition actually did.',
  // Rowan's Step 7 routes the overbuild flag here (plan D12).
  notifications: [
    { id: 'lp-n1', unread: true, title: 'Overbuild flag from Rowan', detail: `A filed build overlaps about ${num(OVERBUILD.passings)} planned passings in one under-construction market.`, at: 'Today, 8:10 AM', tone: 'warning' },
    { id: 'lp-n2', unread: false, title: 'Take-rate curve recalibrated', detail: 'Beeville and Sinton actuals fed back into the market model.', at: 'Today, 5:30 AM', tone: 'info' },
  ],
});

export default manifest;
