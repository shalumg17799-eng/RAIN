/**
 * Ask AI: what the three manifests share (Oct 18 requirements; the CX
 * Director and the connected story, Oct 30). One product, three views of the
 * same measures registry, and the assistant on every screen.
 *
 * Today's briefing is the conversation's opening turn: the assistant's
 * summary, then the attention cards, then the next prompts. The KPI tile row
 * and signal bar give way to it, so the summary sits above the fold. Every
 * answer names the view it opens; on the briefing the view renders inline, in
 * the side panel on the other screens the main area opens it.
 *
 * The connected story runs across the three: the CX Director's note lands on
 * Nancy's briefing, Nancy's reply on Jeff's. Each briefing reads the notes'
 * state when it opens (`resolveFlowKey`), and the header bell carries the note
 * a persona received (`notificationSource`).
 */
import type { ComponentType } from 'react';
import type { ChatFlowConfig, PersonaManifest } from '@core/types';
import { CAPABILITIES } from '@core/types/capability';
import { CHIP, RUN, STARTERS, STORY_RUN, applyGoldenRun, buildKpiFlows, defaultMeasure, kpiRoutes, ownerKey, type KpiFlow } from '@/data/sclac/kpi/flows';
import { makeKpiMatcher } from '@/data/sclac/kpi/matcher';
import { PREFIX, type PersonaKey } from '@/data/sclac/kpi/measures';
import { SHOW_TRACKER } from '@/data/sclac/_shared/constants';
import { KpiInline } from '@/components/court-performance/kpi/inline';
import { KpiFooter, Nothing } from '@/components/court-performance/kpi/Footer';
import CxScopeBar from '@/components/court-performance/kpi/cx/CxScopeBar';
import BriefingOverlay from '@/components/decks/court-kpi-deck/BriefingOverlay';
import { BRIEFING_OPEN_EVENT } from '@/components/decks/court-kpi-deck/events';
import { approveNote, draftHandoff, getKpiState, isApproved, requestView, resetKpiSession, setCurrentMeasure, setCxLang, setCxScope, toggleNoteEdit } from '@/components/court-performance/kpi/store';
import { approveAndDeliver, notificationSource } from '@/components/court-performance/kpi/story';
import { buildTrackerFlows, TRACKER_ROUTES, TRACKER_RUN, type TrackerFlow } from '@/data/sclac/transformation/flows';
import { matchTracker } from '@/data/sclac/transformation/matcher';
import { ALL } from '@/data/sclac/transformation/selectors';
import { draftAction, resetTrackerSession, setTrackerFilter } from '@/components/court-performance/transformation/store';
import { withAliases } from './shared';
import { cxMeasureAnswer, isMeasureAnswer } from './cxAnswers';
import { EVENTS } from '@core/contract/events';
import JourneyGate from '@/components/court-performance/pages/JourneyGate';
import DataSourcesGate from '@/components/court-performance/pages/DataSourcesGate';
import sclacDataSources from '@/data/sclac/_shared/dataSources.json';
import sclacCapabilityDiagrams from '@/data/sclac/_shared/capabilityDiagrams';
import { bespoke, spec as answerSpec } from '@core/catalog/bespoke';

/** The capability tags, in plain words (feedback: "Plain labels"). Static pills: no modal. */
const CALLOUTS = [
  { trigger: 'briefing', capabilityName: "Today's briefing", diagram: 'Proactive Intelligence', description: 'What changed since last month and what to raise at SET.', eyebrow: 'WHAT THIS SHOWS' },
  { trigger: 'converged', capabilityName: 'Scorecard', diagram: 'Converged Conversation', description: 'A measure with its value, band, trend and the measure it is read with.', eyebrow: 'WHAT THIS SHOWS' },
  { trigger: 'friction', capabilityName: 'Where this number comes from', diagram: 'Friction Observability', description: 'The definition, owning area, collection instrument and frequency.', eyebrow: 'WHAT THIS SHOWS' },
  { trigger: 'predictive', capabilityName: 'KRI panel', diagram: 'Predictive Intelligence', description: 'Key risk indicators with their bands and tolerance lines.', eyebrow: 'WHAT THIS SHOWS' },
  { trigger: 'anomaly', capabilityName: 'Courthouse comparison', diagram: 'Anomaly Detection', description: 'Sites compared with peers that hear the same case types, with size as context.', eyebrow: 'WHAT THIS SHOWS' },
  { trigger: 'action', capabilityName: 'Drafted action', diagram: 'Automated Action', description: 'A draft that waits for approval before anything is sent.', eyebrow: 'WHAT THIS SHOWS' },
  { trigger: 'deck', capabilityName: 'Executive Briefing', diagram: 'Automated Action', description: 'The conversation as a SET-ready briefing: summary, evidence, risks, a recommendation and next steps, with a talk track.', eyebrow: 'WHAT THIS SHOWS' },
  { trigger: 'tracker', capabilityName: 'Strategy and Transformation', diagram: 'Converged Conversation', description: 'The seven transformation KPIs, with the records each answer cites.', eyebrow: 'WHAT THIS SHOWS' },
];
const TRIGGER_BY_CAPABILITY: Record<string, string> = {
  'Proactive Intelligence': 'briefing',
  'Converged Conversation': 'converged',
  'Friction Observability': 'friction',
  'Predictive Intelligence': 'predictive',
  'Anomaly Detection': 'anomaly',
  'Automated Action': 'action',
};

/** Each view's menu (Oct 30 requirements: the CX Director has no KRI panel and no Strategy and Transformation). */
const NAV: Record<PersonaKey, NonNullable<PersonaManifest['features']>['navSlots']> = {
  cx: ['ask', 'cxProgram', 'scorecard', 'divisionSpaces', 'courthouseComparison'],
  jeff: ['ask', 'scorecard', 'kriPanel', 'divisionSpaces', 'courthouseComparison', ...(SHOW_TRACKER ? (['transformation'] as const) : [])],
  nancy: ['ask', 'scorecard', 'kriPanel', 'divisionSpaces', 'courthouseComparison'],
};

const SUBTITLE: Record<PersonaKey, string> = {
  cx: "Today's briefing: how the experience moved for court users and staff, and where it did not.",
  jeff: "Today's briefing: what changed since last month and what to raise at SET.",
  nancy: "Today's briefing: what changed since last month and what to raise at SET.",
};

/** The briefing a persona opens on, once the notes that reach it are approved. */
const STORY_GREETING: Record<PersonaKey, { key: string; when: () => boolean } | null> = {
  cx: null,
  nancy: { key: 'kn_greeting_shared', when: () => isApproved('cxToHr') },
  jeff: { key: 'kj_greeting_story', when: () => isApproved('cxToHr') && isApproved('hrToCx') },
};

interface KpiPersonaSpec {
  persona: PersonaKey;
  id: string;
  identity: PersonaManifest['identity'];
  inputPlaceholder: string;
}

export function buildKpiManifest(spec: KpiPersonaSpec): PersonaManifest {
  const p = spec.persona;
  const pre = PREFIX[p];
  // Jeff's Strategy and Transformation tracker (Oct 21 demo spec) adds its
  // ten questions to his one conversation; its matcher is tried first. Hidden
  // for the next session (Oct 30 review), so none of it is wired in.
  const tracker = p === 'jeff' && SHOW_TRACKER;
  const flows: Record<string, KpiFlow> = { ...buildKpiFlows(p), ...(tracker ? buildTrackerFlows() : {}) };
  const routes = { ...kpiRoutes(p), ...(tracker ? TRACKER_ROUTES : {}) };
  const kpiMatcher = makeKpiMatcher({ persona: p, routes, flows });
  // A request for the SET presentation (verb-gated, and only once the KPI
  // matcher's declines have passed) wins over the tracker's own words ("make a
  // slide on our plan"); otherwise the tracker is tried first, as before.
  const matcher = (input: string) => {
    const kpi = kpiMatcher(input);
    if (kpi === `${pre}deck`) return kpi;
    return (tracker ? matchTracker(input) : null) ?? kpi;
  };
  // The blue-button run: the golden path in the presenter's order. The last
  // step of each run has no blue button.
  const resolveChip = (chip: string, last: string | null) => {
    const key = routes[chip];
    return key === `${pre}owner` ? ownerKey(last && ownerKey(last) in flows ? last : defaultMeasure(p)) : key;
  };
  const run = applyGoldenRun(flows, `${pre}greeting`, RUN[p], resolveChip);
  const runEnd = run.steps[run.steps.length - 1];
  // The briefing a note opens on starts the same run (Nancy) or the story's own (Jeff: steps 14 and 15).
  const story = STORY_GREETING[p];
  const storyRun = story ? applyGoldenRun(flows, story.key, p === 'jeff' ? STORY_RUN : RUN[p].slice(0, 1), resolveChip) : null;
  // Jeff's tracker keeps its own blue path once he opens it, ending on the presentation too.
  const trackerRun = tracker ? applyGoldenRun(flows, routes[TRACKER_RUN[0]], [...TRACKER_RUN.slice(1), CHIP.deck], resolveChip) : null;
  const who = spec.identity.name;

  const config: ChatFlowConfig = {
    chatFlows: flows as ChatFlowConfig['chatFlows'],
    chipToFlowKey: withAliases(routes),
    askTurnSequence: run.steps,
    signalSequence: [],
    strictMatch: true,
    matchUtterance: (input) => matcher(input),
    // The briefing opens on the note it received, once approved; "who owns this
    // number" answers for the measure on screen, or the last one discussed.
    resolveFlowKey: (key) => {
      if (key === `${pre}greeting`) return story?.when() ? story.key : key;
      if (key !== `${pre}owner`) return key;
      const current: string | null = getKpiState().currentMeasure;
      return ownerKey(current && ownerKey(current) in flows ? current : defaultMeasure(p));
    },
    // The briefing is the first message, so it lands at once: a persona switch never shows an empty page (Oct 30 review, fix 12).
    instantGreeting: true,
    onSessionStart: () => {
      resetKpiSession();
      resetTrackerSession();
      // The CX Director's view opens on the Family Law pilot.
      if (p === 'cx') {
        setCxScope('family');
        setCxLang('all');
      }
    },
    onFlowEnter: (key) => {
      const f = flows[key] as KpiFlow | undefined;
      if (!f) return;
      if (f.measureId) setCurrentMeasure(f.measureId);
      if (f.approvesNote) approveNote(p, who);
      if (f.editsNote) toggleNoteEdit(p, true);
      if (f.draftsHandoff) draftHandoff(f.draftsHandoff);
      if (f.approvesHandoff) approveAndDeliver(f.approvesHandoff);
      if (f.opensBriefing && typeof window !== 'undefined') window.dispatchEvent(new CustomEvent(BRIEFING_OPEN_EVENT));
      const t = (f as TrackerFlow).tracker;
      if (t) {
        setTrackerFilter(t.filter ?? ALL);
        if (t.action) draftAction(t.action);
      }
      if (f.view) requestView(f.view);
    },
  };

  const keys = Object.keys(flows).filter((k) => !k.startsWith('__'));
  const flowKeyToCapabilityTrigger = Object.fromEntries(
    keys.filter((k) => flows[k].capability && TRIGGER_BY_CAPABILITY[flows[k].capability as string]).map((k) => [k, k.startsWith('tr_') ? 'tracker' : k === `${pre}deck` ? 'deck' : TRIGGER_BY_CAPABILITY[flows[k].capability as string]]),
  );
  const goldenPathChip: Record<string, string> = {
    // A turn that offers no chips (the SET presentation) has no blue button.
    ...Object.fromEntries(keys.filter((k) => flows[k].suggested_chips?.length).map((k) => [k, flows[k].suggested_chips![0]])),
    ...trackerRun?.golden,
    ...storyRun?.golden,
    ...run.golden,
    __default__: flows.__default__.suggested_chips?.[0] ?? STARTERS[p][0],
  };
  // The run's last turn has no blue button: the run ends there.
  delete goldenPathChip[runEnd];

  return {
    id: spec.id,
    clientId: 'sclac',
    marketId: 'sled',
    identity: spec.identity,
    capabilities: [...CAPABILITIES],
    flows: config,
    signals: [],
    // The court's KPI data-model registry: what the Data Sources page lists and
    // what the API's GET /context returns for these personas.
    dataSources: sclacDataSources as PersonaManifest['dataSources'],
    layout: 'inline',
    capabilityDiagrams: sclacCapabilityDiagrams,
    pages: { dataSources: () => <DataSourcesGate sources={sclacDataSources} />, journey: JourneyGate },
    features: {
      navSlots: NAV[p],
      wideInlineComponents: true,
      topAlignedInitial: true,
      // The assistant follows the user from screen to screen as a side panel.
      persistConversation: true,
      staticCapabilityBadges: true,
      // Seven starter prompts would push Today's briefing out of view on a phone.
      compactChipsOnMobile: true,
      // The summary lines up with the attention cards under it.
      fullWidthAnswers: true,
      // The Executive Briefing opens over the page from its card and the briefing hero (the U.S. Senate CEO pattern).
      overlayOpenEvent: BRIEFING_OPEN_EVENT,
      // The tracker's "Ask a question" strip posts into this conversation.
      ...(tracker ? { askEvent: EVENTS.sclacAsk } : {}),
    },
    navLabels: { ask: "Today's briefing", cxProgram: 'Experience Index', scorecard: 'Scorecard', kriPanel: 'KRI panel', divisionSpaces: 'Division spaces', courthouseComparison: 'Courthouse comparison', transformation: 'Strategy and Transformation' },
    ui: {
      greetingFlowKey: `${pre}greeting`,
      initialChips: STARTERS[p],
      goldenPathChip,
      flowKeyToCapabilityTrigger,
      capabilityCallouts: CALLOUTS,
      stats: [],
      signalToChip: {},
      contentMaxWidth: 'max-w-6xl',
      inputPlaceholder: spec.inputPlaceholder,
      greetingLabel: 'Good morning',
      // The CX Director is a role, not yet a person: "Good morning", no name.
      hideGreetingName: p === 'cx',
      greetingSubtitle: SUBTITLE[p],
      conversationLabel: 'Ask AI',
    },
    workspaceFooter: KpiFooter,
    // The note this persona received, once approved, with a badge (Oct 30 requirements).
    ...(p === 'cx' ? {} : { notificationSource: notificationSource(p) }),
    // The Court-wide / Family Law switch at the top of every CX Director screen.
    ...(p === 'cx' ? { shell: { alertBand: CxScopeBar } } : {}),
    overlayComponent: BriefingOverlay,
    signalsComponent: Nothing as unknown as ComponentType<Record<string, unknown>>,
    statsComponent: Nothing as unknown as ComponentType<Record<string, unknown>>,
    answers: (msg) => {
      const f = msg.flowKey ? (flows[msg.flowKey] as KpiFlow | undefined) : undefined;
      if (!f || (!f.card && !f.view && !(f as TrackerFlow).tracker)) return undefined;
      // The CX Director's answers about one measure compose catalog blocks (cxAnswers.ts).
      if (p === 'cx' && msg.flowKey && isMeasureAnswer(msg.flowKey)) return cxMeasureAnswer(f);
      return [answerSpec("sclac.kpi_inline", { flow: f, p: p })];
    },
  catalog: [
    bespoke({ type: "sclac.kpi_inline", component: KpiInline }),
  ],
  };
}
