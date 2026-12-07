/** Declarations split out of breakdowns.ts to keep it under 400 lines; behaviour unchanged. */
import { DIVISIONS, MIN_RESPONSES, SITES, SMALL_SAMPLE, balance, rng, seedOf, type CaseTypeId, type DivisionId, type Site } from './places';
import type { Band } from './bands';
import { type Measure } from './measures';

export type Scope = { kind: 'court' } | { kind: 'division'; id: DivisionId } | { kind: 'site'; id: string };

export const COURT: Scope = { kind: 'court' };

export interface Row {
  label: string;
  value: string;
  raw?: number;
  n?: number | null;
  /** "Small sample" or "Suppressed (under 30)". */
  flag?: string | null;
  band?: Band | null;
  /** A second column, e.g. a prior year or a goal. */
  extra?: string;
  /** Every cell, when a table has more columns than label, value, extra and responses. */
  cells?: string[];
}

export interface Table {
  id: string;
  title: string;
  columns: string[];
  rows: Row[];
  note?: string;
}

export const sampleFlag = (n: number | null | undefined) => (n == null ? null : n < MIN_RESPONSES ? `Suppressed (under ${MIN_RESPONSES} responses)` : n < SMALL_SAMPLE ? 'Small sample' : null);

// ─── weights ───────────────────────────────────────────────────────

/** Staff headcount by division (aggregate). */
export const DIVISION_STAFF: Record<DivisionId, number> = { D1: 1350, D2: 1050, D3: 900, D4: 420, D5: 1100, D6: 415 };

/** Share of court users each division serves, for court-user measures. */
export const DIVISION_USERS: Record<DivisionId, number> = { D1: 55, D2: 12, D3: 20, D4: 5, D5: 5, D6: 3 };

export const STAFF_MEASURES = new Set(['upskilling', 'compliance-training', 'engagement', 'supervisor-coaching', 'cs-training-coverage']);

export const latest = (m: Measure) => m.series[m.series.length - 1];

export const fmtV = (m: Measure, v: number) => m.format(v);

/** Headline case type per division, for clearance and time to disposition. */
export const HEADLINE_CASE: Record<string, Partial<Record<DivisionId, CaseTypeId>>> = {
  'clearance-rate': { D1: 'felony', D2: 'family', D3: 'civil_unlimited', D4: 'dependency', D6: 'appeals' },
  'time-to-disposition': { D1: 'felony', D2: 'family', D3: 'civil_unlimited' },
};

export const SITE_CASE_ORDER: CaseTypeId[] = ['civil_unlimited', 'felony', 'family', 'misdemeanor', 'unlawful_detainer', 'dependency', 'juvenile_justice', 'probate', 'appeals'];

/** A measure's latest value in each division, balanced to the Court-wide value. */
export function divisionValues(m: Measure): Array<{ id: DivisionId; value: number; n?: number }> {
  const total = latest(m);
  const staff = STAFF_MEASURES.has(m.id);
  const spread = staff ? 4 : m.id === 'online-self-service' ? 6 : 3;
  const parts = DIVISIONS.map((d) => ({
    id: d.id as DivisionId,
    weight: staff ? DIVISION_STAFF[d.id] : DIVISION_USERS[d.id],
    offset: (rng(seedOf(`${m.id}-${d.id}`))() - 0.5) * 2 * spread,
  }));
  const share = (id: DivisionId) => (staff ? DIVISION_STAFF[id] : DIVISION_USERS[id]) / parts.reduce((a, p) => a + p.weight, 0);
  return balance(total.value, parts).map((p) => ({ id: p.id, value: Math.min(100, p.value), ...(total.n ? { n: Math.round(total.n * share(p.id)) } : {}) }));
}

/** A measure's latest value at each courthouse, balanced by site size. */
export function siteValuesFor(m: Measure): Array<{ site: Site; value: number; n?: number }> {
  const total = latest(m);
  const spread = m.id === 'interpreter-requests-filled' ? 3 : 4;
  const all = SITES.reduce((a, s) => a + s.filings, 0);
  const parts = SITES.map((s) => ({ site: s, weight: s.filings, offset: (rng(seedOf(`${m.id}-${s.id}`))() - 0.5) * 2 * spread }));
  return balance(total.value, parts).map((p) => ({
    site: p.site,
    value: Math.min(100, p.value),
    ...(total.n ? { n: Math.round((total.n * p.site.filings) / all) } : {}),
  }));
}

// ─── the scorecard filter ──────────────────────────────────────────
export interface ScopedView {
  value: number;
  /** History for the sparkline, oldest first. */
  series: number[];
  /** What the value is, when not the measure's own headline ("Felony", "Family Law"). */
  subject?: string;
  n?: number;
  band?: Band | null;
  goalText?: string;
  /** The point its trend compares with, when the series smooths it away (clearance: the prior fiscal year). */
  prior?: { value: number; label: string };
}
