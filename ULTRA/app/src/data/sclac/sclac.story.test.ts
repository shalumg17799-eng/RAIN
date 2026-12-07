/**
 * The CX Director and the connected story (Oct 30 requirements and change
 * list), as tests: the Court Experience Index and its rules, the spec's
 * figures, the 15 steps word for word from Reset demo, the two notes, the
 * three briefings, and the fixes from the October 30 review.
 */
import { beforeEach, describe, expect, it } from 'vitest';
import { resolveFlowKey } from '@core/engine/chatFlowEngine';
import type { PersonaManifest } from '@core/types';
import cx from '@/markets/sled/clients/sclac/personas/cx/manifest';
import jeff from '@/markets/sled/clients/sclac/personas/jeff/manifest';
import nancy from '@/markets/sled/clients/sclac/personas/nancy/manifest';
import { sclacClient } from '@/markets/sled/clients/sclac/client.manifest';
import { getKpiState, resetKpiSession, resetStory, setCurrentMeasure } from '@/components/court-performance/kpi/store';
import { approveAndDeliver, notificationSource } from '@/components/court-performance/kpi/story';
import { CUTS, INDEX_INPUTS, INDEX_TABLE, LANGUAGE_SHARE, NOT_COLLECTED, REPORTING, VOICES, VOICE_TABLE, byLanguage, coverageText, directionOf, divergence, headline, indexSeries, journey, scoreHeldBack, voiceSeries } from './kpi/experience';
import { handoff } from './kpi/handoff';
import { kpisFor, krisFor, measure } from './kpi/measures';
import { INTERPRETER_POSITIONS } from './kpi/measures.part5';
import { JOB_FAMILIES, breakdowns, divisionValues, interpretersAndReporters } from './kpi/breakdowns';
import { attentionCards, briefingNotes, briefingSummary, latestBand, latestOf, statusLine } from './kpi/selectors';
import { trendOf } from './kpi/trend';
import { leadSentence } from './kpi/flows';

const resolve = (m: PersonaManifest) => (text: string) => {
  const raw = resolveFlowKey(m.flows, text).flowKey as string;
  return m.flows.resolveFlowKey?.(raw) ?? raw;
};
type Flow = { ai_message?: string; suggested_chips?: string[]; card?: { type: string }; view?: { path: string } };
const flowsOf = (m: PersonaManifest) => m.flows.chatFlows as Record<string, Flow>;
const greetingOf = (m: PersonaManifest) => m.flows.resolveFlowKey?.(m.ui.greetingFlowKey) ?? m.ui.greetingFlowKey;
const round = (xs: number[]) => xs.map((x) => Math.round(x));

beforeEach(() => {
  resetStory();
  resetKpiSession();
  setCurrentMeasure(null);
});

// ─── the persona ───────────────────────────────────────────────────

describe('the CX Director persona', () => {
  it('opens the demo, first in the menu: CX Director, Nancy Griffin, Jeff Rinard', () => {
    expect(sclacClient.personas.map((p) => p.identity.name)).toEqual(['CX Director', 'Nancy Griffin', 'Jeff Rinard']);
    expect(sclacClient.defaultPersonaId).toBe('sclac_cx');
    expect(cx.identity).toMatchObject({ name: 'CX Director', initials: 'CX', role: 'Customer Experience Program' });
  });
  it('greets "Good morning" with no name, and asks about the experience', () => {
    expect(cx.ui.greetingLabel).toBe('Good morning');
    expect(cx.ui.hideGreetingName).toBe(true);
    expect(jeff.ui.hideGreetingName).toBe(false);
    expect(cx.ui.inputPlaceholder).toBe('Ask about the experience, a courthouse, a language, or who owns a number…');
  });
  it('has no KRI panel and no Strategy and Transformation; the Experience Index is its second screen', () => {
    expect(cx.features?.navSlots).toEqual(['ask', 'cxProgram', 'scorecard', 'divisionSpaces', 'courthouseComparison']);
    expect(cx.navLabels?.cxProgram).toBe('Experience Index');
    expect(cx.shell?.alertBand).toBeTruthy();
  });
  it('Strategy and Transformation is hidden for the next session', () => {
    expect(jeff.features?.navSlots).not.toContain('transformation');
    expect(Object.keys(jeff.flows.chatFlows).some((k) => k.startsWith('tr_'))).toBe(false);
  });
  it('every briefing lands at once, so a persona switch never shows an empty page', () => {
    for (const m of [cx, nancy, jeff]) expect(m.flows.instantGreeting, m.id).toBe(true);
  });
});

// ─── the Court Experience Index ────────────────────────────────────

describe('the Court Experience Index', () => {
  it('32 measures: 24 reporting and 8 not collected yet, each with a voice, owner and source', () => {
    expect(INDEX_INPUTS).toHaveLength(32);
    expect(REPORTING).toHaveLength(24);
    expect(NOT_COLLECTED.map((m) => m.name)).toEqual(['Access and fairness ratings', 'Next-step clarity', 'Calls transferred between centers', 'Refiling after self-help assistance', 'Website task success', 'Website feedback', 'Kiosk feedback', 'Judge satisfaction']);
    for (const i of INDEX_INPUTS) expect(i.owner && i.source && i.voice, i.id).toBeTruthy();
    // A reporting input is a measure in the registry; one not collected has no series at all.
    for (const i of REPORTING) expect(measure(i.id).personas, i.id).toContain('cx');
    for (const i of NOT_COLLECTED) expect(() => measure(i.id), i.id).toThrow();
    expect(coverageText()).toBe('24 of 32 measures reporting');
    expect(scoreHeldBack()).toBe(false);
  });
  it('the five voices reproduce the spec table, Q4 2024 to Q3 2026, and the index is their average', () => {
    for (const v of VOICES) expect(round(voiceSeries(v.id)), v.id).toEqual(VOICE_TABLE[v.id]);
    expect(round(indexSeries())).toEqual(INDEX_TABLE);
    const q3 = VOICES.map((v) => voiceSeries(v.id)[7]);
    expect(q3.reduce((a, b) => a + b, 0) / 5).toBeCloseTo(100.4, 1);
  });
  it('direction words follow the rule: beyond the usual swing two quarters running', () => {
    const words = Object.fromEntries(VOICES.map((v) => [v.id, directionOf(voiceSeries(v.id))]));
    expect(words).toEqual({ court_users: 'improving', operations: 'holding steady', digital: 'improving', staff: 'declining', strategy: 'holding steady' });
    expect(headline('court')).toMatchObject({ direction: 'holding steady', coverage: '24 of 32 measures reporting' });
    expect(Math.round(headline('court').value)).toBe(100);
  });
  it('flags the divergence in the spec\'s words', () => {
    expect(divergence('court')).toBe('Staff and judges declining while court users improve.');
  });
  it('Family Law: 99, holding steady; English 101, Spanish 97, other languages 92, weighted by share', () => {
    const fl = headline('family');
    expect([Math.round(fl.value), fl.direction]).toEqual([99, 'holding steady']);
    expect(byLanguage('family').map((l) => [l.id, Math.round(l.value)])).toEqual([['en', 101], ['es', 97], ['other', 92]]);
    expect(directionOf(indexSeries('family', 'other'))).toBe('declining');
    const s = LANGUAGE_SHARE.family;
    expect(Math.round(s.en * 101 + s.es * 97 + s.other * 92)).toBe(99);
  });
  it('the language switch moves every band: voices average to the group, and the hearing is where other languages lose most', () => {
    for (const scope of ['court', 'family'] as const)
      for (const lang of ['all', 'en', 'es', 'other'] as const) {
        const avg = VOICES.reduce((a, v) => a + voiceSeries(v.id, scope, lang)[7], 0) / 5;
        expect(avg, `${scope}/${lang}`).toBeCloseTo(indexSeries(scope, lang)[7], 6);
      }
    const stages = journey('family', 'other');
    expect(stages).toHaveLength(6);
    expect(stages.reduce((lo, s) => (s.value < lo.value ? s : lo)).label).toBe('The hearing');
  });
});

// ─── the spec's figures ────────────────────────────────────────────

describe('the spec\'s figures, one value in every view', () => {
  it('interpreter requests filled: 92% Court-wide, 89% in Family Law (Sep 2026)', () => {
    expect(latestOf(measure('interpreter-requests-filled'))).toEqual({ value: '92%', period: 'Sep 2026' });
    expect(CUTS['interpreter-requests-filled'].family).toBe(89);
  });
  it('requests made on the hearing day: 61% of Family Law requests, up from 55% a year earlier', () => {
    const s = measure('interpreter-same-day').series;
    expect([s.at(-1)!.value, s.at(-5)!.value]).toEqual([61, 55]);
    expect(measure('interpreter-same-day').owner).toBe('Operations, Language Access Services');
    expect(measure('interpreter-same-day').instrument).toBe('Court Assign and request portal');
  });
  it('self-help wait: 34 minutes median overall, 52 for other languages', () => {
    expect(latestOf(measure('self-help-wait')).value).toBe('34 minutes median');
    expect(CUTS['self-help-wait'].other).toBe(52);
  });
  it('interpreter vacancy: 94 of 354 positions (27%), just under 260 on staff; court reporters 23% (Sep 2026)', () => {
    expect(INTERPRETER_POSITIONS).toEqual({ vacant: 94, authorized: 354, onStaff: 260 });
    const i = JOB_FAMILIES.find((j) => j.name === 'Court interpreters')!;
    expect(i.authorized - i.vacant).toBe(260);
    expect(breakdowns(measure('vacancy-rate'))[0].title).toBe('By job family, Sep 2026');
  });
  it('regrettable separations: interpreters and court reporters are 9% of headcount and 38% of regrettable separations; turnover 0.7% a month', () => {
    expect(interpretersAndReporters()).toEqual({ headcount: 9, regrettable: 38 });
    expect(latestOf(measure('total-turnover')).value).toBe('0.7% a month');
    const tables = breakdowns(measure('regrettable-separation')).map((t) => t.id);
    expect(tables).toEqual(expect.arrayContaining(['jobfamily', 'division']));
    const div = breakdowns(measure('regrettable-separation')).find((t) => t.id === 'division')!;
    expect(div.rows.some((r) => r.flag?.startsWith('Suppressed'))).toBe(true);
  });
  it('customer service training: 41% Court-wide, 38% in Division Two', () => {
    expect(latestOf(measure('cs-training-coverage')).value).toBe('41% of public-facing staff');
    expect(divisionValues(measure('cs-training-coverage')).find((d) => d.id === 'D2')!.value).toBe(38);
  });
  it('complaints about staff interactions 2.6 to 3.1 per 10,000; well-being 68%, suggestions acted on 54%', () => {
    const c = measure('staff-complaints').series;
    expect([c.at(-5)!.value, c.at(-1)!.value]).toEqual([2.6, 3.1]);
    expect(latestOf(measure('well-being')).value).toBe('68% favorable');
    expect(latestOf(measure('suggestions-acted-on')).value).toBe('54% favorable');
  });
  it("Strategic Plan KPIs on target is Jeff's scorecard: 12 of 22", () => {
    const onTarget = kpisFor('jeff').filter((m) => latestBand(m).band === 'green').length;
    expect(latestOf(measure('plan-kpis-on-target')).value).toBe(`${onTarget} of 22`);
    expect(onTarget).toBe(12);
  });
  it('unchanged: compliance training 73%, public confidence 64% to 67%', () => {
    expect(latestOf(measure('compliance-training')).value).toBe('73%');
    expect(measure('public-trust').series.map((p) => p.value)).toEqual([64, 67]);
  });
});

// ─── the 15 steps ──────────────────────────────────────────────────

/** The spec's "Opening sentence on screen", word for word. */
const STEPS: Array<[PersonaManifest, string | null, string]> = [
  [cx, null, 'Family Law is holding steady at 99, but court users who need an interpreter are at 92, and falling behind.'],
  [cx, 'How is Family Law doing for court users?', 'For English speakers, 101. For Spanish speakers, 97. For other languages, 92. 81% of Family Law cases have at least one self-represented party.'],
  [cx, 'Where do court users who need an interpreter lose time?', 'Mostly in waiting. 61% of Family Law interpreter requests come in on the hearing day, and requests filled is 89%, below the 95% target.'],
  [cx, "What's behind the interpreter gap?", "Staffing the Court can't fill quickly: about 94 full-time interpreter vacancies, and a state exam that passes 5 to 8% of candidates a year. Language Access Services and HR lead this work."],
  [cx, "What can't you answer yet?", "Eight of 32 measures aren't collected yet. For example, interpreter need isn't a required field, so demand isn't counted until the day of the hearing."],
  [cx, 'Share the court user view with HR and Language Access', "Here's a note for HR and Language Access Services with the Family Law court user evidence. It's ready for your approval."],
  [nancy, null, 'The CX Director shared Family Law court user data. It adds the court user side to the interpreter staffing work HR and Language Access Services lead.'],
  [nancy, 'How is interpreter retention tracking?', 'Turnover holds at 0.7% a month, but interpreters and court reporters are 9% of staff and 38% of regrettable separations.'],
  [nancy, 'Which roles take longest to fill?', 'Court interpreters take 171 days to fill and court reporters 154, against 96 days across critical roles.'],
  [nancy, "What can HR control, and what can't it?", 'HR controls the time to referral, now 52 days, and how offers and internal moves go. The state credential, at a 5% pass rate this year, is outside its reach.'],
  [nancy, 'Where are supervisors stretched the most?', 'Coaching and feedback rose 3.7 points to 72.7% favorable, and 18% of frontline supervisors have 20 or more direct reports.'],
  [nancy, 'Is customer service training reaching Family Law?', 'In Division Two, 38% of public-facing staff are trained, against 41% Court-wide and a 90% target. Where training reached, complaints on its theme fell 12%.'],
  [nancy, 'Reply to the CX Director', "Here's a reply with HR's actions and one ask: measure interpreter demand in the pilot. It copies Jeff."],
  [jeff, 'How is the CX program moving the Strategic Plan?', 'The Family Law pilot touches three goals: language access in Goal 1, interpreter staffing in Goal 4, and remote interpreting and demand data in Goal 5.'],
  [jeff, 'Create my SET presentation', 'Your SET briefing recommends one step: measure interpreter demand in the Family Law pilot, with three next steps and their owners.'],
];

/** Click the highlighted chip, as the presenter does, and land on its turn. */
function click(m: PersonaManifest, chip: string) {
  const raw = resolveFlowKey(m.flows, chip).flowKey as string;
  const key = m.flows.resolveFlowKey?.(raw) ?? raw;
  m.flows.onFlowEnter?.(key);
  return key;
}

describe('the 15 steps, in order from Reset demo, without typing', () => {
  it('each answer opens with the spec\'s sentence, the next chip on the path is first and highlighted, with at most two others, and each handoff reaches the next briefing', () => {
    let at = null as { m: PersonaManifest; key: string } | null;
    const greet = (m: PersonaManifest) => {
      m.flows.onSessionStart?.();
      const key = greetingOf(m);
      m.flows.onFlowEnter?.(key);
      return key;
    };
    for (const [i, [m, chip, sentence]] of STEPS.entries()) {
      let key: string;
      if (!chip) key = greet(m);
      else {
        // A persona switch (step 14) opens the persona's briefing first, then the presenter clicks.
        if (at?.m !== m) at = { m, key: greet(m) };
        const offered = flowsOf(m)[at.key].suggested_chips ?? [];
        expect(offered[0], `step ${i + 1}: "${chip}" is first`).toBe(chip);
        expect(m.ui.goldenPathChip[at.key], `step ${i + 1}: "${chip}" is highlighted`).toBe(chip);
        expect(offered.length, `step ${i + 1}: at most two others`).toBeLessThanOrEqual(3);
        key = click(m, chip);
      }
      expect(flowsOf(m)[key].ai_message, `step ${i + 1} (${key})`).toBe(sentence);
      at = { m, key };
      // The two notes are approved where they are drafted (the card's Approve button, or its chip).
      if (key === 'kc_note' || key === 'kn_reply') {
        const approve: string = flowsOf(m)[key].suggested_chips![0];
        expect(m.ui.goldenPathChip[key]).toBe(approve);
        at = { m, key: click(m, approve) };
      }
    }
    expect(at?.key).toBe('kj_deck');
  });
  it('each opening sentence is at most 30 words and reads as the spec writes it', () => {
    for (const [, , sentence] of STEPS) expect(leadSentence(sentence).split(/\s+/).length, sentence).toBeLessThanOrEqual(30);
  });
  it('typed paraphrases reach the same turns', () => {
    expect(resolve(cx)('how is family law doing')).toBe('kc_family');
    expect(resolve(cx)('where are interpreter users losing time?')).toBe('kc_lose_time');
    expect(resolve(cx)("what's behind the interpreter shortage")).toBe('kc_gap');
    expect(resolve(cx)('which measures are not collected')).toBe('kc_cant_answer');
    expect(resolve(cx)('share this with HR and language access')).toBe('kc_note');
    expect(resolve(cx)('which voice is moving the wrong way')).toBe('kc_voices');
    expect(resolve(cx)('who owns interpreter requests filled?')).toBe('m_owner__interpreter-requests-filled');
    expect(resolve(nancy)('how is interpreter retention?')).toBe('kn_retention');
    expect(resolve(nancy)('what is within our reach and what is outside HR control')).toBe('kn_control');
    expect(resolve(jeff)('how is the CX program moving our strategic plan?')).toBe('kj_cx_plan');
    expect(resolve(cx)('What about the Idea Box?')).toBe('decline_keepout');
  });
});

// ─── the notes and the briefings ───────────────────────────────────

describe('the notes wait for approval, then lead the next briefing with a badge', () => {
  it('nothing reaches Nancy or Jeff before approval', () => {
    click(cx, 'Share the court user view with HR and Language Access');
    expect((getKpiState().handoff as Record<string, string>).cxToHr).toBe('Draft');
    expect(greetingOf(nancy)).toBe('kn_greeting');
    expect(notificationSource('nancy').getSnapshot()).toEqual([]);
  });
  it('approved, note 1 heads Nancy\'s briefing ("From the CX Director") and her bell shows a badge', () => {
    approveAndDeliver('cxToHr');
    expect(greetingOf(nancy)).toBe('kn_greeting_shared');
    expect(handoff('cxToHr')).toMatchObject({ heading: 'From the CX Director', to: 'nancy' });
    const [n] = notificationSource('nancy').getSnapshot();
    expect(n).toMatchObject({ unread: true, title: 'The CX Director shared Family Law court user data' });
    // The snapshot is stable until the store changes (the header subscribes to it).
    expect(notificationSource('nancy').getSnapshot()).toBe(notificationSource('nancy').getSnapshot());
    // Card order with the note on top: regrettable separations, compliance training, engagement, customer service training.
    expect(attentionCards('nancy', { shared: true }).map((c) => c.id)).toEqual(['regrettable', 'compliance', 'engagement', 'cs-training']);
    // Jeff's briefing waits for HR's reply too.
    expect(greetingOf(jeff)).toBe('kj_greeting');
  });
  it('the notes survive a persona switch and clear on Reset demo', () => {
    approveAndDeliver('cxToHr');
    resetKpiSession();
    expect((getKpiState().handoff as Record<string, string>).cxToHr).toBe('Approved');
    resetStory();
    expect(getKpiState().handoff).toEqual({});
    expect(getKpiState().cxScope).toBe('family');
  });
  it('approved, note 2 heads Jeff\'s briefing ("From Human Resources"), copying Jeff, and his story leads with interpreters in Family Law', () => {
    approveAndDeliver('cxToHr');
    approveAndDeliver('hrToCx');
    expect(handoff('hrToCx')).toMatchObject({ heading: 'From Human Resources', to: 'jeff', cc: 'Jeff Rinard, Chief Strategy Officer' });
    expect(greetingOf(jeff)).toBe('kj_greeting_story');
    expect(notificationSource('jeff').getSnapshot()).toHaveLength(1);
    const cards = attentionCards('jeff', { shared: true });
    expect(cards[0]).toMatchObject({ id: 'interpreters-family', measureIds: ['interpreter-requests-filled', 'hard-to-fill-vacancy'] });
    expect(cards[0].value?.text).toBe('89%');
    expect(cards[1].id).toBe('compliance');
  });
  it('the notes name no staff and quote no one', () => {
    for (const id of ['cxToHr', 'hrToCx'] as const) expect(handoff(id).body).not.toMatch(/\b(Beth|Lam|Mina|Susanna|said|told us|according to)\b|"/);
  });
});

describe('three briefings that never repeat each other', () => {
  it('the summaries differ, with and without the notes', () => {
    const all = [briefingSummary('cx'), briefingSummary('nancy'), briefingSummary('nancy', { shared: true }), briefingSummary('jeff'), briefingSummary('jeff', { shared: true })];
    expect(new Set(all).size).toBe(all.length);
    expect(briefingSummary('jeff', { shared: true })).toBe('The CX Director and HR shared a Family Law finding: court users who need an interpreter are falling behind, and the pilot can measure the demand.');
  });
  it('opened on his own, Jeff\'s briefing works as it does today', () => {
    expect(greetingOf(jeff)).toBe('kj_greeting');
    expect(attentionCards('jeff')[0].id).toBe('compliance');
    expect(briefingSummary('jeff')).toMatch(/^Five things are worth raising at SET this month/);
  });
  it('the CX Director\'s briefing: the Family Law index, then four cards', () => {
    expect(attentionCards('cx').map((c) => c.title)).toEqual(['Interpreter requests filled in Family Law', 'Family Law interpreter requests made on the hearing day', 'Self-help wait for other languages', 'Public confidence is up']);
    expect(briefingNotes('cx')).toEqual([]);
  });
});

// ─── the October 30 review ─────────────────────────────────────────

describe('fixes from the October 30 review', () => {
  it('4: facilities disruptions leads with the three-month average its band reads', () => {
    expect(latestOf(measure('facilities-disruptions'))).toEqual({ value: '0.7 a month', period: 'Three-month average to Sep 2026' });
  });
  it('5: courthouse security compliance and emergency preparedness are KRIs, Court-wide only; Jeff has 12', () => {
    for (const id of ['security-compliance', 'emergency-preparedness']) expect(measure(id)).toMatchObject({ type: 'KRI', courtWideOnly: true });
    expect(krisFor('jeff')).toHaveLength(12);
    expect(flowsOf(jeff).kj_kri_panel.ai_message).toContain('twelve KRIs');
  });
  it('7: one name for the judicial officer threats KRI', () => {
    const text = [...Object.values(flowsOf(jeff)).map((f) => f.ai_message ?? ''), ...briefingNotes('jeff').map((n) => n.text)].join(' ');
    expect(text).not.toMatch(/threats toward judicial officers|judicial officer threats/i);
    expect(text).toContain('Judicial Officer Workplace Violence');
  });
  it('8: like periods: upskilling against the same point last fiscal year; community engagement quarter against quarter', () => {
    expect(trendOf(measure('upskilling')).vs).toBe('vs the same point in FY 2025-26');
    expect(latestOf(measure('community-engagement')).value).toBe('71 events');
    expect(trendOf(measure('community-engagement')).vs).toBe('vs Q3 2025');
  });
  it('13: "since when" is answered', () => {
    expect(flowsOf(jeff).kj_off_target.ai_message).toMatch(/longest-running is .+ since /);
    expect(statusLine(measure('interpreter-requests-filled'))).toBe('Watch since Apr 2025');
    expect(statusLine(measure('clearance-rate'))).toBe('Below target, FY 2024-25');
  });
  it('14: after a Family Law answer, the read-with card and the district breakdown show Family Law', () => {
    const ttd = measure('time-to-disposition');
    expect(ttd.headlineDivision).toBe('D2');
    expect(breakdowns(ttd).find((t) => t.id === 'district')!.title).toContain('Family Law');
  });
  it('no named owner other than Mina on the KRI panels', () => {
    for (const [key, f] of [...Object.entries(flowsOf(cx)), ...Object.entries(flowsOf(nancy)), ...Object.entries(flowsOf(jeff))]) {
      if (/kri|_note|^kn_kris$/.test(key)) continue;
      expect(f.ai_message ?? '', key).not.toMatch(/\bMina\b/);
    }
  });
});
