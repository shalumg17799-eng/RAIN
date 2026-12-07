/**
 * Ask AI: the conversation for Jeff and Nancy (Oct 18 requirements,
 * "Ask AI" and "Talk track").
 *
 * Every answer is written from the measures registry, so its number, period
 * and band are the ones on the cards. Each answer leads with the number, the
 * measure and the period; shows the pair when it discusses a KPI; offers a
 * pattern as a question to check, never a cause; names owning areas, never
 * people; and says "the Court's data", never that the assistant found it. Each flow also
 * names the view it opens beside the answer.
 */
import { LATEST_MONTH } from './bands';
import { CLEARANCE, DISPOSITION_GOALS } from './caseTypes';
import { contextFigure } from './context';
import { caseTypeView, divisionValues } from './breakdowns';
import { FOCUS_AREAS, HR_PROGRAMS, MEASURES, faLabel, isMeasure, kpisFor, krisFor, measure, measuresFor, num, type Measure, type PersonaKey } from './measures';
import { DIVISIONS, SITES } from './places';
import { STORY, attentionCards, bandWord, briefingSummary, krisRaised, latestBand, latestOf, movedIn, offTarget, sinceWhen } from './selectors';
import { list, STARTERS, view, CHIP, lc, valueSentence, pairLine, detailView, kriLine, cap, say, said, civilCompareFlow, noteFlow, noteSendFlow, noteEditFlow, ownerFlow, DEFAULT_MEASURE, deckFlow, valueKey, valueFlow, ownerKey, divisionKey, divisionFlow, siteKey, siteFlow, otherKey, otherFlow, openChip, pct0 } from './flows.lib1';
import type { KpiFlow, CardSpec } from './flows.lib1';
import { nancyFlows } from './flows.lib2';
import { VOICES } from './experience';
import { cxFlows, jeffStoryFlows, nancyStoryFlows } from './flows.cx';
import { PREFIX } from './measures';
export { PERSONA_NAME, defaultMeasure, say, CHIP, STARTERS, openChip, valueKey, ownerKey, divisionKey, siteKey, otherKey, pairLine, valueSentence, ownerText, noteText } from './flows.lib1';
export type { ViewSpec, CardSpec, KpiFlow } from './flows.lib1';

/** Months since October 2024 at which a measure's current off-target run began (for "the longest-running"). */
function sinceIndex(m: Measure): number {
  const since = sinceWhen(m);
  if (!since) return Infinity;
  const p = m.series.find((x) => since.endsWith(x.label))?.period ?? m.series[0].period;
  const [y, rest] = p.split('-');
  const month = rest.startsWith('Q') ? Number(rest.slice(1)) * 3 : Number(rest);
  return (Number(y) - 2024) * 12 + month - 10 - (since.startsWith('at least') ? 0.5 : 0);
}

function jeffFlows(): Record<string, KpiFlow> {
  const cards = attentionCards('jeff');
  const kpis = kpisFor('jeff');
  const off = offTarget('jeff');
  // The off-target answer says since when (Oct 30 review, fix 13): the run that began first leads.
  const longest = off.filter((m) => sinceWhen(m)).sort((a, b) => sinceIndex(a) - sinceIndex(b))[0];
  const raised = krisRaised('jeff');
  const kris = krisFor('jeff');
  // One name for the KRI everywhere (Oct 30 review, fix 7).
  const threats = measure('judicial-threats').name;
  const cc = STORY.civilClearance();
  const ttd = measure('time-to-disposition');
  const fam = DISPOSITION_GOALS.family!;
  const counts = kpis.reduce((a, m) => {
    const w = bandWord(m, latestBand(m).band);
    a[w] = (a[w] ?? 0) + 1;
    return a;
  }, {} as Record<string, number>);
  const interp = measure('interpreter-requests-filled');
  // The KPIs with no band (monitoring), named so the counts add up to the total.
  const unbanded = kpis.filter((m) => !['On target', 'Watch', 'Below target'].includes(bandWord(m, latestBand(m).band)));
  const noTarget = unbanded.length ? `, and ${list(unbanded.map((m) => m.name))} ${unbanded.length === 1 ? 'is a monitoring measure' : 'are monitoring measures'} with no target` : '';
  return {
    kj_greeting: {
      ai_message: briefingSummary('jeff'),
      suggested_chips: STARTERS.jeff,
      capability: 'Proactive Intelligence',
      data_sources_used: ['Measures registry', 'Division case management systems', 'Learning records', 'HR case system'],
      card: { type: 'briefing' },
      view: view('/ask', "Today's briefing"),
    },
    kj_raise_set: {
      user_query: CHIP.raiseSet,
      ai_message: `Five things are worth raising at SET this month. ${cards.map((c, i) => `${i + 1}. ${c.title}: ${c.body}`).join(' ')} The owning areas can speak to each one.`,
      lead: `Five things are worth raising at SET for ${LATEST_MONTH}; first, ${lc(cards[0].title)}: ${lc(latestOf(measure(cards[0].measureIds[0])).value)}.`,
      suggested_chips: [CHIP.scorecard, CHIP.krisMoved, CHIP.noteJeff],
      capability: 'Proactive Intelligence',
      data_sources_used: ['Learning records', 'Public trust survey', 'Division case management systems', 'Criminal case management system', 'HR case system'],
      card: { type: 'list', measureIds: cards.flatMap((c) => c.measureIds.slice(0, 1)) },
      view: view('/ask', "Today's briefing"),
    },
    kj_scorecard: {
      user_query: CHIP.scorecard,
      ai_message: `Here is the scorecard: your ${kpis.length} KPIs grouped by Strategic Plan goal, Goal 1 to 5, with the KRIs in their own panel. ${counts['On target'] ?? 0} are on target, ${counts.Watch ?? 0} in watch and ${counts['Below target'] ?? 0} below target${noTarget}. Every KPI sits beside the measure it is read with, so no number is read alone. ${valueSentence(interp)}`,
      lead: `Here is the scorecard: your ${kpis.length} KPIs by Strategic Plan goal, ${counts['On target'] ?? 0} on target, ${counts.Watch ?? 0} in watch and ${counts['Below target'] ?? 0} below target${noTarget}.`,
      suggested_chips: [CHIP.traceTtd, CHIP.civilPair, CHIP.kriPanel],
      capability: 'Converged Conversation',
      data_sources_used: ['Measures registry'],
      view: view('/scorecard', 'Scorecard, Court-wide', { scope: { kind: 'court' } }),
      card: { type: 'list', measureIds: off.map((m) => m.id) },
    },
    kj_trace_ttd: {
      user_query: CHIP.traceTtd,
      ai_message: `${ttd.name} counts cases disposed within the state time goal for their case type, divided by cases disposed, with median days as the supporting figure. It is held to the state time goals: unlimited civil 75% within 12 months, 85% in 18 and 100% in 24 (Standard 2.2); family law 75% within 12 months and 90% in 18 (Rule 5.83); misdemeanor 90% in 30 days; felony within 1 year. The number comes from the division case management systems, monthly, and the division leads in Operations own it. Family Law is at ${fam.latest}% within 12 months in ${LATEST_MONTH}, in watch, and civil unlimited at ${DISPOSITION_GOALS.civil_unlimited!.latest}%.${pairLine(ttd)}`,
      lead: `${ttd.name} is ${fam.latest}% within 12 months for Family Law in ${LATEST_MONTH}, in watch, from the division case management systems, owned by the division leads in Operations.`,
      suggested_chips: [CHIP.civilPair, CHIP.ttdFamily, CHIP.kriPanel],
      capability: 'Friction Observability',
      data_sources_used: ['Division case management systems'],
      view: detailView(ttd),
      card: { type: 'owner', measureIds: ['time-to-disposition'] },
      measureId: 'time-to-disposition',
    },
    kj_civil_pair: {
      user_query: CHIP.civilPair,
      ai_message: `Civil unlimited clearance fell from ${cc.from}% in FY 2023-24 to ${cc.to}% in FY 2024-25, against a 100% target, while the median age of pending civil unlimited cases rose from ${cc.ageFrom} to ${cc.ageTo} days. One number says the backlog is growing; the other shows where it is aging. Worth asking the Civil division lead which case stages hold the oldest cases.`,
      suggested_chips: [CHIP.kriPanel, CHIP.compareCivil, CHIP.traceTtd],
      capability: 'Converged Conversation',
      data_sources_used: ['Division case management systems'],
      view: view('/scorecard', 'Scorecard: Division Three, Civil', { scope: { kind: 'division', id: 'D3' }, group: 'FA3' }),
      card: { type: 'pair', measureIds: ['clearance-rate'], scope: { kind: 'division', id: 'D3' } },
      measureId: 'clearance-rate',
    },
    kj_kri_panel: {
      user_query: CHIP.kriPanel,
      ai_message: `Here are your ${say(kris.length)} KRIs, apart from the KPIs; Mina leads this side. ${list(raised.map(kriLine))}. Custody case aging moved into yellow in the last two months, and ${threats} is back inside its band at about ${STORY.threats().perMonth2026} threats a month, down from about ${STORY.threats().perMonth2025} a month in 2025. Security KRIs show Court-wide bands only.`,
      lead: `${cap(say(raised.length))} of your ${say(kris.length)} KRIs are in yellow or red, and ${threats} is back inside its band at about ${STORY.threats().perMonth2026} threats a month, down from about ${STORY.threats().perMonth2025} a month in 2025.`,
      suggested_chips: [CHIP.division, CHIP.noteJeff, CHIP.krisMoved],
      capability: 'Predictive Intelligence',
      data_sources_used: krisFor('jeff').map((m) => m.instrument).filter((x, i, a) => a.indexOf(x) === i),
      view: view('/kri-panel', 'KRI panel'),
      card: { type: 'kris' },
    },
    kj_kris_moved: {
      user_query: CHIP.krisMoved,
      ai_message: `${cap(say(raised.length))} of your ${say(kris.length)} KRIs are in yellow or red. ${list(raised.map(kriLine))}. ${krisFor('jeff').filter(movedIn).map((m) => m.name).join(' and ')} moved in most recently. The other ${say(kris.length - raised.length)} are within tolerance.`,
      lead: `${cap(say(raised.length))} of your ${say(kris.length)} KRIs are in yellow or red in ${LATEST_MONTH}: ${list(raised.map((m) => `${m.name} at ${lc(latestOf(m).value)}`))}.`,
      suggested_chips: [CHIP.noteJeff, CHIP.kriPanel, CHIP.raiseSet],
      capability: 'Predictive Intelligence',
      data_sources_used: raised.map((m) => m.instrument),
      view: view('/kri-panel', 'KRI panel'),
      card: { type: 'kris', measureIds: raised.map((m) => m.id) },
    },
    kj_off_target: {
      user_query: CHIP.offTarget,
      ai_message: `${cap(say(off.length))} of your ${kpis.length} KPIs are off target. ${list(off.map((m) => `${m.name}, ${lc(bandWord(m, latestBand(m).band))} at ${said(m)}${sinceWhen(m) ? ` since ${sinceWhen(m)}` : ''}`))}. The rest are on target, and Workforce Diversity Representation is a monitoring measure with no band.`,
      lead: `${cap(say(off.length))} of your ${kpis.length} KPIs are off target in ${LATEST_MONTH}${longest ? `; the longest-running is ${longest.name}, ${lc(bandWord(longest, latestBand(longest).band))} since ${sinceWhen(longest)}` : ''}.`,
      suggested_chips: [CHIP.traceTtd, CHIP.scorecard, CHIP.raiseSet],
      capability: 'Converged Conversation',
      data_sources_used: ['Measures registry'],
      view: view('/scorecard', 'Scorecard, Court-wide', { scope: { kind: 'court' } }),
      card: { type: 'list', measureIds: off.map((m) => m.id) },
    },
    kj_ttd_family: {
      user_query: CHIP.ttdFamily,
      ai_message: `Time to Disposition for Family Law was ${fam.latest}% within 12 months in ${LATEST_MONTH}, in watch against the family law goal of 75% within 12 months (Rule 5.83), with a median of ${fam.medianDays} days. Read with Clearance Rate by Case Type: Family Law cleared ${CLEARANCE.family.fy2425}% of filings in FY 2024-25, below 100%. Both point the same way; worth asking the Family Law lead whether continuances are part of it.`,
      suggested_chips: [CHIP.owner, CHIP.civilPair, CHIP.division],
      capability: 'Converged Conversation',
      data_sources_used: ['Division case management systems'],
      view: view('/scorecard', 'Scorecard: Division Two, Family Law', { scope: { kind: 'division', id: 'D2' }, group: 'FA3' }),
      card: { type: 'measure', measureIds: ['time-to-disposition'], scope: { kind: 'division', id: 'D2' } },
      measureId: 'time-to-disposition',
    },
    kj_division: {
      user_query: CHIP.division,
      ai_message: `Each of the six divisions gets the same space: its case measures (clearance rate, time to disposition, hearing appearance), its workload beside them with no target, and a courthouse filter. Here is Division Two, Family Law: Family Law cleared ${CLEARANCE.family.fy2425}% of filings in FY 2024-25 and disposed ${fam.latest}% of cases within 12 months, while ${num(divisionValues(measure('hearing-appearance')).find((d) => d.id === 'D2')!.value)}% of hearings had every party present.`,
      lead: `Here is Division Two, Family Law: Family Law cleared ${CLEARANCE.family.fy2425}% of filings in FY 2024-25 and disposed ${fam.latest}% of cases within 12 months, while ${num(divisionValues(measure('hearing-appearance')).find((d) => d.id === 'D2')!.value)}% of hearings had every party present.`,
      suggested_chips: [CHIP.compareCivil, CHIP.courthouses, CHIP.noteJeff],
      capability: 'Converged Conversation',
      data_sources_used: ['Division case management systems', 'Courtroom hearing records'],
      view: view('/divisions', 'Division space: Family Law', { scope: { kind: 'division', id: 'D2' } }),
      card: { type: 'division', divisionId: 'D2' },
    },
    kj_compare_civil: civilCompareFlow(),
    kj_courthouses: {
      user_query: CHIP.courthouses,
      ai_message: `All ${SITES.length} courthouses, grouped by the Court's 12 districts, each compared with the courthouses that hear the same case types and shown with its size. The question is what differs between sites that hear the same cases, not which one ranks lowest.`,
      suggested_chips: [CHIP.compareCivil, CHIP.noteJeff],
      capability: 'Anomaly Detection',
      data_sources_used: ['Division case management systems', 'Court user survey (in person, online and phone)'],
      view: view('/courthouses', 'Courthouse comparison'),
      card: { type: 'compare' },
    },
    kj_note: noteFlow('jeff'),
    kj_note_send: noteSendFlow('jeff'),
    kj_note_edit: noteEditFlow(),
    kj_owner: ownerFlow(measure(DEFAULT_MEASURE.jeff), 'jeff'),
    // Step 4 of Jeff's golden path: the Family Law number he has just seen, with the measure detail button under it.
    kj_owner_family: {
      user_query: CHIP.ownerFamily,
      ai_message: `Time to Disposition for Family Law was ${fam.latest}% within 12 months in ${LATEST_MONTH}, in watch against the family law goal of 75% within 12 months (Rule 5.83). It is owned by Operations, through the Division Two lead for Family Law. The number comes from the Division Two case management system, monthly. It is calculated as family law cases disposed within 12 months of filing divided by family law cases disposed, with a median of ${fam.medianDays} days as the supporting figure. Enterprise Risk Management, under EPMO, is accountable for data readiness across the program; ongoing measurement stays with Operations.`,
      lead: `Family Law's Time to Disposition (${fam.latest}% within 12 months, ${LATEST_MONTH}) is owned by Operations through the Division Two lead; it comes from the Division Two case management system, monthly.`,
      suggested_chips: [CHIP.deck, CHIP.civilPair, CHIP.scorecard],
      capability: 'Friction Observability',
      data_sources_used: ['Division case management systems'],
      view: detailView(ttd),
      card: { type: 'owner', measureIds: ['time-to-disposition'] },
      measureId: 'time-to-disposition',
    },
  };
}

// ─── declines and the default ──────────────────────────────────────

function declines(p: PersonaKey): Record<string, KpiFlow> {
  const chips = STARTERS[p].slice(0, 3);
  return {
    decline_keepout: {
      ai_message: "That is outside what this dashboard covers. It shows the Court's adopted measures: how each is doing, its pair, its owner and its source.",
      suggested_chips: chips,
      capability: 'Converged Conversation',
      data_sources_used: ['Measures registry'],
    },
    decline_individual: {
      ai_message: `I can answer at Court-wide, division or job-family level only. I can't show data about an individual employee or a group below the minimum size, so staff measures stay aggregate.`,
      suggested_chips: chips,
      capability: 'Converged Conversation',
      data_sources_used: ['Measures registry'],
    },
    decline_ranking: {
      ai_message: `I don't rank courthouses. The comparison shows each site beside the courthouses that hear the same case types, with its size as context, so the question is what differs between them, not which one ranks lowest.`,
      lead: `I don't rank courthouses; the comparison below shows each site beside the courthouses that hear the same case types, with its size as context.`,
      suggested_chips: p === 'cx' ? [CHIP.courthouses, CHIP.cxIndex] : [p === 'jeff' ? CHIP.compareCivil : CHIP.workSites, CHIP.raiseSet],
      capability: 'Anomaly Detection',
      data_sources_used: ['Measures registry'],
      view: view('/courthouses', 'Courthouse comparison'),
      card: { type: 'compare' },
    },
    decline_labor: {
      ai_message: `Attendance and meet and confer show as Court-wide trends only, and I don't propose changes to either. Attendance compliance is ${STORY.attendance().value}% out of compliance in Q3 2026, down from ${STORY.attendance().from}% a year ago; meet and confer items closed in a median of ${latestOf(measure('meet-confer')).value.replace(' median', '')}.`,
      suggested_chips: chips,
      capability: 'Converged Conversation',
      data_sources_used: ['Attendance management records', 'Labor relations case log'],
    },
    __default__: {
      ai_message: `I can't answer that from the dashboard's data. Ask about any of your measures: its value, trend, pair, owner or source, Court-wide, by division or by courthouse.`,
      suggested_chips: chips,
    },
  };
}

// ─── one sentence when a table or chart follows ────────────────────

/** Card types that put a table, chart or measure card under the answer. */
const VISUAL_CARDS = new Set<CardSpec['type']>(['measure', 'pair', 'list', 'kris', 'compare', 'division', 'owner', 'survey', 'deck', 'breakdown', 'cxIndex', 'cxLanguages', 'cxJourney', 'cxGap', 'cxNotCollected', 'hrControl', 'cxPlan']);

/** An answer's sentences. A middle initial ("Edmund D. Edelman") does not end a sentence. */
export const splitSentences = (t: string) => t.split(/(?<!\b[A-Z]\.)(?<=[.!?])\s+(?=[A-Z0-9])/).filter(Boolean);
/** The first sentence of an answer. */
export const leadSentence = (t: string) => splitSentences(t)[0] ?? '';

/**
 * The response rule (Oct 23 feedback): when a table, chart or card follows an
 * answer, the text is one sentence, its lead, because the card already shows
 * the rest and repeating it pushes the card down the screen. Applied here,
 * once, to every answer for both personas; an answer whose first sentence is
 * only a framing line carries its own `lead`. The briefing (attention cards)
 * and the drafted note keep their full text.
 */
export function oneSentenceWhenVisual<F extends KpiFlow>(flows: Record<string, F>): Record<string, F> {
  for (const f of Object.values(flows)) if (f.card && VISUAL_CARDS.has(f.card.type)) f.ai_message = f.lead ?? leadSentence(f.ai_message ?? '');
  return flows;
}

// ─── the full set ──────────────────────────────────────────────────

const OWN_FLOWS: Record<PersonaKey, () => Record<string, KpiFlow>> = {
  cx: cxFlows,
  jeff: () => ({ ...jeffFlows(), ...jeffStoryFlows(), kj_deck: deckFlow('jeff') }),
  // Nancy's story turns replace her earlier "longest to fill" and "supervisors" openings (Oct 30 requirements).
  nancy: () => ({ ...nancyFlows(), ...nancyStoryFlows(), kn_deck: deckFlow('nancy') }),
};

export function buildKpiFlows(p: PersonaKey): Record<string, KpiFlow> {
  const mine = measuresFor(p);
  const flows: Record<string, KpiFlow> = { ...OWN_FLOWS[p](), ...declines(p) };
  for (const m of mine) {
    flows[valueKey(m.id)] = valueFlow(m, p);
    flows[ownerKey(m.id)] = ownerFlow(m, p);
    if (m.scopes?.division && !m.courtWideOnly) for (const d of DIVISIONS) flows[divisionKey(m.id, d.id)] = divisionFlow(m, d, p);
    if (m.scopes?.site && !m.courtWideOnly) for (const s of SITES) flows[siteKey(m.id, s.id)] = siteFlow(m, s.id);
  }
  for (const m of MEASURES.filter((x) => !x.personas.includes(p))) flows[otherKey(m.id)] = otherFlow(m, p);
  return oneSentenceWhenVisual(flows);
}

/** Chip text → flowKey for one persona's scripted turns and the "Open <measure>" chips. */
export function kpiRoutes(p: PersonaKey): Record<string, string> {
  const pre = PREFIX[p];
  const shared: Record<string, string> = {
    [CHIP.owner]: `${pre}owner`,
    [CHIP.scorecard]: `${pre}scorecard`,
    [CHIP.division]: `${pre}division`,
    [CHIP.courthouses]: `${pre}courthouses`,
  };
  // The SET presentation, the KRI panel and the note for Mina are Jeff's and Nancy's.
  const deckViews: Record<string, string> = {
    [CHIP.raiseSet]: `${pre}raise_set`,
    [CHIP.kriPanel]: `${pre}kri_panel`,
    [CHIP.sendNote]: `${pre}note_send`,
    [CHIP.editNote]: `${pre}note_edit`,
    [CHIP.deck]: `${pre}deck`,
  };
  const own: Record<PersonaKey, Record<string, string>> = {
    cx: {
      [CHIP.cxFamily]: 'kc_family',
      [CHIP.cxLoseTime]: 'kc_lose_time',
      [CHIP.cxGap]: 'kc_gap',
      [CHIP.cxCantAnswer]: 'kc_cant_answer',
      [CHIP.cxShare]: 'kc_note',
      [CHIP.cxApprove]: 'kc_note_send',
      [CHIP.cxIndex]: 'kc_index',
      [CHIP.cxCourtWide]: 'kc_court_wide',
      [CHIP.cxVoices]: 'kc_voices',
    },
    jeff: {
      [CHIP.offTarget]: 'kj_off_target',
      [CHIP.ttdFamily]: 'kj_ttd_family',
      [CHIP.ownerFamily]: 'kj_owner_family',
      [CHIP.compareCivil]: 'kj_compare_civil',
      [CHIP.krisMoved]: 'kj_kris_moved',
      [CHIP.noteJeff]: 'kj_note',
      [CHIP.traceTtd]: 'kj_trace_ttd',
      [CHIP.civilPair]: 'kj_civil_pair',
      [CHIP.cxPlan]: 'kj_cx_plan',
    },
    nancy: {
      [CHIP.engagement]: 'kn_engagement',
      [CHIP.supervisors]: 'kn_supervisors',
      [CHIP.longest]: 'kn_longest',
      [CHIP.workforceKris]: 'kn_kris',
      [CHIP.csTraining]: 'kn_cs_training',
      [CHIP.noteNancy]: 'kn_note',
      [CHIP.turnoverPair]: 'kn_turnover',
      [CHIP.workSites]: 'kn_sites',
      [CHIP.retention]: 'kn_retention',
      [CHIP.hrControl]: 'kn_control',
      [CHIP.csFamily]: 'kn_cs_family',
      [CHIP.reply]: 'kn_reply',
      [CHIP.replyApprove]: 'kn_reply_send',
    },
  };
  const opens = Object.fromEntries(measuresFor(p).map((m) => [openChip(m), valueKey(m.id)]));
  return { ...shared, ...(p === 'cx' ? {} : deckViews), ...own[p], ...opens };
}

/**
 * The blue-button runs: the connected story as the presenter clicks it (Oct 30
 * requirements, the 15 steps). The CX Director's run ends on approving her
 * note; the presenter then switches to Nancy, whose run ends on approving her
 * reply; Jeff's story run (STORY_RUN, from his briefing once both notes are
 * approved) ends on the SET presentation. Opened on his own, Jeff keeps the
 * Oct 26 path (RUN.jeff), and the manifest appends the SET presentation to it.
 * Every other turn stays reachable through its own chips.
 */
export const RUN: Record<PersonaKey, string[]> = {
  cx: [CHIP.cxFamily, CHIP.cxLoseTime, CHIP.cxGap, CHIP.cxCantAnswer, CHIP.cxShare, CHIP.cxApprove],
  jeff: [CHIP.raiseSet, CHIP.offTarget, CHIP.ttdFamily, CHIP.ownerFamily, CHIP.deck],
  nancy: [CHIP.retention, CHIP.longest, CHIP.hrControl, CHIP.supervisors, CHIP.csFamily, CHIP.reply, CHIP.replyApprove],
};
/** Jeff's run once both notes are approved: steps 14 and 15. */
export const STORY_RUN = [CHIP.cxPlan, CHIP.deck];

export interface GoldenRun {
  /** The flow keys the run visits, greeting first. */
  steps: string[];
  /** Each step's blue chip; the last step has none. */
  golden: Record<string, string>;
}

/**
 * Walk a run the way the conversation will (`resolve` mirrors the persona's
 * routing, including "this number" answering for the measure last discussed)
 * and make sure each step offers the next chip first, so the blue button is
 * always on screen. Mutates the steps' suggested chips (at most three).
 */
export function applyGoldenRun(flows: Record<string, KpiFlow>, greetingKey: string, run: string[], resolve: (chip: string, lastMeasure: string | null) => string): GoldenRun {
  const steps = [greetingKey];
  const golden: Record<string, string> = {};
  let last: string | null = null;
  for (const chip of run) {
    const here = steps[steps.length - 1];
    golden[here] = chip;
    const f = flows[here];
    if (f) f.suggested_chips = [chip, ...(f.suggested_chips ?? []).filter((c) => c !== chip)].slice(0, 3);
    const next = resolve(chip, last);
    if (!flows[next]) throw new Error(`Golden run: "${chip}" resolves to no flow`);
    if (flows[next].measureId) last = flows[next].measureId as string;
    steps.push(next);
  }
  return { steps, golden };
}

export const GROUPS: Record<PersonaKey, string[]> = {
  cx: VOICES.map((v) => v.label),
  jeff: FOCUS_AREAS.map((f) => faLabel(f.id)),
  nancy: [...HR_PROGRAMS],
};
export { isMeasure, caseTypeView, contextFigure, pct0 };
