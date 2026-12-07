/**
 * Contracts of the `penfed.*` bespoke (tier 4) component types: identity,
 * version, the props each takes, the defaults the component applies, its
 * variants and where the implementation lives (core/catalog/contracts.ts).
 *
 * First drafted from the recorded answers by `npm run contracts:infer`, then
 * owned here: when a component's props change, change its schema in the same
 * commit. `core/catalog/contracts.test.ts` fails if a recorded answer stops
 * matching, a binding points at another component, or a type is missing.
 * Objects are open (extra fields pass); a field is optional when a recorded
 * answer omits it or the component defaults it. A state field uses the
 * standard status vocabulary where its values are those words, else the enum
 * of the domain values the component draws; free text stays a string.
 */
import { z } from 'zod';
import { defineContracts } from '@core/catalog/contracts';

/** Shared by several types below. */
const scenarios = z.object({
  trust: z.string(),
  trigger_threshold: z.number(),
  current_dq_rate: z.number(),
  scenarios: z.array(z.object({
    id: z.string(),
    label: z.string(),
    recommended: z.boolean(),
    projected_dq_rate: z.number(),
    trigger_status: z.string(),
    breach_month: z.string().nullable(),
    issuance_2025b_impact: z.string(),
    reinvestment_capacity_locked_usd: z.number(),
    estimated_cost_usd: z.number(),
    estimated_charge_offs_usd: z.number(),
    timeline_weeks: z.number().nullable(),
    approval_required: z.string().nullable(),
    narrative: z.string(),
  })),
  consolidated_capital_impact: z.object({
    current_capital_ratio: z.number(),
    well_capitalized_threshold: z.number(),
    current_buffer_usd: z.number(),
    do_nothing_capital_ratio: z.number(),
    do_nothing_buffer_usd: z.number(),
    do_nothing_buffer_reduction_bps: z.number(),
    remediate_capital_ratio: z.number(),
    remediate_buffer_reduction_bps: z.number(),
    swap_restructure_breakage_usd: z.number(),
    waterfall_steps_bps: z.object({
      abs_trigger: z.number(),
      hedge_loss: z.number(),
      abs_remediate: z.number(),
      hedge_restructure: z.number(),
    }),
  }),
});

export default defineContracts([
  {
    type: 'penfed.abs_delinquency_trend',
    version: 1,
    title: 'Abs delinquency trend',
    description: 'The 2024-A trust\'s monthly 60+ day delinquency as a line climbing toward a red dashed 1.80% early-amortization trigger line, with the two-period rule beneath.',
    whyNotCatalog: 'Kept custom: trend_chart draws the trigger as a neutral grey line, so the red trigger the line is closing on would lose its colour.',
    tenants: ['penfed'],
    implementation: '@/components/finance/capital-markets/AbsDelinquencyTrend',
    example: { persona: 'penfed_capmarkets', flowKey: 'signal_1_abs' },
    schema: z.object({}),
  },
  {
    type: 'penfed.capital_waterfall',
    version: 1,
    title: 'Capital waterfall',
    description: 'The regulatory capital ratio stepped from today through the trigger and hedge losses to doing nothing, then through remediation, against the well-capitalized line, with the three buffer outcomes below.',
    whyNotCatalog: 'Kept custom: no shared block draws a waterfall of step changes between running totals.',
    tenants: ['penfed'],
    implementation: '@/components/finance/capital-markets/CapitalWaterfall',
    example: { persona: 'penfed_capmarkets', flowKey: 'turn_5_capital_impact' },
    schema: z.object({
      scenarios: scenarios,
    }),
  },
  {
    type: 'penfed.scenario_comparison_table',
    version: 1,
    title: 'Scenario comparison table',
    description: 'The trust\'s three trigger scenarios as side-by-side cards: projected delinquency against the trigger, trigger status, 2025-B impact, cost and timeline, with the recommended one ringed.',
    whyNotCatalog: 'Kept custom: the scenarios are side-by-side option cards with the recommended one ringed; as data_table rows the comparison would read as a different card.',
    tenants: ['penfed'],
    implementation: '@/components/finance/capital-markets/ScenarioComparisonTable',
    example: { persona: 'penfed_capmarkets', flowKey: 'turn_3_trigger_scenarios' },
    schema: z.object({
      scenarios: scenarios,
    }),
  },
  {
    type: 'penfed.yield_curve_compare',
    version: 1,
    title: 'Yield curve compare',
    description: 'The U.S. Treasury curve at swap entry (grey, dashed) against today\'s (red, solid) across eight tenors, headed by the +47 bps 2y-10y steepening and footed by the positions it pushes toward the 80% floor.',
    whyNotCatalog: 'Kept custom: the shared line chart draws every series solid, so the dashed swap-entry reference curve would read like a second live curve.',
    tenants: ['penfed'],
    implementation: '@/components/finance/capital-markets/YieldCurveCompare',
    example: { persona: 'penfed_capmarkets', flowKey: 'turn_4_hedge_anomaly' },
    schema: z.object({}),
  },
]);
