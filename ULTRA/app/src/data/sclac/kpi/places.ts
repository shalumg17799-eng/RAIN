/**
 * Ask AI: the Court's six operations divisions, its 12 districts and all
 * 36 courthouses (Oct 18 requirements, "Divisions and courthouses").
 *
 * Courthouse names and district grouping follow the Court's courthouse
 * locations page, including its placement of Airport Courthouse in the West
 * District. The case types each courthouse hears come from the Court's public
 * directory and drive the like-for-like peer groups.
 */

/** A deterministic generator, so every load of the demo shows the same values. */
export function rng(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** A stable numeric seed from a string. */
export const seedOf = (s: string) => [...s].reduce((h, c) => (Math.imul(h, 31) + c.charCodeAt(0)) >>> 0, 7);

// ─── divisions and case areas ───────────────────────────────────────

export const DIVISIONS = [
  { id: 'D1', number: 'One', name: 'Criminal and Traffic', areas: ['Felony', 'Misdemeanor', 'Infractions and traffic'] },
  { id: 'D2', number: 'Two', name: 'Family, Probate and Mental Health', areas: ['Family Law', 'Family Court Services', 'Probate', 'Mental Health', 'Self-Help Centers'] },
  { id: 'D3', number: 'Three', name: 'Civil', areas: ['Civil unlimited', 'Civil limited', 'Small claims', 'Unlawful detainer', 'ADR'] },
  { id: 'D4', number: 'Four', name: 'Juvenile', areas: ['Juvenile Dependency', 'Juvenile Justice'] },
  { id: 'D5', number: 'Five', name: 'Courtroom Support', areas: ['Interpreters and language access', 'Court reporters', 'Judicial assistants', 'Assignments', 'Temporary judges'] },
  { id: 'D6', number: 'Six', name: 'Juror Services and Appeals', areas: ['Juror Services', 'Appeals', 'Appellate Division', 'Records, exhibits and archives'] },
] as const;
export type DivisionId = (typeof DIVISIONS)[number]['id'];
export const division = (id: string) => DIVISIONS.find((d) => d.id === id) as (typeof DIVISIONS)[number];
export const divisionLabel = (id: string) => {
  const d = division(id);
  return `Division ${d.number}: ${d.name}`;
};

/** Juvenile matters and mental health matters carry confidentiality protections. */
export const AGGREGATE_AREAS = ['Mental Health', 'Juvenile Dependency', 'Juvenile Justice'];
export const AGGREGATE_NOTE =
  'Juvenile and mental health matters carry confidentiality protections, so they show aggregate measures only: no courthouse split and no case-level detail.';

/**
 * Case types the case measures report on, with the division that hears them.
 * `code` is the directory's case-type code each courthouse lists.
 */
export const CASE_TYPES = [
  { id: 'felony', name: 'Felony', division: 'D1', code: 'CR' },
  { id: 'misdemeanor', name: 'Misdemeanor', division: 'D1', code: 'CR' },
  { id: 'infractions', name: 'Infractions and traffic', division: 'D1', code: 'TR' },
  { id: 'family', name: 'Family Law', division: 'D2', code: 'FL' },
  { id: 'probate', name: 'Probate', division: 'D2', code: 'PR' },
  { id: 'mental_health', name: 'Mental Health', division: 'D2', code: 'MH' },
  { id: 'civil_unlimited', name: 'Civil unlimited', division: 'D3', code: 'CV' },
  { id: 'civil_limited', name: 'Civil limited', division: 'D3', code: 'CV' },
  { id: 'small_claims', name: 'Small claims', division: 'D3', code: 'SC' },
  { id: 'unlawful_detainer', name: 'Unlawful detainer', division: 'D3', code: 'UD' },
  { id: 'dependency', name: 'Juvenile Dependency', division: 'D4', code: 'DP' },
  { id: 'juvenile_justice', name: 'Juvenile Justice', division: 'D4', code: 'JJ' },
  { id: 'appeals', name: 'Appellate Division', division: 'D6', code: 'AP' },
] as const;
export type CaseTypeId = (typeof CASE_TYPES)[number]['id'];
export const caseType = (id: string) => CASE_TYPES.find((c) => c.id === id) as (typeof CASE_TYPES)[number];

/** Annual new filings per case type at a typical courthouse that hears it (site size). */
const FILINGS_BASE: Record<string, number> = { CR: 9000, TR: 14000, CV: 6000, FL: 4500, PR: 2500, MH: 3000, SC: 2500, UD: 3500, DP: 6000, JJ: 2500, AP: 1200 };

// ─── districts and courthouses ──────────────────────────────────────

export const DISTRICTS = ['Central', 'East', 'North', 'North Central', 'North Valley', 'Northeast', 'Northwest', 'South', 'South Central', 'Southeast', 'Southwest', 'West'] as const;
export type District = (typeof DISTRICTS)[number];

export interface Site {
  id: string;
  name: string;
  district: District;
  /** Directory case-type codes the courthouse hears. */
  codes: string[];
  /** Operations divisions with work at this site. */
  divisions: DivisionId[];
  /** Annual new filings: site size in Jeff's view. */
  filings: number;
  /** Staff headcount: site size in Nancy's view. */
  staff: number;
}

/** [name, district, codes, size multiplier] in the Court's own listing order. */
const RAW: Array<[string, District, string[], number]> = [
  ['Central Arraignment Courthouse', 'Central', ['CR'], 2],
  ["Edmund D. Edelman Children's Courthouse", 'Central', ['DP'], 2.4],
  ['Stanley Mosk Courthouse', 'Central', ['AP', 'CV', 'FL', 'PR', 'SC', 'UD'], 3],
  ['Clara Shortridge Foltz Criminal Justice Center', 'Central', ['CR'], 4],
  ['East Los Angeles Courthouse', 'Central', ['JJ'], 1],
  ['Hollywood Courthouse', 'Central', ['MH'], 1],
  ['Spring Street Courthouse', 'Central', ['CV'], 1.6],
  ['Metropolitan Courthouse', 'Central', ['CR', 'FL', 'TR'], 2.2],
  ['El Monte Courthouse', 'East', ['CR', 'TR'], 1],
  ['Pomona Courthouse', 'East', ['CV', 'CR', 'FL', 'DP', 'JJ'], 1.1],
  ['West Covina Courthouse', 'East', ['CV', 'CR', 'SC', 'TR', 'UD'], 1],
  ['Alfred J. McCourtney Juvenile Justice Center', 'North', ['DP'], 0.8],
  ['Michael D. Antonovich Antelope Valley Courthouse', 'North', ['CV', 'CR', 'FL', 'JJ', 'PR', 'SC', 'TR', 'UD'], 1.1],
  ['Burbank Courthouse', 'North Central', ['CV', 'CR'], 0.8],
  ['Glendale Courthouse', 'North Central', ['CV', 'CR', 'FL', 'TR'], 0.9],
  ['Chatsworth Courthouse', 'North Valley', ['CV', 'FL', 'SC', 'TR', 'UD'], 0.9],
  ['Santa Clarita Courthouse', 'North Valley', ['CR', 'TR'], 0.8],
  ['San Fernando Courthouse', 'North Valley', ['CV', 'CR', 'TR'], 0.9],
  ['Sylmar Juvenile Courthouse', 'North Valley', ['JJ'], 0.7],
  ['Alhambra Courthouse', 'Northeast', ['CV', 'CR'], 0.9],
  ['Pasadena Courthouse', 'Northeast', ['CV', 'CR', 'FL', 'SC', 'TR', 'UD'], 1],
  ['Van Nuys East Courthouse', 'Northwest', ['CV', 'FL', 'SC', 'UD'], 1.2],
  ['Van Nuys West Courthouse', 'Northwest', ['CV', 'CR', 'TR'], 1.2],
  ['Catalina Courthouse', 'South', ['CR'], 0.03],
  ['Governor George Deukmejian Courthouse', 'South', ['CV', 'CR', 'FL', 'JJ', 'SC', 'TR', 'UD'], 1.4],
  ['Compton Courthouse', 'South Central', ['CV', 'CR', 'FL', 'DP', 'JJ', 'SC', 'TR', 'UD'], 1.3],
  ['Bellflower Courthouse', 'Southeast', ['CR', 'SC'], 0.7],
  ['Downey Courthouse', 'Southeast', ['CR', 'TR'], 0.9],
  ['Norwalk Courthouse', 'Southeast', ['CV', 'CR', 'MH', 'UD'], 1],
  ['Whittier Courthouse', 'Southeast', ['FL'], 0.7],
  ['Inglewood Courthouse', 'Southwest', ['CV', 'CR', 'SC', 'TR', 'UD'], 1],
  ['Inglewood Juvenile Courthouse', 'Southwest', ['JJ'], 0.6],
  ['Torrance Courthouse', 'Southwest', ['CV', 'CR', 'FL', 'TR'], 1],
  ['Airport Courthouse', 'West', ['CR'], 0.9],
  ['Beverly Hills Courthouse', 'West', ['CV', 'SC', 'TR'], 0.7],
  ['Santa Monica Courthouse', 'West', ['CV', 'FL', 'SC', 'TR', 'UD'], 0.9],
];

const DIVISION_OF_CODE: Record<string, DivisionId> = { CR: 'D1', TR: 'D1', FL: 'D2', PR: 'D2', MH: 'D2', CV: 'D3', SC: 'D3', UD: 'D3', DP: 'D4', JJ: 'D4', AP: 'D6' };
const slug = (s: string) => s.toLowerCase().replace(/'/g, '').replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');

export const SITES: Site[] = RAW.map(([name, district, codes, mult]) => {
  const r = rng(seedOf(name));
  const raw = codes.reduce((a, c) => a + FILINGS_BASE[c], 0) * mult * (0.85 + r() * 0.3);
  const filings = Math.max(400, Math.round(raw / 100) * 100);
  const divs = new Set<DivisionId>(codes.map((c) => DIVISION_OF_CODE[c]));
  // Every courthouse has courtroom support; jury trials run where criminal or civil is heard.
  divs.add('D5');
  if (codes.includes('CR') || codes.includes('CV')) divs.add('D6');
  return {
    id: slug(name),
    name,
    district,
    codes,
    divisions: DIVISIONS.map((d) => d.id).filter((id) => divs.has(id)),
    filings,
    staff: Math.max(6, Math.round(filings / 140)),
  };
});

export const site = (id: string) => SITES.find((s) => s.id === id) as Site;
export const sitesInDistrict = (d: District) => SITES.filter((s) => s.district === d);
export const sitesHearing = (divisionId: string) => SITES.filter((s) => s.divisions.includes(divisionId as DivisionId));
export const sitesHearingCode = (code: string) => SITES.filter((s) => s.codes.includes(code));

/** Staff groups below this size are suppressed (aggregate-only rule). */
export const MIN_STAFF_GROUP = 10;
/** Survey groups below this many responses are suppressed; under SMALL_SAMPLE they are flagged. */
export const MIN_RESPONSES = 30;
export const SMALL_SAMPLE = 100;

/**
 * Like-for-like: with a case area chosen, a site's peers are the other sites
 * that hear it; otherwise, the sites that share at least half of its case types.
 */
export const peersOf = (s: Site, code?: string) =>
  SITES.filter((o) => {
    if (o.id === s.id) return false;
    if (code) return o.codes.includes(code);
    const shared = o.codes.filter((c) => s.codes.includes(c)).length;
    return shared >= Math.ceil(s.codes.length / 2);
  });

/** Plain description of what a courthouse hears, for tables. */
const CODE_LABEL: Record<string, string> = { CR: 'Criminal', TR: 'Traffic', FL: 'Family', PR: 'Probate', MH: 'Mental health', CV: 'Civil', SC: 'Small claims', UD: 'Unlawful detainer', DP: 'Dependency', JJ: 'Juvenile justice', AP: 'Appeals' };
export const hearsLabel = (s: Site) => s.codes.map((c) => CODE_LABEL[c]).join(', ');
export const CODE_NAMES = CODE_LABEL;

/**
 * Values for parts that roll up exactly to a whole: each part is the whole
 * plus its offset, re-centred so the weighted average of the parts equals the
 * whole ("breakdowns sum to Court-wide totals").
 */
export function balance<T extends { weight: number; offset: number }>(total: number, parts: T[], decimals = 1) {
  const w = parts.reduce((a, p) => a + p.weight, 0) || 1;
  const centre = parts.reduce((a, p) => a + p.weight * p.offset, 0) / w;
  const f = 10 ** decimals;
  return parts.map((p) => ({ ...p, value: Math.round((total + p.offset - centre) * f) / f }));
}
