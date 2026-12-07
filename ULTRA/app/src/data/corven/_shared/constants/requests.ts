/**
 * Corven figures: Priya's side: who is behind by department and crew, her message to the crew supervisors, and the training request she sends instructional design.
 * Imported through `../constants`, never directly. Illustrative, like every figure here.
 */

import { REGIONS } from './rollout';

// ─── Priya: who is behind, by department and by crew ──────────────────────
/**
 * The 214 split by operating line. Parts must sum to the PC-9 gap — the
 * department view and the region view are the same people counted two ways.
 */
export const GAP_BY_DEPARTMENT = [
  { id: 'pressure_pumping', name: 'Pressure Pumping', gap: 118 },
  { id: 'well_services', name: 'Well Services', gap: 54 },
  { id: 'coiled_tubing', name: 'Coiled Tubing', gap: 42 },
] as const;

export function departmentGapTotal(): number {
  return GAP_BY_DEPARTMENT.reduce((s, d) => s + d.gap, 0);
}

/**
 * Crew supervisors on PC-9 fleets. The Crew Supervisor variant's audience is
 * the same 31 people, so the two cannot drift.
 */
export const CREW_SUPERVISORS = 31;

/**
 * Supervisors with at least one technician in the gap, by region. The counts
 * sum to SUPERVISORS_BEHIND and sit inside CREW_SUPERVISORS; the technicians
 * beside them are each region's own `gap`, so the message card and the region
 * card cannot disagree.
 */
export const SUPERVISORS_BEHIND_BY_REGION = [
  { regionId: 'permian', supervisors: 9 },
  { regionId: 'bakken', supervisors: 5 },
  { regionId: 'eagle_ford', supervisors: 5 },
  { regionId: 'haynesville', supervisors: 4 },
  { regionId: 'dj_basin', supervisors: 2 },
  { regionId: 'gulf_coast', supervisors: 2 },
] as const;

export function supervisorsBehind(): number {
  return SUPERVISORS_BEHIND_BY_REGION.reduce((s, r) => s + r.supervisors, 0);
}

/** Region name by id, for the cards that join the two lists above. */
export function regionName(id: string): string {
  return REGIONS.find((r) => r.id === id)?.name ?? id;
}

/** Each region's PC-9 gap, by id. */
export function regionGap(id: string): number {
  return REGIONS.find((r) => r.id === id)?.gap ?? 0;
}

/**
 * The five crews carrying the most of the gap. Each crew's `gap` sits inside
 * its region's, and the five together are TOP_CREWS_GAP of the 214 — stated as
 * a part, never as the whole.
 */
export const TOP_CREWS = [
  { supervisor: 'Ray Delgado', regionId: 'permian', yard: 'Monahans yard', crew: 22, gap: 14 },
  { supervisor: 'Stefan Mroz', regionId: 'bakken', yard: 'Williston yard', crew: 19, gap: 13 },
  { supervisor: 'Nina Coombs', regionId: 'permian', yard: 'Midland yard', crew: 21, gap: 12 },
  { supervisor: 'Lacey Thornton', regionId: 'bakken', yard: 'Watford City yard', crew: 18, gap: 11 },
  { supervisor: 'Omar Haddad', regionId: 'eagle_ford', yard: 'Cotulla yard', crew: 20, gap: 10 },
] as const;

export function topCrewsGap(): number {
  return TOP_CREWS.reduce((s, c) => s + c.gap, 0);
}

// ─── Beat 3: the message to the crew supervisors ──────────────────────────
/**
 * Priya tells the supervisors whose crews are behind that training is coming,
 * and asks for 15 minutes of the next safety meeting. Illustrative, like
 * everything else — nothing is actually sent.
 */
export const SUPERVISOR_MESSAGE = {
  subject: 'PC-9 lockout training lands this week — 15 minutes at your next safety meeting',
  minutesAsked: 15,
  body: [
    'Your crew has technicians running the PC-9 who are not yet rated on it. Short, tailored training reaches them today, due June 22 for the Permian and Bakken and June 29 everywhere else.',
    'Please give it 15 minutes at your next safety meeting: run the lockout on the unit with the technicians the list names, and sign them off in the app when they have shown you steps 4 and 5.',
    'You will see your own crew’s names and due dates when you open it. Nobody is being marked down for this — the gap is the rollout’s, not theirs.',
  ],
  sentAt: '7:05 AM',
  channel: 'Corven Learning notification and email',
} as const;

// ─── The request: Priya asks instructional design for the training ────────
/**
 * Priya does not build courses. She decides what training is needed and sends
 * the request to Elena Marsh, the instructional designer, who generates the
 * courses, reviews them and walks them through approval. They come back to
 * Priya approved, and publishing them is hers.
 *
 * FICTIONAL, like every other name in this tenant.
 */
export const INSTRUCTIONAL_DESIGNER = {
  name: 'Elena Marsh',
  initials: 'EM',
  role: 'Instructional Designer',
} as const;

export const COURSE_REQUESTS = {
  pc9: {
    /** The training request's own number, as instructional design files it. */
    id: 'TR-0412',
    sentAt: '7:08 AM',
    subject: 'PC-9 lockout training for every role on the PC-9',
    why: 'Technicians running the PC-9 unrated, with near-misses concentrated in the Permian and Bakken.',
    needBy: 'Approved by 9:00 AM today, so wave 1 can be due June 22',
  },
} as const;

/**
 * Where the training request stands, in the words instructional design uses.
 * Each turn that shows the request passes the status it had at that moment,
 * so the conversation reads as the request moving, the way a thread of
 * messages would, rather than every earlier card repainting itself.
 *
 * `revisions` is a state of the review step, not a step of its own: the
 * request is still in review while one course goes back for a change.
 */
export const REQUEST_STEPS = [
  { id: 'received', label: 'Received' },
  { id: 'development', label: 'In development' },
  { id: 'review', label: 'In review' },
  { id: 'approved', label: 'Approved' },
  { id: 'published', label: 'Published' },
] as const;

export type RequestStatus = (typeof REQUEST_STEPS)[number]['id'] | 'revisions';
