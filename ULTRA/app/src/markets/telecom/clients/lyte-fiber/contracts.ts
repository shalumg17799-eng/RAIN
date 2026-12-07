/**
 * Contracts of the `lyte.*` bespoke (tier 4) component types: identity,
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

export default defineContracts([
  {
    type: 'lyte.architecture_summary',
    version: 1,
    title: 'Architecture summary',
    description: 'The six layers on Lyte\'s Azure platform, the four artifacts Lyte keeps, and the way to the architecture page.',
    whyNotCatalog: 'Kept custom: the shared blocks would turn the numbered stack of layer tiles into table rows and the button to the architecture page into a plain link.',
    tenants: ['lyte_fiber'],
    implementation: '@/components/network-intelligence/foundation/FoundationCards#ArchitectureSummary',
    example: { persona: 'lyte_cx', flowKey: 'x_arch' },
    schema: z.object({}),
  },
  {
    type: 'lyte.build_vs_buy',
    version: 1,
    title: 'Build or buy',
    description: 'Step 9: build against buy side by side, the IRR sensitivity to acquired-subscriber churn with the crossover marked, and the drafted investment committee memo.',
    whyNotCatalog: 'Kept custom: the IRR sensitivity runs on a numeric churn axis with the crossover marked, and the card embeds the approvable investment committee memo.',
    tenants: ['lyte_fiber'],
    implementation: '@/components/network-intelligence/planning/PlanningCards#BuildVsBuy',
    example: { persona: 'lyte_planning', flowKey: 'lp_buy' },
    schema: z.object({
      points: z.array(z.string()),
    }),
  },
  {
    type: 'lyte.cable_response',
    version: 1,
    title: 'Cable response timeline',
    description: 'Step 6: the market timeline with cable\'s moves over Lyte gross adds and cable-attributed disconnects, the price-per-Mbps comparison, and the map of addresses where the offer was captured.',
    whyNotCatalog: 'Kept custom: a map of captured offers beside a timeline that marks cable\'s moves over lines and bars on one axis.',
    tenants: ['lyte_fiber'],
    implementation: '@/components/network-intelligence/revenue/CompetitiveCards#CableResponse',
    example: { persona: 'lyte_revenue', flowKey: 'lr_cable' },
    schema: z.object({
      points: z.array(z.string()),
    }),
  },
  {
    type: 'lyte.candidate_ranking',
    version: 1,
    title: 'Candidate ranking',
    description: 'Step 8: the ranked candidate table, the candidate map with hub adjacency and the BEAD overlay, and the underwriting against recalibrated take-rate curves.',
    whyNotCatalog: 'Kept custom: a candidate map with hub lines and the BEAD overlay, and a ranking that strikes through removed rows and shows before-and-after IRR.',
    tenants: ['lyte_fiber'],
    implementation: '@/components/network-intelligence/planning/PlanningCards#CandidateRanking',
    example: { persona: 'lyte_planning', flowKey: 'lp_rank' },
    schema: z.object({
      points: z.array(z.string()),
    }),
  },
  {
    type: 'lyte.churn_risk_panel',
    version: 1,
    title: 'Churn risk panel',
    description: 'Step 2: subscribers at high risk by driver and market with a 30/60/90-day horizon toggle, the sales-channel comparison and the top-25 account table.',
    whyNotCatalog: 'Kept custom: a 30/60/90-day horizon toggle recomputes the stacked bars, the driver totals and the account list together.',
    tenants: ['lyte_fiber'],
    implementation: '@/components/network-intelligence/churn/ChurnRiskPanel',
    example: { persona: 'lyte_cx', flowKey: 'lc_cohort' },
    schema: z.object({
      points: z.array(z.string()).optional(),
      focus: z.string().optional(),
    }),
  },
  {
    type: 'lyte.draft_actions',
    version: 1,
    title: 'Drafted actions',
    description: 'Any drafted action (campaign, ticket, credit, memo, counter-offer, price test, playbook) with Approve, Edit and View evidence.',
    whyNotCatalog: 'Kept custom: Approve, Edit and View evidence, with the approval kept across the three leaders, which action_cards cannot reproduce.',
    tenants: ['lyte_fiber'],
    implementation: '@/components/network-intelligence/shared/DraftActions',
    example: { persona: 'lyte_planning', flowKey: 'lp_send' },
    defaults: {title: "Ready for your approval"},
    schema: z.object({
      ids: z.array(z.string()),
      title: z.string().optional(),
    }),
  },
  {
    type: 'lyte.fwa_overbuild',
    version: 1,
    title: 'Fixed wireless and overbuild',
    description: 'Step 7: fixed wireless share of disconnects by market, the block-group map with income, and the overbuild overlap map.',
    whyNotCatalog: 'Kept custom: two maps, the block groups with income and the overbuild overlap, which the catalog cannot draw.',
    tenants: ['lyte_fiber'],
    implementation: '@/components/network-intelligence/revenue/CompetitiveCards#FwaOverbuild',
    example: { persona: 'lyte_revenue', flowKey: 'lr_fwa' },
    schema: z.object({
      points: z.array(z.string()),
    }),
  },
  {
    type: 'lyte.network_churn',
    version: 1,
    title: 'Network-linked churn',
    description: 'Step 3: cabinet serving areas shaded by disconnect rate, the outage timeline with disconnects over it, and why the cabinet was flagged.',
    whyNotCatalog: 'Kept custom: a map of cabinet serving areas and an outage timeline with the disconnects drawn over it.',
    tenants: ['lyte_fiber'],
    implementation: '@/components/network-intelligence/churn/NetworkChurn',
    example: { persona: 'lyte_cx', flowKey: 'lc_network' },
    schema: z.object({
      points: z.array(z.string()),
    }),
  },
  {
    type: 'lyte.offer_return',
    version: 1,
    title: 'Offer return and drafted actions',
    description: 'Step 5: retention offer return by segment with the recommended row highlighted, and the drafted campaign, ticket and credit with Approve, Edit and View evidence.',
    whyNotCatalog: 'Kept custom: its drafted campaign, ticket and credit carry live Approve, Edit and View evidence shared across pages, which a shared block would freeze at answer time.',
    tenants: ['lyte_fiber'],
    implementation: '@/components/network-intelligence/churn/OfferRoi',
    example: { persona: 'lyte_cx', flowKey: 'lc_action' },
    schema: z.object({
      points: z.array(z.string()),
    }),
  },
  {
    type: 'lyte.onboarding_pipeline',
    version: 1,
    title: 'Acquisition onboarding pipeline',
    description: 'Step 10: the acquired operator\'s onboarding stages from source extracts to leadership views, each with its time and state, and the Address Database match rate.',
    whyNotCatalog: 'Kept custom: five timed stages in one row, each coloured by state, beside the match-rate gauge; as stat tiles the stage names would draw at figure size and the row would wrap after four.',
    tenants: ['lyte_fiber'],
    implementation: '@/components/network-intelligence/foundation/FoundationCards#OnboardingPipeline',
    example: { persona: 'lyte_cx', flowKey: 'x_onboard' },
    schema: z.object({
      points: z.array(z.string()),
    }),
  },
  {
    type: 'lyte.overbuild_filing',
    version: 1,
    title: 'Overbuild filing',
    description: 'The filed build overlapping planned passings, as a schematic map with the public evidence.',
    whyNotCatalog: 'Kept custom: the overlap is shown on a map, which the catalog has no type for.',
    tenants: ['lyte_fiber'],
    implementation: '@/components/network-intelligence/revenue/CompetitiveCards#OverbuildFiling',
    example: { persona: 'lyte_revenue', flowKey: 'lr_overbuild' },
    schema: z.object({}),
  },
  {
    type: 'lyte.reconciliation',
    version: 1,
    title: 'Churn reconciliation',
    description: 'Step 4: the waterfall from Salesforce disconnect orders to reconciled churn, the bridge between Salesforce and billing, the data steward queue and the lineage trail. Views: lineage, export.',
    whyNotCatalog: 'Kept custom: a floating-bar waterfall with the open items inside the result bar, and a lineage trail with the contract version.',
    tenants: ['lyte_fiber'],
    implementation: '@/components/network-intelligence/churn/Reconciliation',
    example: { persona: 'lyte_cx', flowKey: 'lc_export' },
    defaults: {view: "waterfall"},
    variants: [
      { name: 'export', description: 'Drawn with `view: \'export\'`.', when: {view: "export"} },
      { name: 'lineage', description: 'Drawn with `view: \'lineage\'`.', when: {view: "lineage"} },
      { name: 'waterfall', description: 'Drawn with `view: \'waterfall\'` (the default).' },
    ],
    schema: z.object({
      points: z.array(z.string()).optional(),
      view: z.enum(['export', 'lineage', 'waterfall']).optional(),
    }),
  },
  {
    type: 'lyte.source_filtered_churn',
    version: 1,
    title: 'Churn by source',
    description: 'Step 10: the churn view with a Lyte / acquired / combined filter and a completeness flag on the acquired footprint.',
    whyNotCatalog: 'Kept custom: the source toggle re-cuts the churn figure and the drivers together and adds the completeness flag.',
    tenants: ['lyte_fiber'],
    implementation: '@/components/network-intelligence/foundation/FoundationCards#SourceFilteredChurn',
    example: { persona: 'lyte_cx', flowKey: 'x_onboard' },
    schema: z.object({}),
  },
  {
    type: 'lyte.take_rate_recalibration',
    version: 1,
    title: 'Take-rate recalibration',
    description: 'What changed after recalibration: the curves with the actuals, and the candidates that dropped below the hurdle.',
    whyNotCatalog: 'Kept custom: the shared line chart draws the underwriting curve solid instead of dashed beside the recalibrated curve and the actuals.',
    tenants: ['lyte_fiber'],
    implementation: '@/components/network-intelligence/planning/PlanningCards#Recalibration',
    example: { persona: 'lyte_planning', flowKey: 'lp_recal' },
    schema: z.object({}),
  },
]);
