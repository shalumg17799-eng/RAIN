import {
  APPROVAL_CHAIN,
  APPROVAL_TIMELINE,
  approvalsRequired,
  approverColumns,
  PC9_COURSE_IDS,
  PC9_VARIANTS,
  pc9CourseTitle,
  requiresApprover,
  ROUND_1_CHANGE,
  type ApproverId,
} from '@/data/corven/_shared/constants';

/**
 * The rows of the approval board, derived from the stage the chain is at.
 *
 * SEPARATE FROM THE CARD because this, not the markup, is what the demo can
 * get wrong: a cell approved before the minute it happened, a row counting a
 * signature it never needed, a course quietly clearing while nobody is
 * looking. `corvenFlows.test.ts` walks every stage against it.
 *
 * It is also the only place that knows the morning ran in parallel. The
 * designer and the engineering SME both start when a course is submitted, so
 * the SME is still in review on the turn the designer sends one course back.
 * Who each course needs is a rule in `COURSE_REVIEWS`, not a fact here.
 */

/** Cell states, in the order the card's legend lists them. */
export const CELL_STATES = ['approved', 'inReview', 'changes', 'notRequired', 'notSubmitted'] as const;

export type CellStateId = (typeof CELL_STATES)[number];

/** One approver's state on one course: when it cleared, or since when it is waiting. */
export interface CellStatus {
  state: CellStateId;
  /** In review since this clock time. */
  since?: string;
  /** Approved, or sent back, at this clock time. */
  at?: string;
  /** The reviewer's comment, when they asked for a change. */
  comment?: string;
  /** What was done about the comment. */
  resolution?: string;
}

/** A column of the matrix: an approver, with name and role resolved from the chain. */
export type ApproverColumn = ReturnType<typeof approverColumns>[number];

/** One cell of the matrix: a state and the approver it belongs to. */
export interface MatrixCell extends CellStatus {
  approver: ApproverColumn;
}

/** One course as a row of the matrix. */
export interface MatrixRow {
  id: string;
  courseId: string;
  title: string;
  role: string;
  audience: number;
  format: string;
  due: string;
  /** Keyed by approver id; one per column the rows were built for. */
  cells: Partial<Record<ApproverId, MatrixCell>>;
  collected: number;
  required: number;
  atRisk: boolean;
  complete: boolean;
  /** Still waiting on a signature, so still counted in a reviewer's queue. */
  open: boolean;
}

/**
 * One approver's state on one course, at one stage of the morning. `stage` is
 * an `ApprovalStage`; any stage after `changes` reads as the completed chain.
 */
export function cellState({ courseId, approverId, stage }: { courseId: string; approverId: ApproverId; stage: string }): CellStatus {
  if (!requiresApprover(courseId, approverId)) return { state: 'notRequired' };

  const t = APPROVAL_TIMELINE;
  const changed = courseId === ROUND_1_CHANGE.courseId;

  if (stage === 'draft') return { state: 'notSubmitted' };
  if (stage === 'submitted') return { state: 'inReview', since: t.submitted };

  if (stage === 'changes') {
    // The SME is working alongside the designer and clears later, at 8:19.
    if (approverId !== 'design') return { state: 'inReview', since: t.submitted };
    // The designer worked the three together: two cleared, one came back.
    return changed
      ? { state: 'changes', at: t.round1ChangeRequested, comment: ROUND_1_CHANGE.comment }
      : { state: 'approved', at: t.round1ChangeRequested };
  }

  // approved, published and tracking all show the completed chain.
  if (approverId === 'design') {
    return changed
      ? {
          state: 'approved',
          at: t.round1Cleared,
          comment: ROUND_1_CHANGE.comment,
          resolution: `Applied ${t.changeApplied} by ${APPROVAL_CHAIN[0].name}. ${ROUND_1_CHANGE.applied}`,
        }
      : { state: 'approved', at: t.round1ChangeRequested };
  }
  if (approverId === 'sme') return { state: 'approved', at: t.round2Cleared };
  return { state: 'approved', at: t.round3Cleared };
}

/** Every row of the matrix, for the stage the table is at. */
export function buildRows(stage: string, columns: ReadonlyArray<ApproverColumn> = approverColumns()): MatrixRow[] {
  const row = (courseId: string): MatrixRow => {
    const variant = PC9_VARIANTS.find((v) => v.id === courseId);
    const list: MatrixCell[] = columns.map((c) => ({ ...cellState({ courseId, approverId: c.id, stage }), approver: c }));
    const cells: Partial<Record<ApproverId, MatrixCell>> = Object.fromEntries(list.map((c) => [c.approver.id, c]));
    const collected = list.filter((c) => c.state === 'approved').length;
    const required = approvalsRequired(courseId);
    const atRisk = list.some((c) => c.state === 'changes');
    const complete = collected === required;

    return {
      id: courseId,
      courseId,
      title: pc9CourseTitle(courseId),
      role: variant?.role ?? '',
      audience: variant?.audience ?? 0,
      format: variant?.format ?? '',
      due: APPROVAL_TIMELINE.due,
      cells,
      collected,
      required,
      atRisk,
      complete,
      /** Still waiting on a signature, so still counted in a reviewer's queue. */
      open: !complete,
    };
  };

  return PC9_COURSE_IDS.map(row);
}
