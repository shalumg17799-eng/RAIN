/**
 * Contracts of the `amisa.*` bespoke (tier 4) component types: identity,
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
    type: 'amisa.approval_request_card',
    version: 1,
    title: 'Approval request card',
    description: 'The survey a member school asked to send, waiting on the Executive Director: its numbered questions, audience, window and status; `approved` is the receipt.',
    whyNotCatalog: 'Kept custom: it is the same request the HR persona submits as a numbered list, so both personas must draw it the same way.',
    tenants: ['amisa'],
    implementation: '@/components/school-benchmarks/director/ApprovalRequestCard',
    example: { persona: 'amisa_director', flowKey: 'director_approvals' },
    defaults: {variant: "pending"},
    variants: [
      { name: 'approved', description: 'Drawn with `variant: \'approved\'`.', when: {variant: "approved"} },
      { name: 'pending', description: 'Drawn with `variant: \'pending\'` (the default).' },
    ],
    schema: z.object({
      variant: z.enum(['approved', 'pending']).optional(),
    }),
  },
  {
    type: 'amisa.assignment_card',
    version: 1,
    title: 'Assignment card',
    description: 'Her one assignment: the Human Resources section, its question count and due date and a progress bar of questions answered.',
    whyNotCatalog: 'Kept custom: the progress bar and count follow her answers in the HR store as she fills the assignment in.',
    tenants: ['amisa'],
    implementation: '@/components/school-benchmarks/school-hr/HrCards#AssignmentCard',
    example: { persona: 'amisa_hr', flowKey: 'hr_greeting' },
    schema: z.object({}),
  },
  {
    type: 'amisa.benchmark_answer_card',
    version: 1,
    title: 'Benchmark answer card',
    description: 'The hero answer: one number, and everything needed to defend it.',
    whyNotCatalog: 'Kept custom: the record count, methodology line and sweep status follow the sweep decision in the director store, which can still change after this answer.',
    tenants: ['amisa'],
    implementation: '@/components/school-benchmarks/director/BenchmarkAnswerCard',
    example: { persona: 'amisa_director', flowKey: 'director_benchmark' },
    schema: z.object({}),
  },
  {
    type: 'amisa.boundary_card',
    version: 1,
    title: 'Boundary card',
    description: 'What the association can and cannot see, side by side.',
    whyNotCatalog: 'Kept custom: the side-by-side can-see and cannot-see columns are the boundary moment of the pitch; a single status table would change the layout.',
    tenants: ['amisa'],
    implementation: '@/components/school-benchmarks/director/BoundaryCard',
    example: { persona: 'amisa_director', flowKey: 'director_boundary' },
    schema: z.object({}),
  },
  {
    type: 'amisa.data_quality_sweep_card',
    version: 1,
    title: 'Data quality sweep card',
    description: 'The sweep, offered rather than applied.',
    whyNotCatalog: 'Kept custom: a checkbox per finding writes the sweep selection and recounts live, and the card locks once the sweep is applied.',
    tenants: ['amisa'],
    implementation: '@/components/school-benchmarks/director/DataQualitySweepCard',
    example: { persona: 'amisa_director', flowKey: 'director_quality' },
    schema: z.object({}),
  },
  {
    type: 'amisa.my_school_card',
    version: 1,
    title: 'My school card',
    description: 'Her own school\'s submission as AMISA received it: the salary figures she entered, staff count and increase, with no benchmark or peer group beside them while the window is open.',
    whyNotCatalog: 'Kept custom: every figure is read from her answers in the HR store, which change as she edits the assignment.',
    tenants: ['amisa'],
    implementation: '@/components/school-benchmarks/school-hr/HrCards#MySchoolCard',
    example: { persona: 'amisa_hr', flowKey: 'hr_submitted' },
    schema: z.object({}),
  },
  {
    type: 'amisa.new_request_card',
    version: 1,
    title: 'New request card',
    description: 'The survey her head of school wants to send the membership: its four questions and the button that sends it to AMISA for approval, or the sent receipt.',
    whyNotCatalog: 'Kept custom: its in-card button writes the request as sent to the HR store, and the card follows that state.',
    tenants: ['amisa'],
    implementation: '@/components/school-benchmarks/school-hr/HrCards#NewRequestCard',
    example: { persona: 'amisa_hr', flowKey: 'hr_request' },
    defaults: {variant: "draft"},
    variants: [
      { name: 'draft', description: 'Drawn with `variant: \'draft\'` (the default).' },
      { name: 'sent', description: 'Drawn with `variant: \'sent\'`.', when: {variant: "sent"} },
    ],
    schema: z.object({
      variant: z.enum(['draft', 'sent']).optional(),
    }),
  },
  {
    type: 'amisa.participation_card',
    version: 1,
    title: 'Participation card',
    description: 'Where participation stands, by office: four stat tiles with the days remaining in the warning colour, a progress bar per office, the data-boundary note and a labelled projection.',
    whyNotCatalog: 'Kept custom: shared blocks would turn the two office progress bars into a table, recolour the brand boundary note and drop the warning colour from the days-remaining figure.',
    tenants: ['amisa'],
    implementation: '@/components/school-benchmarks/director/ParticipationCard',
    example: { persona: 'amisa_director', flowKey: 'director_greeting' },
    schema: z.object({}),
  },
  {
    type: 'amisa.peer_comparison_card',
    version: 1,
    title: 'Peer comparison card',
    description: 'How one school compares with a privacy-safe peer group.',
    whyNotCatalog: 'Kept custom: the quartile band bars and the suppressed variant\'s empty \'no comparison shown\' state are the privacy demonstration, and shared blocks would draw neither as they are.',
    tenants: ['amisa'],
    implementation: '@/components/school-benchmarks/director/PeerComparisonCard',
    example: { persona: 'amisa_director', flowKey: 'director_peers' },
    defaults: {variant: "group"},
    variants: [
      { name: 'group', description: 'Drawn with `variant: \'group\'` (the default).' },
      { name: 'suppressed', description: 'Drawn with `variant: \'suppressed\'`.', when: {variant: "suppressed"} },
    ],
    schema: z.object({
      variant: z.enum(['group', 'suppressed']).optional(),
    }),
  },
  {
    type: 'amisa.reopen_assignment_card',
    version: 1,
    title: 'Reopen assignment card',
    description: 'A way back into the assignment, once she has closed it.',
    whyNotCatalog: 'Kept custom: its button opens the assignment overlay.',
    tenants: ['amisa'],
    implementation: '@/components/school-benchmarks/school-hr/ReopenAssignmentCard',
    example: { persona: 'amisa_hr', flowKey: 'hr_greeting' },
    schema: z.object({}),
  },
  {
    type: 'amisa.school_summary_card',
    version: 1,
    title: 'School summary card',
    description: 'The association summary, as a school will receive it.',
    whyNotCatalog: 'Kept custom: the draft variant\'s title and headline are edited in place and saved to the director store.',
    tenants: ['amisa'],
    implementation: '@/components/school-benchmarks/director/SchoolSummaryCard',
    example: { persona: 'amisa_director', flowKey: 'director_summary' },
    defaults: {variant: "draft"},
    variants: [
      { name: 'draft', description: 'Drawn with `variant: \'draft\'` (the default).' },
      { name: 'published', description: 'Drawn with `variant: \'published\'`.', when: {variant: "published"} },
    ],
    schema: z.object({
      variant: z.enum(['draft', 'published']).optional(),
    }),
  },
  {
    type: 'amisa.sweep_result_card',
    version: 1,
    title: 'Sweep result card',
    description: 'The receipt: what the sweep actually did, once he decided.',
    whyNotCatalog: 'Kept custom: it reports the sweep selection read live from the director store.',
    tenants: ['amisa'],
    implementation: '@/components/school-benchmarks/director/SweepResultCard',
    example: { persona: 'amisa_director', flowKey: 'director_quality_applied' },
    schema: z.object({}),
  },
]);
