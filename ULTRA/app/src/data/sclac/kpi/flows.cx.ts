/**
 * The connected story (Oct 30 requirements, "Ask AI: prompts and
 * answers"): the CX Director's conversation, and the turns Nancy and Jeff gain
 * so each handoff happens because of what the previous person found.
 *
 * Each answer opens with the spec's sentence, built from the data so a figure
 * on screen and in the sentence cannot differ (sclac.story.test.ts reads them
 * against the spec word for word). Answers name areas, never staff, and quote
 * no one.
 */
import { LATEST_QUARTER } from './bands';
import { COVERAGE, FAMILY, NOT_COLLECTED, byLanguage, headline, voiceRows } from './experience';
import { handoff } from './handoff';
import { INTERPRETER_POSITIONS } from './measures.part5';
import { STORY, briefingSummary, latestOf } from './selectors';
import { TALENT_SEGMENTS, interpretersAndReporters } from './breakdowns';
import { measure } from './measures';
import { CHIP, DEFAULT_MEASURE, STARTERS, cap, detailView, lc, ownerFlow, say, view, type KpiFlow } from './flows.lib1';

/** Context lines for "What can HR control?" (Oct 30 requirements): risks Enterprise Risk Management tracks, not KRIs. */
export const OUTSIDE_HR = {
  passRateThisYear: 5,
  passRateRecent: '7 to 8%',
  statewideOver65: 'roughly a third',
};

const n = (x: number) => String(Math.round(x));
const fmtIndex = (x: number) => n(x);

// ─── the CX Director ───────────────────────────────────────────────

export function cxFlows(): Record<string, KpiFlow> {
  const lang = byLanguage('family');
  const at = (id: 'en' | 'es' | 'other') => fmtIndex(lang.find((l) => l.id === id)!.value);
  const court = headline('court');
  const voices = voiceRows('court');
  const staff = voices.find((v) => v.id === 'staff')!;
  const users = voices.find((v) => v.id === 'court_users')!;
  const interp = measure('interpreter-requests-filled');
  const note = handoff('cxToHr');
  return {
    kc_greeting: {
      ai_message: briefingSummary('cx'),
      suggested_chips: STARTERS.cx,
      capability: 'Proactive Intelligence',
      data_sources_used: ['Court Experience Index', 'Court Assign (interpreter scheduling)', 'Self-help queuing system', 'Public opinion survey'],
      card: { type: 'briefing' },
      view: view('/ask', "Today's briefing", { cxScope: 'family' }),
    },
    // Step 2
    kc_family: {
      user_query: CHIP.cxFamily,
      ai_message: `For English speakers, ${at('en')}. For Spanish speakers, ${at('es')}. For other languages, ${at('other')}. ${FAMILY.selfRepresented}% of Family Law cases have at least one self-represented party.`,
      lead: `For English speakers, ${at('en')}. For Spanish speakers, ${at('es')}. For other languages, ${at('other')}. ${FAMILY.selfRepresented}% of Family Law cases have at least one self-represented party.`,
      suggested_chips: [CHIP.cxLoseTime, CHIP.cxIndex, CHIP.cxCourtWide],
      capability: 'Converged Conversation',
      data_sources_used: ['Court Experience Index', 'Satisfaction surveys by channel', 'Court Assign (interpreter scheduling)'],
      view: view('/cx-program', 'Experience Index: Family Law by language', { cxScope: 'family', cxLang: 'all' }),
      card: { type: 'cxLanguages', cxScope: 'family' },
    },
    // Step 3
    kc_lose_time: {
      user_query: CHIP.cxLoseTime,
      ai_message: `Mostly in waiting. ${FAMILY.sameDay}% of Family Law interpreter requests come in on the hearing day, and requests filled is ${FAMILY.interpretersFilled}%, below the 95% target.`,
      lead: `Mostly in waiting. ${FAMILY.sameDay}% of Family Law interpreter requests come in on the hearing day, and requests filled is ${FAMILY.interpretersFilled}%, below the 95% target.`,
      suggested_chips: [CHIP.cxGap, CHIP.cxIndex, CHIP.cxCourtWide],
      capability: 'Friction Observability',
      data_sources_used: ['Court Assign and request portal', 'Court Assign (interpreter scheduling)', 'Self-help queuing system'],
      view: view('/cx-program', 'Experience Index: the journey, other languages', { cxScope: 'family', cxLang: 'other' }),
      card: { type: 'cxJourney', cxScope: 'family', cxLang: 'other', measureIds: ['interpreter-requests-filled', 'interpreter-same-day', 'self-help-wait'] },
      measureId: 'interpreter-requests-filled',
    },
    // Step 4
    kc_gap: {
      user_query: CHIP.cxGap,
      ai_message: `Staffing the Court can't fill quickly: about ${INTERPRETER_POSITIONS.vacant} full-time interpreter vacancies, and a state exam that passes ${OUTSIDE_HR.passRateThisYear} to 8% of candidates a year. Language Access Services and HR lead this work.`,
      lead: `Staffing the Court can't fill quickly: about ${INTERPRETER_POSITIONS.vacant} full-time interpreter vacancies, and a state exam that passes ${OUTSIDE_HR.passRateThisYear} to 8% of candidates a year. Language Access Services and HR lead this work.`,
      suggested_chips: [CHIP.cxCantAnswer, CHIP.cxIndex, CHIP.cxVoices],
      capability: 'Converged Conversation',
      data_sources_used: ['HR system', 'HR position control and hiring records'],
      view: detailView(measure('hard-to-fill-vacancy')),
      card: { type: 'cxGap' },
      measureId: 'hard-to-fill-vacancy',
    },
    // Step 5
    kc_cant_answer: {
      user_query: CHIP.cxCantAnswer,
      ai_message: `${cap(say(NOT_COLLECTED.length))} of ${COVERAGE.total} measures aren't collected yet. For example, interpreter need isn't a required field, so demand isn't counted until the day of the hearing.`,
      lead: `${cap(say(NOT_COLLECTED.length))} of ${COVERAGE.total} measures aren't collected yet. For example, interpreter need isn't a required field, so demand isn't counted until the day of the hearing.`,
      suggested_chips: [CHIP.cxShare, CHIP.cxIndex, CHIP.cxVoices],
      capability: 'Friction Observability',
      data_sources_used: ['Court Experience Index', 'Measures registry'],
      view: view('/scorecard', 'Scorecard: measures not collected yet'),
      card: { type: 'cxNotCollected' },
    },
    // Step 6
    kc_note: {
      user_query: CHIP.cxShare,
      ai_message: "Here's a note for HR and Language Access Services with the Family Law court user evidence. It's ready for your approval.",
      suggested_chips: [CHIP.cxApprove, CHIP.cxIndex, CHIP.cxCourtWide],
      capability: 'Automated Action',
      data_sources_used: ['Court Experience Index', 'Court Assign (interpreter scheduling)', 'Self-help queuing system'],
      card: { type: 'handoff', note: 'cxToHr' },
      draftsHandoff: 'cxToHr',
    },
    kc_note_send: {
      user_query: CHIP.cxApprove,
      ai_message: `Approved and shared with Human Resources and Language Access Services. It leads the HR briefing, headed "${note.heading}"; switch to Nancy Griffin in the header to see it there.`,
      suggested_chips: [CHIP.cxIndex, CHIP.cxCourtWide, CHIP.cxVoices],
      capability: 'Automated Action',
      data_sources_used: ['Court Experience Index'],
      card: { type: 'handoff', note: 'cxToHr' },
      approvesHandoff: 'cxToHr',
    },
    // Off the path
    kc_index: {
      user_query: CHIP.cxIndex,
      ai_message: `Here is the Experience Index: the index and its direction with ${COVERAGE.reporting} of ${COVERAGE.total} measures reporting, the five voices, and the court user journey, Court-wide or for Family Law and by language.`,
      suggested_chips: [CHIP.cxFamily, CHIP.cxVoices, CHIP.cxCourtWide],
      capability: 'Converged Conversation',
      data_sources_used: ['Court Experience Index'],
      view: view('/cx-program', 'Experience Index'),
    },
    kc_court_wide: {
      user_query: CHIP.cxCourtWide,
      ai_message: `The Court Experience Index reads ${fmtIndex(court.value)} in ${LATEST_QUARTER}, ${court.direction}, with ${court.coverage}.${court.divergence ? ` ${court.divergence}` : ''}`,
      lead: `The Court Experience Index reads ${fmtIndex(court.value)} in ${LATEST_QUARTER}, ${court.direction}, with ${court.coverage}.`,
      suggested_chips: [CHIP.cxVoices, CHIP.cxFamily, CHIP.cxIndex],
      capability: 'Converged Conversation',
      data_sources_used: ['Court Experience Index'],
      view: view('/cx-program', 'Experience Index: Court-wide', { cxScope: 'court', cxLang: 'all' }),
      card: { type: 'cxIndex', cxScope: 'court' },
    },
    kc_voices: {
      user_query: CHIP.cxVoices,
      ai_message: `${staff.label}, at ${fmtIndex(staff.latest)}, ${staff.direction === 'declining' ? 'have declined two quarters running' : `are ${staff.direction}`}, while ${lc(users.label)} rose to ${fmtIndex(users.latest)}.`,
      suggested_chips: [CHIP.cxFamily, CHIP.cxCourtWide, CHIP.cxIndex],
      capability: 'Anomaly Detection',
      data_sources_used: ['Engagement survey', 'HR case system', 'Learning records', 'HR system'],
      view: view('/cx-program', 'Experience Index: the five voices', { cxScope: 'court', cxLang: 'all' }),
      card: { type: 'cxIndex', cxScope: 'court' },
    },
    kc_scorecard: {
      user_query: CHIP.scorecard,
      ai_message: `Here are the ${COVERAGE.total} index measures grouped by voice: ${COVERAGE.reporting} reporting and ${NOT_COLLECTED.length} not collected yet, each with its owner and source.`,
      suggested_chips: [CHIP.cxCantAnswer, CHIP.cxIndex, CHIP.cxFamily],
      capability: 'Converged Conversation',
      data_sources_used: ['Court Experience Index', 'Measures registry'],
      view: view('/scorecard', 'Scorecard'),
    },
    kc_division: {
      user_query: CHIP.division,
      ai_message: 'Here is Division Two, Family, Probate and Mental Health, where the Family Law pilot sits, with the experience measures that break down by division.',
      suggested_chips: [CHIP.courthouses, CHIP.cxFamily, CHIP.cxIndex],
      capability: 'Converged Conversation',
      data_sources_used: ['Satisfaction surveys by channel', 'Case management systems'],
      view: view('/divisions', 'Division space: Family, Probate and Mental Health', { scope: { kind: 'division', id: 'D2' } }),
    },
    kc_courthouses: {
      user_query: CHIP.courthouses,
      ai_message: `All 36 courthouses by district, with ${lc(interp.name.replace('Language Access: ', ''))} at each beside the courthouses that hear the same case types. The question is what differs between them, not which one ranks lowest.`,
      suggested_chips: [CHIP.cxLoseTime, CHIP.cxIndex],
      capability: 'Anomaly Detection',
      data_sources_used: [interp.instrument],
      view: view('/courthouses', 'Courthouse comparison: interpreter requests filled'),
    },
    kc_owner: ownerFlow(measure(DEFAULT_MEASURE.cx), 'cx'),
  };
}

// ─── Nancy's turns in the story (steps 7 to 13) ────────────────────

export function nancyStoryFlows(): Record<string, KpiFlow> {
  const r = STORY.regrettable();
  const ir = interpretersAndReporters();
  const [first, second] = TALENT_SEGMENTS.slice().sort((a, b) => b.value - a.value);
  const vac = measure('time-role-vacant');
  const referral = latestOf(measure('requisition-referral')).value.replace(' median', '');
  const s = STORY.coaching();
  const cs = STORY.csTraining();
  const d2 = 38;
  const reply = handoff('hrToCx');
  return {
    // Step 7: the note sits on top of her briefing.
    kn_greeting_shared: {
      ai_message: briefingSummary('nancy', { shared: true }),
      suggested_chips: STARTERS.nancy,
      capability: 'Proactive Intelligence',
      data_sources_used: ['Court Experience Index', 'HR case system', 'Learning records', 'Employee engagement survey'],
      card: { type: 'briefing', shared: true },
      view: view('/ask', "Today's briefing"),
    },
    // Step 8
    kn_retention: {
      user_query: CHIP.retention,
      ai_message: `Turnover holds at ${r.turnover}% a month, but interpreters and court reporters are ${ir.headcount}% of staff and ${ir.regrettable}% of regrettable separations.`,
      suggested_chips: [CHIP.longest, CHIP.hrControl, CHIP.workforceKris],
      capability: 'Converged Conversation',
      data_sources_used: ['HR case system'],
      view: detailView(measure('regrettable-separation')),
      card: { type: 'breakdown', measureIds: ['total-turnover', 'regrettable-separation'], tables: [['regrettable-separation', 'jobfamily']] },
      measureId: 'regrettable-separation',
    },
    // Step 9
    kn_longest: {
      user_query: CHIP.longest,
      ai_message: `${first.label} take ${first.value} days to fill and ${lc(second.label)} ${second.value}, against ${latestOf(vac).value} across critical roles.`,
      suggested_chips: [CHIP.hrControl, CHIP.supervisors, CHIP.workforceKris],
      capability: 'Predictive Intelligence',
      data_sources_used: ['HR position control and hiring records', 'HR position control'],
      view: detailView(vac),
      card: { type: 'breakdown', measureIds: ['time-role-vacant'], tables: [['time-role-vacant', 'segment'], ['vacancy-rate', 'jobfamily']] },
      measureId: 'time-role-vacant',
    },
    // Step 10
    kn_control: {
      user_query: CHIP.hrControl,
      ai_message: `HR controls the time to referral, now ${referral}, and how offers and internal moves go. The state credential, at a ${OUTSIDE_HR.passRateThisYear}% pass rate this year, is outside its reach.`,
      lead: `HR controls the time to referral, now ${referral}, and how offers and internal moves go. The state credential, at a ${OUTSIDE_HR.passRateThisYear}% pass rate this year, is outside its reach.`,
      suggested_chips: [CHIP.supervisors, CHIP.csFamily, CHIP.longest],
      capability: 'Converged Conversation',
      data_sources_used: ['HR position control and hiring records', 'Applicant tracking system'],
      view: view('/scorecard', 'Scorecard: Recruitment and Staffing', { scope: { kind: 'court' }, group: 'Recruitment and Staffing' }),
      card: { type: 'hrControl' },
      measureId: 'requisition-referral',
    },
    // Step 11: the supervisors answer, opening as the spec words it.
    kn_supervisors: {
      user_query: CHIP.supervisors,
      ai_message: `Coaching and feedback rose ${s.rise} points to ${s.to}% favorable, and ${s.span}% of frontline supervisors have 20 or more direct reports.`,
      suggested_chips: [CHIP.csFamily, CHIP.reply, CHIP.division],
      capability: 'Converged Conversation',
      data_sources_used: ['Employee engagement survey', 'HR position control'],
      view: view('/scorecard', 'Scorecard: Performance Management', { scope: { kind: 'court' }, group: 'Performance Management' }),
      card: { type: 'pair', measureIds: ['supervisor-coaching'] },
      measureId: 'supervisor-coaching',
    },
    // Step 12
    kn_cs_family: {
      user_query: CHIP.csFamily,
      ai_message: `In Division Two, ${d2}% of public-facing staff are trained, against ${cs.value}% Court-wide and a ${cs.target}% target. Where training reached, complaints on its theme fell ${Math.abs(cs.effect)}%.`,
      lead: `In Division Two, ${d2}% of public-facing staff are trained, against ${cs.value}% Court-wide and a ${cs.target}% target. Where training reached, complaints on its theme fell ${Math.abs(cs.effect)}%.`,
      suggested_chips: [CHIP.reply, CHIP.supervisors, CHIP.engagement],
      capability: 'Converged Conversation',
      data_sources_used: ['Learning records', 'Learning records and the complaint log'],
      view: view('/scorecard', 'Scorecard: Division Two', { scope: { kind: 'division', id: 'D2' }, group: 'Learning and Development' }),
      card: { type: 'breakdown', measureIds: ['cs-training-coverage', 'training-effect'], tables: [['cs-training-coverage', 'division']] },
      measureId: 'cs-training-coverage',
    },
    // Step 13
    kn_reply: {
      user_query: CHIP.reply,
      ai_message: "Here's a reply with HR's actions and one ask: measure interpreter demand in the pilot. It copies Jeff.",
      suggested_chips: [CHIP.replyApprove, CHIP.engagement, CHIP.raiseSet],
      capability: 'Automated Action',
      data_sources_used: ['HR position control and hiring records', 'Court Experience Index'],
      card: { type: 'handoff', note: 'hrToCx' },
      draftsHandoff: 'hrToCx',
    },
    kn_reply_send: {
      user_query: CHIP.replyApprove,
      ai_message: `Approved and sent to the CX Director, copying Jeff Rinard. It leads his briefing, headed "${reply.heading}"; switch to Jeff Rinard in the header to see it there.`,
      suggested_chips: [CHIP.raiseSet, CHIP.engagement, CHIP.workforceKris],
      capability: 'Automated Action',
      data_sources_used: ['HR position control and hiring records'],
      card: { type: 'handoff', note: 'hrToCx' },
      approvesHandoff: 'hrToCx',
    },
  };
}

// ─── Jeff's turns in the story (steps 14 and 15) ───────────────────

export function jeffStoryFlows(): Record<string, KpiFlow> {
  return {
    kj_greeting_story: {
      ai_message: briefingSummary('jeff', { shared: true }),
      suggested_chips: [CHIP.cxPlan, CHIP.raiseSet, CHIP.offTarget],
      capability: 'Proactive Intelligence',
      data_sources_used: ['Court Experience Index', 'Court Assign (interpreter scheduling)', 'HR system', 'Measures registry'],
      card: { type: 'briefing', shared: true },
      view: view('/ask', "Today's briefing"),
    },
    // Step 14
    kj_cx_plan: {
      user_query: CHIP.cxPlan,
      ai_message: 'The Family Law pilot touches three goals: language access in Goal 1, interpreter staffing in Goal 4, and remote interpreting and demand data in Goal 5.',
      suggested_chips: [CHIP.deck, CHIP.raiseSet, CHIP.offTarget],
      capability: 'Converged Conversation',
      data_sources_used: ['Court Experience Index', 'Court Assign (interpreter scheduling)', 'HR system', 'Measures registry'],
      view: view('/scorecard', 'Scorecard: Goal 1', { scope: { kind: 'court' }, group: 'FA1' }),
      card: { type: 'cxPlan' },
      measureId: 'interpreter-requests-filled',
    },
  };
}

/** Typed questions for the story's turns, tried before the measure words. */
export const STORY_INTENTS: Record<'cx' | 'jeff' | 'nancy', Array<[RegExp, string]>> = {
  cx: [
    [/\bfamily law\b.*\b(doing|court users?|experience|by language)\b|\bby language\b/, 'kc_family'],
    [/\blos(e|ing) time\b|\bwhere\b.*\bwait/, 'kc_lose_time'],
    [/\bbehind the\b.*\binterpreter\b|\binterpreter (gap|shortage|staffing)\b|\bwhy\b.*\binterpreters?\b/, 'kc_gap'],
    [/\bcan'?t (you )?answer\b|\bcannot answer\b|\bnot collected\b|\bmissing data\b|\bdata gaps?\b/, 'kc_cant_answer'],
    [/\b(share|send)\b.*\b(hr|human resources|language access)\b|\bnote\b.*\b(hr|language access)\b/, 'kc_note'],
    [/\bapprove\b/, 'kc_note_send'],
    [/\bvoices?\b|\bwrong way\b|\bdivergen/, 'kc_voices'],
    [/\bcourt-?wide\b|\bwhole court\b/, 'kc_court_wide'],
    [/\b(experience )?index\b|\bcx program\b/, 'kc_index'],
  ],
  nancy: [
    [/\bretention\b|\bretain\w*\b/, 'kn_retention'],
    [/\bcontrol\b|\boutside (our|its|hr'?s) reach\b|\bwithin (our|hr'?s) reach\b/, 'kn_control'],
    [/\b(customer service )?training\b.*\bfamily law\b|\bdivision two\b.*\btraining\b/, 'kn_cs_family'],
    [/\breply\b|\brespond\b.*\bcx director\b/, 'kn_reply'],
  ],
  jeff: [[/\bcx program\b|\bcustomer experience\b.*\b(plan|goals?)\b|\bstrategic plan\b.*\b(cx|pilot)\b/, 'kj_cx_plan']],
};

export { INTERPRETER_POSITIONS };
