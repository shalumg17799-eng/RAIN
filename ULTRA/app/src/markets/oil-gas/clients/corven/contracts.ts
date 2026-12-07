/**
 * Contracts of the `corven.*` bespoke (tier 4) component types: identity,
 * version, the props each takes, the defaults the component applies, its
 * variants and where the implementation lives (core/catalog/contracts.ts).
 *
 * When a component's props change, change its schema in the same commit.
 * `core/catalog/contracts.test.ts` fails if a recorded answer stops matching,
 * a binding points at another component, or a type is missing.
 *
 * Only the interactive cards are bespoke: the course, its launcher, the
 * knowledge check, the LMS record and the live SOP comparison. They read the
 * workforce-training stores (the technician's progress, the comparison run),
 * which change after the answer that drew them. Every other Corven answer is
 * composed from catalog blocks in `answers*.ts`.
 */
import { z } from 'zod';
import { defineContracts } from '@core/catalog/contracts';

const LA = '@/components/workforce-training/learning-admin';
const TECH = '@/components/workforce-training/technician';

export default defineContracts([
  // ─── Elena Marsh, instructional designer ────────────────────────────────
  {
    type: 'corven.sop_change_card',
    version: 1,
    title: 'SOP change card',
    description: 'SOP rev D arrives: the live comparison of both procedure revisions against the course, who it affects, and the slides it changes.',
    whyNotCatalog: 'Kept custom: it runs a live comparison and shows its progress and result (or the labelled prepared result), which a static card cannot.',
    tenants: ['corven'],
    implementation: `${LA}/UpdateLoopCards#SopChangeCard`,
    example: { persona: 'corven_instructional_designer', flowKey: 'id_sop_change' },
    schema: z.object({}),
  },
  {
    type: 'corven.regenerated_card',
    version: 1,
    title: 'Regenerated course card',
    description: 'Only the slides rev D touches were rewritten, and only the people it affects are re-flagged; everyone else keeps their completion.',
    whyNotCatalog: 'Kept custom: it shows the rewritten slides from the same comparison the SOP change card ran.',
    tenants: ['corven'],
    implementation: `${LA}/UpdateLoopCards#RegeneratedCard`,
    example: { persona: 'corven_instructional_designer', flowKey: 'id_regenerated' },
    schema: z.object({}),
  },

  // ─── Shared by Elena and Marcus ─────────────────────────────────────────
  {
    type: 'corven.micro_module_card',
    version: 1,
    title: 'Micro-module card',
    description: 'The PC-9 lockout module, taken inline in the conversation; `reviewer: true` is the read-only reviewer preview.',
    whyNotCatalog: 'Kept custom: it is the course itself, lesson by lesson, carrying the learner’s place through the technician store; the reviewer preview opens the full course read only.',
    tenants: ['corven'],
    implementation: `${TECH}/MicroModuleCard`,
    example: { persona: 'corven_technician', flowKey: 'tech_module' },
    defaults: { reviewer: false },
    variants: [
      { name: 'learner', description: 'Drawn with no props (the default).' },
      { name: 'reviewer', description: 'Drawn with `reviewer: true`.', when: { reviewer: true } },
    ],
    schema: z.object({
      reviewer: z.boolean().optional(),
    }),
  },

  // ─── Marcus Bell, field technician ──────────────────────────────────────
  {
    type: 'corven.course_launch_card',
    version: 1,
    title: 'Course launch card',
    description: 'Open the PC-9 course as a full course in the course player, with where he left off.',
    whyNotCatalog: 'Kept custom: it opens the course player overlay and reflects his place from the technician store.',
    tenants: ['corven'],
    implementation: `${TECH}/TechCards#CourseLaunchCard`,
    example: { persona: 'corven_technician', flowKey: 'tech_course' },
    schema: z.object({}),
  },
  {
    type: 'corven.knowledge_check_card',
    version: 1,
    title: 'Knowledge check card',
    description: 'The three-question knowledge check; `variant: retry` after a wrong answer.',
    whyNotCatalog: 'Kept custom: answering writes to the technician store, which decides whether the next turn is the pass or the retry.',
    tenants: ['corven'],
    implementation: `${TECH}/TechCards#KnowledgeCheckCard`,
    example: { persona: 'corven_technician', flowKey: 'tech_check' },
    defaults: { variant: 'check' },
    variants: [
      { name: 'check', description: "Drawn with `variant: 'check'` (the default)." },
      { name: 'retry', description: "Drawn with `variant: 'retry'`.", when: { variant: 'retry' } },
    ],
    schema: z.object({
      variant: z.enum(['check', 'retry']).optional(),
    }),
  },
  {
    type: 'corven.lms_record_card',
    version: 1,
    title: 'LMS record card',
    description: 'The course as his LMS holds it: the SCORM record, its status, and the package download.',
    whyNotCatalog: 'Kept custom: it builds and downloads the real SCORM package and opens the LMS overlay.',
    tenants: ['corven'],
    implementation: `${TECH}/TechCards#LmsRecordCard`,
    example: { persona: 'corven_technician', flowKey: 'tech_lms' },
    schema: z.object({}),
  },
]);
