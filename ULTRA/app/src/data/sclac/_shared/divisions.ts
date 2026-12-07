/**
 * The Court's 36 courthouses and its divisions (Jeff persona feedback, "Design
 * for all 36 courthouses" and "Add division spaces").
 *
 * Real, from the Court's public courthouse directory (lacourt.ca.gov/apps/
 * courthouse, "All Courthouses", read Oct 2026): every courthouse name and the
 * divisions (case types) each one hears. The regions are plain geography, not
 * the Court's judicial districts, so no district name can be wrong. "Site
 * size" is the number of divisions a courthouse hears, the one size measure
 * the directory itself supports.
 *
 * Illustrative: every value. Only the four sample courthouses carry KPI values
 * (the workbook seed); the other 32 read "Not in sample". Division values are
 * generated deterministically around the seed, labelled illustrative.
 */
import { COURTHOUSES, LATEST_PERIOD, MIN_CELL, type Courthouse } from './constants';
import { KPI_VALUES, kpi, valueAt } from './selectors';

export const DIVISIONS = [
  { id: 'FL', name: 'Family Law' },
  { id: 'CV', name: 'Civil' },
  { id: 'CR', name: 'Criminal' },
  { id: 'PR', name: 'Probate' },
  { id: 'AP', name: 'Appellate' },
  { id: 'TR', name: 'Traffic' },
  { id: 'SC', name: 'Small Claims' },
  { id: 'UD', name: 'Unlawful Detainer' },
  { id: 'DP', name: 'Juvenile Dependency', aggregateOnly: true },
  { id: 'JJ', name: 'Juvenile Justice', aggregateOnly: true },
  { id: 'MH', name: 'Mental Health', aggregateOnly: true },
] as const;
export type DivisionId = (typeof DIVISIONS)[number]['id'];
export const division = (id: string) => DIVISIONS.find((d) => d.id === id) as (typeof DIVISIONS)[number];

/** Views that span divisions rather than sitting inside one. */
export const CROSS_CUTTING = [
  { id: 'SH', name: 'Self-help', note: 'Self-help centers serve every division.' },
  { id: 'LA', name: 'Language access', note: 'Interpreter requests filled on time, by language and courthouse.' },
  { id: 'ADA', name: 'ADA', note: 'Accommodation requests and access, a component of the access index.' },
] as const;

export const AGGREGATE_NOTE =
  'Juvenile and mental health matters carry confidentiality protections, so this space shows aggregate measures only: no courthouse split and no case-level detail.';

export type Region = 'Central Los Angeles' | 'San Fernando Valley' | 'San Gabriel Valley' | 'North County' | 'Westside' | 'South Bay and Harbor' | 'Southeast';
export const REGIONS: Region[] = ['Central Los Angeles', 'San Fernando Valley', 'San Gabriel Valley', 'North County', 'Westside', 'South Bay and Harbor', 'Southeast'];

export interface Site {
  name: string;
  region: Region;
  divisions: DivisionId[];
  /** The sample courthouse whose seed values this site carries. */
  sample?: Courthouse;
}

const S = (name: string, region: Region, divisions: DivisionId[], sample?: Courthouse): Site => ({ name, region, divisions, sample });

/** All 36, alphabetical as the directory lists them. */
export const SITES: Site[] = [
  S('Airport Courthouse', 'Westside', ['CR']),
  S('Alfred J. McCourtney Juvenile Justice Center Courthouse', 'North County', ['DP']),
  S('Alhambra Courthouse', 'San Gabriel Valley', ['CV', 'CR']),
  S('Bellflower Courthouse', 'Southeast', ['CR', 'SC']),
  S('Beverly Hills Courthouse', 'Westside', ['CV', 'SC', 'TR']),
  S('Burbank Courthouse', 'San Fernando Valley', ['CV', 'CR']),
  S('Catalina Courthouse', 'South Bay and Harbor', ['CR']),
  S('Central Arraignment Courthouse', 'Central Los Angeles', ['CR']),
  S('Chatsworth Courthouse', 'San Fernando Valley', ['CV', 'FL', 'SC', 'TR', 'UD']),
  S('Clara Shortridge Foltz Criminal Justice Center', 'Central Los Angeles', ['CR']),
  S('Compton Courthouse', 'Southeast', ['CV', 'CR', 'FL', 'DP', 'JJ', 'SC', 'TR', 'UD'], 'Compton'),
  S('Downey Courthouse', 'Southeast', ['CR', 'TR']),
  S('East Los Angeles Courthouse', 'Central Los Angeles', ['JJ']),
  S("Edmund D. Edelman Children's Courthouse", 'Central Los Angeles', ['DP']),
  S('El Monte Courthouse', 'San Gabriel Valley', ['CR', 'TR']),
  S('Glendale Courthouse', 'San Fernando Valley', ['CV', 'CR', 'FL', 'TR']),
  S('Governor George Deukmejian Courthouse', 'South Bay and Harbor', ['CV', 'CR', 'FL', 'JJ', 'SC', 'TR', 'UD'], 'Long Beach'),
  S('Hollywood Courthouse', 'Central Los Angeles', ['MH']),
  S('Inglewood Courthouse', 'South Bay and Harbor', ['CV', 'CR', 'SC', 'TR', 'UD']),
  S('Inglewood Juvenile Courthouse', 'South Bay and Harbor', ['JJ']),
  S('Metropolitan Courthouse', 'Central Los Angeles', ['CR', 'FL', 'TR']),
  S('Michael Antonovich Antelope Valley Courthouse', 'North County', ['CV', 'CR', 'FL', 'JJ', 'PR', 'SC', 'TR', 'UD']),
  S('Norwalk Courthouse', 'Southeast', ['CV', 'CR', 'MH', 'UD']),
  S('Pasadena Courthouse', 'San Gabriel Valley', ['CV', 'CR', 'FL', 'SC', 'TR', 'UD']),
  S('Pomona Courthouse South', 'San Gabriel Valley', ['CV', 'CR', 'FL', 'DP', 'JJ']),
  S('San Fernando Courthouse', 'San Fernando Valley', ['CV', 'CR', 'TR']),
  S('Santa Clarita Courthouse', 'North County', ['CR', 'TR']),
  S('Santa Monica Courthouse', 'Westside', ['CV', 'FL', 'SC', 'TR', 'UD']),
  S('Spring Street Courthouse', 'Central Los Angeles', ['CV']),
  S('Stanley Mosk Courthouse', 'Central Los Angeles', ['AP', 'CV', 'FL', 'PR', 'SC', 'UD'], 'Stanley Mosk'),
  S('Sylmar Juvenile Courthouse', 'San Fernando Valley', ['JJ']),
  S('Torrance Courthouse', 'South Bay and Harbor', ['CV', 'CR', 'FL', 'TR']),
  S('Van Nuys Courthouse East', 'San Fernando Valley', ['CV', 'FL', 'SC', 'UD'], 'Van Nuys'),
  S('Van Nuys Courthouse West', 'San Fernando Valley', ['CV', 'CR', 'TR']),
  S('West Covina Courthouse', 'San Gabriel Valley', ['CV', 'CR', 'SC', 'TR', 'UD']),
  S('Whittier Courthouse', 'Southeast', ['FL']),
];

export const siteFor = (c: Courthouse) => SITES.find((s) => s.sample === c) as Site;
export const sitesHearing = (divisionId: string) => SITES.filter((s) => (s.divisions as readonly string[]).includes(divisionId));

/**
 * Like-for-like: with a division chosen, a site's peers are the other sites
 * that hear it; otherwise, the sites that share at least half of its
 * divisions. Comparing a juvenile courthouse with a civil one says nothing.
 */
export const peersOf = (site: Site, divisionId?: string) =>
  SITES.filter((s) => {
    if (s.name === site.name) return false;
    if (divisionId) return (s.divisions as readonly string[]).includes(divisionId);
    const shared = s.divisions.filter((d) => site.divisions.includes(d)).length;
    return shared >= Math.ceil(site.divisions.length / 2);
  });

/** A responses count under this is a thin sample: shown, flagged, and not compared. */
export const SMALL_SAMPLE = 100;
export const sampleFlag = (n: number | null | undefined) =>
  n == null ? null : n < MIN_CELL ? 'Suppressed (under 30)' : n < SMALL_SAMPLE ? 'Small sample' : null;

// ─── illustrative division values ───────────────────────────────────

function rng(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** The division KPIs every division space carries, in order. */
export const DIVISION_KPIS = ['K11', 'K15', 'K12', 'K05', 'K40'];

/**
 * An illustrative division value for a KPI at a sample courthouse: the seed
 * value nudged by a fixed per-division offset, so every division has the same
 * shape and none is singled out.
 */
export function divisionValue(kpiId: string, divisionId: string, c: Courthouse): { value: number; n: number | null } | null {
  const site = siteFor(c);
  if (!site || !(site.divisions as readonly string[]).includes(divisionId)) return null;
  const base = valueAt(kpiId, c);
  if (!base) return null;
  const r = rng(kpiId.charCodeAt(2) * 131 + divisionId.charCodeAt(0) * 17 + divisionId.charCodeAt(1) * 7 + COURTHOUSES.indexOf(c));
  const k = kpi(kpiId);
  const spread = k.unit === 'Minutes' ? 0.12 : k.unit === '%' ? 0.06 : 0.04;
  const value = base.value * (1 + (r() - 0.5) * 2 * spread);
  const n = base.n == null ? null : Math.max(12, Math.round(base.n * (0.15 + r() * 0.5)));
  return { value: k.unit === '%' ? Math.min(0.99, value) : value, n };
}

// ─── user types and languages ───────────────────────────────────────

export const USER_TYPES = ['Self-represented litigants', 'Attorneys', 'Jurors', 'Other court users'] as const;

/** Public benchmark (real, national): NCSC's 2024 poll on help for people without an attorney. */
export const SRL_BENCHMARK = {
  text: 'About one in four Americans think courts do enough to help people without an attorney.',
  source: 'NCSC 2024 State of the State Courts poll (national)',
};

/** Illustrative split of next-step clarity by user type, around the sample value. */
export function byUserType(kpiId = 'K05') {
  const latest = KPI_VALUES.filter((v) => v.kpiId === kpiId && v.period === LATEST_PERIOD);
  const total = latest.reduce((a, r) => a + (r.n ?? 0), 0);
  const mean = latest.reduce((a, r) => a + r.value, 0) / Math.max(1, latest.length);
  const SHAPE: Record<(typeof USER_TYPES)[number], [number, number]> = {
    'Self-represented litigants': [-0.07, 0.58],
    Attorneys: [0.11, 0.18],
    Jurors: [0.06, 0.06],
    'Other court users': [0.02, 0.18],
  };
  return USER_TYPES.map((t) => ({ userType: t, value: Math.min(0.99, mean + SHAPE[t][0]), n: Math.round(total * SHAPE[t][1]) }));
}
