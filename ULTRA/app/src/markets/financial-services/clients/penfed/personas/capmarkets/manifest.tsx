/**
 * Persona: Capital Markets Risk (Sowmya Ha) — PenFed-only. Inline-heavy: all its
 * capital-markets visuals compose into the chat thread (no right context panel),
 * and its 8 KPIs render through the paginated KpiCarousel rather than the
 * standard stat bar. Both the carousel and the visuals live in this module, so
 * they code-split with the persona and never ship to other tenants.
 */

import type { PersonaManifest } from '@core/types';

import capmarketsFlows from '@/data/penfed/flows/penfed_capmarkets';
import signals from '@/data/penfed/capmarkets/signals.json';
import dataSources from '@/data/penfed/capmarkets/dataSources.json';
import capabilityCallouts from '@/data/financial-services/capabilityCallouts.json';

import KpiCarousel from '@/components/kpi/KpiCarousel';
import AbsDelinquencyTrend from '@/components/finance/capital-markets/AbsDelinquencyTrend';
import ScenarioComparisonTable from '@/components/finance/capital-markets/ScenarioComparisonTable';
import YieldCurveCompare from '@/components/finance/capital-markets/YieldCurveCompare';
import CapitalWaterfall from '@/components/finance/capital-markets/CapitalWaterfall';
import JourneyMapPage from '@/components/journey/JourneyMapPage';
import { MEMBER_JOURNEY_CHIPS } from '@/components/journey/memberJourney';
import penfedJourneyMap from '@/data/penfed/journeyMap.json';
import dealerScorecardTableDealers from '@/data/penfed/capmarkets/dealers.json';
import scenarioComparisonTableScenarios from '@/data/penfed/capmarkets/scenarios.json';
import swapEffectivenessGridSwaps from '@/data/penfed/capmarkets/swaps.json';
import { bespoke, spec } from '@core/catalog/bespoke';
import { normalizeSignal } from '@core/contract/signal';
import { SHARED_PAGES } from '@/markets/financial-services/shared/personas/pages';

// The flow module is untyped legacy JS.
const flows = (capmarketsFlows as unknown as PersonaManifest['flows']);

/** The dealer scorecard as shared blocks: a heading, the dealer table and the pool-baseline callout. */
const pct = (n: number) => `${(n * 100).toFixed(1)}%`;
const dealers = dealerScorecardTableDealers;
const dealerScorecard = spec('stack', {
  gap: 'sm',
  children: [
    { type: 'text', props: { text: `Dealer scorecard — ${dealers.trust} pool` } },
    { type: 'text', props: { tone: 'muted', size: 'sm', text: `${pct(dealers.concentration.share_of_pool_balance)} of pool balance · ${pct(dealers.concentration.share_of_delinquency_volume)} of delinquency volume` } },
    {
      type: 'data_table',
      props: {
        caption: `Dealer scorecard, ${dealers.trust} pool`,
        columns: [
          { key: 'dealer', label: 'Dealer' },
          { key: 'loans', label: 'Loans', kind: 'number' },
          { key: 'dq', label: 'DQ', kind: 'number' },
          { key: 'health', label: 'Health', kind: 'number' },
          { key: 'geo', label: 'Geo / notes' },
        ],
        rows: dealers.dealers.map((d) => ({
          dealer: d.name,
          loans: d.loans_in_pool.toLocaleString('en-US'),
          dq: pct(d.delinquency_rate),
          health: d.health_trend === 'declining' ? `${d.financial_health_score} (was ${d.prior_health_score})` : `${d.financial_health_score} · stable`,
          geo: d.geographic_concentration,
        })),
      },
    },
    {
      type: 'callout',
      props: {
        status: 'warning',
        title: `Pool baseline (non-flagged dealers): ${pct(dealers.pool_baseline.non_flagged_dealer_dq_rate)} DQ — these three are ${(dealers.dealers[0].delinquency_rate / dealers.pool_baseline.non_flagged_dealer_dq_rate).toFixed(1)}× higher.`,
      },
    },
  ],
});

/** A rate (0.018) as percentage points (1.8), rounded so float noise never prints. */
const points = (rate: number, decimals = 2) => Number((rate * 100).toFixed(decimals));
const swaps = swapEffectivenessGridSwaps;

/** The swap book as shared blocks: one tile per position with its effectiveness against the FASB minimum. */
const pct1 = (n: number) => `${(n * 100).toFixed(1)}%`;
const usdM = (n: number) => `$${(n / 1e6).toFixed(0)}M`;
const fasbMinimum = points(swaps.fasb_minimum, 0);
const SWAP_STATUS: Record<string, { word: string; status: string }> = {
  fails_80: { word: 'Fails', status: 'critical' },
  near_threshold: { word: 'Near', status: 'warning' },
  ok: { word: 'OK', status: 'good' },
};
const swapGrid = spec('stack', {
  gap: 'sm',
  children: [
    { type: 'text', props: { text: `Swap portfolio effectiveness — ${swaps.positions.length} active positions` } },
    { type: 'text', props: { tone: 'muted', size: 'sm', text: `Portfolio: ${pct1(swaps.portfolio_effectiveness_current)} (was ${pct1(swaps.portfolio_effectiveness_prior)}) · FASB minimum ${fasbMinimum}%` } },
    {
      type: 'grid',
      props: {
        columns: 4,
        gap: 'sm',
        children: swaps.positions.map((p) => {
          const s = SWAP_STATUS[p.status] ?? SWAP_STATUS.ok;
          return {
            type: 'stack',
            props: {
              gap: 'sm',
              children: [
                { type: 'stat', props: { label: p.id, value: pct1(p.effectiveness), status: s.status, caption: `${s.word} · ${p.tenor} • ${usdM(p.notional_usd)} • ${p.entered}` } },
                { type: 'target_bar', props: { value: points(p.effectiveness, 1), target: fasbMinimum, percent: true, compact: true, status: s.status, valueLabel: `${pct1(p.effectiveness)} effective`, targetLabel: `FASB ${fasbMinimum}%` } },
              ],
            },
          };
        }),
      },
    },
    {
      type: 'callout',
      props: {
        status: 'critical',
        title: `At-risk P&L if de-designated: ${usdM(swaps.at_risk_pnl_if_dedesignated_usd)}.`,
        body: `Yield curve steepening: +${swaps.yield_curve_2_10_steepening_bps_since_march} bps (2y-10y) since March.`,
      },
    },
  ],
});

const manifest: PersonaManifest = {
  id: 'penfed_capmarkets',
  clientId: 'penfed',
  marketId: 'financial-services',

  identity: { name: 'Sowmya Ha', initials: 'SH', role: 'Capital Markets Risk', greeting: 'Sowmya' },
  capabilities: [
    'Proactive Intelligence',
    'Converged Conversation',
    'Friction Observability',
    'Predictive Intelligence',
    'Anomaly Detection',
    'Automated Action',
  ],

  flows,
  signals: signals as PersonaManifest['signals'],
  dataSources: dataSources as PersonaManifest['dataSources'],

  // Inline-only: no right context panel; visuals compose into the chat thread.
  layout: 'inline',
  // Its own journey; the financial-services risk overview the shared personas show.
  pages: { risk: SHARED_PAGES.risk, journey: () => <JourneyMapPage map={penfedJourneyMap} chips={MEMBER_JOURNEY_CHIPS} personaId={undefined} /> },
  // Legacy JS component with specific props → cast to the manifest's slot type.
  statsComponent: KpiCarousel as unknown as PersonaManifest['statsComponent'],

  ui: {
    greetingFlowKey: 'greeting',
    initialChips: ['Yes, walk me through them', 'What is driving the delinquency spike?', 'Show me hedge positions'],
    goldenPathChip: {
      greeting: 'Yes, walk me through them',
      signal_1_abs: 'Show me the dealer-level breakdown',
      turn_1_walkthrough: 'Show me the dealer-level breakdown',
      turn_2_dealer_breakdown: 'What happens if we breach the trigger?',
      turn_3_trigger_scenarios: 'Show me the hedge effectiveness signal',
      turn_4_hedge_anomaly: 'What does this mean for our capital ratio?',
      turn_5_capital_impact: 'Execute the remediation path',
    },
    flowKeyToCapabilityTrigger: {
      greeting: 'home_load',
      signal_1_abs: 'home_load',
      signal_2_hedge: 'home_load',
      signal_3_dealer: 'home_load',
      turn_1_walkthrough: 'ask_turn_1',
      turn_2_dealer_breakdown: 'ask_turn_2',
      turn_3_trigger_scenarios: 'ask_turn_3',
      turn_4_hedge_anomaly: 'ask_turn_4',
      turn_5_capital_impact: 'ask_turn_5',
      turn_6_actions: 'ask_turn_6',
    },
    stats: [
      { id: 'abs_outstanding', label: 'ABS Outstanding', value: '$1.3B', trend: '3 active trusts', positive: true, icon: 'dollar-sign', iconTone: 'info', chipText: 'Show me ABS portfolio outstanding' },
      { id: 'dq_60plus', label: '60+ Delinquency', value: '1.33%', trend: '2024-A near trigger', positive: false, icon: 'alert-triangle', iconTone: 'critical', chipText: 'Show me ABS collateral performance across all trusts' },
      { id: 'cpr', label: 'Prepayment (CPR)', value: '14.1%', trend: 'In line w/ deal', positive: true, icon: 'trending-down', iconTone: 'category1', chipText: 'Compare prepayment speeds: 2024-A vs. 2025-A' },
      { id: 'nim', label: 'Net Interest Margin', value: '2.41%', trend: 'Stable', positive: true, icon: 'trending-up', iconTone: 'good', chipText: 'What is our current interest rate exposure?' },
      { id: 'hedge', label: 'Hedge Effectiveness', value: '89.7%', trend: '-6.5 pts (90d)', positive: false, icon: 'gauge', iconTone: 'warning', chipText: 'Show me the hedge effectiveness signal' },
      { id: 'capital_ratio', label: 'Regulatory Capital', value: '10.32%', trend: 'Well-capitalized', positive: true, icon: 'shield-alert', iconTone: 'info', chipText: 'What is our capital ratio sensitivity to credit losses?' },
      { id: 'rating_review', label: 'Next Rating Review', value: 'Q3 2026', trend: 'S&P / Fitch', positive: true, icon: 'star', iconTone: 'category2', chipText: 'Show me the rating agency timeline and open items' },
      { id: 'sources', label: 'Data Sources', value: '7', trend: 'All connected', positive: true, icon: 'database', iconTone: 'neutral', chipText: 'Show me connected data sources' },
    ],
    signalToChip: {
      'SIG-CAPM-001': 'Yes, walk me through them',
      'SIG-CAPM-002': 'Show me the hedge effectiveness signal',
      'SIG-CAPM-003': 'Show me the dealer-level breakdown',
    },
    capabilityCallouts: capabilityCallouts as PersonaManifest['ui']['capabilityCallouts'],
  },

  // No contextPanel — capmarkets composes everything inline.
  answers: (msg, sigs) => {
    const out = [];
    const k = msg.flowKey;
    const pushSignal = (id: string, _key: string) => {
      const s = sigs.find((x) => x.id === id);
      if (s) out.push(spec("signal_card", { signal: normalizeSignal(s) }));
    };

    if (k === 'signal_1_abs') { pushSignal('SIG-CAPM-001', 'capmsig1'); out.push(spec("penfed.abs_delinquency_trend")); }
    if (k === 'signal_2_hedge') { pushSignal('SIG-CAPM-002', 'capmsig2'); out.push(swapGrid); }
    if (k === 'signal_3_dealer') { pushSignal('SIG-CAPM-003', 'capmsig3'); out.push(dealerScorecard); }
    if (k === 'turn_1_walkthrough' || k === 'delinquency_drivers' || k === 'q_abs_collateral_overview') out.push(spec("penfed.abs_delinquency_trend"));
    if (k === 'turn_2_dealer_breakdown') out.push(dealerScorecard);
    if (k === 'turn_3_trigger_scenarios' || k === 'execute_scenario_b') out.push(spec("penfed.scenario_comparison_table", { scenarios: scenarioComparisonTableScenarios }));
    if (k === 'turn_4_hedge_anomaly' || k === 'hedge_fix_options') { out.push(swapGrid); out.push(spec("penfed.yield_curve_compare")); }
    if (k === 'turn_5_capital_impact' || k === 'q_capital_sensitivity') out.push(spec("penfed.capital_waterfall", { scenarios: scenarioComparisonTableScenarios }));
    if (k === 'q_underperforming_dealers' || k === 'dealer_remediation_action') out.push(dealerScorecard);

    return out.length ? out : undefined;
  },
  catalog: [
    bespoke({ type: "penfed.abs_delinquency_trend", component: AbsDelinquencyTrend }),
    bespoke({ type: "penfed.scenario_comparison_table", component: ScenarioComparisonTable }),
    bespoke({ type: "penfed.yield_curve_compare", component: YieldCurveCompare }),
    bespoke({ type: "penfed.capital_waterfall", component: CapitalWaterfall }),
  ],
};

export default manifest;
