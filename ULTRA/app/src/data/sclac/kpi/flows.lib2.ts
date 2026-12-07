/** Declarations split out of flows.ts to keep it under 400 lines; behaviour unchanged. */
import { STORY, attentionCards, briefingSummary, krisRaised, latestOf, movedIn, offTarget } from './selectors';
import { divisionValues } from './breakdowns';
import { kpisFor, krisFor, measure, num } from './measures';
import { LATEST_MONTH } from './bands';
import { divisionLabel } from './places';
import { STARTERS, view, CHIP, lc, say, detailView, cap, list, kriLine, noteFlow, noteSendFlow, noteEditFlow, ownerFlow, DEFAULT_MEASURE } from './flows.lib1';
import type { KpiFlow } from './flows.lib1';

export function nancyFlows(): Record<string, KpiFlow> {
  const cards = attentionCards('nancy');
  const e = STORY.engagement();
  const s = STORY.coaching();
  const cs = STORY.csTraining();
  const r = STORY.regrettable();
  const raised = krisRaised('nancy');
  const longest = STORY.longestToFill();
  const i = STORY.interpreter();
  const coachDiv = divisionValues(measure('supervisor-coaching')).sort((a, b) => a.value - b.value);
  const vac = measure('time-role-vacant');
  return {
    kn_greeting: {
      ai_message: briefingSummary('nancy'),
      suggested_chips: STARTERS.nancy,
      capability: 'Proactive Intelligence',
      data_sources_used: ['Measures registry', 'Employee engagement survey', 'Learning records', 'HR case system'],
      card: { type: 'briefing' },
      view: view('/ask', "Today's briefing"),
    },
    kn_raise_set: {
      user_query: CHIP.raiseSet,
      ai_message: `Five things are worth raising at SET. ${cards.map((c, k) => `${k + 1}. ${c.title}: ${c.body}`).join(' ')}`,
      lead: `Five things are worth raising at SET for ${LATEST_MONTH}; first, ${lc(cards[0].title)}: ${lc(latestOf(measure(cards[0].measureIds[0])).value)}.`,
      suggested_chips: [CHIP.engagement, CHIP.turnoverPair, CHIP.noteNancy],
      capability: 'Proactive Intelligence',
      data_sources_used: ['Learning records', 'HR case system', 'Employee engagement survey'],
      card: { type: 'list', measureIds: cards.map((c) => c.measureIds[0]) },
      view: view('/ask', "Today's briefing"),
    },
    kn_engagement: {
      user_query: CHIP.engagement,
      ai_message: `The Overall Engagement Score rose from ${e.from}% favorable in the 2024 wave to ${e.to}% in 2026, short of the +3 point target, so it reads watch. The gap to the government benchmark narrowed from ${e.gapFrom} to ${e.gapTo} points. Participation slipped from ${e.partFrom}% to ${e.partTo}% (${num(e.nFrom!)} to ${num(e.nTo!)} responses), so we read the two together. It is read with total turnover, holding within its band at ${STORY.regrettable().turnover}% a month.`,
      suggested_chips: [CHIP.turnoverPair, CHIP.supervisors, CHIP.longest],
      capability: 'Converged Conversation',
      data_sources_used: ['Employee engagement survey'],
      view: view('/scorecard', 'Scorecard: Organizational Development', { scope: { kind: 'court' }, group: 'Organizational Development' }),
      card: { type: 'survey', measureIds: ['engagement'] },
      measureId: 'engagement',
    },
    kn_turnover: {
      user_query: CHIP.turnoverPair,
      ai_message: `Total turnover, excluding retirements, is ${r.turnover}% a month in ${LATEST_MONTH}, ${r.turnoverWord.toLowerCase()}. Regrettable separations, the share of leavers the Court wanted to keep, have climbed for ${say(r.climbs)} quarters from ${r.from}% to ${r.value}% of separations, now in watch. Turnover shows how many leave; regrettable separations show whether the Court lost people it wanted to keep. Both are owned by Human Resources and come from the HR case system.`,
      suggested_chips: [CHIP.longest, CHIP.workforceKris, CHIP.owner],
      capability: 'Converged Conversation',
      data_sources_used: ['HR case system'],
      view: detailView(measure('total-turnover')),
      card: { type: 'pair', measureIds: ['total-turnover'] },
      measureId: 'total-turnover',
    },
    kn_longest: {
      user_query: CHIP.longest,
      ai_message: `${longest[0].label} and ${longest[1].label.toLowerCase()} take longest to fill: ${longest[0].value} and ${longest[1].value} days on average, against ${latestOf(vac).value} across critical talent segments in ${LATEST_MONTH}, which is within tolerance. They are also the job families with the most vacancies: interpreters ${i.vacancy}% vacant and court reporters ${i.reporters}% (July 2025). These sit beside the six workforce KRIs Mina also watches. Worth asking Recruitment and Staffing whether offer declines are part of it.`,
      suggested_chips: [CHIP.supervisors, CHIP.workforceKris, CHIP.noteNancy],
      capability: 'Predictive Intelligence',
      data_sources_used: ['HR position control and hiring records', 'HR position control'],
      view: view('/kri-panel', 'KRI panel'),
      card: { type: 'kris' },
      measureId: 'time-role-vacant',
    },
    kn_supervisors: {
      user_query: CHIP.supervisors,
      ai_message: `Supervisor coaching and feedback rose ${s.rise} points to ${s.to}% favorable in the 2026 wave, on target but still ${s.under} points under its benchmark, and ${s.span}% of frontline supervisors carry 20 or more direct reports. Span of control is tracked Court-wide; by division, coaching scores run from ${coachDiv[0].value.toFixed(1)}% in ${divisionLabel(coachDiv[0].id)} to ${coachDiv[coachDiv.length - 1].value.toFixed(1)}%. Worth asking Organizational Development whether the larger teams are where coaching scores sit lowest. All figures are aggregate.`,
      suggested_chips: [CHIP.csTraining, CHIP.noteNancy, CHIP.division],
      capability: 'Converged Conversation',
      data_sources_used: ['Employee engagement survey', 'HR position control'],
      view: view('/scorecard', 'Scorecard: Performance Management', { scope: { kind: 'court' }, group: 'Performance Management' }),
      card: { type: 'pair', measureIds: ['supervisor-coaching'] },
      measureId: 'supervisor-coaching',
    },
    kn_kris: {
      user_query: CHIP.workforceKris,
      ai_message: `${cap(say(raised.length))} of the six workforce KRIs are in yellow or red. ${list(raised.map(kriLine))}. ${krisFor('nancy').filter(movedIn).map((m) => m.name).join(' and ') || 'None'} moved in most recently. Turnover, time vacant, offer declines and internal fill are within tolerance. Mina watches the same panel.`,
      lead: `${cap(say(raised.length))} of the six workforce KRIs are in yellow or red in ${LATEST_MONTH}: ${list(raised.map((m) => `${m.name} at ${lc(latestOf(m).value)}`))}.`,
      suggested_chips: [CHIP.noteNancy, CHIP.longest, CHIP.raiseSet],
      capability: 'Predictive Intelligence',
      data_sources_used: raised.map((m) => m.instrument),
      view: view('/kri-panel', 'KRI panel'),
      card: { type: 'kris', measureIds: raised.map((m) => m.id) },
    },
    kn_cs_training: {
      user_query: CHIP.csTraining,
      ai_message: `Customer service training reaches ${cs.value}% of public-facing staff in ${'Q3 2026'}, against a ${cs.target}% target, so it reads below target; it has risen slowly from 33% two years ago. The number comes from learning records, owned by Learning and Development. Read with the training effect: the one course tracked before and after, on courtesy and clarity at the public counter, shows complaints on its theme down ${Math.abs(cs.effect)}%.`,
      suggested_chips: [CHIP.supervisors, CHIP.noteNancy, CHIP.owner],
      capability: 'Converged Conversation',
      data_sources_used: ['Learning records'],
      view: detailView(measure('cs-training-coverage')),
      card: { type: 'measure', measureIds: ['cs-training-coverage'] },
      measureId: 'cs-training-coverage',
    },
    kn_scorecard: {
      user_query: CHIP.scorecard,
      ai_message: `Here is your scorecard: ${kpisFor('nancy').length} KPIs grouped by HR program, your six SET submissions first, each beside the measure it is read with. The six workforce KRIs sit in their own panel.`,
      suggested_chips: [CHIP.engagement, CHIP.kriPanel, CHIP.supervisors],
      capability: 'Converged Conversation',
      data_sources_used: ['Measures registry'],
      view: view('/scorecard', 'Scorecard, Court-wide', { scope: { kind: 'court' } }),
      card: { type: 'list', measureIds: offTarget('nancy').map((m) => m.id) },
    },
    kn_kri_panel: {
      user_query: CHIP.kriPanel,
      ai_message: `Here are the six workforce KRIs, the same panel Mina sees. ${list(krisFor('nancy').map(kriLine))}.`,
      lead: `${cap(say(raised.length))} of the six workforce KRIs are in yellow or red in ${LATEST_MONTH}, on the same panel Mina sees: ${list(raised.map((m) => `${m.name} at ${lc(latestOf(m).value)}`))}.`,
      suggested_chips: [CHIP.longest, CHIP.noteNancy],
      capability: 'Predictive Intelligence',
      data_sources_used: krisFor('nancy').map((m) => m.instrument).filter((x, k, a) => a.indexOf(x) === k),
      view: view('/kri-panel', 'KRI panel'),
      card: { type: 'kris' },
    },
    kn_division: {
      user_query: CHIP.division,
      ai_message: `Each division space shows that division's workforce measures at aggregate level: engagement and supervisor scores, vacancies by job family, training coverage and compliance training. Attendance and meet and confer do not break down by division. Here is Division Five, Courtroom Support, where interpreters and court reporters sit.`,
      lead: `Here is Division Five, Courtroom Support, where interpreters and court reporters sit: engagement is ${measure('engagement').format(divisionValues(measure('engagement')).find((d) => d.id === 'D5')!.value)} in the ${latestOf(measure('engagement')).period}, with its supervisor scores, vacancies and training beside it at aggregate level.`,
      suggested_chips: [CHIP.workSites, CHIP.noteNancy],
      capability: 'Converged Conversation',
      data_sources_used: ['Employee engagement survey', 'Learning records', 'HR position control'],
      view: view('/divisions', 'Division space: Courtroom Support', { scope: { kind: 'division', id: 'D5' } }),
      card: { type: 'division', divisionId: 'D5' },
    },
    kn_sites: {
      user_query: CHIP.workSites,
      ai_message: `22 of the 36 courthouses have been assessed so far in 2026 on the rolling schedule; 86% are at low or moderate risk, against a 90% target, and three are rated high risk. The courthouse comparison shows each with its staff size. What differs at the high-risk sites? Worth asking Workplace Wellness; this is about the work location, never the people in it.`,
      suggested_chips: [CHIP.noteNancy, CHIP.raiseSet],
      capability: 'Anomaly Detection',
      data_sources_used: ['Work location risk assessments'],
      view: view('/courthouses', 'Courthouse comparison: work location risk'),
      card: { type: 'compare' },
      measureId: 'work-location-risk',
    },
    kn_courthouses: {
      user_query: CHIP.courthouses,
      ai_message: 'All 36 courthouses by district, with work location risk where assessed and vacancies, each with its staff size as context. Sites under the minimum staff size are suppressed.',
      suggested_chips: [CHIP.workSites, CHIP.noteNancy],
      capability: 'Anomaly Detection',
      data_sources_used: ['Work location risk assessments', 'HR position control'],
      view: view('/courthouses', 'Courthouse comparison'),
      card: { type: 'compare' },
    },
    kn_note: noteFlow('nancy'),
    kn_note_send: noteSendFlow('nancy'),
    kn_note_edit: noteEditFlow(),
    kn_owner: ownerFlow(measure(DEFAULT_MEASURE.nancy), 'nancy'),
  };
}
