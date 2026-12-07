/**
 * The Court Experience Index (CX program view feedback, Oct 15).
 *
 * Five equally weighted voices, each built from named measures, every measure
 * indexed to its own baseline quarter (Oct–Dec 2025 = 100) in the direction
 * that is good for people. The 32 measures are the feedback's measure table less "calls
 * transferred between centers" (outside the diagram), plus the diagram's
 * strategy column. That gives the feedback's split exactly: 13 have data at the Court
 * today, 13 exist but are not shared or need confirming, 6 are not collected.
 *
 * Values. Only the 13 measures whose data exists at the Court carry a series,
 * and the prototype has no Court files, so those series are illustrative,
 * generated here deterministically. Three are the workbook's own monthly seed
 * read at each quarter's last month (self-help wait, filing rejections,
 * hearing appearance), so the index quotes exactly the scorecard's figure. One is a figure the
 * Court has stated (every one of the EPMO's 114 projects is tied to a focus
 * area), so it is the one input labelled Court data.
 *
 * Rules enforced here, not left to the talk track:
 *  - a direction word only beyond normal quarter-to-quarter variation, two
 *    quarters running, and only when every input is Court data;
 *  - the overall score is a preview while fewer than half the measures have data;
 *  - a finding takes the label of its least real input.
 */
import { KPI_VALUES, courtWide, fmt } from './selectors';
import { VOICE_LABEL, type Voice } from './constants';

export const QUARTERS = ['2024-Q4', '2025-Q1', '2025-Q2', '2025-Q3', '2025-Q4', '2026-Q1', '2026-Q2', '2026-Q3'] as const;
export type Quarter = (typeof QUARTERS)[number];
export const BASELINE_QUARTER: Quarter = '2025-Q4';
export const LATEST_QUARTER: Quarter = '2026-Q3';
/** Quarters before the baseline set each measure's normal variation. */
const HISTORY = QUARTERS.slice(0, QUARTERS.indexOf(BASELINE_QUARTER) + 1);
const SCORED = QUARTERS.slice(QUARTERS.indexOf(BASELINE_QUARTER));

export const quarterLabel = (q: string) => {
  const [y, n] = q.split('-Q');
  return `${['Jan–Mar', 'Apr–Jun', 'Jul–Sep', 'Oct–Dec'][Number(n) - 1]} ${y}`;
};
export const quarterShort = (q: string) => q.replace('-', ' ');

/** At the Court today (the feedback's statuses). */
export type Availability = 'data' | 'pending' | 'none';
export const AVAILABILITY_LABEL: Record<Availability, string> = {
  data: 'Has data',
  pending: 'Exists, not shared or to confirm',
  none: 'Not collected',
};

/** What a value on screen rests on. */
export type DataType = 'court' | 'illustrative' | 'none';

export type JourneyStage = 'Preparing' | 'Arriving and finding the way' | 'Getting help' | 'Filing' | 'The hearing' | 'After the visit';
export const JOURNEY_STAGES: JourneyStage[] = ['Preparing', 'Arriving and finding the way', 'Getting help', 'Filing', 'The hearing', 'After the visit'];

export interface Measure {
  id: string;
  name: string;
  voice: Voice;
  source: string;
  ownerGroup: string;
  /** The feedback's wording for where it stands. */
  statusToday: string;
  availability: Availability;
  unit: '%' | 'Minutes' | 'Per 10,000' | 'Score';
  betterWhen: 'Higher' | 'Lower';
  stage?: JourneyStage;
  /** Scorecard KPI it shares a value with. */
  kpiId?: string;
  /** Shown as an index trend only, never as a raw figure (labour-sensitive). */
  trendOnly?: boolean;
  note?: string;
}

const M = (m: Measure) => m;

export const MEASURES: Measure[] = [
  // ── Court users (Customer) ──
  M({ id: 'C1', name: 'Public commentary sentiment, by theme', voice: 'Customer', source: 'Social media pull (public reviews)', ownerGroup: 'CX program', statusToday: 'Exists', availability: 'data', unit: '%', betterWhen: 'Higher', stage: 'After the visit', note: 'Share of public comments that are positive.' }),
  M({ id: 'C2', name: 'Call reasons', voice: 'Customer', source: 'IT Service Desk tickets (top incidents and requests, reported monthly); division call center logs', ownerGroup: 'IT; each operations division', statusToday: 'Exists for IT; divisions will share once they track it', availability: 'data', unit: '%', betterWhen: 'Lower', stage: 'Getting help', note: 'Share of remote hearing calls that are reassurance questions (where to check in, whether it worked, where the case number is).' }),
  M({ id: 'C3', name: 'Access and fairness ratings', voice: 'Customer', source: 'Access and Fairness survey (CourTools), not yet run', ownerGroup: 'EPMO', statusToday: 'Not yet', availability: 'none', unit: 'Score', betterWhen: 'Higher', stage: 'Arriving and finding the way' }),
  M({ id: 'C4', name: 'Next-step clarity', voice: 'Customer', source: 'Post-visit survey', ownerGroup: 'CX program', statusToday: 'Not yet', availability: 'none', unit: '%', betterWhen: 'Higher', stage: 'After the visit', kpiId: 'K05' }),
  // ── Operations (Process) ──
  M({ id: 'P1', name: 'Self-help wait time', voice: 'Process', source: 'Self-help queuing system', ownerGroup: 'Operations', statusToday: 'Exists', availability: 'data', unit: 'Minutes', betterWhen: 'Lower', stage: 'Getting help', kpiId: 'K12' }),
  M({ id: 'P2', name: 'Filing rejection rate', voice: 'Process', source: 'Division case management systems', ownerGroup: 'Operations, IT', statusToday: 'Exists', availability: 'data', unit: '%', betterWhen: 'Lower', stage: 'Filing', kpiId: 'K11' }),
  M({ id: 'P3', name: 'Hearing appearance rate', voice: 'Process', source: 'Division case management systems', ownerGroup: 'Operations, IT', statusToday: 'Exists', availability: 'data', unit: '%', betterWhen: 'Higher', stage: 'The hearing', kpiId: 'K15' }),
  M({ id: 'P4', name: 'Interpreter requests filled on time', voice: 'Process', source: 'Interpreter services scheduling', ownerGroup: 'Operations', statusToday: 'To be confirmed', availability: 'pending', unit: '%', betterWhen: 'Higher', stage: 'The hearing', kpiId: 'K40' }),
  M({ id: 'P5', name: 'Call wait time and handle time', voice: 'Process', source: 'IT Service Desk call distribution system; division call center phone data', ownerGroup: 'IT; each operations division', statusToday: 'Exists for IT; divisions will share once they track it', availability: 'data', unit: 'Minutes', betterWhen: 'Lower', stage: 'Getting help', note: 'IT Service Desk average time waiting in queue.' }),
  M({ id: 'P6', name: 'Accessibility and wayfinding score', voice: 'Process', source: 'Accessibility and wayfinding assessment (field instrument)', ownerGroup: 'Operations, Facilities', statusToday: 'Baseline in progress', availability: 'pending', unit: 'Score', betterWhen: 'Higher', stage: 'Arriving and finding the way' }),
  // ── Digital (UX) ──
  M({ id: 'D1', name: 'Website task success', voice: 'Digital', source: 'Website analytics and search logs', ownerGroup: 'To be confirmed', statusToday: 'To be confirmed', availability: 'pending', unit: '%', betterWhen: 'Higher', stage: 'Preparing', note: 'Finding a form, a courtroom, a hearing date.' }),
  M({ id: 'D2', name: 'Website feedback', voice: 'Digital', source: 'Website feedback and contact forms', ownerGroup: 'To be confirmed', statusToday: 'To be confirmed', availability: 'pending', unit: '%', betterWhen: 'Higher', stage: 'Preparing' }),
  M({ id: 'D3', name: 'Kiosk feedback', voice: 'Digital', source: 'Kiosk feedback buttons', ownerGroup: 'IT', statusToday: 'Exists, not shared', availability: 'pending', unit: '%', betterWhen: 'Higher', stage: 'Getting help' }),
  M({ id: 'D4', name: 'Digital adoption', voice: 'Digital', source: 'Online filing, e-services and kiosk usage', ownerGroup: 'IT', statusToday: 'To be confirmed', availability: 'pending', unit: '%', betterWhen: 'Higher', stage: 'Filing' }),
  M({ id: 'D5', name: 'Remote hearing experience', voice: 'Digital', source: 'Remote hearing outages and calls (Service Desk tickets); check-in to admission time (courtroom check-in records)', ownerGroup: 'IT', statusToday: 'Partial', availability: 'pending', unit: 'Minutes', betterWhen: 'Lower', stage: 'The hearing', note: 'Candidate measure: the virtual lobby wait from check-in to admission.' }),
  M({ id: 'D6', name: 'System reliability', voice: 'Digital', source: 'Uptime and response time for public services and case systems', ownerGroup: 'IT', statusToday: 'To be confirmed', availability: 'pending', unit: '%', betterWhen: 'Higher', stage: 'Preparing' }),
  M({ id: 'D7', name: 'Digital accessibility', voice: 'Digital', source: 'WCAG 2.1 AA conformance of the website, forms and kiosks', ownerGroup: 'IT', statusToday: 'To be confirmed', availability: 'pending', unit: '%', betterWhen: 'Higher', stage: 'Preparing' }),
  // ── Staff and judges (Employee) ──
  M({ id: 'E1', name: 'Well-being', voice: 'Employee', source: 'Employee engagement survey (2024, 2026)', ownerGroup: 'HR', statusToday: 'Exists', availability: 'data', unit: '%', betterWhen: 'Higher', note: 'Biennial survey: the 2024 wave holds until the 2026 file loads. Aggregate only.' }),
  M({ id: 'E2', name: 'Suggestions acted on', voice: 'Employee', source: 'Employee engagement survey', ownerGroup: 'HR', statusToday: 'Exists', availability: 'data', unit: '%', betterWhen: 'Higher', note: 'Biennial survey. Aggregate only.' }),
  M({ id: 'E3', name: 'Customer service training coverage', voice: 'Employee', source: 'Learning and Development records', ownerGroup: 'HR', statusToday: 'To be confirmed', availability: 'pending', unit: '%', betterWhen: 'Higher' }),
  M({ id: 'E4', name: 'Ask HR question themes', voice: 'Employee', source: 'HR case management system', ownerGroup: 'HR', statusToday: 'Exists', availability: 'data', unit: '%', betterWhen: 'Higher', note: 'Share of Ask HR questions answered within five business days.' }),
  M({ id: 'E5', name: 'Complaints about staff interactions', voice: 'Employee', source: 'HR case management system', ownerGroup: 'HR', statusToday: 'Exists', availability: 'data', unit: 'Per 10,000', betterWhen: 'Lower', stage: 'Getting help', note: 'Also a court user signal: the same complaints are a training signal for HR.' }),
  M({ id: 'E6', name: 'Vacancies and hard-to-fill roles', voice: 'Employee', source: 'Recruitment and Staffing', ownerGroup: 'HR', statusToday: 'Exists', availability: 'data', unit: '%', betterWhen: 'Lower', trendOnly: true, note: 'Shown as a trend only.' }),
  M({ id: 'E7', name: 'Supervisor load', voice: 'Employee', source: 'HR system', ownerGroup: 'HR', statusToday: 'To be confirmed', availability: 'pending', unit: 'Score', betterWhen: 'Lower' }),
  M({ id: 'E8', name: 'Judge satisfaction', voice: 'Employee', source: 'Judicial officer satisfaction survey (proposed)', ownerGroup: 'To be confirmed', statusToday: 'Not yet', availability: 'none', unit: '%', betterWhen: 'Higher', note: 'Support from courtroom staff, technology and case systems, remote hearings, and information for self-represented litigants. Partner data: needs a liaison agreement.' }),
  // ── Strategy (Business) ──
  M({ id: 'B1', name: 'Strategic Plan KPIs with targets', voice: 'Business', source: 'KPI dictionary', ownerGroup: 'Strategy (Jeff, Mina)', statusToday: 'Partial (3 of 12)', availability: 'pending', unit: '%', betterWhen: 'Higher' }),
  M({ id: 'B2', name: 'Public trust', voice: 'Business', source: 'Public opinion polling and the NCSC national benchmark', ownerGroup: 'Strategy', statusToday: 'Exists', availability: 'data', unit: '%', betterWhen: 'Higher' }),
  M({ id: 'B3', name: 'Portfolio fit', voice: 'Business', source: 'EPMO project portfolio', ownerGroup: 'EPMO', statusToday: 'Exists', availability: 'data', unit: '%', betterWhen: 'Higher', note: 'Share of active projects mapped to a focus area: all 114, as the Court reports it.' }),
  M({ id: 'B4', name: 'On-time delivery', voice: 'Business', source: 'EPMO tracking', ownerGroup: 'EPMO', statusToday: 'To be confirmed', availability: 'pending', unit: '%', betterWhen: 'Higher' }),
  M({ id: 'B5', name: 'Benefits gained', voice: 'Business', source: 'Benefits register against KPI values', ownerGroup: 'EPMO', statusToday: 'Not collected yet', availability: 'none', unit: '%', betterWhen: 'Higher' }),
  M({ id: 'B6', name: 'Pilots scaled', voice: 'Business', source: 'Pilot register (formal pilots)', ownerGroup: 'EPMO', statusToday: 'Not collected yet', availability: 'none', unit: '%', betterWhen: 'Higher' }),
  M({ id: 'B7', name: 'Change adoption', voice: 'Business', source: 'Adoption surveys, system usage, training completion', ownerGroup: 'EPMO, IT', statusToday: 'Not collected yet', availability: 'none', unit: '%', betterWhen: 'Higher' }),
];

/** Named in the feedback, outside the 32 and outside the score. */
export const FURTHER_MEASURES = [
  { name: 'Calls transferred between centers', voice: 'Process' as Voice, source: 'Service Desk and division call logs', ownerGroup: 'IT; each operations division', statusToday: 'Not yet', kind: 'Lagging', cadence: 'Monthly', shows: 'Handoffs between division call centers and the Service Desk' },
  { name: 'Strategic Plan KPI coverage', voice: 'Business' as Voice, source: 'KPI dictionary', ownerGroup: 'Strategy', statusToday: 'Partial', kind: 'Leading', cadence: 'Quarterly', shows: 'Share of plan KPIs with a definition, baseline, target and owner' },
  { name: 'Portfolio balance', voice: 'Business' as Voice, source: 'EPMO project portfolio', ownerGroup: 'EPMO', statusToday: 'To be confirmed', kind: 'Leading', cadence: 'Quarterly', shows: 'Mix of projects that run, improve or change the Court' },
  { name: 'Project health', voice: 'Business' as Voice, source: 'EPMO status reports', ownerGroup: 'EPMO', statusToday: 'To be confirmed', kind: 'Leading', cadence: 'Monthly', shows: 'Share of projects at risk, with the top reasons' },
  { name: 'Capacity against demand', voice: 'Business' as Voice, source: 'EPMO and IT intake', ownerGroup: 'EPMO', statusToday: 'To be confirmed', kind: 'Leading', cadence: 'Quarterly', shows: 'Projects in flight per project manager, and the backlog' },
  { name: 'Pilot success rate', voice: 'Business' as Voice, source: 'Pilot evaluations', ownerGroup: 'EPMO', statusToday: 'Not collected yet', kind: 'Lagging', cadence: 'Per pilot', shows: 'Pilots that met their success measure and were scaled or stopped on evidence' },
  { name: 'Release readiness', voice: 'Business' as Voice, source: 'Change control and support records', ownerGroup: 'IT, EPMO', statusToday: 'Not collected yet', kind: 'Leading', cadence: 'Per release', shows: 'Go-lives with training, quick reference guides and support briefed before launch' },
];

// ─── series ─────────────────────────────────────────────────────────

/** Deterministic noise so the illustration is identical on every load. */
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

/** The quarter's last month of a seeded KPI (Sept for Jul–Sep), as the scorecard shows it. */
const quarterEnd = (q: string) => {
  const [y, n] = q.split('-Q').map(Number);
  return `${y}-${String(n * 3).padStart(2, '0')}`;
};
function seededQuarter(kpiId: string, q: string): number | null {
  return KPI_VALUES.some((v) => v.kpiId === kpiId && v.period === quarterEnd(q)) ? courtWide(kpiId, quarterEnd(q)) : null;
}

/** Illustrative generator: baseline value, steady change per quarter, noise. */
const GEN: Record<string, { base: number; perQ: number; noise: number; seed: number; steps?: Record<string, number> }> = {
  C1: { base: 0.21, perQ: 0.006, noise: 0.004, seed: 11 },
  C2: { base: 0.58, perQ: -0.01, noise: 0.008, seed: 12 },
  P5: { base: 6.4, perQ: -0.12, noise: 0.12, seed: 15 },
  // Biennial survey: the 2024 wave holds until the 2026 file loads (the
  // scorecard's engagement index reads "Awaiting 2026 file" for the same reason).
  E1: { base: 0.64, perQ: 0, noise: 0, seed: 21 },
  E2: { base: 0.38, perQ: 0, noise: 0, seed: 22 },
  E4: { base: 0.71, perQ: 0.004, noise: 0.006, seed: 24 },
  E5: { base: 3.1, perQ: 0.09, noise: 0.05, seed: 25 },
  E6: { base: 0.082, perQ: 0.0015, noise: 0.001, seed: 26 },
  B2: { base: 0.58, perQ: 0.002, noise: 0.003, seed: 32 },
};

function buildSeries(m: Measure): Array<{ quarter: Quarter; value: number | null }> {
  if (m.availability !== 'data') return QUARTERS.map((quarter) => ({ quarter, value: null }));
  if (m.id === 'B3') return QUARTERS.map((quarter) => ({ quarter, value: 1 }));
  if (m.kpiId) {
    // The workbook seed for the scored quarters; history around its baseline.
    const base = seededQuarter(m.kpiId, BASELINE_QUARTER) as number;
    const r = rng(m.id.charCodeAt(1) * 97);
    return QUARTERS.map((quarter, i) => {
      const seeded = seededQuarter(m.kpiId as string, quarter);
      if (seeded != null) return { quarter, value: seeded };
      const back = QUARTERS.indexOf(BASELINE_QUARTER) - i;
      return { quarter, value: base * (1 + (r() - 0.5) * 0.03 + (m.betterWhen === 'Lower' ? 0.004 : -0.004) * back) };
    });
  }
  const g = GEN[m.id];
  const r = rng(g.seed);
  let stepped = 0;
  return QUARTERS.map((quarter, i) => {
    stepped += g.steps?.[quarter] ?? 0;
    const offset = i - QUARTERS.indexOf(BASELINE_QUARTER);
    return { quarter, value: g.base + g.perQ * offset + stepped + (g.noise ? (r() - 0.5) * 2 * g.noise : 0) };
  });
}

const SERIES = new Map(MEASURES.map((m) => [m.id, buildSeries(m)]));

export const measure = (id: string) => MEASURES.find((m) => m.id === id) as Measure;
export const rawSeries = (id: string) => SERIES.get(id) ?? [];
export const rawValue = (id: string, q: Quarter = LATEST_QUARTER) => rawSeries(id).find((p) => p.quarter === q)?.value ?? null;

/** What a measure's value on screen rests on. */
export const dataTypeOf = (m: Measure): DataType => (m.availability !== 'data' ? 'none' : m.id === 'B3' ? 'court' : 'illustrative');

/** Index against the measure's own baseline, 100 = baseline, higher = better for people. */
export const measureIndex = (id: string, q: Quarter = LATEST_QUARTER): number | null => {
  const m = measure(id);
  const base = rawValue(id, BASELINE_QUARTER);
  const v = rawValue(id, q);
  if (base == null || v == null || base === 0) return null;
  return m.betterWhen === 'Lower' ? (100 * base) / v : (100 * v) / base;
};

const mean = (xs: number[]) => (xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : null);
const sd = (xs: number[]) => {
  const mu = mean(xs) as number;
  return Math.sqrt(xs.reduce((a, x) => a + (x - mu) ** 2, 0) / Math.max(1, xs.length - 1));
};

export const measuresOf = (voice: Voice) => MEASURES.filter((m) => m.voice === voice);
export const scoredMeasures = (voice?: Voice) => MEASURES.filter((m) => m.availability === 'data' && (!voice || m.voice === voice));

/** A voice's index for a quarter: the plain mean of its measures that have data. */
export const voiceIndex = (voice: Voice, q: Quarter = LATEST_QUARTER) =>
  mean(scoredMeasures(voice).map((m) => measureIndex(m.id, q)).filter((v): v is number => v != null));

export const VOICE_ORDER: Voice[] = ['Customer', 'Process', 'Digital', 'Employee', 'Business'];

/** Equal fifths, fixed. A voice with no data yet cannot carry its fifth. */
export const WEIGHT = 1 / VOICE_ORDER.length;

/** The overall index: the mean of the voices that have data (equal weights). */
export const overallIndex = (q: Quarter = LATEST_QUARTER) =>
  mean(VOICE_ORDER.map((v) => voiceIndex(v, q)).filter((v): v is number => v != null));

export const voiceSeries = (voice: Voice) => SCORED.map((quarter) => ({ quarter, value: voiceIndex(voice, quarter) }));
export const overallSeries = () => SCORED.map((quarter) => ({ quarter, value: overallIndex(quarter) }));
export const measureSeries = (id: string) => SCORED.map((quarter) => ({ quarter, value: measureIndex(id, quarter) }));

/** Normal variation: the spread of quarter-to-quarter changes in the quarters up to the baseline. */
function historyIndex(ids: string[], q: Quarter) {
  return mean(
    ids
      .map((id) => {
        const base = rawValue(id, BASELINE_QUARTER);
        const v = rawValue(id, q);
        if (base == null || v == null) return null;
        return measure(id).betterWhen === 'Lower' ? (100 * base) / v : (100 * v) / base;
      })
      .filter((v): v is number => v != null),
  );
}
export const normalVariation = (ids: string[]) => {
  const pts = HISTORY.map((q) => historyIndex(ids, q)).filter((v): v is number => v != null);
  const changes = pts.slice(1).map((v, i) => v - pts[i]);
  return changes.length ? sd(changes) : 0;
};

// ─── coverage, labels and direction ─────────────────────────────────

export const availabilityCounts = (list: Measure[] = MEASURES) => ({
  data: list.filter((m) => m.availability === 'data').length,
  pending: list.filter((m) => m.availability === 'pending').length,
  none: list.filter((m) => m.availability === 'none').length,
  total: list.length,
});

/** The gauge's three bands for the prototype: what each measure's value rests on. */
export const dataTypeCounts = (list: Measure[] = MEASURES) => ({
  court: list.filter((m) => dataTypeOf(m) === 'court').length,
  illustrative: list.filter((m) => dataTypeOf(m) === 'illustrative').length,
  none: list.filter((m) => dataTypeOf(m) === 'none').length,
  total: list.length,
});

/** A finding takes the label of its least real input. */
export const findingLabel = (list: Measure[]): { type: DataType | 'mixed'; courtShare: number } => {
  const used = list.filter((m) => dataTypeOf(m) !== 'none');
  if (!used.length) return { type: 'none', courtShare: 0 };
  const court = used.filter((m) => dataTypeOf(m) === 'court').length;
  if (court === used.length) return { type: 'court', courtShare: 1 };
  if (court === 0) return { type: 'illustrative', courtShare: 0 };
  return { type: 'mixed', courtShare: court / used.length };
};

/** Held back until at least half the measures have data (the feedback's suggestion, recommended). */
export const HOLD_BELOW_SHARE = 0.5;
export const scoreHeldBack = () => availabilityCounts().data / MEASURES.length < HOLD_BELOW_SHARE;

export type Direction = 'improving' | 'declining' | 'holding steady';

/**
 * The direction the rules would report: beyond normal variation, two quarters
 * running. `claimable` is false unless every input is Court data, and then the
 * screen shows the trend in grey with no direction word.
 */
export function direction(ids: string[], series: Array<{ value: number | null }>) {
  const v = series.map((p) => p.value).filter((x): x is number => x != null);
  const band = normalVariation(ids);
  const d1 = v.length > 1 ? v[v.length - 1] - v[v.length - 2] : 0;
  const d2 = v.length > 2 ? v[v.length - 2] - v[v.length - 3] : 0;
  let dir: Direction = 'holding steady';
  if (d1 > band && d2 > band) dir = 'improving';
  else if (d1 < -band && d2 < -band) dir = 'declining';
  const label = findingLabel(ids.map(measure));
  return { direction: dir, band, claimable: label.type === 'court', label };
}

export const overallDirection = () => direction(scoredMeasures().map((m) => m.id), overallSeries());
export const voiceDirection = (voice: Voice) => direction(scoredMeasures(voice).map((m) => m.id), voiceSeries(voice));

/** Court users moving one way while staff move the other is a signal of its own. */
export const divergence = () => {
  const change = (voice: Voice) => {
    const s = voiceSeries(voice).map((p) => p.value).filter((x): x is number => x != null);
    return s.length > 1 ? s[s.length - 1] - s[0] : 0;
  };
  const users = change('Customer');
  const staff = change('Employee');
  return { users, staff, diverging: Math.sign(users) !== Math.sign(staff) && Math.abs(users - staff) > 2 };
};

/** A journey stage's measures, and the mean index of those with data. */
export const stageSummary = (stage: JourneyStage) => {
  const list = MEASURES.filter((m) => m.stage === stage);
  const scored = list.filter((m) => m.availability === 'data');
  return { stage, measures: list, scored, index: mean(scored.map((m) => measureIndex(m.id)).filter((v): v is number => v != null)) };
};

/** The plain sentence under the index, written by the rules rather than the talk track. */
export function indexSentence() {
  const empty = VOICE_ORDER.filter((v) => voiceIndex(v) == null).map((v) => VOICE_LABEL[v]);
  const a = availabilityCounts();
  const none = empty.length ? ` ${empty.join(' and ')} ${empty.length === 1 ? 'has' : 'have'} no data yet.` : '';
  return `No direction is claimed this quarter: the index rests on illustrative values, and only ${a.data} of ${MEASURES.length} measures have data at the Court.${none} The first milestone is filling the gauge, not moving the score.`;
}

/** Raw value in its unit; a measure that shares a scorecard KPI uses the scorecard's own format. */
export const fmtMeasure = (id: string, v: number | null = rawValue(id)) => {
  const m = measure(id);
  if (v == null) return '—';
  if (m.trendOnly) return 'Trend only';
  if (m.kpiId) return fmt(m.kpiId, v);
  if (m.unit === '%') return `${(v * 100).toFixed(1)}%`;
  if (m.unit === 'Minutes') return `${v.toFixed(1)} min`;
  if (m.unit === 'Per 10,000') return `${v.toFixed(1)} per 10,000 visits`;
  return v.toFixed(2);
};
export const fmtIndex = (v: number | null) => (v == null ? '—' : v.toFixed(1));

/** A measure with no source yet that still has a scorecard preview value (next-step clarity). Shown, never scored. */
export const previewOf = (id: string) => {
  const m = measure(id);
  if (m.availability === 'data' || !m.kpiId) return null;
  const v = courtWide(m.kpiId);
  return v == null ? null : fmt(m.kpiId, v);
};
