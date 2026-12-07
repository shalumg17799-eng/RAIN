/**
 * Corven Energy: a person's training as a list of items, and how each one can
 * reach them.
 *
 * This is the data behind Marcus's My Training dashboard, the phone list and
 * the Corven Learning mock. All three read the same items through
 * `marcusTraining(progress)`, so a row cannot say "overdue" on one surface and
 * "cleared" on another.
 *
 * ILLUSTRATIVE, like everything else in this tenant. The demo clock is pinned
 * in `constants.ts`, and every "days left" here is computed from it.
 *
 * The reconciliations (asserted in corvenData.test.ts):
 *   4 outstanding = PC-9 module + cert renewal + the 2 overdue courses
 *   68 minutes to clear = 12 + 20 + 36 (the superseded 48 is not time he owes)
 *   188 untailored = 48 + 20 + 120
 *   9 items in the window = 5 completed + 4 outstanding
 *   after the golden path: 7 of 9 completed, 1 overdue
 */
import {
  APPROVAL_TIMELINE,
  CERT,
  CERT_RENEWAL,
  DEMO_TODAY,
  DEMO_TODAY_DATE,
  KNOWLEDGE_CHECK,
  MARCUS,
  MARCUS_CERT_EXPIRES_ISO,
  MARCUS_OVERDUE,
  MODULE_DUE,
  MODULE_MINUTES,
  MODULE_SKIPPED,
  PC9_VARIANTS,
  SOP,
  SOP_CHANGE,
  VENDOR_COURSE_MINUTES,
  daysFromToday,
} from './constants';

export type DeliveryChannel = 'conversation' | 'course-player' | 'phone' | 'lms-scorm';

/** Short labels for the delivery badges, in the order they are shown. */
export const CHANNEL_LABELS: Record<DeliveryChannel, string> = {
  conversation: 'Here',
  'course-player': 'Full course',
  phone: 'Phone',
  'lms-scorm': 'LMS',
};

export type TrainingStatus = 'not-started' | 'in-progress' | 'completed' | 'overdue' | 'superseded' | 'scheduled';

export interface TrainingItem {
  id: string;
  title: string;
  /** One line under the title: what kind of thing it is. */
  type: string;
  minutes: number;
  status: TrainingStatus;
  /** ISO date, relative to DEMO_TODAY. For the renewal this is the cert expiry. */
  due?: string;
  dueLabel?: string;
  completedOn?: string;
  completedLabel?: string;
  /** The "why this is critical" line. */
  why: string;
  channels: DeliveryChannel[];
  recommended: DeliveryChannel;
  /** Built by the platform, or pre-existing in the LMS. */
  generated: boolean;
  /** Extra line shown once the item is completed. */
  outcome?: string;
  /**
   * Assigned today. The dashboard tags these "New" and shows `origin`, so a
   * learner can tell what has just landed from what has been sitting there —
   * the review's note was that the PC-9 module looked like the other three.
   */
  assignedToday?: boolean;
  /** Who published it and on what authority. Shown under a "New" row. */
  origin?: string;
}

export interface ScormPackage {
  id: string;
  title: string;
  file: string;
  standard: 'SCORM 1.2';
  version: '1.0' | '1.1';
  scos: 1;
  reports: Array<'cmi.core.lesson_status' | 'cmi.core.score.raw' | 'cmi.core.session_time'>;
  importedAt: string;
  replacedAt: string;
  enrolled: number;
  minutes: number;
}

/** What Marcus has done this session. Mirrors the fields of `techState`. */
export interface TrainingProgress {
  passed?: boolean;
  scheduled?: boolean;
  started?: boolean;
}

export const TRAINING_IDS = {
  pc9: 'pc9-lockout',
  renewal: 'hp-renewal',
  hand: 'hand-finger',
  vendor: 'pc9-vendor-intro',
} as const;

/** The four outstanding items, in the order the platform recommends. */
export const MARCUS_REQUIRED: readonly TrainingItem[] = [
  {
    id: TRAINING_IDS.pc9,
    title: `PC-9 Lockout/Tagout on ${MARCUS.unit}`,
    type: 'Built for your unit',
    minutes: MODULE_MINUTES,
    status: 'not-started',
    due: MODULE_DUE.iso,
    dueLabel: MODULE_DUE.label,
    why: `You run ${MARCUS.unit} and you are not rated on its control system. Your ${MARCUS.nearMissDate} near-miss was the step this covers.`,
    channels: ['conversation', 'course-player', 'phone', 'lms-scorm'],
    recommended: 'conversation',
    generated: true,
    assignedToday: true,
    origin: 'Published by Learning and Workforce Development this morning, after approval.',
  },
  {
    id: TRAINING_IDS.renewal,
    title: `${CERT.name} renewal`,
    type: 'Certification of record',
    minutes: CERT_RENEWAL.tailoredMinutes,
    status: 'not-started',
    due: MARCUS_CERT_EXPIRES_ISO,
    dueLabel: MARCUS.certExpires,
    why: `After ${MARCUS.certExpires} you cannot be assigned to high-pressure jobs.`,
    channels: ['conversation', 'lms-scorm'],
    recommended: 'lms-scorm',
    generated: true,
  },
  {
    id: TRAINING_IDS.hand,
    title: MARCUS_OVERDUE[1].title,
    type: 'Catalog course',
    minutes: MARCUS_OVERDUE[1].minutes,
    status: 'overdue',
    due: MARCUS_OVERDUE[1].due,
    dueLabel: MARCUS_OVERDUE[1].dueSince,
    why: 'Annual requirement for every field role.',
    channels: ['lms-scorm'],
    recommended: 'lms-scorm',
    generated: false,
  },
  {
    id: TRAINING_IDS.vendor,
    title: MARCUS_OVERDUE[0].title,
    type: 'Vendor course',
    minutes: VENDOR_COURSE_MINUTES,
    status: 'superseded',
    due: MARCUS_OVERDUE[0].due,
    dueLabel: MARCUS_OVERDUE[0].dueSince,
    why: 'Replaced by your new PC-9 module. It clears when you pass that.',
    channels: ['lms-scorm'],
    recommended: 'lms-scorm',
    generated: false,
  },
];

/**
 * What he completed in the 12 months before the demo date. The first entry is
 * the one the module skips (see MODULE_SKIPPED), which is why it is here.
 */
export const MARCUS_COMPLETED: readonly TrainingItem[] = [
  { id: 'done-stop-work', title: 'Stop Work Authority', minutes: 15, completedOn: '2026-03-10', completedLabel: 'March 10, 2026' },
  { id: 'done-driving', title: 'Defensive Driving, light vehicles', minutes: 45, completedOn: '2026-01-22', completedLabel: 'January 22, 2026' },
  { id: 'done-h2s', title: 'H2S Awareness, annual refresher', minutes: 30, completedOn: '2025-11-06', completedLabel: 'November 6, 2025' },
  { id: 'done-loto', title: 'General Lockout/Tagout Principles', minutes: MODULE_SKIPPED[0].minutes, completedOn: '2025-09-18', completedLabel: 'September 18, 2025' },
  { id: 'done-fire', title: 'Fire Extinguisher and Hot Work Basics', minutes: 25, completedOn: '2025-08-14', completedLabel: 'August 14, 2025' },
].map((c) => ({
  ...c,
  type: 'Catalog course',
  status: 'completed' as const,
  why: '',
  channels: ['lms-scorm' as const],
  recommended: 'lms-scorm' as const,
  generated: false,
}));

/** "Passed 3 of 3": the one place the pass line is built, so every surface agrees. */
export const PASSED_LABEL = `Passed ${KNOWLEDGE_CHECK.length} of ${KNOWLEDGE_CHECK.length}`;

/**
 * Marcus's list as it stands given what he has done. Passing the PC-9 module
 * completes it AND clears the vendor course it replaces, so both move.
 */
export function marcusTraining(progress: TrainingProgress = {}): { required: TrainingItem[]; completed: TrainingItem[] } {
  const { passed = false, scheduled = false, started = false } = progress;
  const required: TrainingItem[] = [];
  const completed: TrainingItem[] = [];

  for (const item of MARCUS_REQUIRED) {
    if (passed && item.id === TRAINING_IDS.pc9) {
      completed.push({
        ...item,
        status: 'completed',
        completedOn: DEMO_TODAY,
        completedLabel: 'Today',
        outcome: `${PASSED_LABEL}, pending field verification`,
      });
    } else if (passed && item.id === TRAINING_IDS.vendor) {
      completed.push({
        ...item,
        status: 'completed',
        completedOn: DEMO_TODAY,
        completedLabel: 'Today',
        outcome: 'Cleared, replaced by your PC-9 module',
      });
    } else if (item.id === TRAINING_IDS.pc9 && started) {
      required.push({ ...item, status: 'in-progress' });
    } else if (item.id === TRAINING_IDS.renewal && scheduled) {
      required.push({ ...item, status: 'scheduled' });
    } else {
      required.push(item);
    }
  }
  return { required, completed: [...completed, ...MARCUS_COMPLETED] };
}

/** The same list, soonest due date first: how an LMS sorts it. */
export function byDueDate(items: readonly TrainingItem[]): TrainingItem[] {
  return [...items].sort((a, b) => (a.due ?? '').localeCompare(b.due ?? ''));
}

/** True when the item's due date is behind the demo date and it is still open. */
export function isOverdue(item: TrainingItem): boolean {
  return item.status !== 'completed' && !!item.due && daysFromToday(item.due) < 0;
}

/** The dashboard's summary numbers, recomputed from the list every time. */
export function marcusSummary(progress: TrainingProgress = {}) {
  const { required, completed } = marcusTraining(progress);
  const overdue = required.filter(isOverdue);
  const dueThisWeek = required.filter((i) => i.due && daysFromToday(i.due) >= 0 && daysFromToday(i.due) <= 7);
  // The superseded course is not time he owes: passing the module clears it.
  const owed = required.filter((i) => i.status !== 'superseded');
  const total = required.length + completed.length;
  return {
    outstanding: required.length,
    overdue: overdue.length,
    oldestOverdueDays: overdue.length ? Math.max(...overdue.map((i) => -daysFromToday(i.due!))) : 0,
    dueThisWeek: dueThisWeek.length,
    certDaysLeft: daysFromToday(MARCUS_CERT_EXPIRES_ISO),
    minutesToClear: owed.reduce((s, i) => s + i.minutes, 0),
    completed: completed.length,
    total,
    completedPct: Math.round((completed.length / total) * 100),
  };
}

/** What the same three pieces of work would have cost without tailoring. */
export function untailoredMinutes(): number {
  return VENDOR_COURSE_MINUTES + MARCUS_OVERDUE[1].minutes + CERT_RENEWAL.standardMinutes;
}

// ─── The SCORM path ────────────────────────────────────────────────────────

const SLUG: Record<string, string> = { tech: 'tech', supervisor: 'supervisor', maintenance: 'maintenance' };

/**
 * One SCORM 1.2 package per PC-9 variant. Imported at 8:52 AM as version 1.0,
 * replaced by 1.1 at 9:17 AM when rev D regenerated lesson 3. Marcus's
 * afternoon is after both, so he only ever sees 1.1.
 */
export const SCORM_PACKAGES: readonly ScormPackage[] = PC9_VARIANTS.map((v) => ({
  id: v.id,
  title: v.id === 'tech' ? `PC-9 Lockout/Tagout, ${MARCUS.unit}` : `PC-9: ${v.role}`,
  file: `corven-pc9-lockout-${SLUG[v.id]}-1.1.zip`,
  standard: 'SCORM 1.2',
  version: '1.1',
  scos: 1,
  reports: ['cmi.core.lesson_status', 'cmi.core.score.raw', 'cmi.core.session_time'],
  importedAt: APPROVAL_TIMELINE.published,
  replacedAt: SOP_CHANGE.regeneratedAt,
  enrolled: v.audience,
  minutes: v.minutes,
}));

export function techPackage(): ScormPackage {
  return SCORM_PACKAGES.find((p) => p.id === 'tech')!;
}

/**
 * What the course writes to the LMS when he passes. `session_time` is in the
 * SCORM 1.2 CMITimespan form (HHHH:MM:SS.SS).
 */
export const LMS_RECORD = {
  status: 'completed',
  lessonStatus: 'passed',
  score: 100,
  minutes: MODULE_MINUTES,
  sessionTime: `0000:${String(MODULE_MINUTES).padStart(2, '0')}:00.00`,
  date: DEMO_TODAY_DATE,
  sop: `${SOP.id} rev ${SOP.nextRev}`,
  approvedBy: 'Priya Raman',
} as const;

/** The mock LMS. Vendor neutral on purpose: see the Data Sources posture note. */
export const LMS = {
  name: 'Corven Learning',
  strip: 'You are now in Corven Learning (LMS)',
  back: 'Return to Corven Workforce Readiness',
} as const;
