/**
 * Contracts of the `mdh.*` bespoke (tier 4) component types: identity,
 * version, the props each takes, the defaults the component applies, its
 * variants and where the implementation lives (core/catalog/contracts.ts).
 * When a component's props change, change its schema in the same commit.
 */
import { z } from 'zod';
import { defineContracts } from '@core/catalog/contracts';

const status = z.enum(['good', 'warning', 'critical', 'info', 'neutral']);

export default defineContracts([
  {
    type: 'mdh.enrollment_funnel',
    version: 2,
    title: 'Enrollment funnel',
    description: 'The invited-to-enrolled funnel across systems: each stage\'s label, count and bar, and between stages one line with how many were lost and the system boundary they crossed.',
    whyNotCatalog: 'No catalog type draws ordered stages whose bars narrow by count with the system boundary marked at each drop; chart draws series, status_summary draws one bar of statuses, and current_state_diagram has no counts.',
    tenants: ['mdh'],
    implementation: '@/components/constituent-access/enrollment/EnrollmentFunnel',
    example: { persona: 'mdh_ltss', flowKey: 'ltss_funnel' },
    schema: z.object({
      title: z.string(),
      subtitle: z.string().optional(),
      stages: z
        .array(
          z.object({
            id: z.string(),
            label: z.string(),
            count: z.number(),
            lost: z.number().optional(),
            lostNote: z.string().optional(),
            boundary: z.string().optional(),
            lossStatus: status.optional(),
          }),
        )
        .min(2),
      footnote: z.string().optional(),
    }),
  },
]);
