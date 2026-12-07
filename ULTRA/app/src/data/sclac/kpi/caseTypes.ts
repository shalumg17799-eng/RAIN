/**
 * Ask AI: the case-type rows behind Clearance Rate by Case Type, Time to
 * Disposition and cost per case (Oct 18 requirements, Data section).
 *
 * Clearance is published as an annual figure per case type (FY 2024-25 is the
 * latest shown), with a rolling 12-month line beneath it that averages to the
 * annual rate. Time to disposition is held to each case type's time goal.
 * Courthouse values are the case type's value plus a per-site offset,
 * balanced so the courthouses that hear a case type average to its total.
 */
import { CASE_TYPES, SITES, balance, caseType, rng, seedOf, type CaseTypeId, type Site } from './places';
import { path } from './bands';

interface ClearanceRow {
  /** FY 2024-25, the latest published annual rate. */
  fy2425: number;
  /** FY 2023-24, the prior year. */
  fy2324: number;
}

export const CLEARANCE: Record<CaseTypeId, ClearanceRow> = {
  felony: { fy2425: 87, fy2324: 91 },
  misdemeanor: { fy2425: 98, fy2324: 99 },
  infractions: { fy2425: 104, fy2324: 102 },
  family: { fy2425: 96, fy2324: 97 },
  probate: { fy2425: 99, fy2324: 100 },
  mental_health: { fy2425: 101, fy2324: 100 },
  civil_unlimited: { fy2425: 83, fy2324: 92 },
  civil_limited: { fy2425: 97, fy2324: 98 },
  small_claims: { fy2425: 103, fy2324: 101 },
  unlawful_detainer: { fy2425: 115, fy2324: 108 },
  dependency: { fy2425: 100, fy2324: 101 },
  juvenile_justice: { fy2425: 102, fy2324: 103 },
  appeals: { fy2425: 98, fy2324: 99 },
};

/**
 * The rolling 12-month clearance line, October 2024 to September 2026. In
 * October 2024 the window is still mostly FY 2023-24; by June 2025 it is
 * exactly FY 2024-25, and it holds near that rate after.
 */
export const clearanceSeries = (id: CaseTypeId) => {
  const r = CLEARANCE[id];
  const start = Math.round((0.75 * r.fy2324 + 0.25 * r.fy2425) * 10) / 10;
  return path([[0, start], [8, r.fy2425], [15, r.fy2425], [23, r.fy2425]], 0.6, seedOf(id) % 997, 1);
};

/** Median age, in days, of pending civil unlimited cases: the context read with civil clearance. */
export const CIVIL_CASE_AGE = path([[0, 301], [8, 318], [16, 337], [23, 352]], 2, 41, 0);

// ─── time to disposition ───────────────────────────────────────────

export interface DispositionGoal {
  goal: number;
  goalText: string;
  /** Latest (Sep 2026) share within goal, then the 24-month path. */
  latest: number;
  start: number;
  medianDays: number;
}

/** Case types held to a time goal. The rest report median days only. */
export const DISPOSITION_GOALS: Partial<Record<CaseTypeId, DispositionGoal>> = {
  civil_unlimited: { goal: 75, goalText: '75% within 12 months (civil unlimited, Standard 2.2; also 85% in 18, 100% in 24)', latest: 71, start: 74.6, medianDays: 298 },
  // Family law has its own goals: California Rules of Court rule 5.83(c)(5).
  family: { goal: 75, goalText: '75% within 12 months (family law, Rule 5.83; also 20% in 6, 90% in 18)', latest: 70, start: 73.4, medianDays: 312 },
  misdemeanor: { goal: 90, goalText: '90% within 30 days', latest: 91, start: 90.4, medianDays: 24 },
  felony: { goal: 100, goalText: 'within 1 year', latest: 98, start: 98.4, medianDays: 141 },
};

/** Median days to disposition for case types without a time goal. */
export const MEDIAN_DAYS: Partial<Record<CaseTypeId, number>> = {
  infractions: 63,
  probate: 268,
  mental_health: 41,
  civil_limited: 184,
  small_claims: 92,
  unlawful_detainer: 48,
  dependency: 274,
  juvenile_justice: 118,
  appeals: 231,
};

export const dispositionSeries = (id: CaseTypeId) => {
  const g = DISPOSITION_GOALS[id];
  if (!g) return null;
  const mid = Math.round(((g.start + g.latest) / 2) * 10) / 10;
  return path([[0, g.start], [12, mid], [23, g.latest]], 0.5, seedOf(`ttd-${id}`) % 997, 1);
};

/** Within goal is green, within 5 points below yellow, more than 5 below red. */
export const dispositionBand = (value: number, goal: number) => (value >= goal ? 'green' : value >= goal - 5 ? 'yellow' : 'red');

// ─── cost per case ─────────────────────────────────────────────────

const COST_OFFSETS: Record<CaseTypeId, number> = {
  felony: 0.8, misdemeanor: -0.9, infractions: -1.4, family: 0.9, probate: 1.2, mental_health: -0.2,
  civil_unlimited: 2.1, civil_limited: -0.6, small_claims: -1.1, unlawful_detainer: 0.3, dependency: -0.3, juvenile_justice: 0.6, appeals: -1.2,
};
/** Dispositions per case type, for weighting (thousands a year). */
const DISPOSITIONS: Record<CaseTypeId, number> = {
  felony: 32, misdemeanor: 118, infractions: 410, family: 54, probate: 14, mental_health: 9,
  civil_unlimited: 61, civil_limited: 72, small_claims: 38, unlawful_detainer: 44, dependency: 21, juvenile_justice: 8, appeals: 3,
};

/** Cost per case index by case type, FY 2025-26, balanced to the Court-wide index. */
export const costByCaseType = (total = 100) =>
  balance(
    total,
    CASE_TYPES.map((c) => ({ id: c.id, name: c.name, weight: DISPOSITIONS[c.id], offset: COST_OFFSETS[c.id] })),
  );

// ─── courthouse values ─────────────────────────────────────────────

/**
 * A case type's latest value at each courthouse that hears it, balanced by
 * filings so the sites average to the case type's own value.
 */
export function siteValues(kind: 'clearance' | 'disposition', id: CaseTypeId): Array<{ site: Site; value: number }> {
  const ct = caseType(id);
  const total = kind === 'clearance' ? CLEARANCE[id].fy2425 : DISPOSITION_GOALS[id]?.latest;
  if (total == null) return [];
  const sites = SITES.filter((s) => s.codes.includes(ct.code));
  const spread = kind === 'clearance' ? 7 : 4;
  const parts = sites.map((s) => {
    const r = rng(seedOf(`${kind}-${id}-${s.id}`));
    return { site: s, weight: s.filings, offset: (r() - 0.5) * 2 * spread };
  });
  return balance(total, parts, 0).map((p) => ({ site: p.site, value: kind === 'disposition' ? Math.min(100, p.value) : p.value }));
}
