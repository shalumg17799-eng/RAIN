/**
 * Contracts of the `sclac.*` bespoke (tier 4) component types: identity,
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
    type: 'sclac.kpi_inline',
    version: 1,
    title: 'Kpi inline',
    description: 'What an Ask AI answer shows beside it.',
    whyNotCatalog: 'Kept custom: a switchboard, not a card. It takes the whole answer and picks one of about twenty KPI cards, with panel-aware "Open view" navigation; split into those cards rather than catalogued.',
    tenants: ['sclac'],
    implementation: '@/components/court-performance/kpi/inline#KpiInline',
    example: { persona: 'sclac_jeff', flowKey: 'kj_note_send' },
    schema: z.object({
      flow: z.object({
        ai_message: z.string(),
        suggested_chips: z.array(z.string()),
        capability: z.string(),
        data_sources_used: z.array(z.string()),
        card: z.object({
          type: z.string(),
          cxScope: z.string().optional(),
          cxLang: z.string().optional(),
          measureIds: z.array(z.string()).optional(),
          note: z.string().optional(),
          tables: z.array(z.array(z.string())).optional(),
          divisionId: z.string().optional(),
          shared: z.boolean().optional(),
          scope: z.object({
            kind: z.string(),
            id: z.string(),
          }).optional(),
          code: z.string().optional(),
        }).optional(),
        view: z.object({
          path: z.string(),
          label: z.string(),
          cxScope: z.string().optional(),
          cxLang: z.string().optional(),
          scope: z.object({
            kind: z.string(),
            id: z.string().optional(),
          }).optional(),
          group: z.string().optional(),
          code: z.string().optional(),
        }).optional(),
        user_query: z.string().optional(),
        lead: z.string().optional(),
        measureId: z.string().optional(),
        draftsHandoff: z.string().optional(),
        approvesHandoff: z.string().optional(),
        approvesNote: z.boolean().optional(),
        editsNote: z.boolean().optional(),
        opensBriefing: z.boolean().optional(),
      }),
      p: z.string(),
    }),
  },
]);
