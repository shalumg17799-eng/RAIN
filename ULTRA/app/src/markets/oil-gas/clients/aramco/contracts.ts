/**
 * Contracts of the `aramco.*` bespoke (tier 4) component types: identity,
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
    type: 'aramco.asset_health_card',
    version: 1,
    title: 'Asset health card',
    description: 'One asset\'s health (or, with fleet, every asset): score and band, alarm state, remaining useful life and next service, a sensor sparkline and the source of each reading, and the open permits inside its exclusion radius.',
    whyNotCatalog: 'Kept custom: a rich per-asset layout with a sparkline and a source line per sensor row; composing it would lose that layout.',
    tenants: ['aramco'],
    implementation: '@/components/site-safety/AssetHealthCard',
    example: { persona: 'aramco_hse_gm', flowKey: 'aramco_hse_asset_health' },
    defaults: {fleet: false},
    schema: z.object({
      fleet: z.boolean().optional(),
    }),
  },
  {
    type: 'aramco.flagged_jobs_table',
    version: 1,
    title: 'Flagged jobs table',
    description: 'One row per job running outside its permit conditions; each row expands to its permit record, location trail and time stamps.',
    whyNotCatalog: 'Kept custom: rows expand to reveal the permit, location trail and time stamps; catalog tables do not expand.',
    tenants: ['aramco'],
    implementation: '@/components/site-safety/FlaggedJobsTable',
    example: { persona: 'aramco_hse_gm', flowKey: 'aramco_hse_flagged_jobs' },
    schema: z.object({}),
  },
  {
    type: 'aramco.headcount_reconciliation_panel',
    version: 1,
    title: 'Headcount reconciliation panel',
    description: 'Three headcount source tiles flowing by an arrow into one emphasised reconciled figure, with the unmatched people held as priority-tinted exception groups logged for audit.',
    whyNotCatalog: 'Kept custom: shared blocks would lose the sources-to-figure arrow and shrink the emphasised reconciled headcount to a callout title.',
    tenants: ['aramco'],
    implementation: '@/components/site-safety/HeadcountReconciliationPanel',
    example: { persona: 'aramco_complex_manager', flowKey: 'aramco_cm_headcount' },
    schema: z.object({}),
  },
  {
    type: 'aramco.lazy_indoor_viewer',
    version: 1,
    title: 'Lazy indoor viewer',
    description: 'The Unit 3 coker deck interior as an indoor map, loaded behind a lazy boundary, with an optional 3D view.',
    whyNotCatalog: 'Kept custom: a WebGL indoor map with a three.js 3D view; the catalog has no map.',
    tenants: ['aramco'],
    implementation: '@/components/site-safety/LazyIndoorViewer',
    example: { persona: 'aramco_hse_gm', flowKey: 'aramco_hse_confined_space' },
    defaults: {height: "380px"},
    schema: z.object({
      height: z.string().optional(),
    }),
  },
  {
    type: 'aramco.lazy_site_map',
    version: 1,
    title: 'Lazy site map',
    description: 'The interactive site map (zones, workers, flagged jobs, layer toggles), loaded behind a lazy boundary; the flagged variant zooms to the flagged jobs.',
    whyNotCatalog: 'Kept custom: an interactive MapLibre map with layer toggles; the catalog has no map.',
    tenants: ['aramco'],
    implementation: '@/components/site-safety/LazySiteMap',
    example: { persona: 'aramco_complex_manager', flowKey: 'aramco_cm_unit_rollup' },
    defaults: {height: "440px"},
    variants: [
      { name: 'default', description: 'Drawn when no variant prop is set.' },
      { name: 'flagged', description: 'Drawn with `variant: \'flagged\'`.', when: {variant: "flagged"} },
    ],
    schema: z.object({
      variant: z.enum(['flagged']).optional(),
      height: z.string().optional(),
      title: z.string().optional(),
    }),
  },
  {
    type: 'aramco.muster_board',
    version: 1,
    title: 'Muster board',
    description: 'Live muster accounting by zone, resolved against the reconciled headcount, with the unaccounted count in a single critical panel.',
    whyNotCatalog: 'Kept custom: a coordinated live drill board (progress ring, per-zone completion and capacity bands) with no catalog equivalent.',
    tenants: ['aramco'],
    implementation: '@/components/site-safety/MusterBoard',
    example: { persona: 'aramco_complex_manager', flowKey: 'aramco_cm_board' },
    schema: z.object({}),
  },
  {
    type: 'aramco.muster_location_map',
    version: 1,
    title: 'Muster location map',
    description: 'The site map with pins where each unaccounted muster group was last seen.',
    whyNotCatalog: 'Kept custom: a map; the catalog has no map.',
    tenants: ['aramco'],
    implementation: '@/components/site-safety/MusterLocationMap',
    example: { persona: 'aramco_hse_gm', flowKey: 'aramco_hse_muster' },
    defaults: {height: "360px"},
    schema: z.object({
      height: z.string().optional(),
    }),
  },
  {
    type: 'aramco.permit_detail_card',
    version: 1,
    title: 'Permit detail card',
    description: 'Confined-space permit CS-1182: a live strip of occupancy, gas-test and standby tiles tinted by state, each permit condition with what verifies it, and (in full) the standby proof, entrants and entry log.',
    whyNotCatalog: 'Kept custom: shared stat tiles would drop the amber gas-test and green standby tile tints to a small status word, and the entrants and log lists would become tables.',
    tenants: ['aramco'],
    implementation: '@/components/site-safety/PermitDetailCard',
    example: { persona: 'aramco_hse_gm', flowKey: 'aramco_hse_standby_person' },
    defaults: {compact: false},
    variants: [
      { name: 'default', description: 'Drawn when no variant prop is set.' },
      { name: 'compact', description: 'Drawn with `compact: true`.', when: {compact: true} },
    ],
    schema: z.object({
      compact: z.boolean().optional(),
    }),
  },
  {
    type: 'aramco.prioritized_action_cards',
    version: 1,
    title: 'Prioritized action cards',
    description: 'The prioritized actions before the next shift, each with its risk bucket, owner, due time, draft task and evidence, and a hand-to-supervisor button.',
    whyNotCatalog: 'Kept custom: its hand-off button marks the card in place and posts nothing, where action_cards\' confirm posts an action reply into the conversation; it also carries the risk bucket, owner, due time and the all-handed-off notice.',
    tenants: ['aramco'],
    implementation: '@/components/site-safety/PrioritizedActionCards',
    example: { persona: 'aramco_hse_gm', flowKey: 'aramco_hse_actions' },
    schema: z.object({}),
  },
  {
    type: 'aramco.unit_rollup_table',
    version: 1,
    title: 'Unit rollup table',
    description: 'Safety exposure per unit, ranked by exposure score, with hazard badges, and flagged units drawn as red-tinted rows with red relative-exposure bars.',
    whyNotCatalog: 'Kept custom: a shared table would turn the hazard badges into coloured text and draw every exposure bar in one colour, losing the red rows and bars that mark the flagged units.',
    tenants: ['aramco'],
    implementation: '@/components/site-safety/UnitRollupTable',
    example: { persona: 'aramco_complex_manager', flowKey: 'aramco_cm_unit_rollup' },
    schema: z.object({}),
  },
]);
