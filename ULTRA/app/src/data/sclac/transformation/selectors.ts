/**
 * Strategy and Transformation KPI Tracker: every figure the tab, its
 * drill-downs and its answers show, computed from the rows in ./tables and
 * ./portfolio for the goal and lead office filter. Nothing on screen types a
 * figure, so a changed row changes the tile (criterion 3).
 *
 * Status rule (spec §3): On track meets target; Watch is within 10% of it;
 * Off track is worse. It is applied to the value as displayed, so the word
 * always agrees with the number beside it.
 */
import {
  BENEFITS,
  BUCKETS,
  COMPLETED,
  COMPLETENESS,
  DIVISION_CAPACITY,
  GOALS,
  LAUNCHES,
  MONTH_LABELS,
  PULSE_QUARTERS,
  SAMPLE_PROJECTS,
  STATUSES,
  TREND,
  AS_OF,
  type Bucket,
  type GoalId,
  type Office,
  type Project,
  type Status,
} from './tables';
import { PROJECTS, PULSE, STAFF } from './portfolio';

// ─── the filter ────────────────────────────────────────────────────

export interface TrackerFilter {
  /** 'all', a goal ('1') or a sub-goal ('1.1'). */
  goal: string;
  office: 'all' | Office;
}
export const ALL: TrackerFilter = { goal: 'all', office: 'all' };
export const isAll = (f: TrackerFilter) => f.goal === 'all' && f.office === 'all';

interface Scoped {
  goal: GoalId;
  subGoal: string;
  office: Office;
}

export function inScope(r: Scoped, f: TrackerFilter) {
  if (f.office !== 'all' && r.office !== f.office) return false;
  if (f.goal === 'all') return true;
  return f.goal.includes('.') ? r.subGoal === f.goal : r.goal === f.goal;
}

export function goalLabel(goal: string) {
  if (goal === 'all') return 'All goals';
  return `Goal ${goal}`;
}
export const filterLabel = (f: TrackerFilter) => (isAll(f) ? 'All goals, all lead offices' : [f.goal !== 'all' ? goalLabel(f.goal) : null, f.office !== 'all' ? f.office : null].filter(Boolean).join(', '));
export const goalName = (id: string) => GOALS.find((g) => g.id === id.split('.')[0])?.name ?? '';

const projectById = new Map(PROJECTS.map((p) => [p.id, p]));
export const project = (id: string) => projectById.get(id);
/** A completed record in the shape of the filter (it carries its own Lead PMO). */
const completedScope = (c: (typeof COMPLETED)[number]): Scoped => ({ goal: c.goal, subGoal: c.subGoal, office: c.leadPmo });

// ─── status ────────────────────────────────────────────────────────

export type TileStatus = 'On track' | 'Watch' | 'Off track';

export function statusOf(value: number, target: number, higherIsBetter: boolean): TileStatus {
  const eps = 1e-9;
  if (higherIsBetter ? value >= target - eps : value <= target + eps) return 'On track';
  if (higherIsBetter ? value >= target * 0.9 - eps : value <= target * 1.1 + eps) return 'Watch';
  return 'Off track';
}

// ─── the seven KPIs ────────────────────────────────────────────────

export type KpiId = 'value' | 'health' | 'prioritized' | 'capacity' | 'adoption' | 'onTime' | 'readiness';

export interface KpiMeta {
  id: KpiId;
  n: number;
  name: string;
  short: string;
  definition: string;
  calculation: string;
  target: number;
  targetLabel: string;
  higherIsBetter: boolean;
  /** The demo's source, as it reads on hover. */
  source: string;
  trend: number[];
  /** The id of the chart panel the tile drills to. */
  panel: string;
}

export const KPIS: KpiMeta[] = [
  {
    id: 'value', n: 1, name: 'Strategic value realized', short: 'Value realized',
    definition: 'How far projects have moved their own benefit measures from baseline toward target.',
    calculation: 'Average progress across all benefits in the benefits register, each capped at 100% and floored at 0%. Projects with no defined benefit are flagged, not scored.',
    target: 75, targetLabel: '75%', higherIsBetter: true,
    source: 'Benefits register (from each project business case)', trend: TREND.valueRealized, panel: 'panel-value',
  },
  {
    id: 'health', n: 2, name: 'Portfolio health', short: 'Portfolio health',
    definition: 'Share of the court-wide projects on time, on budget and on scope.',
    calculation: 'Projects on track divided by active projects.',
    target: 85, targetLabel: '85%', higherIsBetter: true,
    source: 'EPMO Project Portal status', trend: TREND.portfolioHealth, panel: 'panel-health',
  },
  {
    id: 'prioritized', n: 3, name: 'Prioritized portfolio', short: 'Prioritized',
    definition: 'Share of projects assigned to a priority bucket (mandate or law, general order, cost of delay, vendor deadline, CEO or APJ priority).',
    calculation: 'Projects with a bucket divided by active projects.',
    target: 100, targetLabel: '100%', higherIsBetter: true,
    source: 'EPMO Project Portal priority field', trend: TREND.prioritized, panel: 'panel-priority',
  },
  {
    id: 'capacity', n: 4, name: 'Capacity strain', short: 'Capacity strain',
    definition: 'Share of staff assigned to projects who are on three or more projects at once while keeping their regular job.',
    calculation: 'Staff on three or more projects divided by staff on any project.',
    target: 15, targetLabel: '15% or less', higherIsBetter: false,
    source: 'Project team assignments', trend: TREND.capacityStrain, panel: 'panel-capacity',
  },
  {
    id: 'adoption', n: 5, name: 'Adoption at 60 days', short: 'Adoption at 60 days',
    definition: 'Share of intended users actively using a launched change 60 days after go-live.',
    calculation: 'Active users divided by intended users, averaged across launches (each launch weighted equally).',
    target: 80, targetLabel: '80%', higherIsBetter: true,
    source: 'System usage logs at 60 days', trend: TREND.adoption, panel: 'panel-adoption',
  },
  {
    id: 'onTime', n: 6, name: 'On time to plan', short: 'On time to plan',
    definition: "Share of projects completed in the last 12 months that finished within 7 days of their current target date (EPMO's definition, as Technology Project On-Time Delivery on the scorecard), with the original estimate beside it.",
    calculation: 'Completed within 7 days of the current target date divided by completed projects with dates. All court-wide projects. Projects missing a completion or original target date are left out and listed in the completeness check.',
    target: 90, targetLabel: '90%', higherIsBetter: true,
    source: 'EPMO Project Portal dates (Original Target Date, Target Date, Completion Date)', trend: TREND.onTime, panel: 'panel-ontime',
  },
  {
    id: 'readiness', n: 7, name: 'Change readiness', short: 'Change readiness',
    definition: 'Average employee pulse score on understanding, support and capacity for current changes.',
    calculation: 'Mean pulse score (1 to 5), weighted by respondents.',
    target: 4.0, targetLabel: '4.0 of 5', higherIsBetter: true,
    source: 'Quarterly employee pulse survey', trend: TREND.readiness, panel: 'panel-readiness',
  },
];
export const kpi = (id: KpiId) => KPIS.find((k) => k.id === id)!;

export const pct = (v: number) => `${Math.round(v)}%`;

// ─── per-KPI computations ──────────────────────────────────────────

export interface BenefitRow {
  projectId: string;
  projectName: string;
  goal: GoalId;
  measure: string | null;
  baseline?: number;
  target?: number;
  actual?: number;
  unit?: string;
  /** 0 to 100, or null when no benefit is defined (flagged, not scored). */
  progress: number | null;
  capped: boolean;
}

export function benefitProgress(b: { baseline?: number; target?: number; actual?: number }) {
  if (b.baseline === undefined || b.target === undefined || b.actual === undefined || b.target === b.baseline) return { progress: null, capped: false };
  const raw = ((b.actual - b.baseline) / (b.target - b.baseline)) * 100;
  return { progress: Math.max(0, Math.min(100, raw)), capped: raw > 100 };
}

/** The register in scope, lowest progress first; flagged projects last. */
export function benefitRows(f: TrackerFilter = ALL, benefits = BENEFITS): BenefitRow[] {
  return benefits
    .map((b) => {
      const p = project(b.projectId)!;
      return { ...b, projectName: p.name, goal: p.goal, ...benefitProgress(b), scope: p };
    })
    .filter((b) => inScope(b.scope, f))
    .map(({ scope: _s, ...b }) => b)
    .sort((a, b) => (a.progress ?? 999) - (b.progress ?? 999) || a.projectId.localeCompare(b.projectId));
}

export function valueRealized(f: TrackerFilter = ALL, benefits = BENEFITS) {
  const rows = benefitRows(f, benefits);
  const scored = rows.filter((r) => r.progress !== null);
  return {
    value: scored.length ? scored.reduce((a, r) => a + (r.progress as number), 0) / scored.length : null,
    scored,
    flagged: rows.filter((r) => r.progress === null),
  };
}

export const projectsIn = (f: TrackerFilter = ALL) => PROJECTS.filter((p) => inScope(p, f));

export function portfolioHealth(f: TrackerFilter = ALL) {
  const ps = projectsIn(f);
  const by = Object.fromEntries(STATUSES.map((s) => [s, ps.filter((p) => p.status === s).length])) as Record<Status, number>;
  return { value: ps.length ? (by['On track'] / ps.length) * 100 : null, total: ps.length, by };
}

export function priorityMix(f: TrackerFilter = ALL) {
  const ps = projectsIn(f);
  const rows = BUCKETS.map((b) => {
    const inB = ps.filter((p) => p.bucket === b);
    return { bucket: b, total: inB.length, by: Object.fromEntries(STATUSES.map((s) => [s, inB.filter((p) => p.status === s).length])) as Record<Status, number> };
  });
  const unranked = rows.find((r) => r.bucket === 'Unranked')!;
  return {
    value: ps.length ? ((ps.length - unranked.total) / ps.length) * 100 : null,
    total: ps.length,
    unranked: unranked.total,
    unrankedAtRiskOrOff: unranked.by['At risk'] + unranked.by['Off track'],
    rows,
  };
}

export function capacityStrain(f: TrackerFilter = ALL) {
  const inScopeIds = new Set(projectsIn(f).map((p) => p.id));
  const staff = STAFF.filter((s) => s.projectIds.some((id) => inScopeIds.has(id)));
  const divisions = DIVISION_CAPACITY.map((d) => {
    const ds = staff.filter((s) => s.division === d.division);
    const strained = ds.filter((s) => s.projectIds.length >= 3).length;
    return { division: d.division, staff: ds.length, onThreePlus: strained, strain: ds.length ? (strained / ds.length) * 100 : null };
  });
  const strained = staff.filter((s) => s.projectIds.length >= 3).length;
  return { value: staff.length ? (strained / staff.length) * 100 : null, staff: staff.length, strained, divisions };
}

export function adoptionRows(f: TrackerFilter = ALL) {
  return LAUNCHES.filter((l) => inScope(l, f))
    .map((l) => ({ ...l, adoption: (l.active / l.intended) * 100 }))
    .sort((a, b) => a.adoption - b.adoption);
}

export function adoption(f: TrackerFilter = ALL) {
  const rows = adoptionRows(f);
  return { value: rows.length ? rows.reduce((a, r) => a + r.adoption, 0) / rows.length : null, rows };
}

/** KPI 5's secondary measure: projects that involved end users before build. */
export function usersInvolved(f: TrackerFilter = ALL) {
  const ps = projectsIn(f);
  const yes = ps.filter((p) => p.usersInvolved).length;
  return { yes, total: ps.length, value: ps.length ? (yes / ps.length) * 100 : null };
}

const DAY = 86400000;
export const daysBetween = (from: string, to: string) => Math.round((Date.parse(`${to}T00:00:00Z`) - Date.parse(`${from}T00:00:00Z`)) / DAY);

export function completedRows(f: TrackerFilter = ALL, completed = COMPLETED) {
  return completed
    .filter((c) => inScope(completedScope(c), f))
    .map((c) => ({
      ...c,
      daysVsOriginal: daysBetween(c.originalTargetDate, c.completionDate),
      daysVsCurrent: daysBetween(c.targetDate, c.completionDate),
      targetMoved: c.targetDate !== c.originalTargetDate,
    }));
}

export function onTime(f: TrackerFilter = ALL, completed = COMPLETED) {
  const rows = completedRows(f, completed);
  const n = rows.length;
  // EPMO's definition: within 7 days of the current target date.
  const toPlan = rows.filter((r) => r.daysVsCurrent <= 7).length;
  const toOriginal = rows.filter((r) => r.daysVsOriginal <= 0).length;
  const onOrBefore = rows.filter((r) => r.daysVsCurrent <= 0).length;
  const moved = rows.filter((r) => r.targetMoved).length;
  return {
    value: n ? (toPlan / n) * 100 : null,
    original: n ? (toOriginal / n) * 100 : null,
    n,
    toPlan,
    toOriginal,
    onOrBefore,
    moved,
    rows,
  };
}

/** In-progress projects past their current target date (not counted until they complete). */
export const pastTarget = (f: TrackerFilter = ALL): Project[] =>
  projectsIn(f)
    .filter((p) => p.targetDate && p.targetDate < AS_OF)
    .sort((a, b) => (a.targetDate as string).localeCompare(b.targetDate as string));

export function completeness() {
  const rows = COMPLETENESS.map((r) => ({
    ...r,
    noCompletionPct: r.completed ? (r.noCompletionDate / r.completed) * 100 : null,
    noOriginalPct: r.projects ? (r.noOriginalTarget / r.projects) * 100 : null,
  }));
  const total = rows.reduce(
    (a, r) => ({ projects: a.projects + r.projects, completed: a.completed + r.completed, noCompletionDate: a.noCompletionDate + r.noCompletionDate, noOriginalTarget: a.noOriginalTarget + r.noOriginalTarget }),
    { projects: 0, completed: 0, noCompletionDate: 0, noOriginalTarget: 0 },
  );
  return { rows, total: { ...total, noCompletionPct: (total.noCompletionDate / total.completed) * 100, noOriginalPct: (total.noOriginalTarget / total.projects) * 100 } };
}

/** The pulse in scope: one weighted score per quarter. */
export function readiness(f: TrackerFilter = ALL) {
  const cells = PULSE.filter((c) => inScope(c, f));
  const w = cells.reduce((a, c) => a + c.respondents, 0);
  const series = PULSE_QUARTERS.map((q, i) => ({ label: q.label, score: w ? cells.reduce((a, c) => a + c.respondents * c.scores[i], 0) / w : null }));
  return { value: series[series.length - 1].score, series, respondents: w };
}

// ─── the tiles ─────────────────────────────────────────────────────

export interface Tile {
  meta: KpiMeta;
  /** As displayed (rounded); null when nothing in the filter has data. */
  value: number | null;
  display: string;
  status: TileStatus | null;
  /** 12 points; Court-wide this is §5.1 exactly. */
  spark: number[];
  /** The counts behind the value ("80 of 114"). */
  basis: string;
  /** A second figure on the tile (KPI 6 and 7). */
  second?: string;
  /** Said on the tile when part of it does not split by the filter. */
  note?: string;
}

const round = (v: number, d = 0) => Math.round(v * 10 ** d) / 10 ** d;

/** Under a filter, the Court-wide series shifted to end on the filtered value (the division spaces use the same method). */
function shifted(series: number[], value: number | null, clamp: [number, number]) {
  if (value === null) return series;
  const off = value - series[series.length - 1];
  return series.map((v) => Math.max(clamp[0], Math.min(clamp[1], round(v + off, 1))));
}

export function tiles(f: TrackerFilter = ALL): Tile[] {
  const v = valueRealized(f);
  const h = portfolioHealth(f);
  const pr = priorityMix(f);
  const c = capacityStrain(f);
  const a = adoption(f);
  const o = onTime(f);
  const r = readiness(f);
  const make = (id: KpiId, raw: number | null, basis: string, extra: Partial<Tile> = {}): Tile => {
    const meta = kpi(id);
    const value = raw === null ? null : id === 'readiness' ? round(raw, 1) : Math.round(raw);
    return {
      meta,
      value,
      display: value === null ? '—' : id === 'readiness' ? value.toFixed(1) : `${value}%`,
      status: value === null ? null : statusOf(value, meta.target, meta.higherIsBetter),
      spark: id === 'readiness' ? meta.trend : shifted(meta.trend, value, [0, 100]),
      basis,
      ...extra,
    };
  };
  return [
    make('value', v.value, v.scored.length ? `${v.scored.length} benefits scored${v.flagged.length ? `, ${v.flagged.length} not defined` : ''}` : 'No scored benefits in this view'),
    make('health', h.value, h.total ? `${h.by['On track']} of ${h.total} projects` : 'No projects in this view'),
    make('prioritized', pr.value, pr.total ? `${pr.unranked} unranked of ${pr.total}` : 'No projects in this view'),
    make('capacity', c.value, c.staff ? `${c.strained} of ${c.staff} staff` : 'No staff in this view'),
    make('adoption', a.value, a.rows.length ? `${a.rows.length} launch${a.rows.length === 1 ? '' : 'es'}` : 'No launches in this view'),
    make('onTime', o.value, o.n ? `${o.toPlan} of ${o.n} completed` : 'No completed projects in this view', o.n ? { second: `${pct(o.original as number)} to original estimate` } : {}),
    make('readiness', r.value, r.value === null ? 'No pulse responses in this view' : `Quarterly pulse of 5, ${r.respondents.toLocaleString('en-US')} responses`),
  ];
}

/** Every tile improved from October 2025 to September 2026 (readiness by its quarterly pulse). */
export function improvedSinceStart() {
  return KPIS.map((k) => {
    if (k.id === 'readiness') return { id: k.id, improved: PULSE_QUARTERS[PULSE_QUARTERS.length - 1].score > PULSE_QUARTERS[0].score };
    const [first, last] = [k.trend[0], k.trend[k.trend.length - 1]];
    return { id: k.id, improved: k.higherIsBetter ? last > first : last < first };
  });
}

// ─── records for drill-downs and answers ───────────────────────────

export const projectsWhere = (f: TrackerFilter, test: (p: Project) => boolean) => projectsIn(f).filter(test).sort((a, b) => Number(b.sample) - Number(a.sample) || a.id.localeCompare(b.id));
export const offTrackProjects = (f: TrackerFilter = ALL) => projectsWhere(f, (p) => p.status === 'Off track');
export const sampleIds = (ps: Project[]) => ps.filter((p) => p.sample).map((p) => p.id);
export const bucketCount = (ps: Project[], b: Bucket) => ps.filter((p) => p.bucket === b).length;
export { BUCKETS, GOALS, MONTH_LABELS, SAMPLE_PROJECTS, STATUSES };
