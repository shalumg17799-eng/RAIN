/**
 * The Court Experience Index, computed (Oct 30 requirements). Every value the
 * CX Director's screens and answers show comes from here: the index, its five
 * voices, the Family Law pilot and the language cuts, the direction words, the
 * divergence flag and the court user journey.
 *
 * Court-wide, a voice is the average of its reporting measures' index values
 * and the index is the average of the five voices (experience.lib.ts). Family
 * Law and the language groups are the Court-wide voices moved by how far the
 * group sits from the Court-wide index; the move falls on the voices a
 * language reaches (court users and operations twice as much as digital,
 * staff and strategy not at all), so the voices still average to the group's
 * index.
 */
import { measure } from './measures';
import { BASELINE_QUARTERS, INDEX_INPUTS, JOURNEY, NOT_COLLECTED, QUARTER_LABELS, REPORTING, VOICES, indexValues, quarterValues, type JourneyStage, type VoiceId } from './experience.lib';
export * from './experience.lib';

export type CxScope = 'court' | 'family';
export type Language = 'all' | 'en' | 'es' | 'other';

export const LANGUAGES: Array<{ id: Language; label: string }> = [
  { id: 'all', label: 'All languages' },
  { id: 'en', label: 'English' },
  { id: 'es', label: 'Spanish' },
  { id: 'other', label: 'Other languages' },
];
export const languageLabel = (l: Language) => LANGUAGES.find((x) => x.id === l)!.label;
export const scopeName = (s: CxScope) => (s === 'family' ? 'Family Law' : 'Court-wide');

const mean = (xs: number[]) => xs.reduce((a, b) => a + b, 0) / Math.max(1, xs.length);
const LATEST = QUARTER_LABELS.length - 1;

// ─── Court-wide ────────────────────────────────────────────────────

/** A reporting measure's index values, Q4 2024 to Q3 2026. */
export const measureIndex = (id: string): number[] => {
  const m = measure(id);
  return indexValues(quarterValues(m.series), m.higherIsBetter);
};

const courtVoice = (v: VoiceId) => {
  const ids = REPORTING.filter((i) => i.voice === v).map((i) => measureIndex(i.id));
  return QUARTER_LABELS.map((_, q) => mean(ids.map((s) => s[q])));
};
const COURT_VOICES = Object.fromEntries(VOICES.map((v) => [v.id, courtVoice(v.id)])) as Record<VoiceId, number[]>;
const COURT_INDEX = QUARTER_LABELS.map((_, q) => mean(VOICES.map((v) => COURT_VOICES[v.id][q])));

// ─── Family Law and the language groups ────────────────────────────

/**
 * Each group's index by quarter. Family Law Q3 2026: English 101, Spanish 97,
 * other languages 92 (spec). Each group's share of Family Law court users
 * weights them to the Family Law index, 99, holding steady; court users who
 * need an interpreter in another language are falling behind.
 */
const FAMILY_LANG: Record<Exclude<Language, 'all'>, number[]> = {
  en: [100, 100, 101, 100, 101, 101, 101, 101],
  es: [99, 99, 98, 99, 98, 98, 97, 97],
  other: [99, 98, 99, 98, 97, 96, 94, 92],
};
export const LANGUAGE_SHARE: Record<CxScope, Record<Exclude<Language, 'all'>, number>> = {
  family: { en: 0.6, es: 0.3, other: 0.1 },
  court: { en: 0.62, es: 0.28, other: 0.1 },
};
const FAMILY_INDEX = QUARTER_LABELS.map((_, q) => (['en', 'es', 'other'] as const).reduce((a, l) => a + LANGUAGE_SHARE.family[l] * FAMILY_LANG[l][q], 0));

/** Court-wide, the language groups sit closer together: other languages a little behind and slipping. */
const COURT_LANG_OFFSET: Record<'es' | 'other', number[]> = {
  es: [-0.5, -0.5, -0.5, -0.5, -0.5, -1, -1, -1],
  other: [-1, -1, -1, -1, -2, -2, -3, -4],
};
const courtLang = (l: Exclude<Language, 'all'>) => {
  const s = LANGUAGE_SHARE.court;
  return COURT_INDEX.map((c, q) => {
    if (l !== 'en') return c + COURT_LANG_OFFSET[l][q];
    return c - (s.es * COURT_LANG_OFFSET.es[q] + s.other * COURT_LANG_OFFSET.other[q]) / s.en;
  });
};

/** How strongly a move in a group's experience shows in each voice (they average to 1). */
const REACH: Record<VoiceId, number> = { court_users: 2, operations: 2, digital: 1, staff: 0, strategy: 0 };

/** The group's index by quarter. */
export function indexSeries(scope: CxScope = 'court', lang: Language = 'all'): number[] {
  if (scope === 'court') return lang === 'all' ? COURT_INDEX : courtLang(lang);
  return lang === 'all' ? FAMILY_INDEX : FAMILY_LANG[lang];
}

/** One voice's series for a group: the Court-wide voice moved by the group's distance from the Court-wide index. */
export function voiceSeries(v: VoiceId, scope: CxScope = 'court', lang: Language = 'all'): number[] {
  const group = indexSeries(scope, lang);
  return COURT_VOICES[v].map((x, q) => x + REACH[v] * (group[q] - COURT_INDEX[q]));
}

/** A measure's index for a group: moved with its voice. */
export function measureIndexFor(id: string, scope: CxScope = 'court', lang: Language = 'all'): number[] {
  const inp = INDEX_INPUTS.find((i) => i.id === id)!;
  const base = measureIndex(id);
  const shift = voiceSeries(inp.voice, scope, lang).map((x, q) => x - COURT_VOICES[inp.voice][q]);
  return base.map((x, q) => x + shift[q]);
}

// ─── the rules: direction, coverage, divergence ────────────────────

export type Direction = 'improving' | 'declining' | 'holding steady';

/**
 * "Improving" or "declining" only when the change from the baseline is larger
 * than the usual quarter-to-quarter swing for two quarters in a row; otherwise
 * "holding steady". The usual swing is the average quarter-to-quarter move in
 * the baseline year, never less than one point (the precision shown).
 */
export function directionOf(series: number[]): Direction {
  const base = series.slice(0, BASELINE_QUARTERS);
  const swing = Math.max(1, mean(base.slice(1).map((x, i) => Math.abs(x - base[i]))));
  // Judged on the whole numbers the screen shows: 101 against 100 is inside a one-point swing.
  const last2 = series.slice(-2).map((x) => Math.round(x) - 100);
  if (last2.every((d) => d > swing)) return 'improving';
  if (last2.every((d) => d < -swing)) return 'declining';
  return 'holding steady';
}

/** Index values show as whole numbers. */
export const fmtIndex = (v: number | null | undefined) => (v == null ? '—' : String(Math.round(v)));

export const COVERAGE = { reporting: REPORTING.length, total: INDEX_INPUTS.length };
export const coverageText = () => `${COVERAGE.reporting} of ${COVERAGE.total} measures reporting`;
/** Below half reporting, the overall score is held back and the voices are shown. */
export const scoreHeldBack = () => COVERAGE.reporting / COVERAGE.total < 0.5;

/** "Staff and judges declining while court users improve", when one voice moves against the others two quarters running. */
export function divergence(scope: CxScope = 'court', lang: Language = 'all'): string | null {
  const dirs = VOICES.map((v) => ({ v, dir: directionOf(voiceSeries(v.id, scope, lang)), latest: voiceSeries(v.id, scope, lang)[LATEST] }));
  const down = dirs.filter((d) => d.dir === 'declining');
  const up = dirs.filter((d) => d.dir === 'improving').sort((a, b) => b.latest - a.latest);
  if (down.length !== 1 || !up.length) return null;
  return `${down[0].v.label} declining while ${up[0].v.label.toLowerCase()} improve${up[0].v.label.endsWith('s') ? '' : 's'}.`;
}

// ─── what the screens read ─────────────────────────────────────────

export interface VoiceRow {
  id: VoiceId;
  label: string;
  series: number[];
  latest: number;
  direction: Direction;
}
export const voiceRows = (scope: CxScope = 'court', lang: Language = 'all'): VoiceRow[] =>
  VOICES.map((v) => {
    const series = voiceSeries(v.id, scope, lang);
    return { id: v.id, label: v.label, series, latest: series[LATEST], direction: directionOf(series) };
  });

export interface IndexHeadline {
  value: number;
  direction: Direction;
  series: number[];
  coverage: string;
  divergence: string | null;
  heldBack: boolean;
}
export const headline = (scope: CxScope = 'court', lang: Language = 'all'): IndexHeadline => {
  const series = indexSeries(scope, lang);
  return { value: series[LATEST], direction: directionOf(series), series, coverage: coverageText(), divergence: divergence(scope, lang), heldBack: scoreHeldBack() };
};

export interface StageRow {
  id: JourneyStage;
  label: string;
  value: number;
  measureIds: string[];
  notCollected: string[];
}
/** Each journey stage shaded by the average index of its reporting measures. */
export const journey = (scope: CxScope = 'court', lang: Language = 'all'): StageRow[] =>
  JOURNEY.map((s) => {
    const ids = REPORTING.filter((i) => i.stage === s.id).map((i) => i.id);
    return {
      id: s.id,
      label: s.label,
      value: mean(ids.map((id) => measureIndexFor(id, scope, lang)[LATEST])),
      measureIds: ids,
      notCollected: NOT_COLLECTED.filter((i) => i.stage === s.id).map((i) => i.name),
    };
  });

/** Language cuts: the language each group of court users is in. */
export const byLanguage = (scope: CxScope) => (['en', 'es', 'other'] as const).map((l) => ({ id: l, label: languageLabel(l), value: indexSeries(scope, l)[LATEST], direction: directionOf(indexSeries(scope, l)) }));

// ─── raw cuts the spec gives ───────────────────────────────────────

/**
 * Values the spec gives for a part of the Court (Sep 2026 / Q3 2026). The
 * screens show these where they exist and the Court-wide value elsewhere,
 * saying so.
 */
export const CUTS: Record<string, { family?: number; other?: number; familyPrior?: number }> = {
  'interpreter-requests-filled': { family: 89 },
  'self-help-wait': { other: 52 },
};

/** The Family Law pilot's facts (spec, "The connected story"). */
export const FAMILY = {
  selfRepresented: 81,
  index: () => Math.round(FAMILY_INDEX[LATEST]),
  other: () => Math.round(FAMILY_LANG.other[LATEST]),
  interpretersFilled: 89,
  sameDay: 61,
  sameDayPrior: 55,
  selfHelpOther: 52,
};

