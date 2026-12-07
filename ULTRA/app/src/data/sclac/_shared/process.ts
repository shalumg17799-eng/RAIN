/**
 * SCLAC process and journey fixtures, in the shapes the shared
 * `process/CurrentStateDiagram` and `process/JourneyMap` render.
 *
 * Current states are the spec's flowcharts (§1.8, §2.8, §3.8) with their
 * intervention tables; journeys are §1.9, §2.9 and §3.9, plus Dana's Family
 * Law journey that opens the demo. Dana's theme counts come from the seed, so
 * the opener and the conversation cannot disagree.
 */
import { FEEDBACK, signalsSince } from './selectors';

type Step = { id: string; label: string; detail: string; state: 'normal' | 'gap'; system: string; isDecision?: boolean };
type Intervention = { id: string; stepId: string; currentStep: string; intervention: string; capability: string; impact: string };

const themeCount = (theme: string) => FEEDBACK.filter((s) => s.theme === theme).length;

// ─── current state ──────────────────────────────────────────────────

const MINA_STATE = {
  title: 'Current state: a Strategic Plan KPI update for SET',
  subtitle: 'How a KPI update reaches SET today, before the solution. Steps outside any system in red; cycle times on each step are estimates from the strategy office’s description.',
  illustrative: false,
  cycleTimeNote: 'Cycle times are estimates.',
  steps: [
    { id: 'A', label: 'Jeff asks for a Strategic Plan progress slide', detail: 'Next: same day', state: 'normal', system: 'Outlook, Teams' },
    { id: 'B', label: 'Mina emails units for numbers', detail: 'Next: about 1 to 2 weeks', state: 'gap', system: 'Email' },
    { id: 'C', label: 'Units send spreadsheets with different courthouse lists and periods', detail: 'Next: about 2 to 3 days', state: 'normal', system: 'Excel' },
    { id: 'D', label: 'Mina reconciles the figures by hand', detail: 'Then: can each number be traced?', state: 'gap', system: 'Excel' },
    { id: 'E', label: 'Can she trace each number to a source?', detail: 'Some: into the slide. No: dropped or footnoted.', state: 'normal', system: '—', isDecision: true },
    { id: 'F', label: 'Number dropped or footnoted as unofficial', detail: 'Then: into the slide anyway', state: 'gap', system: 'Excel' },
    { id: 'G', label: 'Slide built for SET', detail: 'Next: in the room', state: 'normal', system: 'PowerPoint' },
    { id: 'H', label: 'Where does that number come from?', detail: 'No trail: a follow-up hunt', state: 'normal', system: '—', isDecision: true },
    { id: 'I', label: 'Follow-up hunt, at a credibility cost', detail: 'Days, by email', state: 'gap', system: 'Email' },
    { id: 'J', label: 'Kiosk, review and text comments arrive', detail: 'Never reviewed', state: 'normal', system: 'Kiosk, review sites, text' },
    { id: 'K', label: 'Feedback sits unread, with no owner', detail: 'Early warning missed', state: 'gap', system: '—' },
    { id: 'L', label: 'Case delay surfaces later as a complaint', detail: 'Too late to prevent', state: 'normal', system: 'Leadership inbox' },
  ] as Step[],
  gapSummary: 'The hand work is where the weeks go: chasing units, reconciling three spreadsheets, dropping numbers nobody can trace, and the feedback nobody reads.',
  interventions: [
    { id: 'INT-1', stepId: 'B', currentStep: 'Emailing units for numbers', intervention: 'Connector agents pull each source on a schedule into one normalized model', capability: 'Scorecard', impact: 'Collection becomes electronic, not manual' },
    { id: 'INT-2', stepId: 'D', currentStep: 'Reconciling by hand', intervention: 'KPI dictionary plus one courthouse and period dimension; every answer cites rows', capability: 'Where this number comes from', impact: 'Minutes, not days; every number defensible' },
    { id: 'INT-3', stepId: 'F', currentStep: 'Dropping untraceable numbers', intervention: 'The registry marks each source Data exists, Partial, Access needed, No source yet or To be confirmed, and says so', capability: 'Where this number comes from', impact: 'Honest gaps instead of silent omissions' },
    { id: 'INT-4', stepId: 'K', currentStep: 'Feedback sits unread', intervention: 'Theme and sentiment coding across the proposed feedback channels, with spike alerts', capability: "Today's briefing", impact: 'Patterns seen in days, not after escalation' },
    { id: 'INT-5', stepId: 'L', currentStep: 'Early warning missed', intervention: 'KPI to KRI pairing in the risk register', capability: 'Pace to target', impact: 'Leading indicators tied to the risks Mina owns' },
    { id: 'INT-6', stepId: 'I', currentStep: 'Follow-up by email', intervention: 'Approval-gated drafts: slide, email, meeting, field audit, ServiceNow ticket', capability: 'Drafted action', impact: 'Loop closure with an audit trail' },
  ] as Intervention[],
};

const JEFF_STATE = {
  title: 'Current state: reporting Strategic Plan progress',
  subtitle: 'How SET hears whether outcomes are improving today. Steps outside any system in red; cycle times are estimates.',
  illustrative: false,
  cycleTimeNote: 'Cycle times are estimates.',
  steps: [
    { id: 'A', label: 'Projects and budget are tracked to focus areas', detail: 'Then: SET asks about outcomes', state: 'normal', system: 'EPMO project dashboard' },
    { id: 'B', label: 'SET asks: are outcomes improving?', detail: 'Next: same day', state: 'normal', system: 'SET' },
    { id: 'C', label: 'Request numbers from units', detail: 'Next: about 1 to 2 weeks', state: 'gap', system: 'Email' },
    { id: 'D', label: 'Unofficial KPIs arrive in different formats', detail: 'Then: are they usable?', state: 'normal', system: 'Excel, email attachments' },
    { id: 'E', label: 'Defined, sourced and collected electronically?', detail: 'Rarely: a manual roll-up. No data: the measure is missing.', state: 'normal', system: '—', isDecision: true },
    { id: 'F', label: 'Manual roll-up, caveats added', detail: 'Then: the SET update', state: 'gap', system: 'Excel' },
    { id: 'G', label: 'Measure missing, and the gap is not visible', detail: 'Then: the SET update', state: 'gap', system: '—' },
    { id: 'H', label: 'SET update', detail: 'The next request starts the loop again', state: 'normal', system: 'SET packet' },
  ] as Step[],
  gapSummary: 'Projects and budget are tied to the plan; outcomes are not. Every update is a manual request, a manual roll-up and an invisible gap.',
  interventions: [
    { id: 'INT-1', stepId: 'C', currentStep: 'Request numbers from units', intervention: 'Scheduled connectors into one model', capability: 'Scorecard', impact: 'Electronic collection, no unit time spent' },
    { id: 'INT-2', stepId: 'D', currentStep: 'Unofficial KPIs', intervention: 'KPI dictionary with definition, formula, source and owner', capability: 'Where this number comes from', impact: 'Every KPI defensible' },
    { id: 'INT-3', stepId: 'G', currentStep: 'Measure missing, gap not visible', intervention: 'Registry with data status', capability: 'Where this number comes from', impact: 'Gaps named and roadmapped' },
    { id: 'INT-4', stepId: 'F', currentStep: 'Manual roll-up', intervention: 'Focus-area scorecard and SET page drafts', capability: 'Drafted action', impact: 'SET packet in one sitting' },
  ] as Intervention[],
};

const NANCY_STATE = {
  title: 'Current state: what happens to feedback',
  subtitle: 'What happens today when a court user or an employee gives feedback. Steps outside any system in red.',
  illustrative: false,
  cycleTimeNote: 'Cycle times are estimates.',
  steps: [
    { id: 'A', label: 'A court user leaves feedback: kiosk, text or review', detail: 'Then: is anyone assigned to read it?', state: 'normal', system: 'Kiosk, text, review sites' },
    { id: 'B', label: 'Is anyone assigned to read it?', detail: 'Often no: it sits unread. Sometimes: one unit reads it.', state: 'normal', system: '—', isDecision: true },
    { id: 'C', label: 'The signal sits unread', detail: 'No owner, no response', state: 'gap', system: '—' },
    { id: 'D', label: 'Read by one unit', detail: 'Then: is there an owner and an action?', state: 'normal', system: 'Unit inbox' },
    { id: 'E', label: 'Owner and action?', detail: 'No: back to unread. Yes: fixed locally.', state: 'normal', system: '—', isDecision: true },
    { id: 'F', label: 'Fixed locally', detail: 'Nobody is told', state: 'normal', system: 'Unit' },
    { id: 'G', label: 'Employee feedback: engagement survey', detail: 'Separate export, every two years', state: 'normal', system: 'Survey platform' },
    { id: 'H', label: 'HR and the CX program review in isolation', detail: 'Two programs, two reports', state: 'gap', system: 'Separate exports' },
    { id: 'I', label: 'The public and staff never hear what changed', detail: 'No “you said, we did”', state: 'gap', system: '—' },
  ] as Step[],
  gapSummary: 'Feedback is collected in silos and mostly not reviewed, so nobody owns it and nobody hears what changed.',
  interventions: [
    { id: 'INT-1', stepId: 'C', currentStep: 'Signal sits unread', intervention: 'Cross-source theme coding and unowned-signal alerts', capability: "Today's briefing", impact: 'Nothing waits unseen' },
    { id: 'INT-2', stepId: 'E', currentStep: 'No owner', intervention: 'Suggested owner, ServiceNow ticket on approval', capability: 'Drafted action', impact: 'Review rate toward 90%' },
    { id: 'INT-3', stepId: 'I', currentStep: 'Never told what changed', intervention: 'Drafted “you said, we did” and staff recognition', capability: 'Drafted action', impact: 'Visible loop closure' },
    { id: 'INT-4', stepId: 'H', currentStep: 'Separate employee review', intervention: 'Customer and employee voice in one view', capability: 'Scorecard', impact: 'One experience story' },
  ] as Intervention[],
};

// ─── journeys ───────────────────────────────────────────────────────

const phase = (
  index: number,
  name: string,
  emotion: number,
  emotionLabel: string,
  touchpoints: string[],
  action: string,
  thought: string,
  painPoints: string[],
  opportunity: string,
  demoStep: string,
  moment?: string,
) => ({
  id: `P${index}`,
  index,
  name,
  emotion,
  emotionLabel,
  touchpoints,
  action,
  thought,
  painPoints,
  opportunity,
  momentOfTruth: Boolean(moment),
  ...(moment ? { momentLabel: moment } : {}),
  demoStep,
});

const MINA_JOURNEY = {
  scenario: 'Mina prepares the Strategic Plan KPI update for the next SET meeting, and acts on what it reveals.',
  timeframe: 'Today this takes one to two weeks plus days of follow-up; with the solution, one sitting.',
  baselineSatisfaction: 3,
  baselineNote: 'Out of 10.',
  illustrative: false,
  phases: [
    phase(1, 'The ask', 3, 'Which measures exist?', ['Jeff', 'Outlook', 'Teams'], 'Receives the request for a progress slide', 'Which of these measures even exist?', ['No KPI dictionary; measures are unofficial'], 'One scorecard by focus area, already populated', 'Scene 1'),
    phase(2, 'The hunt', 2, 'Everyone has a piece', ['Email to HR, Jury, CTO, Self-Help, CTS'], 'Requests numbers, waits, chases', 'Everyone has a piece and a different courthouse list.', ['Manual collection; slow; every unit has a different courthouse list'], 'Scheduled connectors; electronic collection', 'Scenes 2 and 6'),
    phase(3, 'The stitch', 2, 'I hope this is right', ['Excel'], 'Reconciles periods, sites and definitions', 'I hope this is right.', ['No lineage; untraceable numbers get dropped'], 'Normalized data model; cited answers', 'Scene 3', 'The moment the tool says what it cannot answer yet'),
    phase(4, 'The room', 2, 'Can I defend this?', ['SET'], 'Presents; fields “where does that come from?”', 'I can defend the risk numbers, not these.', ['No click-through to source'], 'Evidence panel with source IDs and rows', 'Scenes 5 and 8', 'The first cited answer in the room, with a click-through to rows'),
    phase(5, 'The follow-through', 3, 'Who owns this?', ['Email', 'ServiceNow', 'Risk register review'], 'Assigns follow-ups, tracks them, links them to risk', 'Who owns this complaint? Did anyone close it?', ['Feedback has no owner; no “you said, we did”'], 'Approval-gated actions with an audit trail; KPI to KRI pairing', 'Scenes 4 and 7', 'The first ServiceNow ticket that carries the signal, the KPI and the approver'),
  ],
  traceability: [
    { phase: 'The ask', painPoint: 'No scorecard by focus area', signal: 'Three Strategic Plan KPIs are below target', demoStep: 'Scene 1' },
    { phase: 'The hunt', painPoint: 'Feedback scattered across channels', signal: 'Status and next steps is the loudest Family Law theme', demoStep: 'Scene 2' },
    { phase: 'The stitch', painPoint: 'Cannot see where a number is weakest', signal: 'Status and next steps (Mosk drill)', demoStep: 'Scene 3' },
    { phase: 'The follow-through', painPoint: 'Feedback has no owner', signal: '11 of 33 feedback signals have no owner', demoStep: 'Scene 4' },
    { phase: 'The room', painPoint: 'Posted information is wrong', signal: 'Posted information does not match reality at Stanley Mosk', demoStep: 'Scene 5' },
    { phase: 'The hunt', painPoint: 'Employee voice lives elsewhere', signal: 'Three Strategic Plan KPIs (FA5 view)', demoStep: 'Scene 6' },
    { phase: 'The follow-through', painPoint: 'Experience not tied to risk', signal: 'Status and next steps (KRI pairing)', demoStep: 'Scene 7' },
    { phase: 'The room', painPoint: 'Untraceable or missing data', signal: 'All cards (registry)', demoStep: 'Scene 8' },
  ],
};

const JEFF_JOURNEY = {
  scenario: 'Jeff prepares a Strategic Plan progress view for SET and decides what the KPI project must fix first.',
  timeframe: 'Weeks today; one sitting with the solution.',
  baselineSatisfaction: 4,
  baselineNote: 'Out of 10.',
  illustrative: false,
  phases: [
    phase(1, 'Frame', 3, 'Outcomes are not mapped', ['Strategic Plan', 'EPMO dashboard'], 'Lists what leadership needs to see', 'Projects and budget are mapped. Outcomes are not.', ['No official KPI set'], 'Scorecard by focus area out of the box', 'Steps 1 and 2'),
    phase(2, 'Gather', 2, 'Is there data?', ['Units', 'Mina', 'Yvonne'], 'Asks for numbers', 'Where does the data live, if there is data?', ['Manual, slow, inconsistent'], 'Data source registry and connectors', 'Step 3', 'Seeing that only 2 of 12 scorecard KPIs run on data collected today'),
    phase(3, 'Defend', 2, 'Can I stand behind it?', ['SET', 'Presiding Judge'], 'Presents progress', 'Can I stand behind this number?', ['No trail from number to source'], 'Click-through definitions and evidence', 'Steps 3 and 4', 'The first “where does this come from?” answered in one click'),
    phase(4, 'Decide', 3, 'What first?', ['KPI project kickoff'], 'Sets scope, owners, targets', 'What do we fix first?', ['No view of gaps or pace'], 'Pace projections and a drafted charter', 'Steps 5 and 6', 'The drafted charter that Mina can edit'),
  ],
  traceability: [
    { phase: 'Frame', painPoint: 'No official KPI set', signal: 'Two focus areas have KPIs below target', demoStep: 'Steps 1 and 2' },
    { phase: 'Gather', painPoint: 'Where does the data live?', signal: 'Most KPI data is not collected yet', demoStep: 'Step 3' },
    { phase: 'Defend', painPoint: 'No trail', signal: 'Most KPI data is not collected yet', demoStep: 'Step 3' },
    { phase: 'Defend', painPoint: 'Pattern hidden in roll-up', signal: 'Stanley Mosk lags on seven of ten KPIs', demoStep: 'Step 4' },
    { phase: 'Decide', painPoint: 'No view of pace', signal: 'Two focus areas have KPIs below target', demoStep: 'Step 5' },
    { phase: 'Decide', painPoint: 'No targets, no scope', signal: 'Only 3 of 12 scorecard KPIs have a target', demoStep: 'Step 6' },
  ],
};

const NANCY_JOURNEY = {
  scenario: 'Nancy checks whether feedback is being heard and closed before the CX program steering meeting.',
  timeframe: 'Today she cannot answer; with the solution, minutes.',
  baselineSatisfaction: 3,
  baselineNote: 'Out of 10.',
  illustrative: false,
  phases: [
    phase(1, 'Wonder', 2, 'Nobody can answer', ['Steering meeting prep'], 'Asks “what are people telling us?”', 'Nobody can answer that across sources.', ['Siloed feedback'], 'One view of customer and employee voice', 'Steps 1 and 2'),
    phase(2, 'Find', 2, 'A button nobody reads?', ['Units', 'Jury Services', 'CX program'], 'Requests what each unit has', 'There’s a kiosk button nobody reads?', ['Unknown sources, no owners'], 'Source registry and spike alerts', 'Step 3'),
    phase(3, 'Assign', 3, 'Who owns wait times?', ['Email', 'ServiceNow'], 'Tries to route complaints', 'Who owns wait times?', ['No routing rules'], 'Suggested owners, ticket on approval', 'Step 4', 'Seeing every wait-time complaint unowned, and praise that never reached staff'),
    phase(4, 'Show change', 3, 'We never said so', ['Public site', 'Staff communications'], 'Wants to tell people what changed', 'We fixed things and never said so.', ['No “you said, we did”'], 'Drafted public note and staff recognition', 'Steps 5 and 6', 'Approving the first recognition note'),
  ],
  traceability: [
    { phase: 'Wonder', painPoint: 'Siloed feedback', signal: '11 of 33 feedback signals have no owner', demoStep: 'Steps 1 and 2' },
    { phase: 'Find', painPoint: 'Where it stalls', signal: '11 of 33 feedback signals have no owner', demoStep: 'Step 3' },
    { phase: 'Assign', painPoint: 'Wait times unowned', signal: 'Every wait-time complaint is unreviewed', demoStep: 'Step 4' },
    { phase: 'Assign', painPoint: 'Praise unheard', signal: 'Staff praise is not reaching staff', demoStep: 'Step 4' },
    { phase: 'Show change', painPoint: 'No pace view', signal: 'Complaints about staff are a training signal too', demoStep: 'Step 5' },
    { phase: 'Show change', painPoint: 'No “you said, we did”', signal: 'All', demoStep: 'Step 6' },
  ],
};

/** Dana: the fictional self-represented parent whose journey opens the demo (spec scene 0). */
const DANA_JOURNEY = {
  scenario: 'Dana, a fictional self-represented parent, files for custody at Stanley Mosk.',
  timeframe: 'Weeks to months. The Court hears nothing from Dana after she leaves.',
  baselineSatisfaction: 3,
  baselineNote: 'Out of 10.',
  illustrative: false,
  phases: [
    phase(1, 'Get help', 3, 'Will I be seen today?', ['Self-help center', 'Courthouse signage', 'Website'], 'Finds the self-help center and waits to be seen', 'Self-help was full by 10 and I was told to come back tomorrow.', ['Long or uncertain waits', 'Hard to find the right room'], 'Wait and wayfinding signals read by an owner', 'Scene 4'),
    phase(2, 'File', 3, 'What happens next?', ['Clerk’s counter', 'Kiosk'], 'Files the custody papers', 'I filed my papers and nobody told me what happens next.', ['No status or next step after filing'], 'Next-step clarity measured and acted on', 'Scenes 2 and 3'),
    phase(3, 'Serve the other parent', 2, 'Lost', ['Self-help workshop', 'Forms'], 'Has to arrange service of process', 'Nobody explained proof of service until I was in front of the judge.', ['Service of process is not explained'], 'Early warning tied to case delay risk', 'Scene 7', 'Where people get lost first'),
    phase(4, 'Attend the hearing', 2, 'Lost again', ['Hearing notice', 'Directory screen', 'Courtroom'], 'Finds the courtroom and appears', 'The room on my notice is not on the directory screen.', ['Posted information does not match reality'], 'Posted information audited against what people find', 'Scene 5', 'Where people get lost again'),
    phase(5, 'Live with the order', 3, 'Nobody asks', ['None'], 'Lives with the custody order', 'Nobody asked how it went.', ['The Court captures no feedback after she leaves'], 'A loop that reaches people after the hearing', 'Scene 8'),
  ],
  traceability: [
    { phase: 'Get help', painPoint: 'Waits and wayfinding', signal: `Wait times (${themeCount('Wait times')}) · Wayfinding and signage (${themeCount('Wayfinding and signage')})`, demoStep: 'Scene 4' },
    { phase: 'File', painPoint: 'No next step after filing', signal: `Status and next steps (${themeCount('Status and next steps')}), ${signalsSince().filter((s) => s.theme === 'Status and next steps').length} in the last three weeks`, demoStep: 'Scenes 2 and 3' },
    { phase: 'Serve the other parent', painPoint: 'Service of process unexplained', signal: `Serving the other party (${themeCount('Serving the other party')})`, demoStep: 'Scene 7' },
    { phase: 'Attend the hearing', painPoint: 'Posted information is wrong', signal: `Posted information accuracy (${themeCount('Posted information accuracy')}) · Language access (${themeCount('Language access')})`, demoStep: 'Scene 5' },
    { phase: 'Live with the order', painPoint: 'No feedback after she leaves', signal: 'Not collected: post-visit text survey (S05)', demoStep: 'Scene 8' },
  ],
};

const STATES = { mina: MINA_STATE, jeff: JEFF_STATE, nancy: NANCY_STATE } as const;
const JOURNEYS = { mina: MINA_JOURNEY, jeff: JEFF_JOURNEY, nancy: NANCY_JOURNEY } as const;
export type PersonaKey = keyof typeof STATES;

export const personaKey = (personaId?: string): PersonaKey =>
  personaId === 'sclac_jeff' ? 'jeff' : personaId === 'sclac_nancy' ? 'nancy' : 'mina';

export const currentStateGetter = (key: PersonaKey) => async () => STATES[key];
export const journeyGetter = (key: PersonaKey) => async () => JOURNEYS[key];
export const getDanaJourney = async () => DANA_JOURNEY;

export const JOURNEY_TITLES: Record<PersonaKey, string> = {
  mina: 'Mina: from the ask to the follow-through',
  jeff: 'Jeff Rinard: from framing to the KPI project decision',
  nancy: 'Nancy Griffin: from “what are people telling us?” to showing change',
};
