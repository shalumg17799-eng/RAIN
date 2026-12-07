/**
 * Corven answers drawn with shared blocks, and the pieces both Priya's and
 * Elena's conversations use: the training request, its one-line strip, and
 * the approval board.
 *
 * Every figure is read from `data/corven`, so the chat text, these blocks and
 * the custom cards that remain (the course, the knowledge check, the LMS
 * record and the live SOP comparison) cannot disagree.
 *
 * Each answer is a snapshot of the moment its message was posted: the request
 * and the board take the stage as a prop, so scrolling back reads as a
 * history rather than every earlier card repainting to the latest state.
 */
import { spec } from '@core/catalog/bespoke';
import type { ContractSpec } from '@core/contract/spec';
import {
  APPROVAL_CHAIN,
  APPROVAL_ELAPSED,
  APPROVAL_PROJECTION,
  APPROVAL_TIMELINE,
  COURSE_REQUESTS,
  DEMO_TODAY_DATE,
  INSTRUCTIONAL_DESIGNER,
  PC9_SOURCE_DOCS,
  PC9_VARIANTS,
  pc9AssignmentTotal,
  REQUEST_STEPS,
  ROUND_1_CHANGE,
  approverColumns,
  type RequestStatus,
} from '@/data/corven/_shared/constants';
import { buildRows, type CellStatus } from '@/data/corven/_shared/approvalMatrix';

// ─── Small builders ──────────────────────────────────────────────────────

export type Tone = 'good' | 'warning' | 'critical' | 'info' | 'neutral';

/** A muted line of small text. */
export const muted = (text: string): ContractSpec => spec('text', { text, tone: 'muted', size: 'sm' });

/**
 * How fresh the answer's figures are. The sources themselves are the chips the
 * conversation draws under every answer, so they are not repeated here.
 */
export const asOf = (when: string): ContractSpec =>
  muted(when.startsWith('Today, ') ? `As of today, ${when.slice('Today, '.length)}` : when === 'Just now' ? 'Updated just now' : when);

/** A titled answer: an eyebrow, a title and its blocks, top to bottom. */
export const card = (eyebrow: string, title: string, children: ContractSpec[]): ContractSpec =>
  spec('stack', { eyebrow, title, gap: 'sm', children });

export const grid = (children: ContractSpec[], columns: 1 | 2 | 3 | 4 = 3): ContractSpec => spec('grid', { columns, gap: 'sm', children });

export const stat = (label: string, value: string, more: { caption?: string; icon?: string } = {}): ContractSpec =>
  spec('stat', { label, value, ...more });

export const callout = (title: string, body: string, status: Tone = 'info'): ContractSpec => spec('callout', { title, body, status });

/**
 * A data table. `stack` keeps it readable on a phone. The caption is for
 * screen readers; `titled` also shows it as a heading above the table.
 */
export const table = (
  caption: string,
  columns: Array<Record<string, unknown>>,
  rows: Array<Record<string, string | number | null>>,
  { titled = false, ...more }: { highlightRows?: number[]; titled?: boolean } = {},
): ContractSpec => {
  const t = spec('data_table', { caption, columns, rows, stack: true, ...more });
  return titled ? spec('stack', { title: caption, gap: 'sm', children: [t] }) : t;
};

/** "June 15, 2026 at 7:08 AM", the receipt line under an action. */
export const receipt = (who: string, action: string, at: string): ContractSpec => muted(`${action} by ${who} · ${DEMO_TODAY_DATE} at ${at}`);

// ─── The training request ────────────────────────────────────────────────

const REQ = COURSE_REQUESTS.pc9;

/** When the request reached each status, from the one morning timeline. */
const STATUS_AT: Record<RequestStatus, string> = {
  received: APPROVAL_TIMELINE.requested,
  development: APPROVAL_TIMELINE.generated,
  review: APPROVAL_TIMELINE.submitted,
  revisions: APPROVAL_TIMELINE.round1ChangeRequested,
  approved: APPROVAL_TIMELINE.round3Cleared,
  published: APPROVAL_TIMELINE.published,
};

/** Whose side the request is seen from: Elena who works it, or Priya who sent it. */
export type RequestView = 'author' | 'requester';

function requestLabel(status: RequestStatus, view: RequestView): string {
  if (status === 'revisions') return 'Revisions requested';
  if (status === 'approved') return view === 'author' ? 'Approved · returned to Priya' : 'Approved · ready to publish';
  return REQUEST_STEPS.find((s) => s.id === status)?.label ?? status;
}

function requestTone(status: RequestStatus): Tone {
  if (status === 'revisions') return 'warning';
  return status === 'approved' || status === 'published' ? 'good' : 'info';
}

/** The five steps in words, with the ones behind it ticked. */
function requestSteps(status: RequestStatus): string {
  const current = REQUEST_STEPS.findIndex((s) => s.id === (status === 'revisions' ? 'review' : status));
  const closed = status === 'approved' || status === 'published';
  return REQUEST_STEPS.map((s, i) =>
    i < current || (i === current && closed) ? `✓ ${s.label}` : i === current ? `● ${s.label}` : s.label,
  ).join('  ·  ');
}

/** The one-line strip that follows Elena's turns between opening and closing. */
export function requestStrip(status: RequestStatus, view: RequestView = 'author'): ContractSpec {
  return callout(
    `Training request ${REQ.id} · ${requestLabel(status, view)}`,
    `${REQ.subject} · ${STATUS_AT[status]} · ${requestSteps(status)}`,
    requestTone(status),
  );
}

/** The request in full, as Elena receives it or Priya tracks it. */
export function trainingRequest(status: RequestStatus, view: RequestView = 'author'): ContractSpec {
  const closed = status === 'approved' || status === 'published';
  const revised = PC9_VARIANTS.find((v) => v.id === ROUND_1_CHANGE.courseId);
  const finalSigner = APPROVAL_CHAIN[APPROVAL_CHAIN.length - 1];
  const eyebrow =
    view === 'author'
      ? `Training request ${REQ.id} · from Priya Raman, Learning Administrator`
      : `Training request ${REQ.id} · sent to ${INSTRUCTIONAL_DESIGNER.name}, ${INSTRUCTIONAL_DESIGNER.role}`;

  const facts = closed
    ? [
        stat('Request to approval', `${REQ.sentAt} → ${APPROVAL_TIMELINE.round3Cleared}`, { icon: 'timer' }),
        stat('Turnaround', APPROVAL_ELAPSED, { icon: 'check-circle' }),
        stat('Revisions', '1', { caption: `on the ${revised?.role ?? 'course'} guide`, icon: 'file-edit' }),
      ]
    : [
        stat('Who', `${pc9AssignmentTotal()} people`, { caption: `in ${PC9_VARIANTS.length} roles`, icon: 'users' }),
        stat('Attached', `${PC9_SOURCE_DOCS.length} documents`, { caption: 'from the Corven SOP library', icon: 'file-text' }),
        stat('Needed by', '9:00 AM today', { caption: 'so wave 1 can be due June 22', icon: 'calendar-clock' }),
      ];

  return card(eyebrow, REQ.subject, [
    callout(requestLabel(status, view), requestSteps(status), requestTone(status)),
    grid(facts),
    muted(`Roles: ${PC9_VARIANTS.map((v) => `${v.role} (${v.audience})`).join(' · ')}`),
    ...(closed ? [] : [muted(`Why: ${REQ.why}`)]),
    closed ? receipt(finalSigner.name, 'Final sign-off', APPROVAL_TIMELINE.round3Cleared) : receipt('Priya Raman', 'Sent', REQ.sentAt),
    asOf(`Today, ${STATUS_AT[status]}`),
  ]);
}

// ─── The approval board ──────────────────────────────────────────────────

/** The stages the board is drawn at: Elena's three approval turns and Priya's check. */
export type BoardStage = 'submitted' | 'changes' | 'approved';

const CELL_WORDS: Record<CellStatus['state'], { label: string; tone: Tone }> = {
  approved: { label: 'Approved', tone: 'good' },
  inReview: { label: 'In review', tone: 'info' },
  changes: { label: 'Changes requested', tone: 'warning' },
  notSubmitted: { label: 'Not submitted', tone: 'neutral' },
  notRequired: { label: 'Not required', tone: 'neutral' },
};

/** Who approves what, and where each generated course stands, at one stage of the morning. */
export function approvalBoard(stage: BoardStage): ContractSpec {
  const columns = approverColumns();
  const rows = buildRows(stage, columns);
  const approved = rows.filter((r) => r.complete).length;
  const atRisk = rows.filter((r) => r.atRisk).length;
  const allClear = approved === rows.length;
  const parallel = columns.filter((c) => c.group === 'parallel');
  const final = columns.find((c) => c.group === 'final');
  const when =
    stage === 'submitted'
      ? APPROVAL_TIMELINE.submitted
      : stage === 'changes'
        ? APPROVAL_TIMELINE.round1ChangeRequested
        : APPROVAL_TIMELINE.round3Cleared;

  const tableRows = rows.map((r) => {
    const cells: Record<string, string | number | null> = {};
    for (const c of columns) {
      const cell = r.cells[c.id];
      if (!cell) continue;
      const words = CELL_WORDS[cell.state];
      cells[c.id] = words.label;
      cells[`${c.id}Tone`] = words.tone;
      cells[`${c.id}When`] = cell.at ?? (cell.since ? `since ${cell.since}` : '');
    }
    return {
      course: r.role,
      meta: `${r.audience} people · ${r.format}`,
      ...cells,
      signed: `${r.collected} of ${r.required}`,
      signedTone: r.complete ? 'good' : r.atRisk ? 'warning' : 'info',
    };
  });

  const change = rows.find((r) => r.cells.design?.comment);
  const changeNote =
    stage === 'changes' && change
      ? [callout(`${columns[0].name} sent the ${change.role} guide back`, ROUND_1_CHANGE.comment, 'warning')]
      : stage === 'approved' && change
        ? [callout(`One revision, on the ${change.role} guide`, change.cells.design?.resolution ?? '', 'good')]
        : [];

  return card('Approve · approval board · PC-9 package', 'Who approves what, and where each course stands', [
    grid(
      [
        stat('Courses', String(rows.length), { icon: 'layers' }),
        stat('Approved', String(approved), { icon: 'check-circle' }),
        stat('In review', String(rows.length - approved - atRisk), { icon: 'clock' }),
        stat('At risk', String(atRisk), { icon: 'alert-triangle' }),
      ],
      4,
    ),
    allClear
      ? callout(
          `All clear, today ${APPROVAL_PROJECTION.allClear}`,
          `${APPROVAL_ELAPSED} from the request at ${APPROVAL_PROJECTION.clockStarted}, against a typical ${APPROVAL_PROJECTION.typical}.`,
          'good',
        )
      : callout(
          `Projected all clear: today ${APPROVAL_PROJECTION.allClear}`,
          `Clock started ${APPROVAL_PROJECTION.clockStarted}, against a typical ${APPROVAL_PROJECTION.typical} (illustrative).`,
          'info',
        ),
    table(
      'Generated courses down the side, approvers across the top',
      [
        { key: 'course', label: 'Course', subKey: 'meta' },
        ...columns.map((c) => ({ key: c.id, label: c.name, kind: 'status', toneKey: `${c.id}Tone`, subKey: `${c.id}When` })),
        { key: 'signed', label: 'Signatures', kind: 'status', toneKey: 'signedTone' },
      ],
      tableRows,
      { highlightRows: rows.flatMap((r, i) => (r.atRisk ? [i] : [])) },
    ),
    ...changeNote,
    muted(
      `${APPROVAL_CHAIN[0].name} is the author and reviewed her own work at ${APPROVAL_TIMELINE.reviewed}. ${parallel.map((c) => `${c.name} (${c.role})`).join(' and ')} review at the same time; ${final?.name} (${final?.role}) signs last.`,
    ),
    asOf(`Today, ${when}`),
  ]);
}
