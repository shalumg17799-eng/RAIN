/**
 * Contracts of the `reports.*` bespoke (tier 4) component types: identity,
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
    type: 'reports.saved_report_receipt',
    version: 1,
    title: 'Saved report receipt card',
    description: 'The receipt for "Save to my reports".',
    whyNotCatalog: 'Kept custom: a live receipt bound to the My Reports store with an in-app route link; already one shared component used by DoIT and AMISA.',
    tenants: ['amisa', 'doit'],
    implementation: '@/components/reports/SavedReportReceiptCard',
    example: { persona: 'doit_admin', flowKey: 'admin_saved' },
    schema: z.object({
      personaId: z.string(),
    }),
  },
]);
