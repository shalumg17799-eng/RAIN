/**
 * Ask AI: what every card, panel and answer reads. Band words, the
 * latest value and its period, how long a measure has been off target, its
 * pair, and the attention cards and summary on Today's briefing. Computed from
 * the measures registry, so the briefing, the scorecard and the assistant
 * cannot disagree.
 */
import { KPI_WORD, KRI_WORD, type Band, type BandResult } from './bands';
import { CLEARANCE } from './caseTypes';
import { CONTEXT, EXTRA_CONTEXT, contextFigure, type ContextFigure } from './context';
import { JOB_FAMILIES, TALENT_SEGMENTS, jobFamilyRate } from './breakdowns';
import { BENCHMARK, JUDICIAL_THREATS, SURVEY_WAVES, isMeasure, measure, measuresFor, krisFor, type Measure, type PersonaKey } from './measures';
import { CUTS, FAMILY, directionOf, measureIndex } from './experience';

export const bandAt = (m: Measure, i: number): BandResult => m.rule(m.series, i);

/**
 * The band of a division's or courthouse's value. Its history has the same
 * shape as the Court-wide one, moved by the same offset, so the rule reads the
 * part against its own past rather than against the Court-wide one.
 */
export const bandForValue = (m: Measure, value: number) => {
  const shift = value - m.series[m.series.length - 1].value;
  return m.rule(m.series.map((p) => ({ ...p, value: p.value + shift })), m.series.length - 1).band;
};
export const latestIndex = (m: Measure) => m.series.length - 1;
export const latestBand = (m: Measure) => bandAt(m, latestIndex(m));

/** The band's word for this measure: KPI words or KRI words. */
export const bandWord = (m: Measure, b: Band | null) => {
  // An index measure has no band: its word is its direction against its own baseline.
  if (m.type === 'Index') return indexWord(m);
  if (!b) return m.id === 'workforce-diversity' ? 'Monitoring, no band' : 'Baseline year';
  // Technology delivery has only a green line: under it, the word is "Below target", in the watch tone.
  if (m.id === 'tech-on-time' && b === 'yellow') return 'Below target';
  return (m.type === 'KRI' ? KRI_WORD : KPI_WORD)[b];
};

/** "Improving", "Declining" or "Holding steady": an index measure against its own baseline year. */
export const indexWord = (m: Measure) => {
  const d = directionOf(measureIndex(m.id));
  return d.charAt(0).toUpperCase() + d.slice(1);
};

/** The band a value for part of the Court earns under the measure's own rule (its target comes from the Court-wide history). */
export const bandOfValue = (m: Measure, value: number) => {
  const i = latestIndex(m);
  return m.rule([...m.series.slice(0, i), { ...m.series[i], value }], i).band;
};

export interface Latest {
  value: string;
  period: string;
}
/** The latest value and its period, as the requirements' starting values word them. */
export const latestOf = (m: Measure): Latest => {
  const p = m.series[latestIndex(m)];
  return { value: m.latestText ?? m.format(p.value), period: m.periodText ?? p.label };
};

/** The first period of the current run in this band, when the measure is not green. */
export function sinceWhen(m: Measure): string | null {
  const now = latestBand(m).band;
  // An annual or survey point is its own period; "since" says nothing there.
  // An annual figure (clearance shows FY 2024-25) has no monthly run to date it from.
  if (!now || now === 'green' || m.freq === 'annual' || m.freq === 'wave' || m.periodText?.startsWith('FY 20')) return null;
  let i = latestIndex(m);
  while (i > 0 && bandAt(m, i - 1).band === now) i -= 1;
  return i === 0 ? `at least ${m.series[0].label}` : m.series[i].label;
}

/** The value one comparable period back (a year, a wave), for "from X to Y" wording. */
export const comparison = (m: Measure) => {
  const s = m.series;
  const step = s.length >= 24 ? 12 : s.length >= 8 ? 4 : 1;
  const i = latestIndex(m);
  return i - step >= 0 ? s[i - step] : null;
};

export type Pair = { kind: 'measure'; measure: Measure } | { kind: 'context'; figure: ContextFigure };
export const pairOf = (m: Measure): Pair | null => {
  if (!m.readWith) return null;
  if (isMeasure(m.readWith)) return { kind: 'measure', measure: measure(m.readWith) };
  const f = contextFigure(m.readWith);
  return f ? { kind: 'context', figure: f } : null;
};
export const extraContext = (m: Measure) => (EXTRA_CONTEXT[m.id] ?? []).map((id) => contextFigure(id)).filter(Boolean) as ContextFigure[];

/** "Watch since Q1 2026", "On target", "Below target since Q3 2025"; an annual figure names its year ("Below target, FY 2024-25"). */
export function statusLine(m: Measure) {
  const b = latestBand(m);
  const since = sinceWhen(m);
  const annual = b.band && b.band !== 'green' && !since && m.periodText?.startsWith('FY 20') ? `, ${m.periodText}` : '';
  return `${bandWord(m, b.band)}${since ? ` since ${since}` : annual}`;
}


// ─── counts and lists ──────────────────────────────────────────────

export const offTarget = (p: PersonaKey) => measuresFor(p).filter((m) => m.type === 'KPI' && ['yellow', 'red'].includes(latestBand(m).band ?? ''));
export const krisRaised = (p: PersonaKey) => krisFor(p).filter((m) => ['yellow', 'red'].includes(latestBand(m).band ?? ''));
export const bandCounts = (list: Measure[]) =>
  list.reduce((a, m) => {
    const b = latestBand(m).band ?? 'none';
    a[b] = (a[b] ?? 0) + 1;
    return a;
  }, {} as Record<string, number>);

/** A KRI that moved into yellow or red within its latest two periods. */
export const movedIn = (m: Measure) => {
  const i = latestIndex(m);
  const now = latestBand(m).band;
  if (!now || now === 'green') return false;
  return [i - 1, i - 2].some((k) => k >= 0 && bandAt(m, k).band === 'green');
};

// ─── the story figures, read from the data ─────────────────────────

const v = (id: string, back = 0) => {
  const m = measure(id);
  return m.series[latestIndex(m) - back].value;
};

export const STORY = {
  compliance: () => ({ value: v('compliance-training'), floor: 95 }),
  trust: () => ({ from: v('public-trust', 1), to: v('public-trust') }),
  civilClearance: () => ({ from: CLEARANCE.civil_unlimited.fy2324, to: CLEARANCE.civil_unlimited.fy2425, ageFrom: (contextFigure('ctx-civil-case-age')?.series ?? [])[0], ageTo: (contextFigure('ctx-civil-case-age')?.series ?? []).slice(-1)[0] }),
  interpreter: () => ({ filled: v('interpreter-requests-filled'), vacancy: Math.round(jobFamilyRate('Court interpreters')), reporters: Math.round(jobFamilyRate('Court reporters')) }),
  regrettable: () => {
    const m = measure('regrettable-separation');
    const s = m.series.map((p) => p.value);
    let climbs = 0;
    for (let i = s.length - 1; i > 0 && s[i] > s[i - 1]; i -= 1) climbs += 1;
    return { value: v('regrettable-separation'), from: s[s.length - 1 - climbs], climbs, turnover: v('total-turnover'), turnoverWord: bandWord(measure('total-turnover'), latestBand(measure('total-turnover')).band) };
  },
  // Both years as a monthly average: 138 in 2025 is about 11.5 a month; 64 from January to July 2026 is about 9.
  threats: () => {
    const y2025 = JUDICIAL_THREATS.byYear.find(([y]) => y === '2025')![1];
    const { count, months } = JUDICIAL_THREATS.ytd;
    return { y2025, perMonth2025: Math.round((y2025 / 12) * 10) / 10, ytd2026: count, perMonth2026: Math.round(count / months), word: bandWord(measure('judicial-threats'), latestBand(measure('judicial-threats')).band) };
  },
  custody: () => ({ value: v('custody-case-aging'), word: bandWord(measure('custody-case-aging'), latestBand(measure('custody-case-aging')).band), since: sinceWhen(measure('custody-case-aging')) }),
  engagement: () => {
    const [a, b] = measure('engagement').series;
    const bench = BENCHMARK.engagement;
    return { from: a.value, to: b.value, gapFrom: +(bench[a.period] - a.value).toFixed(1), gapTo: +(bench[b.period] - b.value).toFixed(1), partFrom: SURVEY_WAVES[0].participation, partTo: SURVEY_WAVES[1].participation, nFrom: a.n, nTo: b.n };
  },
  coaching: () => {
    const [a, b] = measure('supervisor-coaching').series;
    return { from: a.value, to: b.value, rise: +(b.value - a.value).toFixed(1), under: +(BENCHMARK['supervisor-coaching'][b.period] - b.value).toFixed(1), span: v('span-of-control') };
  },
  csTraining: () => ({ value: v('cs-training-coverage'), target: 90, effect: v('training-effect') }),
  attendance: () => ({ value: v('attendance-compliance'), from: comparison(measure('attendance-compliance'))!.value }),
  longestToFill: () => TALENT_SEGMENTS.slice().sort((a, b) => b.value - a.value).slice(0, 2),
};

// ─── Today's briefing ──────────────────────────────────────────────

export interface AttentionCard {
  id: string;
  kind: 'band' | 'kri' | 'pair' | 'improvement';
  title: string;
  body: string;
  band: Band | null;
  /** The band word the card carries, never colour alone. */
  word: string;
  measureIds: string[];
  /** The question the card asks when opened. */
  chip: string;
  /** A value for part of the Court (Family Law, a language group) in place of the Court-wide one. */
  value?: { text: string; period: string; raw: number };
}

/** The briefing a persona sees: with the notes of the connected story approved, or as it opens on its own. */
export interface BriefingState {
  /** The note this persona receives has been approved (Nancy: the CX Director's; Jeff: HR's reply). */
  shared?: boolean;
}

const WORDS = ['no', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve'];
const say = (n: number) => WORDS[n] ?? String(n);
const wordOf = (id: string) => bandWord(measure(id), latestBand(measure(id)).band);
const bandOf = (id: string) => latestBand(measure(id)).band;

/** The CX Director's four cards under the Family Law index (Oct 30 requirements, "Today's briefing"). */
function cxCards(): AttentionCard[] {
  const interp = measure('interpreter-requests-filled');
  const help = measure('self-help-wait');
  const same = measure('interpreter-same-day');
  return [
    {
      id: 'cx-interpreters-family',
      kind: 'band',
      title: 'Interpreter requests filled in Family Law',
      body: `${CUTS['interpreter-requests-filled'].family}% filled in Family Law against a 95% target, below the Court-wide ${latestOf(interp).value}.`,
      band: bandOfValue(interp, CUTS['interpreter-requests-filled'].family!),
      word: bandWord(interp, bandOfValue(interp, CUTS['interpreter-requests-filled'].family!)),
      measureIds: [interp.id],
      chip: CHIPS_CX.loseTime,
      value: { text: `${CUTS['interpreter-requests-filled'].family}%`, period: `Family Law · ${latestOf(interp).period}`, raw: CUTS['interpreter-requests-filled'].family! },
    },
    {
      id: 'cx-same-day',
      kind: 'band',
      title: 'Family Law interpreter requests made on the hearing day',
      body: `${FAMILY.sameDay}% of Family Law interpreter requests came in on the hearing day, up from ${FAMILY.sameDayPrior}% a year earlier.`,
      band: null,
      word: indexWord(same),
      measureIds: [same.id],
      chip: CHIPS_CX.loseTime,
    },
    {
      id: 'cx-self-help-other',
      kind: 'band',
      title: 'Self-help wait for other languages',
      body: `${FAMILY.selfHelpOther} minutes median for languages other than English and Spanish, against ${latestOf(help).value.replace(' median', '')} overall.`,
      band: bandOfValue(help, FAMILY.selfHelpOther),
      word: bandWord(help, bandOfValue(help, FAMILY.selfHelpOther)),
      measureIds: [help.id],
      chip: CHIPS_CX.loseTime,
      value: { text: `${FAMILY.selfHelpOther} minutes`, period: `Other languages · ${latestOf(help).period}`, raw: FAMILY.selfHelpOther },
    },
    trustCard(),
  ];
}

const CHIPS_CX = { loseTime: 'Where do court users who need an interpreter lose time?' };

function trustCard(): AttentionCard {
  const t = STORY.trust();
  return {
    id: 'trust',
    kind: 'improvement',
    title: 'Public confidence is up',
    body: `${t.to}% confident in the 2026 wave, up ${t.to - t.from} points from ${t.from}% in 2025, well above its target of at least +0.5 points a year.`,
    band: bandOf('public-trust'),
    word: wordOf('public-trust'),
    measureIds: ['public-trust'],
    chip: 'Open Public Trust & Confidence Index',
  };
}

export function attentionCards(p: PersonaKey, st: BriefingState = {}): AttentionCard[] {
  if (p === 'cx') return cxCards();
  const c = STORY.compliance();
  const r = STORY.regrettable();
  const compliance: AttentionCard = {
    id: 'compliance',
    kind: 'kri',
    title: 'Compliance training completion is in red',
    body: `${c.value}% of employees completed mandatory compliance training by the August deadline, against a ${c.floor}% floor.`,
    band: bandOf('compliance-training'),
    word: wordOf('compliance-training'),
    measureIds: ['compliance-training'],
    chip: 'Open Compliance Training Completion Rate',
  };
  const regrettable: AttentionCard = {
    id: 'regrettable',
    kind: 'pair',
    title: 'Regrettable separations are climbing while turnover holds',
    body: `The share of regrettable separations rose for ${say(r.climbs)} quarters to ${r.value}%, while total turnover holds at ${r.turnover}% a month.`,
    band: bandOf('regrettable-separation'),
    word: wordOf('regrettable-separation'),
    measureIds: ['regrettable-separation', 'total-turnover'],
    chip: 'Compare total turnover with regrettable separations',
  };
  if (p === 'jeff') {
    const cc = STORY.civilClearance();
    const cu = STORY.custody();
    const cards: AttentionCard[] = [
      compliance,
      trustCard(),
      {
        id: 'civil',
        kind: 'pair',
        title: 'Civil unlimited clearance fell as civil case age rose',
        body: `Clearance fell from ${cc.from}% to ${cc.to}% (FY 2024-25) as median civil case age rose from ${cc.ageFrom} to ${cc.ageTo} days.`,
        band: 'red',
        word: 'Below target',
        measureIds: ['clearance-rate', 'time-to-disposition'],
        chip: 'Show Civil clearance beside case age',
      },
      {
        id: 'custody',
        kind: 'kri',
        title: 'Custody case aging moved into yellow',
        body: `${cu.value} in-custody defendants pending over 365 days in September, above last year for two months running.`,
        band: bandOf('custody-case-aging'),
        word: cu.word,
        measureIds: ['custody-case-aging'],
        chip: 'Open Custody Case Aging (over 365 days)',
      },
      regrettable,
    ];
    if (!st.shared) return cards;
    // Both notes approved: the Family Law finding leads, read with interpreter vacancy; compliance training moves second.
    const interp = measure('interpreter-requests-filled');
    const fam = CUTS['interpreter-requests-filled'].family!;
    const lead: AttentionCard = {
      id: 'interpreters-family',
      kind: 'pair',
      title: 'Interpreter requests filled in Family Law',
      body: `${fam}% filled in Family Law against a 95% target, read with interpreter vacancy at ${STORY.interpreter().vacancy}% of positions.`,
      band: bandOfValue(interp, fam),
      word: bandWord(interp, bandOfValue(interp, fam)),
      measureIds: [interp.id, 'hard-to-fill-vacancy'],
      chip: 'How is the CX program moving the Strategic Plan?',
      value: { text: `${fam}%`, period: `Family Law · ${latestOf(interp).period}`, raw: fam },
    };
    return [lead, ...cards.filter((x) => x.id !== 'regrettable')];
  }
  const e = STORY.engagement();
  const s = STORY.coaching();
  const cs = STORY.csTraining();
  // Nancy: regrettable separations lead, compliance training second (Oct 30 requirements).
  const nancy: AttentionCard[] = [
    regrettable,
    compliance,
    {
      id: 'engagement',
      kind: 'improvement',
      title: 'Engagement rose, and the gap to the benchmark narrowed',
      body: `${e.to}% favorable in 2026, up from ${e.from}%; the gap to the government benchmark narrowed from ${e.gapFrom} to ${e.gapTo} points.`,
      band: bandOf('engagement'),
      word: wordOf('engagement'),
      measureIds: ['engagement'],
      chip: 'How did engagement change between the 2024 and 2026 surveys?',
    },
    {
      id: 'supervisors',
      kind: 'pair',
      title: 'Supervisor coaching is up, but supervisors are stretched',
      body: `Coaching rose ${s.rise} points to ${s.to}%, while ${s.span}% of frontline supervisors carry 20 or more direct reports.`,
      band: bandOf('supervisor-coaching'),
      word: wordOf('supervisor-coaching'),
      measureIds: ['supervisor-coaching', 'span-of-control'],
      chip: 'Where are supervisors stretched the most?',
    },
    {
      id: 'cs-training',
      kind: 'band',
      title: 'Customer service training reaches 41% of public-facing staff',
      body: `${cs.value}% trained in the past 24 months against a ${cs.target}% target; complaints on the one tracked theme fell ${Math.abs(cs.effect)}%.`,
      band: bandOf('cs-training-coverage'),
      word: wordOf('cs-training-coverage'),
      measureIds: ['cs-training-coverage', 'training-effect'],
      chip: 'Is customer service training reaching Family Law?',
    },
  ];
  // With the CX Director's note on top, four cards follow it: regrettable separations, compliance training, engagement, customer service training.
  return st.shared ? nancy.filter((x) => x.id !== 'supervisors') : nancy;
}

/**
 * The assistant's opening line (Oct 23 review: "shorten the introduction";
 * Oct 30: the three summaries never match). The attention cards under it
 * carry the detail, so nothing is said twice.
 */
export function briefingSummary(p: PersonaKey, st: BriefingState = {}) {
  const c = STORY.compliance();
  if (p === 'cx') return `Family Law is holding steady at ${FAMILY.index()}, but court users who need an interpreter are at ${FAMILY.other()}, and falling behind.`;
  if (p === 'nancy') {
    if (st.shared) return 'The CX Director shared Family Law court user data. It adds the court user side to the interpreter staffing work HR and Language Access Services lead.';
    const r = STORY.regrettable();
    return `Regrettable separations have climbed for ${say(r.climbs)} quarters to ${r.value}% while turnover holds. Compliance training is the clearest red: ${c.value}% against a ${c.floor}% floor.`;
  }
  if (st.shared) return 'The CX Director and HR shared a Family Law finding: court users who need an interpreter are falling behind, and the pilot can measure the demand.';
  const n = attentionCards(p).length;
  return `${cap(say(n))} things are worth raising at SET this month. Compliance training is the clearest red: ${c.value}% against a ${c.floor}% floor.`;
}

/**
 * The story patterns that have no attention card of their own, one line each,
 * under the cards ("Also this month"). Together with the summary and the cards
 * they keep every pattern of the requirements visible from the briefing.
 * Interpreter staffing is work HR and Language Access Services already lead,
 * so Nancy's briefing never presents it as news.
 */
export function briefingNotes(p: PersonaKey, st: BriefingState = {}): Array<{ text: string; measureId: string }> {
  const i = STORY.interpreter();
  if (p === 'cx') return [];
  if (p === 'jeff') {
    const th = STORY.threats();
    const threats = { text: `${measure('judicial-threats').name} fell from about ${th.perMonth2025} threats a month in 2025 (${th.y2025} in the year) to about ${th.perMonth2026} a month in 2026, back inside its band.`, measureId: 'judicial-threats' };
    // With the notes approved the interpreter finding is the lead card, so it is not repeated here.
    if (st.shared) return [threats];
    return [{ text: `Interpreter requests filled is in watch at ${i.filled}%, beside a ${i.vacancy}% interpreter vacancy rate.`, measureId: 'interpreter-requests-filled' }, threats];
  }
  const a = STORY.attendance();
  const s = STORY.coaching();
  return [
    ...(st.shared ? [{ text: `Supervisor coaching rose ${s.rise} points to ${s.to}% favorable, while ${s.span}% of frontline supervisors carry 20 or more direct reports.`, measureId: 'supervisor-coaching' }] : []),
    { text: `Employees out of compliance with the attendance standard fell from ${a.from}% to ${a.value}%, Court-wide.`, measureId: 'attendance-compliance' },
  ];
}

const cap = (t: string) => t.charAt(0).toUpperCase() + t.slice(1);

export { CONTEXT, JOB_FAMILIES, TALENT_SEGMENTS };
