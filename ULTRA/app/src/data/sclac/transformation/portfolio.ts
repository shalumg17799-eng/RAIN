/**
 * Strategy and Transformation KPI Tracker: the records the spec gives only as
 * totals, generated so the goal and lead office filters have rows to filter.
 *
 *  - PROJECTS: the 12 sample records (§5.3) plus 102 placeholders, 114 in
 *    all. The bucket × status cross-tab equals §5.2 exactly, and 51 of the
 *    114 involved end users before build (45%).
 *  - STAFF: 444 assignment records across the five divisions; each division
 *    reproduces §5.5 (staff on projects, staff on three or more). Records
 *    carry a division and project IDs only, never a person.
 *  - PULSE: the change readiness pulse by sub-goal and lead office, weighted
 *    so every quarter averages back to the Court-wide score exactly.
 *
 * Deterministic (the tenant's seeded generator), so every load is the same.
 */
import { rng, seedOf } from '../kpi/places';
import {
  BUCKETS,
  DIVISION_CAPACITY,
  GOALS,
  OFFICES,
  PORTFOLIO_MIX,
  PULSE_QUARTERS,
  SAMPLE_PROJECTS,
  STATUSES,
  USERS_INVOLVED_TARGET,
  COMPLETED,
  type Bucket,
  type GoalId,
  type Office,
  type Project,
  type Status,
} from './tables';

function shuffle<T>(xs: T[], seed: string): T[] {
  const r = rng(seedOf(seed));
  const out = [...xs];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(r() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

function pick<T>(r: () => number, xs: Array<[T, number]>): T {
  const total = xs.reduce((a, [, w]) => a + w, 0);
  let x = r() * total;
  for (const [v, w] of xs) {
    x -= w;
    if (x < 0) return v;
  }
  return xs[xs.length - 1][0];
}

const SUBJECTS = [
  'Jury summons', 'Probate filing', 'Traffic citation', 'Civil calendar', 'Interpreter scheduling', 'Court reporter roster',
  'Facilities work order', 'Payroll', 'Records request', 'Public website', 'Staff intranet', 'Case file', 'Courtroom audio',
  'Clerk counter', 'Data warehouse', 'Language access', 'Small claims', 'Juvenile records', 'Exhibit handling', 'Fee waiver',
  'Mental health court', 'Security screening', 'Training catalog', 'Procurement', 'Jury assembly', 'Help desk',
];
const ACTIONS = ['workflow update', 'process review', 'form refresh', 'reporting upgrade', 'system upgrade', 'policy update', 'pilot', 'dashboard', 'data cleanup', 'standard update'];

const SPONSORS: Record<GoalId, string[]> = {
  '1': ['Operations division lead', 'Self Help Centers lead', 'Public information lead'],
  '2': ['Strategy office (OCSI)', 'Public information lead', 'Facilities lead'],
  '3': ['Operations division lead', 'Technology (CTS) lead', 'Records management lead'],
  '4': ['Human Resources lead', 'Judicial services lead'],
  '5': ['Technology (CTS) lead', 'Strategy office (OCSI)', 'Finance lead'],
};

const iso = (base: string, days: number) => {
  const d = new Date(`${base}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
};

function generateProjects(): Project[] {
  // The (bucket, status) slots §5.2 leaves after the sample records.
  const slots: Array<[Bucket, Status]> = [];
  for (const b of BUCKETS)
    for (const s of STATUSES) {
      const taken = SAMPLE_PROJECTS.filter((p) => p.bucket === b && p.status === s).length;
      for (let i = 0; i < PORTFOLIO_MIX[b][s] - taken; i++) slots.push([b, s]);
    }
  const order = shuffle(slots, 'tracker-slots');

  // IDs: the first free numbers, skipping the sample and completed records.
  const used = new Set([...SAMPLE_PROJECTS.map((p) => p.id), ...COMPLETED.map((c) => c.id)]);
  const ids: string[] = [];
  for (let n = 1; ids.length < order.length; n++) {
    const id = `P-${String(n).padStart(3, '0')}`;
    if (!used.has(id)) ids.push(id);
  }

  const names = shuffle(SUBJECTS.flatMap((s) => ACTIONS.map((a) => `${s} ${a}`)), 'tracker-names');
  const involvedNeeded = USERS_INVOLVED_TARGET.count - SAMPLE_PROJECTS.filter((p) => p.usersInvolved).length;
  const involved = new Set(shuffle(order.map((_, i) => i), 'tracker-involved').slice(0, involvedNeeded));

  return order.map(([bucket, status], i) => {
    const r = rng(seedOf(`tracker-${ids[i]}`));
    const goal = pick<GoalId>(r, [['1', 24], ['2', 15], ['3', 30], ['4', 15], ['5', 16]]);
    const subs = GOALS.find((g) => g.id === goal)!.subGoals;
    const office = pick<Office>(r, [['EPMO', 25], ['CTS PMO', 50], ['Other', 25]]);
    const sponsors = SPONSORS[goal];
    const late = status === 'Off track' ? r() < 0.6 : status === 'At risk' ? r() < 0.2 : false;
    return {
      id: ids[i],
      name: names[i],
      goal,
      subGoal: subs[Math.floor(r() * subs.length)],
      office,
      bucket,
      status,
      teamSize: 3 + Math.floor(r() * 12),
      usersInvolved: involved.has(i),
      sponsor: sponsors[Math.floor(r() * sponsors.length)],
      sample: false,
      targetDate: late ? iso('2026-06-01', Math.floor(r() * 120)) : iso('2026-10-20', Math.floor(r() * 250)),
    };
  });
}

/** The 114 court-wide projects: the sample records first, then the placeholders by ID. */
export const PROJECTS: Project[] = [...SAMPLE_PROJECTS, ...generateProjects().sort((a, b) => a.id.localeCompare(b.id))];

// ─── staff assignments (KPI 4) ─────────────────────────────────────

export interface Assignment {
  id: string;
  division: string;
  projectIds: string[];
}

/**
 * Staff work mostly inside one goal and one lead office (their "home"), so a
 * filter selects busy and lightly loaded staff alike rather than only the
 * people on many projects.
 */
function generateStaff(): Assignment[] {
  const out: Assignment[] = [];
  for (const d of DIVISION_CAPACITY) {
    const strained = new Set(shuffle([...Array(d.staff).keys()], `strain-${d.division}`).slice(0, d.onThreePlus));
    for (let i = 0; i < d.staff; i++) {
      const r = rng(seedOf(`staff-${d.division}-${i}`));
      const n = strained.has(i) ? 3 + Math.floor(r() * 3) : 1 + Math.floor(r() * 2);
      const home = PROJECTS[Math.floor(r() * PROJECTS.length)];
      const near = PROJECTS.filter((p) => p.goal === home.goal && p.office === home.office);
      const sameGoal = PROJECTS.filter((p) => p.goal === home.goal);
      const ids = new Set<string>([home.id]);
      for (let guard = 0; ids.size < n && guard < 50; guard++) {
        const x = r();
        const pool = x < 0.75 ? near : x < 0.9 ? sameGoal : PROJECTS;
        ids.add(pool[Math.floor(r() * pool.length)].id);
      }
      out.push({ id: `S-${String(out.length + 1).padStart(4, '0')}`, division: d.division, projectIds: [...ids] });
    }
  }
  return out;
}

export const STAFF: Assignment[] = generateStaff();

// ─── change readiness pulse by sub-goal and lead office (KPI 7) ────

export interface PulseCell {
  subGoal: string;
  goal: GoalId;
  office: Office;
  respondents: number;
  /** One score per quarter, aligned with PULSE_QUARTERS. */
  scores: number[];
}

function generatePulse(): PulseCell[] {
  const cells = GOALS.flatMap((g) =>
    g.subGoals.flatMap((sg) =>
      OFFICES.map((office) => {
        const r = rng(seedOf(`pulse-${sg}-${office}`));
        return { subGoal: sg, goal: g.id, office, respondents: 20 + Math.floor(r() * 60), offset: (r() - 0.5) * 0.6 };
      }),
    ),
  );
  const total = cells.reduce((a, c) => a + c.respondents, 0);
  const centre = cells.reduce((a, c) => a + c.respondents * c.offset, 0) / total;
  return cells.map(({ offset, ...c }) => ({ ...c, scores: PULSE_QUARTERS.map((q) => q.score + offset - centre) }));
}

export const PULSE: PulseCell[] = generatePulse();
