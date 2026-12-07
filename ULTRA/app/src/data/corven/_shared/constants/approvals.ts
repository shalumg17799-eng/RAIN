/**
 * Corven figures: The approval chain Elena walks, its reviewers and timeline, and the rollout after launch.
 * Imported through `../constants`, never directly. Illustrative, like every figure here.
 */

import { PC9_GENERATION, PC9_VARIANTS, pc9Totals } from './rollout';
import { COURSE_REQUESTS, INSTRUCTIONAL_DESIGNER } from './requests';

// ─── Beats 5 to 8: Elena's review and the approval chain ──────────────────
/**
 * The chain every generated course walks before anyone is assigned it. Round 0
 * is the author's own review: Elena, who generated it on Priya's request.
 * Rounds 1 to 3 are the people who sign after her. Only the author has a
 * persona; the three reviewers are seen only through the approval table.
 *
 * PARALLEL, NOT A QUEUE. `round` is the chain's audit ordinal, not a position
 * in a line. Design review and the engineering SME both start the moment a
 * course is submitted and work at the same time; only the final signature
 * waits for them. The matrix in `ApprovalTableCard` is grouped that way, and
 * `APPROVERS` below carries the grouping.
 *
 * FICTIONAL, like every other name in this tenant.
 */
export const APPROVAL_CHAIN = [
  { round: 0, name: INSTRUCTIONAL_DESIGNER.name, role: INSTRUCTIONAL_DESIGNER.role, step: 'Author self-review' },
  { round: 1, name: 'Serena Okafor', role: 'Senior Instructional Designer', step: 'Instructional design review' },
  { round: 2, name: 'Victor Lindqvist', role: 'Pressure-Pumping Engineering SME', step: 'Technical accuracy review' },
  { round: 3, name: 'Margaret Boone', role: 'Director of Learning and Workforce Development', step: 'Final sign-off' },
] as const;

export type ApprovalRound = (typeof APPROVAL_CHAIN)[number];

export function approverOfRound(round: number): ApprovalRound {
  return APPROVAL_CHAIN.find((a) => a.round === round) ?? APPROVAL_CHAIN[0];
}

/** Priya's boss, named in prose as the last signature. */
export const DIRECTOR = APPROVAL_CHAIN[3];

/**
 * The approval matrix's columns: the three people who sign after the author.
 *
 * SHAPE BORROWED, CONTENT OURS. The matrix follows the Maryland comptroller
 * approval board: pieces down the side, approvers across the top, grouped
 * into the reviewers who work at the same time and the one who signs last.
 * Nothing is shared with that tenant but the shape.
 *
 * `round` joins each column back to `APPROVAL_CHAIN`, so a name or a role can
 * only be changed in one place. `otherQueue` is what that person already has
 * waiting from elsewhere in Corven Learning, before any of these courses. The
 * header's "N in queue" adds the rows of this table that are still open, so it
 * falls as courses clear (see `approverQueueDepth`).
 */
export const APPROVERS = [
  { id: 'design', round: 1, group: 'parallel', initials: 'SO', otherQueue: 4 },
  { id: 'sme', round: 2, group: 'parallel', initials: 'VL', otherQueue: 2 },
  { id: 'final', round: 3, group: 'final', initials: 'MB', otherQueue: 5 },
] as const;

export type ApproverId = (typeof APPROVERS)[number]['id'];
export type ApproverGroupId = (typeof APPROVERS)[number]['group'];

/**
 * The two column groups over the matrix. Design and the SME review at the same
 * time; the Director signs once both are clear. This is the one structural
 * change the rework made to the story, and the timings below are unchanged by it
 * because the SME's review always ran long enough to cover both design rounds.
 */
export const APPROVER_GROUPS = [
  { id: 'parallel', label: 'Parallel', note: 'Both start the moment a course is submitted.' },
  { id: 'final', label: 'Final sign-off', note: 'Signs once the parallel reviews are clear.' },
] as const;

/** A column, with its name and role resolved from the chain. */
export function approverColumn(id: ApproverId) {
  const col = APPROVERS.find((a) => a.id === id)!;
  return { ...approverOfRound(col.round), ...col };
}

export function approverColumns() {
  return APPROVERS.map((a) => approverColumn(a.id));
}

/**
 * Why each approver is, or is not, on a given piece. These are the words
 * behind every cell of the matrix, including the em-dashes: a reviewer being
 * absent from a row is a decision, and the table has to be able to say what it
 * was.
 */
export const APPROVER_REASONS: Record<ApproverId, { required: string; notRequired: string }> = {
  design: {
    required: 'Authored lessons or an assessment a learner is paced through',
    notRequired: 'No authored lessons or assessment in this piece',
  },
  sme: {
    required: 'States a pressure-pumping procedure someone performs on the unit',
    notRequired: 'States no pressure-pumping procedure',
  },
  final: {
    required: 'Every course carries one named final signature',
    notRequired: 'Nothing publishes without a final signature',
  },
};

/**
 * Which approvers each generated course requires, and the n of each `n/m` in
 * the matrix's STATUS column. Keyed by variant id.
 *
 * THE RULE, STATED ONCE. Design review is on anything authored as instruction.
 * The pressure-pumping SME is on anything that tells a person what to do to a
 * pressure-pumping unit, which is why the Crew Supervisor guide, a coaching
 * aid about watching somebody else, does not go to him. The Director is on
 * everything.
 */
export const COURSE_REVIEWS: Record<
  string,
  { requires: ReadonlyArray<ApproverId>; why?: Partial<Record<ApproverId, string>> }
> = {
  // PC-9 lockout/tagout
  tech: {
    requires: ['design', 'sme', 'final'],
    why: {
      design: 'Six paced lessons and a 3-question knowledge check',
      sme: 'States the 8-step PC-9 lockout the technician performs on their own unit',
    },
  },
  supervisor: {
    requires: ['design', 'final'],
    why: {
      design: 'A one-page toolbox talk and a 7-minute micro-course',
      sme: 'The guide coaches verification. The PC-9 procedure it points at is reviewed on the technician course',
    },
  },
  maintenance: {
    requires: ['design', 'sme', 'final'],
    why: {
      design: 'Paced lessons on fault codes and lockout for maintenance access',
      sme: 'States PC-9 fault codes and the lockout for maintenance access',
    },
  },
};

/** The m of a row's `n/m`: how many signatures that course needs. */
export function approvalsRequired(courseId: string): number {
  return COURSE_REVIEWS[courseId]?.requires.length ?? 0;
}

export function requiresApprover(courseId: string, approverId: ApproverId): boolean {
  return COURSE_REVIEWS[courseId]?.requires.includes(approverId) ?? false;
}

/** The sentence behind one cell, required or not. */
export function reviewReason(courseId: string, approverId: ApproverId): string {
  const rule = COURSE_REVIEWS[courseId];
  const required = requiresApprover(courseId, approverId);
  return rule?.why?.[approverId] ?? APPROVER_REASONS[approverId][required ? 'required' : 'notRequired'];
}

/**
 * The "N in queue" under a column head: what that person already had waiting,
 * plus the rows of this table still open for them. It drops as courses clear,
 * which is the whole reason it is computed rather than written down.
 */
export function approverQueueDepth(approverId: ApproverId, openCourseIds: ReadonlyArray<string>): number {
  const base = APPROVERS.find((a) => a.id === approverId)?.otherQueue ?? 0;
  return base + openCourseIds.filter((id) => requiresApprover(id, approverId)).length;
}

/**
 * The morning, to the minute. Priya's request to the last signature is
 * APPROVAL_ELAPSED, the number the beat exists to land, against the
 * PC9_GENERATION.legacyWeeks a Storyline build would have taken.
 *
 * Publication stays at 8:52 AM because Marcus's afternoon is pinned to it:
 * the SCORM import, his notification and his LMS record all read that clock.
 */
export const APPROVAL_TIMELINE = {
  messagedSupervisors: '7:05 AM',
  requested: COURSE_REQUESTS.pc9.sentAt,
  generated: '7:12 AM',
  reviewed: '7:20 AM',
  submitted: '7:26 AM',
  round1ChangeRequested: '7:41 AM',
  changeApplied: '7:48 AM',
  round1Cleared: '7:55 AM',
  round2Cleared: '8:19 AM',
  round3Cleared: '8:44 AM',
  published: '8:52 AM',
  tracked: '11:40 AM',
  /** The approval SLA the table's Due column counts against. */
  due: 'Today, 9:00 AM',
} as const;

/** Minutes from one same-morning clock time ("7:08 AM") to another. */
export function minutesBetween(from: string, to: string): number {
  const toMinutes = (t: string) => {
    const [, h, m, ap] = /^(\d{1,2}):(\d{2}) ([AP]M)$/.exec(t)!;
    return ((Number(h) % 12) + (ap === 'PM' ? 12 : 0)) * 60 + Number(m);
  };
  return toMinutes(to) - toMinutes(from);
}

/** "1 hour 36 minutes", from the timeline rather than typed beside it. */
export function elapsedLabel(from: string, to: string): string {
  const total = minutesBetween(from, to);
  const h = Math.floor(total / 60);
  const m = total % 60;
  const part = (n: number, unit: string) => `${n} ${unit}${n === 1 ? '' : 's'}`;
  return [h ? part(h, 'hour') : '', m ? part(m, 'minute') : ''].filter(Boolean).join(' ');
}

/**
 * The comparison the approval beat exists to land, in the matrix's own chrome
 * rather than only in prose: the clock starts when Priya sends the request
 * and stops when the last signature lands, against what the same work used to
 * take. Both ends are the timeline's own values, so the board, the request
 * card and the chat turns cannot quote different numbers.
 */
export const APPROVAL_PROJECTION = {
  clockStarted: APPROVAL_TIMELINE.requested,
  allClear: APPROVAL_TIMELINE.round3Cleared,
  typical: PC9_GENERATION.legacyWeeks,
} as const;

export const APPROVAL_ELAPSED = elapsedLabel(APPROVAL_PROJECTION.clockStarted, APPROVAL_PROJECTION.allClear);

/** The one change round 1 asked for, and what Elena did about it. */
export const ROUND_1_CHANGE = {
  courseId: 'supervisor',
  comment:
    'The coaching guide tells supervisors to ‘verify the lockout’. Say which steps they watch, or two supervisors will verify two different things.',
  applied:
    'Step 3 of the guide now reads “watch the technician run steps 4 and 5 — bleed the accumulator, read 0 psi on PG-3, then isolate control power — and sign off only after a clean try-out.”',
} as const;

/** One approval row per generated course. `audience` comes from the variant. */
export const PC9_COURSE_IDS = ['tech', 'supervisor', 'maintenance'] as const;

export function pc9CourseTitle(variantId: string): string {
  const v = PC9_VARIANTS.find((x) => x.id === variantId);
  return `PC-9 Lockout/Tagout — ${v?.role ?? variantId}`;
}

// ─── Beat 9: the rollout after launch ─────────────────────────────────────
/**
 * Where the 289 assignments stand at APPROVAL_TIMELINE.tracked. Groups must
 * sum to the assignment total, and started/completed can never exceed the
 * assignments in their own group (asserted in corvenData.test.ts).
 */
export const ROLLOUT_GROUPS = [
  { id: 'wave1', label: 'Wave 1 · Permian and Bakken', role: 'Field Service Technician', assigned: 115, started: 71, completed: 44, due: 'June 22' },
  { id: 'wave2', label: 'Wave 2 · the other four regions', role: 'Field Service Technician', assigned: 99, started: 33, completed: 18, due: 'June 29' },
  { id: 'other_roles', label: 'Supervisors and maintenance', role: 'Crew Supervisor · Maintenance Technician', assigned: 75, started: 22, completed: 12, due: 'June 29' },
] as const;

export function rolloutTotals() {
  const assigned = ROLLOUT_GROUPS.reduce((s, g) => s + g.assigned, 0);
  const started = ROLLOUT_GROUPS.reduce((s, g) => s + g.started, 0);
  const completed = ROLLOUT_GROUPS.reduce((s, g) => s + g.completed, 0);
  return { assigned, started, completed, notStarted: assigned - started };
}

/** PC-9 coverage once `n` of the gap have completed. Same formula as the card. */
export function coverageWithCompleted(n: number): number {
  const { techs, trained } = pc9Totals();
  return Math.round(((trained + n) / techs) * 100);
}

/** Technician completions so far: the two waves, not the other roles. */
export function techniciansCompleted(): number {
  return ROLLOUT_GROUPS.filter((g) => g.id.startsWith('wave')).reduce((s, g) => s + g.completed, 0);
}

/** Wave 1 technicians who have not opened it yet, and the crews they sit in. */
export const WAVE_1_NOT_STARTED = { technicians: 44, crews: 11 } as const;
