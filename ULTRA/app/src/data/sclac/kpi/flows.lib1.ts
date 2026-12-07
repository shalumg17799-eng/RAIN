/** Declarations split out of flows.ts to keep it under 400 lines; behaviour unchanged. */
import { scoped, siteValuesFor, type Scope } from './breakdowns';
import { DIVISIONS, SITES, divisionLabel, peersOf, site as siteById, type DivisionId } from './places';
import type { ChatFlow } from '@core/types';
import { measure, num, ownerName, type DeckPersona, type Measure, type PersonaKey } from './measures';
import { bandForValue, bandWord, comparison, krisRaised, latestBand, latestOf, pairOf, sinceWhen } from './selectors';
import { CLEARANCE } from './caseTypes';
import { executiveBriefing } from './briefing';
import { LATEST_MONTH } from './bands';

/** Where an answer's view opens: a route, plus the scorecard filter or a case area. */
export interface ViewSpec {
  path: string;
  label: string;
  scope?: Scope;
  /** The courthouse comparison's case-area filter (a directory code). */
  code?: string;
  /** The scorecard group to scroll to. */
  group?: string;
  /** The CX Director's Court-wide / Family Law switch, set as the view opens. */
  cxScope?: 'court' | 'family';
  /** The Experience Index language switch, set as the view opens. */
  cxLang?: 'all' | 'en' | 'es' | 'other';
}

/** What a flow renders inline on Today's briefing (the side panel shows a link instead). */
export interface CardSpec {
  type:
    | 'briefing'
    | 'measure'
    | 'pair'
    | 'list'
    | 'kris'
    | 'note'
    | 'compare'
    | 'division'
    | 'owner'
    | 'survey'
    | 'deck'
    // The connected story (Oct 30 requirements)
    | 'handoff'
    | 'breakdown'
    | 'cxIndex'
    | 'cxLanguages'
    | 'cxJourney'
    | 'cxGap'
    | 'cxNotCollected'
    | 'hrControl'
    | 'cxPlan';
  measureIds?: string[];
  scope?: Scope;
  code?: string;
  divisionId?: DivisionId;
  /** A 'briefing' card: the variant opened by the connected story's notes. */
  shared?: boolean;
  /** A 'handoff' card: which note. */
  note?: 'cxToHr' | 'hrToCx';
  /** A 'breakdown' card: the measure tables to show under the cards, as [measure id, table id]. */
  tables?: Array<[string, string]>;
  /** The CX views: the scope and language they show. */
  cxScope?: 'court' | 'family';
  cxLang?: 'all' | 'en' | 'es' | 'other';
}

export interface KpiFlow extends ChatFlow {
  view?: ViewSpec;
  card?: CardSpec;
  /** The measure this answer is about ("this number" points here next). */
  measureId?: string;
  /** Approving the drafted note. */
  approvesNote?: boolean;
  /** Opening the drafted note for editing. */
  editsNote?: boolean;
  /** Opening the full-view Executive Briefing as the answer lands ("Create my SET presentation"). */
  opensBriefing?: boolean;
  /** The one sentence said when a card follows, where the first sentence would not stand alone. */
  lead?: string;
  /** Drafting (or approving) one of the connected story's notes. */
  draftsHandoff?: 'cxToHr' | 'hrToCx';
  approvesHandoff?: 'cxToHr' | 'hrToCx';
}

export const PERSONA_NAME: Record<PersonaKey, string> = { cx: 'the CX Director', jeff: 'Jeff', nancy: 'Nancy' };

/** Whose view a measure sits in, for a persona who does not have it. */
export const VIEW_NAME: Record<PersonaKey, string> = { cx: "the CX Director's", jeff: "Jeff's", nancy: "Nancy's" };

export const DEFAULT_MEASURE: Record<PersonaKey, string> = { cx: 'interpreter-requests-filled', jeff: 'time-to-disposition', nancy: 'total-turnover' };

/** The third chip on a generated measure answer: the persona's own home view. */
const HOME_CHIP: Record<PersonaKey, string> = { cx: 'Open the Experience Index', jeff: 'Open the scorecard', nancy: 'Open the KRI panel' };

export const defaultMeasure = (p: PersonaKey) => DEFAULT_MEASURE[p];

export const lc = (s: string) => (/^[A-Z][a-z]/.test(s) ? s.charAt(0).toLowerCase() + s.slice(1) : s);

/** A measure's latest value as it reads inside a sentence. */
export const said = (m: Measure) => lc(latestOf(m).value);

export const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

/** The owner as it reads inside a sentence ("Operations, the division leads"). */
export const ownedBy = (m: Measure) => ownerName(m).replace(', Division leads', ', the division leads');

export const WORDS = ['no', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve'];

/** Small counts read as words in prose ("three quarters"). */
export const say = (n: number) => WORDS[n] ?? String(n);

export const pct0 = (v: number) => `${Math.round(v)}%`;

export const view = (path: string, label: string, extra: Partial<ViewSpec> = {}): ViewSpec => ({ path, label, ...extra });

export const detailView = (m: Measure) => view(`/kpi/${m.id}`, `Measure detail: ${m.name}`);

export { CHIP, STARTERS, firstStarter } from './flows.chips';
import { CHIP, STARTERS, firstStarter } from './flows.chips';

/** A card's "open" chip: the generated value answer for that measure. */
export const openChip = (m: Measure) => `Open ${m.name}`;

// ─── generated answers ─────────────────────────────────────────────
export const valueKey = (id: string) => `m_value__${id}`;

export const ownerKey = (id: string) => `m_owner__${id}`;

export const divisionKey = (id: string, d: string) => `m_div__${id}__${d}`;

export const siteKey = (id: string, s: string) => `m_site__${id}__${s}`;

export const otherKey = (id: string) => `m_other__${id}`;

/** One line on the measure it is read with. */
export function pairLine(m: Measure) {
  const p = pairOf(m);
  if (!p) return '';
  if (p.kind === 'measure') {
    const l = latestOf(p.measure);
    return ` Read with ${p.measure.name}: ${lc(l.value)} (${l.period}), ${lc(bandWord(p.measure, latestBand(p.measure).band))}. ${m.readWithWhy ?? ''}`.trimEnd();
  }
  return ` Read with ${p.figure.name}: ${p.figure.latest} (${p.figure.period}). ${m.readWithWhy ?? ''}`.trimEnd();
}

export function movement(m: Measure) {
  const prev = comparison(m);
  if (!prev || m.latestText?.startsWith('Ratios')) return '';
  const now = m.series[m.series.length - 1].value;
  const d = now - prev.value;
  if (m.format(now) === m.format(prev.value)) return ` Level with ${prev.label}.`;
  return ` ${d > 0 ? 'Up' : 'Down'} from ${m.format(prev.value)} ${m.vsLabel ? `at ${m.vsLabel}` : `in ${prev.label}`}.`;
}

/** "Clearance Rate by Case Type was civil unlimited 83% in FY 2024-25, below target (target 100%) since at least Oct 2024." */
export function valueSentence(m: Measure) {
  const l = latestOf(m);
  const b = latestBand(m);
  const since = sinceWhen(m);
  const word = bandWord(m, b.band);
  const tgt = b.band ? ` (${lc(b.targetText)})` : '';
  return `${m.name} was ${lc(l.value)} in ${l.period}, ${lc(word)}${tgt}${since ? ` since ${since}` : ''}.${b.note ? ` ${b.note}.` : ''}${movement(m)}`;
}

export function valueFlow(m: Measure, p: PersonaKey): KpiFlow {
  return {
    user_query: `How is ${m.name} doing?`,
    ai_message: `${valueSentence(m)}${m.type === 'KPI' ? pairLine(m) : ''} It is owned by ${ownedBy(m)}.${m.trendOnly ? ' It is shown as a Court-wide trend only.' : ''}`,
    suggested_chips: [CHIP.owner, firstStarter(p), HOME_CHIP[p]],
    capability: m.type === 'KRI' ? 'Predictive Intelligence' : 'Converged Conversation',
    data_sources_used: [m.instrument],
    view: detailView(m),
    card: { type: 'measure', measureIds: [m.id] },
    measureId: m.id,
  };
}

export function ownerText(m: Measure) {
  const l = latestOf(m);
  return `${m.name} was ${lc(l.value)} in ${l.period}. It is owned by ${ownedBy(m)}. The number comes from ${lc(m.instrument)}, ${m.frequency.toLowerCase()}. It is calculated as: ${lc(m.calculation)}. Enterprise Risk Management, under EPMO, is accountable for data readiness across the program; ongoing measurement stays with ${m.area}.`;
}

export function ownerFlow(m: Measure, p: PersonaKey): KpiFlow {
  return {
    user_query: `Who owns ${m.name}?`,
    ai_message: ownerText(m),
    lead: `${m.name} (${latestOf(m).value}, ${latestOf(m).period}) is owned by ${ownedBy(m)}; it comes from the ${lc(m.instrument)}, ${m.frequency.toLowerCase()}.`,
    suggested_chips: [openChip(m), firstStarter(p), p === 'nancy' ? CHIP.workforceKris : HOME_CHIP[p]],
    capability: 'Friction Observability',
    data_sources_used: [m.instrument],
    view: detailView(m),
    card: { type: 'owner', measureIds: [m.id] },
    measureId: m.id,
  };
}

export function divisionFlow(m: Measure, d: (typeof DIVISIONS)[number], p: PersonaKey): KpiFlow {
  const raw = scoped(m, { kind: 'division', id: d.id });
  const sv = typeof raw === 'string' ? raw : { ...raw, band: raw.band !== undefined ? raw.band : bandForValue(m, raw.value) };
  const label = divisionLabel(d.id);
  const text =
    typeof sv === 'string'
      ? `${m.name} is not broken down for ${label}: ${lc(sv)}. Court-wide, ${lc(valueSentence(m))}`
      : `${m.name} for ${label}${sv.subject ? ` (${sv.subject})` : ''} was ${m.caseTypes && m.id === 'clearance-rate' ? `${sv.value}%` : m.caseTypes ? `${sv.value}% within goal` : m.format(sv.value)} in ${latestOf(m).period}${sv.band ? `, ${lc(bandWord(m, sv.band))}` : ''}${sv.goalText ? ` (${lc(sv.goalText)})` : ''}. Court-wide it is ${said(m)}.${sv.n ? ` ${num(sv.n)} responses.` : ''}${m.type === 'KPI' ? pairLine(m) : ''}`;
  return {
    user_query: `${m.name} for ${d.name}`,
    ai_message: text,
    // Not broken down here: the one sentence still carries the Court-wide number.
    lead: typeof sv === 'string' ? `${m.name} is not broken down for ${label} (${lc(sv)}); Court-wide it is ${said(m)} in ${latestOf(m).period}.` : undefined,
    suggested_chips: [openChip(m), CHIP.owner, p === 'nancy' ? firstStarter(p) : CHIP.division],
    capability: 'Converged Conversation',
    data_sources_used: [m.instrument],
    view: view('/scorecard', `Scorecard: ${label}`, { scope: { kind: 'division', id: d.id } }),
    card: { type: 'measure', measureIds: [m.id], scope: { kind: 'division', id: d.id } },
    measureId: m.id,
  };
}

export function siteFlow(m: Measure, siteId: string): KpiFlow {
  const s = siteById(siteId);
  const raw = scoped(m, { kind: 'site', id: s.id });
  const sv = typeof raw === 'string' ? raw : { ...raw, band: raw.band !== undefined ? raw.band : bandForValue(m, raw.value) };
  let text: string;
  let lead: string | undefined;
  if (typeof sv === 'string') {
    text = `${m.name} is not reported for ${s.name}: ${lc(sv)}. Court-wide, ${lc(valueSentence(m))}`;
    lead = `${m.name} is not reported for ${s.name} (${lc(sv)}); Court-wide it is ${said(m)} in ${latestOf(m).period}.`;
  } else {
    const peers = peersOf(s);
    const peerVals = m.caseTypes ? [] : siteValuesFor(m).filter((x) => peers.some((p) => p.id === x.site.id)).map((x) => x.value).sort((a, b) => a - b);
    const k = Math.floor(peerVals.length / 2);
    // The same median as the comparison table: the middle value, or the mean of the two middle values.
    const median = peerVals.length ? (peerVals.length % 2 ? peerVals[k] : (peerVals[k - 1] + peerVals[k]) / 2) : null;
    const val = m.id === 'clearance-rate' ? `${sv.value}%` : m.caseTypes ? `${sv.value}% within goal` : m.format(sv.value);
    text = `${m.name} at ${s.name}${sv.subject ? ` (${sv.subject})` : ''} was ${val} in ${latestOf(m).period}${sv.band ? `, ${lc(bandWord(m, sv.band))}` : ''}.${median != null ? ` The ${peers.length} courthouses that hear the same case types sit at a median of ${m.format(median)}.` : ''} Site size: ${num(s.filings)} new filings a year.${sv.n ? ` ${num(sv.n)} responses${sv.n < 100 ? ', a small sample' : ''}.` : ''} Treat the difference as a question for the division lead, not a ranking.`;
  }
  return {
    user_query: `${m.name} at ${s.name}`,
    ai_message: text,
    lead,
    suggested_chips: [CHIP.courthouses, openChip(m), CHIP.owner],
    capability: 'Anomaly Detection',
    data_sources_used: [m.instrument],
    view: view('/scorecard', `Scorecard: ${s.name}`, { scope: { kind: 'site', id: s.id } }),
    card: { type: 'measure', measureIds: [m.id], scope: { kind: 'site', id: s.id } },
    measureId: m.id,
  };
}

export function otherFlow(m: Measure, p: PersonaKey): KpiFlow {
  return {
    user_query: `How is ${m.name} doing?`,
    ai_message: `${m.name} sits in ${list(m.personas.map((x) => VIEW_NAME[x]))} view; use the persona switch in the header to see it, and your selected division or courthouse stays as it is.`,
    suggested_chips: STARTERS[p].slice(0, 3),
    capability: 'Converged Conversation',
    data_sources_used: [m.instrument],
  };
}

// ─── scripted answers ──────────────────────────────────────────────
export const kriLine = (m: Measure) => {
  const l = latestOf(m);
  const since = sinceWhen(m);
  return `${m.name}: ${lc(l.value)} (${l.period}), ${lc(bandWord(m, latestBand(m).band))}${since ? ` since ${since}` : ''}`;
};

export const list = (xs: string[]) => (xs.length <= 1 ? xs.join('') : xs.length === 2 ? `${xs[0]} and ${xs[1]}` : `${xs.slice(0, -1).join('; ')}; and ${xs[xs.length - 1]}`);

export function noteText(p: DeckPersona) {
  const raised = krisRaised(p);
  const intro = p === 'jeff' ? "Mina, ahead of SET, this month's KRIs in yellow or red:" : 'Mina, ahead of SET, the workforce KRIs in yellow or red:';
  const lines = raised.map((m) => {
    const b = latestBand(m);
    return `• ${m.name}: ${said(m)} (${latestOf(m).period}), ${b.band === 'red' ? 'red' : 'yellow'}, ${bandWord(m, b.band).toLowerCase()} (${lc(b.targetText)}). Owner: ${ownedBy(m)}.`;
  });
  const close =
    p === 'jeff'
      ? `The other KRIs are within tolerance, including ${measure('judicial-threats').name}, back inside its band. Could you confirm with each owning area what they are seeing before SET?`
      : 'Turnover, time vacant, offer declines and internal fill are within tolerance. Could you confirm with each HR unit what they are seeing before SET?';
  return [intro, ...lines, close].join('\n');
}

export function civilCompareFlow(): KpiFlow {
  const civil = SITES.filter((s) => s.codes.includes('CV'));
  const sizes = civil.map((s) => s.filings).sort((a, b) => a - b);
  const vals = civil.map((s) => (scoped(measure('clearance-rate'), { kind: 'site', id: s.id }) as { value: number }).value).sort((a, b) => a - b);
  return {
    user_query: CHIP.compareCivil,
    ai_message: `${civil.length} courthouses hear civil cases. Civil unlimited clearance runs from ${vals[0]}% to ${vals[vals.length - 1]}% across them in FY 2024-25, against ${CLEARANCE.civil_unlimited.fy2425}% Court-wide, and site size ranges from ${num(sizes[0])} to ${num(sizes[sizes.length - 1])} new filings a year. The comparison lists them by district with their peers and size. What differs at the top and bottom sites? Worth asking the Civil division lead before reading anything into the order.`,
    lead: `${civil.length} courthouses hear civil cases, and civil unlimited clearance runs from ${vals[0]}% to ${vals[vals.length - 1]}% across them in FY 2024-25, against ${CLEARANCE.civil_unlimited.fy2425}% Court-wide.`,
    suggested_chips: [CHIP.noteJeff, CHIP.division, CHIP.raiseSet],
    capability: 'Anomaly Detection',
    data_sources_used: ['Division case management systems'],
    view: view('/courthouses', 'Courthouse comparison: civil', { code: 'CV' }),
    card: { type: 'compare', code: 'CV' },
    measureId: 'clearance-rate',
  };
}

/** The last turn: the Executive Briefing for SET (Oct 23 review; the U.S. Senate CEO pattern). */
export function deckFlow(p: DeckPersona): KpiFlow {
  const b = executiveBriefing(p);
  const rec = b.recommendation.options.find((o) => o.recommended)!;
  return {
    user_query: CHIP.deck,
    // Jeff's is step 15 of the connected story, read aloud as the spec words it.
    ai_message:
      p === 'jeff'
        ? `Your SET briefing recommends one step: ${lc(rec.title)}, with ${say(b.nextSteps.length)} next steps and their owners.`
        : `Your Executive Briefing for SET is ready, with data through ${LATEST_MONTH}: it recommends ${rec.title.charAt(0).toLowerCase() + rec.title.slice(1)} and lists ${b.nextSteps.length} next steps.`,
    suggested_chips: [],
    capability: 'Automated Action',
    data_sources_used: ['Measures registry', 'KRI panel', 'Today\'s briefing'],
    card: { type: 'deck' },
    opensBriefing: true,
  };
}

export function noteFlow(p: DeckPersona): KpiFlow {
  const raised = krisRaised(p);
  return {
    user_query: p === 'jeff' ? CHIP.noteJeff : CHIP.noteNancy,
    // The note itself is the card under this line; the line names the KRIs and stops.
    ai_message: `Drafted a note for Mina on ${list(raised.map((m) => `${m.name} (${said(m)}, ${latestOf(m).period})`))}; nothing is sent until you approve.`,
    suggested_chips: [CHIP.sendNote, CHIP.editNote, CHIP.raiseSet],
    capability: 'Automated Action',
    data_sources_used: raised.map((m) => m.instrument).filter((x, i, a) => a.indexOf(x) === i),
    card: { type: 'note' },
  };
}

export function noteSendFlow(p: DeckPersona): KpiFlow {
  return {
    user_query: CHIP.sendNote,
    ai_message: 'Approved and sent. Mina has the note in Teams, and it is logged with the KRIs and bands it names.',
    suggested_chips: [CHIP.raiseSet, p === 'jeff' ? CHIP.scorecard : CHIP.workforceKris],
    capability: 'Automated Action',
    data_sources_used: ['Measures registry'],
    card: { type: 'note' },
    approvesNote: true,
  };
}

export function noteEditFlow(): KpiFlow {
  return {
    user_query: CHIP.editNote,
    ai_message: 'The note is open for editing below. Approve it when it reads the way you want; nothing is sent before that.',
    suggested_chips: [CHIP.sendNote, CHIP.raiseSet],
    capability: 'Automated Action',
    data_sources_used: ['Measures registry'],
    card: { type: 'note' },
    editsNote: true,
  };
}
