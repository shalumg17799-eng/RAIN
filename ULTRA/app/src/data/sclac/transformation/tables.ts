/**
 * Strategy and Transformation KPI Tracker: the demo spec's tables
 * (spec §5), typed as rows so a changed row changes the tile (criterion 3).
 *
 * Every value here is generated for the demo; it reads as Court data on screen,
 * like every other SCLAC screen (Oct 30 review: no SYNTHETIC banner).
 * Project and initiative names are generic placeholders, not Court projects,
 * and no row names a person: owners are offices or roles.
 *
 * Calls made where the spec is silent (plan §4):
 *  - Sub-goals and lead offices for the six sample projects that are not in
 *    the completed list (P-007, P-021, P-038, P-045, P-066, P-074) are set
 *    here; the other six take their Lead PMO from §5.6.
 *  - The six launches carry a goal and lead office so the filters reach KPI 5.
 *  - P-007's benefit is worded as the wait at the redesign pilot centers, so it
 *    does not contradict the Court-wide self-help wait on the Scorecard.
 *  - Sub-goals for the 14 completed-only projects in §5.6 are set here.
 * Derived columns (days vs target, target moved, benefit progress) are never
 * typed: selectors compute them from these rows.
 */

import { FOCUS_AREAS, goalNumber } from '../kpi/measures';

export type Office = 'EPMO' | 'CTS PMO' | 'Other';
export const OFFICES: Office[] = ['EPMO', 'CTS PMO', 'Other'];

export type GoalId = '1' | '2' | '3' | '4' | '5';
export type Status = 'On track' | 'At risk' | 'Off track';
export const STATUSES: Status[] = ['On track', 'At risk', 'Off track'];

export type Bucket = 'Mandate or law' | 'General order' | 'Cost of delay' | 'Vendor deadline' | 'CEO or APJ priority' | 'Unranked';
/** Jeff's buckets are examples until he sets his own (spec §9). Unranked last, drawn in gray. */
export const BUCKETS: Bucket[] = ['Mandate or law', 'General order', 'Cost of delay', 'Vendor deadline', 'CEO or APJ priority', 'Unranked'];

/**
 * The Strategic Plan goals and sub-goals, with the Court's own numbering (spec
 * §3.2). Names come from the Scorecard's list, so the tracker and Ask AI
 * use one vocabulary ("Goal 1 · Accessibility & Court User Experience").
 */
const SUB_GOALS: Record<GoalId, string[]> = { '1': ['1.1', '1.2'], '2': ['2.1', '2.2', '2.3', '2.4'], '3': ['3.1', '3.2', '3.3'], '4': ['4.1', '4.2', '4.3'], '5': ['5.1', '5.2', '5.3'] };
export const GOALS: Array<{ id: GoalId; name: string; subGoals: string[] }> = FOCUS_AREAS.map((f) => {
  const id = goalNumber(f.id) as GoalId;
  return { id, name: f.name, subGoals: SUB_GOALS[id] };
});

/** The latest data month, the end of every trend. */
export const DATA_MONTH = 'Sep 2026';
export const MONTHS = ['Oct', 'Nov', 'Dec', 'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep'];
export const MONTH_LABELS = MONTHS.map((m, i) => `${m} ${i < 3 ? 2025 : 2026}`);
/** "Today" for "past current target", the tenant's demo clock (never rendered). */
export const AS_OF = '2026-10-12';

// ─── §5.1 monthly trend, October 2025 to September 2026 ────────────

export const TREND = {
  valueRealized: [41, 43, 44, 46, 48, 49, 51, 52, 54, 55, 57, 58],
  portfolioHealth: [62, 63, 61, 64, 66, 65, 67, 68, 67, 69, 70, 70],
  prioritized: [42, 43, 45, 48, 50, 53, 56, 59, 62, 64, 66, 68],
  capacityStrain: [36, 37, 38, 36, 35, 35, 34, 33, 33, 32, 31, 31],
  adoption: [52, 53, 55, 54, 57, 58, 59, 60, 61, 62, 63, 64],
  onTime: [66, 67, 68, 69, 70, 70, 71, 72, 73, 73, 74, 75],
  // Change readiness: the quarterly pulse, held through each quarter's months.
  readiness: [3.3, 3.3, 3.3, 3.4, 3.4, 3.4, 3.5, 3.5, 3.5, 3.6, 3.6, 3.6],
};

/** The change readiness pulse is quarterly (1 to 5). */
export const PULSE_QUARTERS = [
  { label: 'Dec 2025', score: 3.3 },
  { label: 'Mar 2026', score: 3.4 },
  { label: 'Jun 2026', score: 3.5 },
  { label: 'Sep 2026', score: 3.6 },
];

// ─── §5.2 portfolio by status and priority bucket (114 projects) ───

export const PORTFOLIO_MIX: Record<Bucket, Record<Status, number>> = {
  'Mandate or law': { 'On track': 15, 'At risk': 2, 'Off track': 1 },
  'General order': { 'On track': 7, 'At risk': 1, 'Off track': 1 },
  'Cost of delay': { 'On track': 14, 'At risk': 5, 'Off track': 2 },
  'Vendor deadline': { 'On track': 9, 'At risk': 3, 'Off track': 2 },
  'CEO or APJ priority': { 'On track': 12, 'At risk': 3, 'Off track': 1 },
  Unranked: { 'On track': 23, 'At risk': 8, 'Off track': 5 },
};

/** Share of the 114 that involved end users before build (KPI 5's secondary measure). */
export const USERS_INVOLVED_TARGET = { count: 51, of: 114, target: 80 };

// ─── §5.3 sample project records ───────────────────────────────────

export interface Project {
  id: string;
  name: string;
  goal: GoalId;
  subGoal: string;
  office: Office;
  bucket: Bucket;
  status: Status;
  teamSize: number;
  usersInvolved: boolean;
  /** The sponsoring office, never a person. */
  sponsor: string;
  sample: boolean;
  /** Current target date for projects still in progress (null once completed). */
  targetDate: string | null;
}

export const SAMPLE_PROJECTS: Project[] = [
  { id: 'P-007', name: 'Self-help check-in redesign', goal: '1', subGoal: '1.1', office: 'EPMO', bucket: 'CEO or APJ priority', status: 'Off track', teamSize: 9, usersInvolved: false, sponsor: 'Self Help Centers lead', sample: true, targetDate: '2026-08-28' },
  { id: 'P-014', name: 'Family law forms in plain language', goal: '1', subGoal: '1.2', office: 'EPMO', bucket: 'Cost of delay', status: 'On track', teamSize: 6, usersInvolved: true, sponsor: 'Family Law division lead', sample: true, targetDate: null },
  { id: 'P-021', name: 'Remote appearance platform refresh', goal: '3', subGoal: '3.2', office: 'CTS PMO', bucket: 'Vendor deadline', status: 'At risk', teamSize: 12, usersInvolved: true, sponsor: 'Technology (CTS) lead', sample: true, targetDate: '2026-12-18' },
  { id: 'P-033', name: 'Public hearing reminder texts', goal: '1', subGoal: '1.1', office: 'CTS PMO', bucket: 'Cost of delay', status: 'On track', teamSize: 5, usersInvolved: true, sponsor: 'Operations division lead', sample: true, targetDate: null },
  { id: 'P-038', name: 'Case management data integration', goal: '3', subGoal: '3.3', office: 'CTS PMO', bucket: 'Vendor deadline', status: 'Off track', teamSize: 14, usersInvolved: false, sponsor: 'Technology (CTS) lead', sample: true, targetDate: '2026-09-30' },
  { id: 'P-045', name: 'Courthouse signage update', goal: '2', subGoal: '2.2', office: 'Other', bucket: 'Unranked', status: 'At risk', teamSize: 4, usersInvolved: false, sponsor: 'Facilities lead', sample: true, targetDate: '2027-01-29' },
  { id: 'P-052', name: 'Judicial onboarding checklist', goal: '4', subGoal: '4.1', office: 'CTS PMO', bucket: 'General order', status: 'On track', teamSize: 3, usersInvolved: true, sponsor: 'Judicial services lead', sample: true, targetDate: null },
  { id: 'P-061', name: 'Workplace violence prevention training', goal: '4', subGoal: '4.3', office: 'CTS PMO', bucket: 'Mandate or law', status: 'On track', teamSize: 7, usersInvolved: true, sponsor: 'Human Resources lead', sample: true, targetDate: null },
  { id: 'P-066', name: 'Data warehouse access review', goal: '5', subGoal: '5.2', office: 'EPMO', bucket: 'Unranked', status: 'At risk', teamSize: 3, usersInvolved: false, sponsor: 'Strategy office (OCSI)', sample: true, targetDate: '2026-11-20' },
  { id: 'P-074', name: 'Counter queue management pilot', goal: '1', subGoal: '1.1', office: 'Other', bucket: 'Unranked', status: 'Off track', teamSize: 8, usersInvolved: false, sponsor: 'Operations division lead', sample: true, targetDate: '2026-07-31' },
  { id: 'P-089', name: 'Records retention policy update', goal: '3', subGoal: '3.3', office: 'CTS PMO', bucket: 'Mandate or law', status: 'On track', teamSize: 4, usersInvolved: true, sponsor: 'Records management lead', sample: true, targetDate: null },
  { id: 'P-102', name: 'Public transparency report', goal: '2', subGoal: '2.1', office: 'EPMO', bucket: 'CEO or APJ priority', status: 'On track', teamSize: 5, usersInvolved: true, sponsor: 'Strategy office (OCSI)', sample: true, targetDate: null },
];

// ─── §5.4 adoption at 60 days ──────────────────────────────────────

export interface Launch {
  id: string;
  name: string;
  intended: number;
  active: number;
  /** Most launches count users; the check-in kiosk counts sites. */
  unit: 'users' | 'sites';
  goal: GoalId;
  subGoal: string;
  office: Office;
  usersInvolved: boolean;
}

export const LAUNCHES: Launch[] = [
  { id: 'L-1', name: 'Shared scheduling tool', intended: 600, active: 528, unit: 'users', goal: '3', subGoal: '3.1', office: 'CTS PMO', usersInvolved: true },
  { id: 'L-2', name: 'E-filing intake update', intended: 1200, active: 924, unit: 'users', goal: '1', subGoal: '1.2', office: 'CTS PMO', usersInvolved: true },
  { id: 'L-3', name: 'New timekeeping process', intended: 2400, active: 1656, unit: 'users', goal: '4', subGoal: '4.2', office: 'Other', usersInvolved: true },
  { id: 'L-4', name: 'Knowledge base for counter staff', intended: 350, active: 210, unit: 'users', goal: '1', subGoal: '1.1', office: 'EPMO', usersInvolved: true },
  { id: 'L-5', name: 'Updated case notes template', intended: 900, active: 432, unit: 'users', goal: '3', subGoal: '3.3', office: 'CTS PMO', usersInvolved: false },
  { id: 'L-6', name: 'Self-help check-in kiosk', intended: 40, active: 16, unit: 'sites', goal: '1', subGoal: '1.1', office: 'EPMO', usersInvolved: false },
];

// ─── §5.5 capacity strain by office ────────────────────────────────

export const DIVISION_CAPACITY = [
  { division: 'Strategy office (OCSI)', staff: 31, onThreePlus: 17 },
  { division: 'Technology (CTS)', staff: 120, onThreePlus: 42 },
  { division: 'Operations', staff: 210, onThreePlus: 59 },
  { division: 'Human Resources', staff: 45, onThreePlus: 11 },
  { division: 'Finance', staff: 38, onThreePlus: 7 },
];

// ─── §5.6 the 20 projects completed in the last 12 months ──────────
// Field names follow the EPMO Project Portal export.

export interface Completed {
  id: string;
  name: string;
  goal: GoalId;
  subGoal: string;
  leadPmo: Office;
  authorizationDate: string;
  originalTargetDate: string;
  targetDate: string;
  completionDate: string;
}

export const COMPLETED: Completed[] = [
  { id: 'P-110', name: 'Juror parking map update', goal: '1', subGoal: '1.1', leadPmo: 'Other', authorizationDate: '2025-09-08', originalTargetDate: '2025-11-14', targetDate: '2025-11-14', completionDate: '2025-11-12' },
  { id: 'P-112', name: 'Interpreter request form update', goal: '1', subGoal: '1.2', leadPmo: 'CTS PMO', authorizationDate: '2025-08-04', originalTargetDate: '2025-11-28', targetDate: '2025-11-28', completionDate: '2025-11-21' },
  { id: 'P-118', name: 'Staff intranet search fix', goal: '4', subGoal: '4.2', leadPmo: 'CTS PMO', authorizationDate: '2025-09-15', originalTargetDate: '2026-01-16', targetDate: '2026-01-16', completionDate: '2026-01-15' },
  { id: 'P-115', name: 'Counter hours posting standard', goal: '2', subGoal: '2.2', leadPmo: 'Other', authorizationDate: '2025-10-06', originalTargetDate: '2025-12-12', targetDate: '2026-01-30', completionDate: '2026-01-28' },
  { id: 'P-121', name: 'Courtroom calendar print layout', goal: '3', subGoal: '3.1', leadPmo: 'CTS PMO', authorizationDate: '2025-11-03', originalTargetDate: '2026-01-30', targetDate: '2026-01-30', completionDate: '2026-02-10' },
  { id: 'P-127', name: 'Payment kiosk receipt update', goal: '3', subGoal: '3.3', leadPmo: 'CTS PMO', authorizationDate: '2025-12-01', originalTargetDate: '2026-02-27', targetDate: '2026-02-27', completionDate: '2026-02-26' },
  { id: 'P-130', name: 'Exhibit upload size limit change', goal: '3', subGoal: '3.2', leadPmo: 'CTS PMO', authorizationDate: '2026-01-12', originalTargetDate: '2026-03-13', targetDate: '2026-03-13', completionDate: '2026-03-13' },
  { id: 'P-124', name: 'Self-help workshop sign-up page', goal: '1', subGoal: '1.1', leadPmo: 'CTS PMO', authorizationDate: '2025-10-13', originalTargetDate: '2026-02-13', targetDate: '2026-03-27', completionDate: '2026-03-25' },
  { id: 'P-139', name: 'Court reporter scheduling rules', goal: '3', subGoal: '3.1', leadPmo: 'CTS PMO', authorizationDate: '2026-01-05', originalTargetDate: '2026-04-10', targetDate: '2026-04-10', completionDate: '2026-04-08' },
  { id: 'P-136', name: 'Case status text template', goal: '1', subGoal: '1.2', leadPmo: 'EPMO', authorizationDate: '2025-10-20', originalTargetDate: '2026-01-30', targetDate: '2026-04-17', completionDate: '2026-04-15' },
  { id: 'P-133', name: 'New employee badge process', goal: '4', subGoal: '4.1', leadPmo: 'Other', authorizationDate: '2025-11-17', originalTargetDate: '2026-02-20', targetDate: '2026-04-30', completionDate: '2026-05-29' },
  { id: 'P-089', name: 'Records retention policy update', goal: '3', subGoal: '3.3', leadPmo: 'CTS PMO', authorizationDate: '2026-02-09', originalTargetDate: '2026-06-12', targetDate: '2026-06-12', completionDate: '2026-06-10' },
  { id: 'P-142', name: 'Lobby wayfinding signs, phase 1', goal: '1', subGoal: '1.1', leadPmo: 'Other', authorizationDate: '2025-12-08', originalTargetDate: '2026-03-31', targetDate: '2026-05-29', completionDate: '2026-06-12' },
  { id: 'P-145', name: 'Records request online form', goal: '2', subGoal: '2.3', leadPmo: 'CTS PMO', authorizationDate: '2026-01-20', originalTargetDate: '2026-05-01', targetDate: '2026-06-26', completionDate: '2026-06-24' },
  { id: 'P-052', name: 'Judicial onboarding checklist', goal: '4', subGoal: '4.1', leadPmo: 'CTS PMO', authorizationDate: '2026-03-02', originalTargetDate: '2026-06-30', targetDate: '2026-06-30', completionDate: '2026-06-26' },
  { id: 'P-102', name: 'Public transparency report', goal: '2', subGoal: '2.1', leadPmo: 'EPMO', authorizationDate: '2025-12-01', originalTargetDate: '2026-05-29', targetDate: '2026-07-31', completionDate: '2026-07-30' },
  { id: 'P-014', name: 'Family law forms in plain language', goal: '1', subGoal: '1.2', leadPmo: 'EPMO', authorizationDate: '2025-11-03', originalTargetDate: '2026-05-15', targetDate: '2026-08-14', completionDate: '2026-08-12' },
  { id: 'P-148', name: 'Bailiff handoff checklist', goal: '2', subGoal: '2.4', leadPmo: 'EPMO', authorizationDate: '2026-02-02', originalTargetDate: '2026-04-30', targetDate: '2026-07-31', completionDate: '2026-09-04' },
  { id: 'P-033', name: 'Public hearing reminder texts', goal: '1', subGoal: '1.1', leadPmo: 'CTS PMO', authorizationDate: '2026-03-09', originalTargetDate: '2026-08-28', targetDate: '2026-09-25', completionDate: '2026-09-25' },
  { id: 'P-061', name: 'Workplace violence prevention training', goal: '4', subGoal: '4.3', leadPmo: 'CTS PMO', authorizationDate: '2026-02-16', originalTargetDate: '2026-09-18', targetDate: '2026-09-18', completionDate: '2026-09-30' },
];

// ─── §5.6a data completeness by lead office ────────────────────────
// A neutral, fixable view in the spec's own row order: never sorted, never charted.

export const COMPLETENESS = [
  { leadPmo: 'CTS PMO', projects: 144, completed: 70, noCompletionDate: 44, noOriginalTarget: 58 },
  { leadPmo: 'EPMO', projects: 41, completed: 16, noCompletionDate: 1, noOriginalTarget: 10 },
  { leadPmo: 'Other', projects: 38, completed: 33, noCompletionDate: 3, noOriginalTarget: 22 },
  { leadPmo: 'Not recorded', projects: 7, completed: 0, noCompletionDate: 0, noOriginalTarget: 3 },
];

// ─── §5.7 benefits register (drives KPI 1) ─────────────────────────

export interface Benefit {
  projectId: string;
  /** null: no benefit defined, so the project is flagged, not scored. */
  measure: string | null;
  baseline?: number;
  target?: number;
  actual?: number;
  unit?: string;
}

export const BENEFITS: Benefit[] = [
  { projectId: 'P-052', measure: 'Days to fully onboard a judicial officer', baseline: 30, target: 15, actual: 14, unit: 'days' },
  { projectId: 'P-061', measure: 'Share of staff trained', baseline: 0, target: 100, actual: 80, unit: '%' },
  { projectId: 'P-033', measure: 'Eligible parties enrolled in reminders', baseline: 0, target: 40, actual: 26, unit: '%' },
  { projectId: 'P-014', measure: 'Filing rejection rate', baseline: 21, target: 11, actual: 15, unit: '%' },
  { projectId: 'P-102', measure: 'Planned data sets published', baseline: 0, target: 20, actual: 11, unit: '' },
  { projectId: 'P-089', measure: 'Staff hours saved per month', baseline: 0, target: 400, actual: 200, unit: 'hours' },
  { projectId: 'P-021', measure: 'Remote hearings without a tech failure', baseline: 85, target: 95, actual: 89.5, unit: '%' },
  { projectId: 'P-045', measure: 'Audited signs accurate', baseline: 70, target: 90, actual: 79, unit: '%' },
  { projectId: 'P-007', measure: 'Median self-help wait at the redesign pilot centers', baseline: 52, target: 30, actual: 43.2, unit: 'minutes' },
  { projectId: 'P-038', measure: 'Manual data reconciliations per month', baseline: 120, target: 20, actual: 80, unit: '' },
  { projectId: 'P-066', measure: null },
  { projectId: 'P-074', measure: null },
];
