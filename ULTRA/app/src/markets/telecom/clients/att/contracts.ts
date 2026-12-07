/**
 * Contracts of the `att.*` bespoke (tier 4) component types: identity,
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
    type: 'att.advanced_settings_panel',
    version: 1,
    title: 'Advanced settings panel',
    description: 'Nine admin toggles in three groups, each with its consequence, with staged Save and Reset.',
    whyNotCatalog: 'Kept custom: an editable toggle form with staged Save and Reset; a shared block would freeze it at answer time.',
    tenants: ['att'],
    implementation: '@/components/billing-operations/AdminInlinePanels#AdvancedSettingsPanel',
    example: { persona: 'att_platform_admin', flowKey: 'att_adm_save_all' },
    schema: z.object({}),
  },
  {
    type: 'att.agent_fleet_panel',
    version: 1,
    title: 'Agent fleet panel',
    description: 'Four fleet KPI tiles above one health card per pipeline agent, each with its status badge and accuracy, latency and error against the fleet average.',
    whyNotCatalog: 'Kept custom: shared blocks would turn the per-agent health cards, with the warning card outlined in amber, into plain table rows.',
    tenants: ['att'],
    implementation: '@/components/billing-operations/AdminInlinePanels#AgentFleetPanel',
    example: { persona: 'att_platform_admin', flowKey: 'att_adm_greeting' },
    schema: z.object({}),
  },
  {
    type: 'att.business_impact_strip',
    version: 1,
    title: 'Business impact strip',
    description: 'Five tiles with the modeled downstream effect of clearing the cycle (call volume, calls prevented, hours saved, efficiency, savings), labelled as projections.',
    whyNotCatalog: 'Kept custom: its large green impact figures lose their emphasis in the shared stat tiles.',
    tenants: ['att'],
    implementation: '@/components/billing-operations/BusinessImpactStrip',
    example: { persona: 'att_billing_operator', flowKey: 'att_op_greeting' },
    schema: z.object({}),
  },
  {
    type: 'att.cycle_overview_cards',
    version: 1,
    title: 'Cycle overview cards',
    description: 'The four cycle figures as tiles with status-tinted icons, a progress bar showing every anomaly sits in a pattern, and the BRN SLA countdown beneath.',
    whyNotCatalog: 'Kept custom: shared stat tiles would drop the status-tinted icons and the In Patterns progress bar the cycle claim rests on.',
    tenants: ['att'],
    implementation: '@/components/billing-operations/CycleOverviewCards',
    example: { persona: 'att_billing_operator', flowKey: 'att_op_greeting' },
    defaults: {showSla: true},
    schema: z.object({
      showSla: z.boolean().optional(),
    }),
  },
  {
    type: 'att.latency_diagnosis_panel',
    version: 1,
    title: 'Latency diagnosis panel',
    description: 'The Avg / P95 / P99 latency lines against a red dashed marker at the degraded agent\'s latency, with the failure-rate and accuracy area charts when asked.',
    whyNotCatalog: 'Kept custom: the shared chart would draw the degraded-agent marker in neutral grey and the failure and accuracy areas as bare lines.',
    tenants: ['att'],
    implementation: '@/components/billing-operations/AdminInlinePanels#LatencyDiagnosisPanel',
    example: { persona: 'att_platform_admin', flowKey: 'att_adm_diagnose' },
    defaults: {withFailure: true,withAccuracy: false},
    schema: z.object({
      withFailure: z.boolean().optional(),
      withAccuracy: z.boolean().optional(),
    }),
  },
  {
    type: 'att.pattern_card_grid',
    version: 1,
    title: 'Pattern card grid',
    description: 'The anomaly patterns as cards ranked by dollar impact, the edge-case group set apart, each opening its own pattern route.',
    whyNotCatalog: 'Kept custom: each card navigates to its pattern\'s route, which no catalog type does.',
    tenants: ['att'],
    implementation: '@/components/billing-operations/PatternCardGrid',
    example: { persona: 'att_billing_operator', flowKey: 'att_op_patterns' },
    schema: z.object({}),
  },
  {
    type: 'att.pattern_detail_panel',
    version: 1,
    title: 'Pattern detail panel',
    description: 'One pattern\'s drill-in, in one of four faces: full detail, trust (reconciliation and confidence), the low-confidence rows, or the projection against the SLA clock.',
    whyNotCatalog: 'Kept custom: a searchable, filterable, sortable and selectable accounts table; catalog tables are read-only.',
    tenants: ['att'],
    implementation: '@/components/billing-operations/PatternDetailPanel',
    example: { persona: 'att_billing_operator', flowKey: 'att_op_hero_pattern' },
    defaults: {mode: "detail"},
    variants: [
      { name: 'detail', description: 'Drawn with `mode: \'detail\'` (the default).' },
      { name: 'impact', description: 'Drawn with `mode: \'impact\'`.', when: {mode: "impact"} },
      { name: 'low-conf', description: 'Drawn with `mode: \'lowConf\'`.', when: {mode: "lowConf"} },
      { name: 'trust', description: 'Drawn with `mode: \'trust\'`.', when: {mode: "trust"} },
    ],
    schema: z.object({
      mode: z.enum(['detail', 'impact', 'lowConf', 'trust']).optional(),
      patternId: z.string().optional(),
    }),
  },
  {
    type: 'att.resolution_log_panel',
    version: 1,
    title: 'Resolution log panel',
    description: 'The resolution audit log, with an optional success state, session summary tiles, a staged audit export and a status filter.',
    whyNotCatalog: 'Kept custom: an audit table with search, filter and a staged export that changes the panel\'s state.',
    tenants: ['att'],
    implementation: '@/components/billing-operations/ResolutionLogPanel',
    example: { persona: 'att_billing_operator', flowKey: 'att_op_escalated_items' },
    defaults: {withSummary: false,withExport: false},
    schema: z.object({
      success: z.object({
        title: z.string(),
        stats: z.array(z.object({
          value: z.string(),
          label: z.string(),
        })),
      }).optional(),
      withSummary: z.boolean().optional(),
      withExport: z.boolean().optional(),
      filterStatus: z.string().optional(),
    }),
  },
  {
    type: 'att.retraining_in_progress_panel',
    version: 1,
    title: 'Retraining in progress panel',
    description: 'A green confirmation panel holding the retraining figures and the governance log entry, above the retraining history as a list of green lift bars, one per model version.',
    whyNotCatalog: 'Kept custom: shared blocks would split the one green confirmation panel into separate tiles and callouts and turn the green history bars into a table.',
    tenants: ['att'],
    implementation: '@/components/billing-operations/AdminInlinePanels#RetrainingInProgressPanel',
    example: { persona: 'att_platform_admin', flowKey: 'att_adm_retrain' },
    schema: z.object({}),
  },
  {
    type: 'att.retraining_panel',
    version: 1,
    title: 'Retraining panel',
    description: 'The retraining forecast beside the retraining history, with a button that triggers early retraining.',
    whyNotCatalog: 'Kept custom: "Trigger early retraining" changes the panel\'s state in place; a shared block would freeze it.',
    tenants: ['att'],
    implementation: '@/components/billing-operations/AdminInlinePanels#RetrainingPanel',
    example: { persona: 'att_platform_admin', flowKey: 'att_adm_forecast' },
    defaults: {withHistory: true},
    schema: z.object({
      withHistory: z.boolean().optional(),
    }),
  },
  {
    type: 'att.root_cause_panel',
    version: 1,
    title: 'Root cause panel',
    description: 'The anomaly root-cause categories as a ranked list of full-width coloured bars with count and share, under the caveat on who labels them.',
    whyNotCatalog: 'Kept custom: shared blocks would turn the ranked full-width bar list into a table with small inline bars.',
    tenants: ['att'],
    implementation: '@/components/billing-operations/AdminInlinePanels#RootCausePanel',
    example: { persona: 'att_platform_admin', flowKey: 'att_adm_root_causes' },
    schema: z.object({}),
  },
  {
    type: 'att.threshold_panel',
    version: 1,
    title: 'Threshold panel',
    description: 'The confidence-tier sliders, with the review-load projection recalculated from the patterns as they move.',
    whyNotCatalog: 'Kept custom: slider inputs recompute the review-load projection live.',
    tenants: ['att'],
    implementation: '@/components/billing-operations/AdminInlinePanels#ThresholdPanel',
    example: { persona: 'att_platform_admin', flowKey: 'att_adm_threshold' },
    schema: z.object({}),
  },
]);
