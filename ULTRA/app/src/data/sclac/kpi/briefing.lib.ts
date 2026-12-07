/** Declarations split out of briefing.ts to keep it under 400 lines; behaviour unchanged. */
import { trendOf, type Trend } from './trend';
import { ownerName, type DeckPersona, type Measure } from './measures';
import { bandWord, latestBand, latestOf, sinceWhen } from './selectors';

// ─── words ─────────────────────────────────────────────────────────
export const WORDS = ['no', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve'];

export const say = (n: number) => WORDS[n] ?? String(n);

export const cap = (t: string) => t.charAt(0).toUpperCase() + t.slice(1);

/** Lower-cases a value's first word ("Civil unlimited 83%"); measure names keep their capitals. */
export const lc = (t: string) => (/^[A-Z][a-z]/.test(t) ? t.charAt(0).toLowerCase() + t.slice(1) : t);

export const isAre = (n: number) => (n === 1 ? 'is' : 'are');

/** Lower-cases the first letter only: "Before the next SET" → "before the next SET". */
export const lcFirst = (t: string) => t.charAt(0).toLowerCase() + t.slice(1);

export const MONTHS: Record<string, string> = { Jan: 'January', Feb: 'February', Mar: 'March', Apr: 'April', May: 'May', Jun: 'June', Jul: 'July', Aug: 'August', Sep: 'September', Oct: 'October', Nov: 'November', Dec: 'December' };

/** "Sep 2026" → "September 2026". */
export const spokenPeriod = (period: string) => period.replace(/^([A-Z][a-z]{2})\b/, (x) => MONTHS[x] ?? x);

/** A change as it is said aloud: "down 9 pts since FY 2023-24". */
export const spokenChange = (t: Trend) => (t.delta ? `${t.delta.replace('−', 'down ').replace('+', 'up ')} ${t.vs.replace(/^vs /, 'since ')}` : 'steady');

// ─── types ─────────────────────────────────────────────────────────
export type SlideId = 'title' | 'standing' | 'evidence' | 'trend' | 'scorecard' | 'risks' | 'recommendation' | 'nextSteps' | 'appendix' | 'a1' | 'a2' | 'a3';

export const SLIDE_IDS: SlideId[] = ['title', 'standing', 'evidence', 'trend', 'scorecard', 'risks', 'recommendation', 'nextSteps', 'appendix', 'a1', 'a2', 'a3'];

export const SLIDE_LABELS: Record<SlideId, string> = {
  title: 'Title',
  standing: 'Where We Stand',
  evidence: 'What the Numbers Say',
  trend: 'How It Has Moved',
  scorecard: 'The Scorecard',
  risks: 'Risks and Sources',
  recommendation: 'Recommendation',
  nextSteps: 'Next Steps',
  appendix: 'Appendix',
  a1: 'A1: Every KPI',
  a2: 'A2: Every KRI',
  a3: 'A3: Anticipated Questions',
};

export interface Counts {
  below: number;
  watch: number;
  good: number;
  /** No band: monitoring or baseline year. */
  none: number;
  total: number;
}

/** A measure as a slide shows it: value, period, band word and trend, all from the selectors. */
export interface Figure {
  id: string;
  name: string;
  value: string;
  period: string;
  band: 'green' | 'yellow' | 'red' | null;
  word: string;
  trend: Trend;
  owner: string;
  /** The owning area alone, for tables. */
  area: string;
  target: string;
  since: string | null;
}

export interface Finding {
  title: string;
  body: string;
  measureId: string;
  icon: 'gavel' | 'graduation' | 'clock' | 'people' | 'heart' | 'chart';
}

export interface EvidenceRow {
  label: string;
  value: string;
  note: string;
  tone: 'good' | 'bad' | 'neutral';
}

export interface BriefingOption {
  title: string;
  why: string;
  measureId: string;
  recommended: boolean;
  /** A second-tier option's label ("Also raise"). */
  badge?: string;
  attrs: Array<{ l: string; v: string; tone?: 'good' | 'bad' | 'warn' }>;
}

export interface NextStep {
  n: number;
  title: string;
  desc: string;
  owners: string[];
  timeframe: string;
  /** The closing panel's evidence line, when the step names its own. */
  evidence?: string;
}

export interface LineageFigure {
  id: string;
  label: string;
  value: string;
  chain: Array<{ stage: string; system: string; note: string }>;
  source: string;
  asOf: string;
}

export interface ChatQuestion {
  id: string;
  q: string;
  a: string;
  aliases?: string[];
  keywords?: string[];
  sources?: string[];
  followups?: string[];
  action?: 'lineage';
}

export interface ChatBank {
  global: { greeting: string; default: { a: string; followups: string[] }; questions: ChatQuestion[] };
  slides: Partial<Record<SlideId, { suggested: string[]; questions: ChatQuestion[] }>>;
}

export interface Briefing {
  persona: DeckPersona;
  meta: { eyebrow: string; title: string; subtitle: string; court: string; prepared: string; presenter: string; footer: string; period: string; reportTitle: string };
  standing: { kpis: Counts; kris: Counts; third: { label: string; big: string; lines: string[] }; hero: Figure; heroWhy: string };
  evidence: { strip: string; findings: Finding[]; goodNews: string };
  trend: { title: string; note: string; rows: EvidenceRow[]; result: { k: string; l: string }; chart: { title: string; measureId: string; points: Array<{ label: string; value: number }>; target: number | null; targetLabel: string; unit: string; source: string }; lineage: string[] };
  scorecard: { title: string; note: string; groups: Array<{ label: string; counts: Counts }>; read: string[] };
  risks: { kris: Figure[]; registry: Array<{ k: string; l: string; s: string }> };
  recommendation: { options: BriefingOption[]; decision: string; stats: Array<{ k: string; l: string }> };
  nextSteps: NextStep[];
  appendix: { kpiRows: Array<{ group: string; f: Figure }>; kriRows: Figure[]; qa: Array<{ q: string; a: string }> };
  /** Every measure a slide shows, by id, read once from the selectors. */
  figures: Record<string, Figure>;
  narration: Record<SlideId, string>;
  chat: ChatBank;
  lineage: LineageFigure[];
  closing: { signoff: string; primaryCta: string; secondaryCta: string; steps: Array<{ eyebrow: string; title: string; body: string; marks: Array<{ l: string; v: string }> }> };
}

// ─── reading the data ──────────────────────────────────────────────
export function figure(m: Measure): Figure {
  const b = latestBand(m);
  const l = latestOf(m);
  return { id: m.id, name: m.name, value: l.value, period: l.period, band: b.band, word: bandWord(m, b.band), trend: trendOf(m), owner: ownerName(m), area: m.area, target: b.targetText, since: sinceWhen(m) };
}

/** Counts by the band word on screen, so "Below target" in the watch tone counts as below target. */
export function countsOf(list: Measure[]): Counts {
  const words = list.map((m) => bandWord(m, latestBand(m).band));
  const n = (...w: string[]) => words.filter((x) => w.includes(x)).length;
  const below = n('Below target', 'Outside tolerance');
  const watch = n('Watch');
  const good = n('On target', 'Within tolerance');
  return { below, watch, good, none: list.length - below - watch - good, total: list.length };
}
