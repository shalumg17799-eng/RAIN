/**
 * Persona: Strategic Communications Lead (Stella R.) — Comptroller of Maryland.
 *
 * v2 ("The right message, to the right audiences"): one morning in which
 * Stella takes one real win, Maryland Tax Connect, through the five stages the
 * deck tells — Gather, Create, Approve, Publish, Measure — in 7 turns and 11
 * chips. It replaces the v1 feature tour entirely.
 *
 * Three rules run through every screen (spec §1):
 *   1. The briefing shows how many items sit in each phase (pipeline cards
 *      under the priority signals). Work moves back and forth between
 *      phases, so these are counts, not a step-by-step progress bar.
 *   2. Audience first, format second — every piece carries its audience.
 *   3. A person decides at every gate — nothing is sent from the demo.
 *
 * Conventions inherited from DoIT and AMISA next door:
 *   • FLOWS are a colocated chatFlows.json imported directly.
 *   • CARDS are wired through `answers`, each tagged with its stage.
 *   • PROGRESS is recorded in `onFlowEnter` through `reach`, which also marks
 *     every earlier beat done — so any chip, clicked or typed, works from
 *     anywhere and never lands on a screen that contradicts itself.
 *
 * v3 (one warehouse, three decision-makers): Stella's act is the close.
 * Her greeting is now S1 — Fraud Detection and BI's shared season summary,
 * an untold taxpayer story — then S2 builds the taxpayer protection package
 * and S2a sends it for approval. The run ends there (no highlighted chip).
 * The v2 morning above is one chip away ("Show me our recent wins"), and
 * once any v2 beat is reached, "Back to briefing" follows the v2 variants as
 * before. S progress lives in the v3 warehouse store, which the shared
 * footer reset clears with everything else.
 *
 * Nothing in this tenant names the day it is presented: weekdays and times of
 * day only, and the as-of dates of the data itself.
 */

import { ASK_EVENT, RESET_THREADS_EVENT } from '@/components/tax-agency/warehouse/handoff';
import type { ChatFlowConfig, DataSource, PersonaManifest, Signal } from '@core/types';
import { Layers } from 'lucide-react';
import signalsJson from '@/data/md-comptroller/comms/signals.json';
import capabilityCallouts from '@/data/md-comptroller/comms/capabilityCallouts.json';
import dataSourcesJson from '@/data/md-comptroller/_shared/dataSources.json';
import { CHIPS, RESTART_CHIP, pipelineCards } from '@/data/md-comptroller/_shared/story';
import { getDemoState, resetDemoState, reach, openNudge } from '@/components/tax-agency/shared/demoState';
import { PipelineCards, IllustrativeFooter } from '@/components/tax-agency/campaign-stages/WorkspaceChrome';
import { CommsSignalsBar } from '@/components/tax-agency/shared/BriefingBars';
import { WinsCard, FigureCard } from '@/components/tax-agency/campaign-stages/GatherCards';
import { AudiencePlan, PlanBrief } from '@/components/tax-agency/campaign-stages/PlanCards';
import { PackageByAudience, CheckSummary } from '@/components/tax-agency/campaign-stages/PackageCards';
import { ApprovalBoard, NudgeComposer } from '@/components/tax-agency/campaign-stages/ApprovalBoard';
import { ChannelSchedule, ResultsByAudience } from '@/components/tax-agency/campaign-stages/PublishMeasureCards';
import { S_CHIPS } from '@/data/md-comptroller/_shared/warehouse';
import { getWarehouseState, noteFlow, reach as reachV3, resetWarehouseState } from '@/components/tax-agency/warehouse/warehouseState';
import { SharedSummaryCard, ProtectionPackage, BulletinPreview, ProtectionAudiences } from '@/components/tax-agency/protection/ProtectionCards';
import { protectionRouted, publicReleaseCard } from '@/markets/sled/clients/md-comptroller/answers';
import { foundationOf, handoffFlowKey, interceptHandoff, looseMatcher } from '@/markets/sled/clients/md-comptroller/flowKit';
import { dataPosturePanel } from '@/components/common/bindDataPosture';
import { COMPTROLLER_COMMS_DATA_POSTURE } from '@/data/md-comptroller/_shared/dataPosture';
import { mdcCapabilityDiagrams } from '@/data/md-comptroller/_shared/diagrams';
import { bespoke, spec } from '@core/catalog/bespoke';
import type { ContractSpec } from '@core/contract/spec';
import { chatFlows, withV2Aliases, CHIP_ROUTES, EXPLORE_ROUTES, V3_ROUTES } from './manifest.lib';

const flows: ChatFlowConfig = {
  chatFlows: chatFlows as unknown as ChatFlowConfig['chatFlows'],

  /**
   * ONE FLAT NAMESPACE. Every label routes to its beat from anywhere (spec
   * §14.2). Card buttons never reuse a chip label: fireChip clicks the first
   * button whose text matches.
   */
  chipToFlowKey: withV2Aliases({ ...CHIP_ROUTES, ...EXPLORE_ROUTES, ...V3_ROUTES }),

  askTurnSequence: ['mdc_wins', 'mdc_figure', 'mdc_audiences', 'mdc_plan', 'mdc_package', 'mdc_rewrite', 'mdc_route', 'mdc_nudge', 'mdc_approve', 'mdc_schedule', 'mdc_results'],

  signalSequence: ['mdc_wins', 'mdc_figure', 'mdc_route'],

  /** Unrecognized text says so instead of landing on the turn she is already on. */
  strictMatch: true,

  /** A fresh conversation (sign-in, persona switch, or Reset) starts the morning again. */
  onSessionStart: resetDemoState,

  /** "Back to Rhea's view" switches persona; it adds no turn. */
  interceptFlow: (flowKey) => interceptHandoff(flowKey),

  /** "Back to briefing" greets her where she actually is, offering the next beat. */
  resolveFlowKey: (flowKey) => {
    // The spec's S2 chip is "Send for approval", which v2 already uses for the
    // Tax Connect package. Typed after the protection package (and before any
    // v2 package exists), it means the protection package.
    if (flowKey === 'mdc_route') {
      const v2 = getDemoState() as unknown as Record<string, boolean>;
      const v3 = getWarehouseState().comms;
      return !v2.packaged && v3.protectionPackage ? 'mdc_s_routed' : flowKey;
    }
    if (flowKey !== 'mdc_greeting') return flowKey;
    const s = getDemoState() as unknown as Record<string, boolean>;
    if (s.measured) return 'mdc_greeting_done';
    if (s.scheduled) return 'mdc_greeting_results';
    if (s.stellaApproved) return 'mdc_greeting_schedule';
    if (s.nudged) return 'mdc_greeting_approve';
    if (s.routed) return 'mdc_greeting_nudge';
    if (s.rewriteAccepted) return 'mdc_greeting_route';
    if (s.packaged) return 'mdc_greeting_rewrite';
    if (s.planBuilt) return 'mdc_greeting_generate';
    if (s.audiences) return 'mdc_greeting_plan';
    if (s.recordUpdated || s.figure) return 'mdc_greeting_audiences';
    if (s.wins) return 'mdc_greeting_figure';
    // No v2 beat yet: the v3 opening (S1), or where the protection act stands.
    const v3 = getWarehouseState().comms;
    if (v3.protectionRouted) return 'mdc_s_greeting_routed';
    if (v3.protectionPackage) return 'mdc_s_greeting_package';
    return 'mdc_s1';
  },

  onFlowEnter: (flowKey) => {
    // The data foundation strip lights for the v3 turns only; v2's read the
    // content repository, not the warehouse.
    noteFlow('comms', flowKey, foundationOf(chatFlows, flowKey));
    switch (flowKey) {
      case 'mdc_s_package':
        reachV3('comms', 'protectionPackage');
        break;
      case 'mdc_s_routed':
        reachV3('comms', 'protectionRouted');
        break;
      case 'mdc_wins':
        reach('wins');
        break;
      case 'mdc_figure':
        reach('figure');
        break;
      case 'mdc_audiences':
        reach('audiences');
        break;
      case 'mdc_plan':
        reach('planBuilt');
        break;
      case 'mdc_package':
        reach('packaged');
        break;
      case 'mdc_rewrite':
        reach('rewriteAccepted');
        break;
      case 'mdc_route':
        reach('routed');
        break;
      case 'mdc_nudge':
        reach('routed');
        openNudge();
        break;
      case 'mdc_approve':
        reach('stellaApproved');
        break;
      case 'mdc_schedule':
        reach('scheduled');
        break;
      case 'mdc_results':
        reach('measured');
        break;
      case 'mdc_restart':
        // "Start the demo again" restarts all three acts, like the footer's Reset.
        resetDemoState();
        resetWarehouseState();
        window.dispatchEvent(new CustomEvent(RESET_THREADS_EVENT, { detail: { keep: 'md_comptroller_comms' } }));
        break;
      default:
        break;
    }
  },
};

/** Typed chip labels match with or without punctuation, before the fuzzy rungs (see flowKit). */
flows.matchUtterance = looseMatcher(flows.chipToFlowKey);

/** Every turn carries its capability tag (spec §8); the tag opens the architecture view. */
const TRIGGER_BY_CAPABILITY: Record<string, string> = {
  'Proactive Intelligence': 'briefing',
  'Converged Conversation': 'converged',
  'Friction Observability': 'friction',
  'Predictive Intelligence': 'predictive',
  'Anomaly Detection': 'anomaly',
  'Automated Action': 'action',
};

const flowKeyToCapabilityTrigger = Object.fromEntries(
  Object.entries(chatFlows as Record<string, { capability?: string }>)
    .filter(([key, f]) => !key.startsWith('__') && f.capability && TRIGGER_BY_CAPABILITY[f.capability])
    .map(([key, f]) => [key, TRIGGER_BY_CAPABILITY[f.capability as string]]),
);

/**
 * Each flow's one highlighted follow-up — the golden path (spec §8): its
 * first chip. v3's run is S1 → S2 → S2a and ends there, so the routed turn
 * and its briefing variant highlight nothing; the hand-off key is never
 * rendered.
 */
const NO_HIGHLIGHT = new Set(['mdc_s_routed', 'mdc_s_greeting_routed', handoffFlowKey('md_comptroller_revops')]);
const goldenPathChip: Record<string, string> = Object.fromEntries(
  Object.entries(chatFlows)
    .filter(([key]) => !NO_HIGHLIGHT.has(key))
    .map(([key, f]) => [key, f.suggested_chips?.[0] ?? CHIPS.wins]),
);

const manifest: PersonaManifest = {
  id: 'md_comptroller_comms',
  clientId: 'md_comptroller',
  marketId: 'sled',

  identity: {
    name: 'Stella R.',
    initials: 'SR',
    role: 'Strategic Communications Lead',
    greeting: 'Stella',
  },
  capabilities: ['Proactive Intelligence', 'Converged Conversation', 'Friction Observability', 'Predictive Intelligence', 'Anomaly Detection', 'Automated Action'],

  flows,
  signals: signalsJson as unknown as Signal[],
  dataSources: dataSourcesJson as unknown as DataSource[],

  layout: 'inline',

  capabilityDiagrams: mdcCapabilityDiagrams('md_comptroller_comms'),

  pages: { dataSourcesPanel: dataPosturePanel(COMPTROLLER_COMMS_DATA_POSTURE) },

  features: {
    // Card buttons run their turn's chip through the conversation (warehouse/handoff.js).
    askEvent: ASK_EVENT,
    navSlots: ['ask', 'audiencePlan', 'packageReview', 'approvalBoard', 'channelSchedule', 'results', 'dataFoundation', 'dataSources'],
    wideInlineComponents: true,
    topAlignedInitial: true,
    // The stage pages sit beside the conversation; visiting one and coming
    // back must land on the turn she left, not restart the morning. Reset is
    // the header's button (spec §14.11). A browser reload still starts clean.
    persistConversation: true,
  },

  /** The bell. Relative times only, all already read. */
  notifications: [
    {
      id: 'mdc-n1',
      unread: false,
      title: 'Filing-season window',
      detail: 'Individual filers use Tax Connect for the first time this season. A high-attention moment for “how this helps you” stories.',
      at: 'Today, 6:00 AM',
      tone: 'info',
    },
    {
      id: 'mdc-n2',
      unread: false,
      title: 'Tax Connect dashboard export published',
      detail: 'The program office posted a new export. One figure in the repository no longer matches it.',
      at: 'Today, 5:45 AM',
      tone: 'warning',
    },
    {
      id: 'mdc-n3',
      unread: false,
      title: '2 drafts from last week still blocked',
      detail: 'Both wait on suggested rewrites before they can be approved.',
      at: 'Yesterday, 4:10 PM',
      tone: 'warning',
    },
  ],

  ui: {
    greetingFlowKey: 'mdc_greeting',
    initialChips: [S_CHIPS.protection, CHIPS.wins, CHIPS.figure, CHIPS.audiences, CHIPS.plan, CHIPS.generate, CHIPS.rewrite, CHIPS.route, CHIPS.nudge, CHIPS.approve, CHIPS.schedule, CHIPS.results, RESTART_CHIP],
    goldenPathChip: { ...goldenPathChip, __default__: CHIPS.wins },
    flowKeyToCapabilityTrigger,
    capabilityCallouts: capabilityCallouts as PersonaManifest['ui']['capabilityCallouts'],
    // Kept for the manifest contract; the header renders the five KPIs.
    // Kept for the manifest contract; PipelineCards renders the live counts.
    stats: pipelineCards({}).map((c) => ({
      id: c.id,
      label: c.label,
      value: String(c.value),
      trend: c.note,
      positive: c.good,
      icon: Layers,
      iconTone: 'brand',
      chipText: null,
    })),
    signalToChip: {
      'SIG-MDC-004': S_CHIPS.protection,
      'SIG-MDC-001': CHIPS.wins,
      'SIG-MDC-002': CHIPS.figure,
      'SIG-MDC-003': CHIPS.wins,
    },
    contentMaxWidth: 'max-w-6xl',
    inputPlaceholder: 'Ask about a story, a win, a figure, an audience, or an approval…',
    greetingLabel: 'Good morning',
  },

  workspaceFooter: IllustrativeFooter,
  signalsComponent: CommsSignalsBar,
  statsComponent: PipelineCards,

  /** The card switchboard, keyed on the message's flowKey; each card tagged with its stage. */
  answers: (msg) => {
    const key = (msg as { flowKey?: string }).flowKey;
    // Each card sits in a section anchored to its stage and turn, so a page rail can scroll to it.
    const at = (stage: string, node: ContractSpec) => [spec('stack', { anchor: `mdc-${stage}-${key}`, children: [node] })];
    switch (key) {
      case 'mdc_wins':
        return at('gather', spec("md_comptroller.wins_card"));
      case 'mdc_figure':
        return at('gather', spec("md_comptroller.figure_card"));
      case 'mdc_audiences':
        return at('gather', spec("md_comptroller.audience_plan", { collapsible: true }));
      case 'mdc_plan':
        return at('create', spec("md_comptroller.plan_brief"));
      case 'mdc_package':
        return at('create', spec("md_comptroller.package_by_audience"));
      case 'mdc_rewrite':
        return at('create', spec("md_comptroller.check_summary"));
      case 'mdc_route':
        return at('approve', spec("md_comptroller.approval_board"));
      case 'mdc_nudge':
        return at('approve', spec("md_comptroller.nudge_composer"));
      case 'mdc_approve':
        return at('approve', spec("md_comptroller.approval_board"));
      case 'mdc_schedule':
        return at('publish', spec("md_comptroller.channel_schedule"));
      case 'mdc_results':
        return at('measure', spec("md_comptroller.results_by_audience"));
      // v3 Act 3 — the protection story.
      case 'mdc_s1':
        return at('protection', spec("md_comptroller.shared_summary_card"));
      case 'mdc_s_package':
        return at('protection', spec("md_comptroller.protection_package"));
      case 'mdc_s_routed':
        return at('protection', protectionRouted());
      case 'mdc_s_preview_bulletin':
        return at('protection', spec("md_comptroller.bulletin_preview"));
      case 'mdc_s_who_needs':
        return at('protection', spec("md_comptroller.protection_audiences"));
      case 'mdc_s_public_release':
        return at('protection', publicReleaseCard());
      default:
        return undefined;
    }
  },
  catalog: [
    bespoke({ type: "md_comptroller.wins_card", component: WinsCard }),
    bespoke({ type: "md_comptroller.figure_card", component: FigureCard }),
    bespoke({ type: "md_comptroller.audience_plan", component: AudiencePlan }),
    bespoke({ type: "md_comptroller.plan_brief", component: PlanBrief }),
    bespoke({ type: "md_comptroller.package_by_audience", component: PackageByAudience }),
    bespoke({ type: "md_comptroller.check_summary", component: CheckSummary }),
    bespoke({ type: "md_comptroller.approval_board", component: ApprovalBoard }),
    bespoke({ type: "md_comptroller.nudge_composer", component: NudgeComposer }),
    bespoke({ type: "md_comptroller.channel_schedule", component: ChannelSchedule }),
    bespoke({ type: "md_comptroller.results_by_audience", component: ResultsByAudience }),
    bespoke({ type: "md_comptroller.shared_summary_card", component: SharedSummaryCard }),
    bespoke({ type: "md_comptroller.protection_audiences", component: ProtectionAudiences }),
    bespoke({ type: "md_comptroller.protection_package", component: ProtectionPackage }),
    bespoke({ type: "md_comptroller.bulletin_preview", component: BulletinPreview }),
  ],
};

export default manifest;
