/**
 * Strategy and Transformation KPI Tracker: the ten talk-to-data questions
 * (spec §6) for Jeff, plus the goal and lead office filters by voice.
 *
 * Every answer is written from ./selectors, so its numbers are the tiles'
 * numbers. Each one cites the records it came from, opens the panel it is
 * about, and offers its suggested action as a draft that waits for approval.
 * Answers about the whole portfolio say "Court-wide" and clear the filter, so
 * the tab beside them shows the same figures; "Show me Goal 1 only" sets it.
 * Owners are offices and roles, never people.
 */
import { splitSentences, type KpiFlow, type ViewSpec } from '../kpi/flows';
import { BUCKETS, DATA_MONTH, DIVISION_CAPACITY, GOALS, OFFICES, PULSE_QUARTERS, type Office } from './tables';
import {
  ALL,
  adoption,
  capacityStrain,
  completeness,
  goalName,
  kpi,
  offTrackProjects,
  onTime,
  pct,
  priorityMix,
  project,
  projectsWhere,
  tiles,
  usersInvolved,
  valueRealized,
  type TrackerFilter,
} from './selectors';

/** The questions as Jeff asks them (spec §6), in its order. */
export const TQ = {
  offTrack: 'Which KPIs are off track this month?',
  projects: 'Which projects are off track, and are any of them mandates?',
  unranked: 'How many projects still have no priority?',
  stretched: 'Where is my team stretched?',
  plan: 'How are we doing against our plan?',
  missingDates: 'Which completed projects are missing dates?',
  benefits: 'Which benefits are furthest behind?',
  adoption: "Which launches aren't being adopted, and did we involve users?",
  goal1: 'Show me Goal 1 only.',
  gaps: "What can't you answer yet?",
  open: 'Open the Strategy and Transformation tracker',
  readiness: 'How ready is the organization for the change?',
  allGoals: 'Show all goals and lead offices',
} as const;

export const TRACKER_QUESTIONS = [TQ.offTrack, TQ.projects, TQ.unranked, TQ.stretched, TQ.plan, TQ.missingDates, TQ.benefits, TQ.adoption, TQ.goal1, TQ.gaps];

/** What a tracker answer shows under it. */
export interface TrackerAnswer {
  /** The panel on the tab the answer is about. */
  panel: string;
  /** Project, launch or division records the answer used. */
  cites: string[];
  /** The spec tables behind it, as they read on screen. */
  tables: string[];
  /** The drafted action, if any. */
  action?: string;
  /** A filter the answer sets (else it clears to Court-wide). */
  filter?: TrackerFilter;
}

/** A key point under a tracker answer: a fact, or a label with its items (a list of tiles). */
export type TrackerPoint = string | { label: string; items: string[] };

export interface TrackerFlow extends KpiFlow {
  tracker: TrackerAnswer;
  /**
   * The spec's facts behind the answer, shown as short bullets in the answer
   * card. The answer text itself is one lead sentence (Oct 23 review: the
   * takeaway first, then the detail, never a wall of text).
   */
  points?: TrackerPoint[];
}

/** The answer as it reads on screen: the lead, then each key point. */
export const trackerAnswerText = (f: TrackerFlow) =>
  [f.ai_message ?? '', ...(f.points ?? []).map((p) => (typeof p === 'string' ? p : `${p.label}: ${p.items.join('; ')}`))].join(' ');

// ─── the suggested actions (drafts; nothing runs before approval) ──

export interface TrackerAction {
  id: string;
  title: string;
  /** How it is sent: the demo mocks each channel (spec §7). */
  system: 'PowerPoint' | 'Outlook' | 'Calendar' | 'Teams' | 'ServiceNow' | 'Word';
  to: string;
  subject: string;
  body: string;
  /** What the approval log says once approved. */
  done: string;
  /** The slide preview carries the KPI table. */
  slide?: boolean;
}

const list = (xs: string[]) => (xs.length <= 1 ? xs.join('') : xs.length === 2 ? `${xs[0]} and ${xs[1]}` : `${xs.slice(0, -1).join(', ')} and ${xs[xs.length - 1]}`);
const WORDS = ['no', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve'];
const say = (n: number) => WORDS[n] ?? String(n);
const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
const lcFirst = (s: string) => (/^(E-filing|KPI)/.test(s) ? s : s.charAt(0).toLowerCase() + s.slice(1));
const named = (id: string) => `${id} ${project(id)?.name ?? ''}`.trim();

function buildActions(): Record<string, TrackerAction> {
  const t = tiles();
  const off = t.filter((x) => x.status === 'Off track');
  const o = onTime();
  const c = completeness();
  const unrankedSamples = projectsWhere(ALL, (p) => p.bucket === 'Unranked' && p.sample).map((p) => p.id);
  return {
    'tr-slide': {
      id: 'tr-slide',
      title: 'Slide for SET: Strategy and Transformation KPIs',
      system: 'PowerPoint',
      to: 'SET deck (draft)',
      subject: `Strategy and Transformation KPIs, ${DATA_MONTH}`,
      body: `${cap(say(off.length))} of seven KPIs are off track and ${say(t.length - off.length)} ${t.length - off.length === 1 ? 'is' : 'are'} on watch. All seven have improved since October 2025. Ask of SET: confirm the priority buckets so the ${priorityMix().unranked} unranked projects can be placed.`,
      done: 'Added the KPI slide to the SET deck',
      slide: true,
    },
    'tr-review': {
      id: 'tr-review',
      title: 'Review with the sponsors of off-track projects',
      system: 'Calendar',
      to: 'Sponsors of the 12 off-track projects (by office)',
      subject: 'Off-track projects: recovery review (45 minutes)',
      body: `Agenda\n1. The ${offTrackProjects().length} off-track projects, mandates and general orders first\n2. ${list(['P-007', 'P-038', 'P-074'].map(named))}: what is blocking each\n3. Recovery dates and what each sponsor needs\n4. Which projects should pause to free capacity`,
      done: 'Sent the review invitation with its agenda',
    },
    'tr-buckets': {
      id: 'tr-buckets',
      title: 'Ask sponsors to assign a priority bucket',
      system: 'Outlook',
      to: 'Sponsors of the 36 unranked projects (by office)',
      subject: 'Please assign a priority bucket to your project',
      body: `${priorityMix().unranked} of 114 court-wide projects have no priority bucket, and ${priorityMix().unrankedAtRiskOrOff} of those are at risk or off track (including ${list(unrankedSamples)}). Please choose one of the example buckets (mandate or law, general order, cost of delay, vendor deadline, CEO or APJ priority) in the EPMO Project Portal.`,
      done: 'Sent the priority bucket request to the sponsors',
    },
    'tr-capacity': {
      id: 'tr-capacity',
      title: 'Capacity report for the leadership team',
      system: 'Outlook',
      to: "Jeff's leadership team",
      subject: 'Who is stretched across court-wide projects',
      body: `${capacityStrain().strained} of ${capacityStrain().staff} staff on projects (${pct(capacityStrain().value as number)}) are on three or more projects at once; the target is 15% or less. ${capacityStrain().divisions[0].division} is highest at ${pct(capacityStrain().divisions[0].strain as number)}. Proposal: no new assignments for staff already on three projects until the unranked projects are placed.`,
      done: 'Sent the capacity report to the leadership team',
    },
    'tr-estimates': {
      id: 'tr-estimates',
      title: 'Propose an estimate review at authorization',
      system: 'Outlook',
      to: 'EPMO and CTS PMO leads',
      subject: 'Better first estimates at authorization',
      body: `${o.toPlan} of ${o.n} projects completed in the last 12 months finished on or before their current target, but only ${o.toOriginal} of ${o.n} met their original target, and ${o.moved} of ${o.n} had their target moved. Proposal: a short estimate review at authorization, comparing each new estimate with similar completed projects.`,
      done: 'Sent the estimate review proposal',
    },
    'tr-dates': {
      id: 'tr-dates',
      title: 'Lists of projects missing dates, one per lead office',
      system: 'Outlook',
      to: 'CTS PMO, EPMO and Other lead offices (separate drafts)',
      subject: 'Projects to complete in the EPMO Project Portal',
      body: `Each office receives its own list: completed projects with no completion date (${c.total.noCompletionDate} in all) and projects with no original target date (${c.total.noOriginalTarget} in all). Once filled in, they count toward on time to plan.`,
      done: 'Sent each lead office its list to complete',
    },
    'tr-recovery': {
      id: 'tr-recovery',
      title: 'Ask two sponsors for a benefit recovery plan',
      system: 'Outlook',
      to: `${project('P-007')!.sponsor}; ${project('P-038')!.sponsor}`,
      subject: 'Benefit recovery plan requested',
      body: `${named('P-007')} and ${named('P-038')} are both at 40% of their benefit target. Please send a recovery plan: what will move the measure, and by when.`,
      done: 'Sent the recovery plan request to both sponsors',
    },
    'tr-feedback': {
      id: 'tr-feedback',
      title: 'User feedback plan for two launches',
      system: 'Word',
      to: 'Launch owners (by office)',
      subject: 'User feedback plan: check-in kiosk and case notes template',
      body: '1. Short interviews with staff and court users at five sites\n2. A two-week usage review to find where people drop off\n3. Fixes ranked by effort, then a re-check of adoption at 90 days\n4. For future launches: involve end users before build',
      done: 'Saved the user feedback plan and shared it with both owners',
    },
    'tr-roadmap': {
      id: 'tr-roadmap',
      title: 'Add the gaps to the data roadmap',
      system: 'ServiceNow',
      to: 'Data and research roadmap (mock-up)',
      subject: 'Data gaps behind the Strategy and Transformation KPIs',
      body: '1. Benefit measures at authorization for every project\n2. Completion and original target dates in the portal\n3. A monthly readiness signal between quarterly pulses',
      done: 'Created the data roadmap item (mock-up)',
    },
  };
}

export const TRACKER_ACTIONS = buildActions();

// ─── the answers ───────────────────────────────────────────────────

const VIEW = (panel: string, label: string): ViewSpec => ({ path: '/transformation', label: `Strategy and Transformation: ${label}`, group: panel });
const SOURCES = ['EPMO Project Portal', 'Benefits register', 'Project team assignments', 'System usage logs', 'Employee pulse survey'];

function goalFlow(goal: string): TrackerFlow {
  const f: TrackerFilter = { goal, office: 'all' };
  const t = tiles(f);
  const parts = t.map((x) => (x.value === null ? `${lcFirst(x.meta.name)} has no records in this goal` : `${lcFirst(x.meta.name)} ${x.display} (${x.status?.toLowerCase()})`));
  return {
    ai_message: `Every tile now shows Goal ${goal} only (${goalName(goal)}).`,
    points: [{ label: 'Tiles', items: parts }],
    suggested_chips: [goal === '1' ? TQ.benefits : TQ.offTrack, TQ.allGoals, TQ.gaps],
    capability: 'Converged Conversation',
    data_sources_used: SOURCES,
    view: VIEW('top', `Goal ${goal}`),
    tracker: { panel: 'top', cites: [], tables: ['All tiles, filtered'], filter: f },
  };
}

function officeFlow(office: Office): TrackerFlow {
  const f: TrackerFilter = { goal: 'all', office };
  const t = tiles(f);
  return {
    ai_message: `Every tile now shows projects led by ${office} only; lead office is a filter, not a ranking.`,
    points: [{ label: 'Tiles', items: t.map((x) => (x.value === null ? `${lcFirst(x.meta.name)} has no records` : `${lcFirst(x.meta.name)} ${x.display}`)) }],
    suggested_chips: [TQ.allGoals, TQ.plan],
    capability: 'Converged Conversation',
    data_sources_used: SOURCES,
    view: VIEW('top', office),
    tracker: { panel: 'top', cites: [], tables: ['All tiles, filtered'], filter: f },
  };
}

export function buildTrackerFlows(): Record<string, TrackerFlow> {
  const t = tiles();
  const off = t.filter((x) => x.status === 'Off track');
  const watch = t.filter((x) => x.status === 'Watch');
  const h = offTrackProjects();
  const mix = priorityMix();
  const cs = capacityStrain();
  const divs = [...cs.divisions].sort((a, b) => (b.strain as number) - (a.strain as number));
  const top = divs[0];
  const o = onTime();
  const c = completeness();
  const v = valueRealized();
  const lowest = v.scored.filter((r) => Math.round(r.progress as number) === Math.round(v.scored[0].progress as number));
  const a = adoption();
  const notAdopted = a.rows.filter((r) => r.adoption < 50);
  const ui = usersInvolved();
  const pulse = PULSE_QUARTERS[PULSE_QUARTERS.length - 1].score;
  const offSamples = h.filter((p) => p.sample);
  const bucketWord = (b: string) => b.toLowerCase().replace('ceo or apj', 'CEO or APJ');
  const late = o.rows.filter((r) => r.daysVsCurrent > 0);
  const ctsRow = c.rows.find((r) => r.leadPmo === 'CTS PMO')!;

  const flows: Record<string, TrackerFlow> = {
    tr_open: {
      ai_message: `Court-wide in ${DATA_MONTH}, ${say(off.length)} of the seven KPIs are off track and ${say(watch.length)} ${watch.length === 1 ? 'is' : 'are'} on watch; every one has improved since October 2025.`,
      points: ['Each tile drills to its chart and each chart to its records.'],
      suggested_chips: [TQ.offTrack, TQ.projects, TQ.plan],
      capability: 'Proactive Intelligence',
      data_sources_used: SOURCES,
      view: VIEW('top', 'all seven KPIs'),
      tracker: { panel: 'top', cites: [], tables: ['Monthly trend, Oct 2025 to Sep 2026'] },
    },
    tr_off_track: {
      ai_message: `Court-wide, ${say(off.length)} of the seven KPIs are off track in ${DATA_MONTH} and ${say(watch.length)} ${watch.length === 1 ? 'is' : 'are'} on watch.`,
      points: [
        { label: 'Off track', items: off.map((x) => `${lcFirst(x.meta.name)} (${x.display} against ${x.meta.targetLabel})`) },
        { label: 'On watch', items: watch.map((x) => `${lcFirst(x.meta.name)} at ${x.display} against ${x.meta.target === 4 ? '4.0' : x.meta.targetLabel}`) },
        'All seven have improved since October 2025.',
      ],
      suggested_chips: [TQ.projects, TQ.plan, TQ.gaps],
      capability: 'Proactive Intelligence',
      data_sources_used: SOURCES,
      view: VIEW('top', 'all seven KPIs'),
      tracker: { panel: 'top', cites: [], tables: ['Monthly trend, Oct 2025 to Sep 2026', 'Quarterly pulse'], action: 'tr-slide' },
    },
    tr_projects: {
      ai_message: `Court-wide, ${h.length} of the 114 projects are off track. ${cap(say(h.filter((p) => p.bucket === 'Mandate or law').length))} is a mandate or law project and ${say(h.filter((p) => p.bucket === 'General order').length)} is a general order. The sample records show ${list(offSamples.map((p) => `${p.id} ${p.name} (${bucketWord(p.bucket)}, sponsor: ${p.sponsor})`))}.`,
      suggested_chips: [TQ.unranked, TQ.benefits, TQ.stretched],
      capability: 'Converged Conversation',
      data_sources_used: ['EPMO Project Portal'],
      view: VIEW('panel-health', 'Portfolio health'),
      tracker: { panel: 'panel-health', cites: offSamples.map((p) => p.id), tables: ['Portfolio by status and priority bucket'], action: 'tr-review' },
    },
    tr_unranked: {
      ai_message: `Court-wide, ${mix.unranked} of ${mix.total} projects (${pct((mix.unranked / mix.total) * 100)}) still have no priority bucket, and ${mix.unrankedAtRiskOrOff} of those are at risk or off track. The buckets shown are examples until the final set is agreed.`,
      suggested_chips: [TQ.stretched, TQ.projects, TQ.plan],
      capability: 'Converged Conversation',
      data_sources_used: ['EPMO Project Portal'],
      view: VIEW('panel-priority', 'Priority mix'),
      tracker: { panel: 'panel-priority', cites: projectsWhere(ALL, (p) => p.bucket === 'Unranked' && p.sample).map((p) => p.id), tables: ['Portfolio by status and priority bucket'], action: 'tr-buckets' },
    },
    tr_stretched: {
      ai_message: `${top.division}: ${top.onThreePlus} of ${top.staff} staff (${pct(top.strain as number)}) are on three or more projects at once while keeping their regular job, the highest of any office. Next is ${divs[1].division} at ${pct(divs[1].strain as number)}. Court-wide it is ${cs.strained} of ${cs.staff} (${pct(cs.value as number)}) against a target of 15% or less.`,
      suggested_chips: [TQ.unranked, TQ.plan, TQ.adoption],
      capability: 'Converged Conversation',
      data_sources_used: ['Project team assignments'],
      view: VIEW('panel-capacity', 'Capacity strain by office'),
      tracker: { panel: 'panel-capacity', cites: DIVISION_CAPACITY.map((d) => d.division), tables: ['Capacity strain by office'], action: 'tr-capacity' },
    },
    tr_plan: {
      ai_message: `Court-wide, ${o.toPlan} of ${o.n} projects completed in the last 12 months (${pct(o.value as number)}) finished within 7 days of their current target, the EPMO definition, against a target of 90%; ${o.onOrBefore} of ${o.n} finished on or before it. Against the original target, ${o.toOriginal} of ${o.n} (${pct(o.original as number)}) were on time, and ${o.moved} of ${o.n} had their target moved. The Court delivers to its plan; first estimates are the opportunity.`,
      suggested_chips: [TQ.missingDates, TQ.benefits, TQ.adoption],
      capability: 'Converged Conversation',
      data_sources_used: ['EPMO Project Portal (Authorization Date, Original Target Date, Target Date, Completion Date)'],
      view: VIEW('panel-ontime', 'On time to plan'),
      tracker: { panel: 'panel-ontime', cites: late.map((r) => r.id), tables: ['Projects completed in the last 12 months'], action: 'tr-estimates' },
    },
    tr_missing_dates: {
      ai_message: `${c.total.noCompletionDate} of ${c.total.completed} completed projects (${pct(c.total.noCompletionPct)}) have no completion date, most of them under CTS PMO (${ctsRow.noCompletionDate}), and ${c.total.noOriginalTarget} of ${c.total.projects} projects have no original target date. These are left out of on time to plan until they are filled in.`,
      suggested_chips: [TQ.plan, TQ.gaps],
      capability: 'Friction Observability',
      data_sources_used: ['EPMO Project Portal export'],
      view: VIEW('panel-ontime', 'Data completeness'),
      tracker: { panel: 'panel-ontime', cites: [], tables: ['Data completeness by lead office'], action: 'tr-dates' },
    },
    tr_benefits: {
      ai_message: `${cap(list(lowest.map((r) => `${lcFirst(r.measure as string)} (${r.projectId})`)))} are furthest behind, both at ${pct(lowest[0].progress as number)} of target. ${cap(say(v.flagged.length))} projects have no benefit defined: ${list(v.flagged.map((r) => `the ${lcFirst(r.projectName)} (${r.projectId})`))}. They are flagged, not scored. Across the ${v.scored.length} scored benefits, value realized is ${pct(v.value as number)} against 75%.`,
      suggested_chips: [TQ.adoption, TQ.projects, TQ.gaps],
      capability: 'Converged Conversation',
      data_sources_used: ['Benefits register'],
      view: VIEW('panel-benefits', 'Benefits furthest behind'),
      tracker: { panel: 'panel-benefits', cites: [...lowest.map((r) => r.projectId), ...v.flagged.map((r) => r.projectId)], tables: ['Benefits register'], action: 'tr-recovery' },
    },
    tr_adoption: {
      ai_message: `${cap(list(notAdopted.map((r) => `the ${lcFirst(r.name)} (${pct(r.adoption)})`)))} are the launches not being adopted. ${notAdopted.every((r) => !r.usersInvolved) ? 'Neither involved end users before build.' : ''} Across all launches, adoption at 60 days is ${pct(a.value as number)} against 80%, and ${pct(ui.value as number)} of court-wide projects involved end users before build (target 80%).`,
      suggested_chips: [TQ.benefits, TQ.goal1, TQ.gaps],
      capability: 'Converged Conversation',
      data_sources_used: ['System usage logs at 60 days', 'EPMO Project Portal'],
      view: VIEW('panel-adoption', 'Adoption by initiative'),
      tracker: { panel: 'panel-adoption', cites: notAdopted.map((r) => r.name), tables: ['Adoption at 60 days by launched initiative'], action: 'tr-feedback' },
    },
    tr_readiness: {
      ai_message: `Court-wide, change readiness is ${pulse.toFixed(1)} of 5 in the ${PULSE_QUARTERS[3].label} pulse, up from ${PULSE_QUARTERS[0].score.toFixed(1)} in ${PULSE_QUARTERS[0].label}, against a target of 4.0. The pulse runs quarterly, so readiness lags the monthly measures.`,
      suggested_chips: [TQ.stretched, TQ.adoption, TQ.gaps],
      capability: 'Converged Conversation',
      data_sources_used: ['Employee pulse survey'],
      view: VIEW('panel-readiness', 'Change readiness'),
      tracker: { panel: 'panel-readiness', cites: [], tables: ['Quarterly pulse', 'Monthly trend, Oct 2025 to Sep 2026'] },
    },
    tr_gaps: {
      ai_message: `Three things I can't answer yet. Benefits are scored only for projects with a defined benefit measure: ${list(v.flagged.map((r) => r.projectId))} have none. On-time results leave out completed projects with no completion date (${c.total.noCompletionDate} of ${c.total.completed}). And the pulse survey runs quarterly, so readiness lags.`,
      suggested_chips: [TQ.missingDates, TQ.offTrack],
      capability: 'Friction Observability',
      data_sources_used: SOURCES,
      view: VIEW('top', 'all seven KPIs'),
      tracker: { panel: 'top', cites: v.flagged.map((r) => r.projectId), tables: ['Benefits register', 'Data completeness by lead office'], action: 'tr-roadmap' },
    },
    tr_goal__all: {
      ai_message: `Back to all goals and all lead offices: ${say(off.length)} of seven KPIs off track and ${say(watch.length)} on watch, Court-wide.`,
      suggested_chips: [TQ.offTrack, TQ.goal1],
      capability: 'Converged Conversation',
      data_sources_used: SOURCES,
      view: VIEW('top', 'all seven KPIs'),
      tracker: { panel: 'top', cites: [], tables: ['All tiles'], filter: ALL },
    },
  };
  for (const g of GOALS) {
    flows[`tr_goal__${g.id}`] = goalFlow(g.id);
    for (const s of g.subGoals) flows[`tr_goal__${s}`] = goalFlow(s);
  }
  for (const o2 of OFFICES) flows[`tr_office__${o2}`] = officeFlow(o2);
  // Every other answer: its first sentence leads, the rest become key points.
  for (const f of Object.values(flows)) {
    if (f.points) continue;
    const [lead, ...rest] = splitSentences(f.ai_message ?? '');
    f.ai_message = lead;
    if (rest.length) f.points = rest;
  }
  return flows;
}

/** Jeff's blue-button run through the tracker, after the note to Mina; it ends on what the data can't answer yet. */
export const TRACKER_RUN = [TQ.open, TQ.offTrack, TQ.projects, TQ.unranked, TQ.stretched, TQ.plan, TQ.missingDates, TQ.benefits, TQ.adoption, TQ.readiness, TQ.goal1, TQ.allGoals, TQ.gaps];

/** Chip text → flowKey for the tracker's questions. */
export const TRACKER_ROUTES: Record<string, string> = {
  [TQ.offTrack]: 'tr_off_track',
  [TQ.projects]: 'tr_projects',
  [TQ.unranked]: 'tr_unranked',
  [TQ.stretched]: 'tr_stretched',
  [TQ.plan]: 'tr_plan',
  [TQ.missingDates]: 'tr_missing_dates',
  [TQ.benefits]: 'tr_benefits',
  [TQ.adoption]: 'tr_adoption',
  [TQ.goal1]: 'tr_goal__1',
  [TQ.gaps]: 'tr_gaps',
  [TQ.open]: 'tr_open',
  [TQ.readiness]: 'tr_readiness',
  [TQ.allGoals]: 'tr_goal__all',
};

/** The KPI names, so an answer can say which tile it is about. */
export const kpiName = (id: Parameters<typeof kpi>[0]) => kpi(id).name;
export { BUCKETS };
