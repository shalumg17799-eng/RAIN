/**
 * Persona: Director, Fraud Detection and BI (Faye D.) — Comptroller of Maryland.
 *
 * v3 Act 2, the act that carries the meeting (spec §15): F1 queue brief → F2
 * the ring → hold the cluster → F3 triage the queue → F4 the load that failed →
 * rerun the load → F5 lineage and governance → F6 referral package and
 * fast-review lane → hand off to Stella.
 *
 * Representative and illustrative. The persona is modeled on a role, not a
 * person: no real name, and the surname initial avoids the real director's.
 * The role ran the warehouse before leading the division, so every card
 * answers the technical follow-up too: sources, freshness, owners, checks.
 * Every figure comes from `data/md-comptroller/_shared/warehouse.ts`; every
 * identifier is synthetic and masked.
 *
 * Conventions are Rhea's (see ../revops/manifest.tsx and ../../flowKit.ts).
 */

import { ASK_EVENT } from '@/components/tax-agency/warehouse/handoff';
import type { ChatFlowConfig, DataSource, PersonaManifest, Signal } from '@core/types';
import { Users } from 'lucide-react';
import chatFlowsJson from '@/data/md-comptroller/fraud/chatFlows.json';
import signalsJson from '@/data/md-comptroller/fraud/signals.json';
import capabilityCallouts from '@/data/md-comptroller/fraud/capabilityCallouts.json';
import dataSourcesJson from '@/data/md-comptroller/fraud/dataSources.json';
import { F_CHIPS, F_EXPLORE, fayeKpis } from '@/data/md-comptroller/_shared/warehouse';
import { noteFlow, reach } from '@/components/tax-agency/warehouse/warehouseState';
import { HoldReceipt, QueueHistogram, TriageLanes } from '@/components/tax-agency/refund-fraud/QueueCards';
import { RingGraph } from '@/components/tax-agency/refund-fraud/RingGraph';
import { LoadMonitor, RerunResult } from '@/components/tax-agency/refund-fraud/LoadCards';
import { LineageView, ReferralPackage } from '@/components/tax-agency/refund-fraud/GovernanceCards';
import { qualityRules } from '@/markets/sled/clients/md-comptroller/answers';
import { FayeKpiStrip, FayeSignalsBar, V3Footer } from '@/components/tax-agency/warehouse/WarehouseChrome';
import { capabilityTriggers, foundationOf, handoffFlow, handoffFlowKey, handoffRoutes, interceptHandoff, looseMatcher, withAliases } from '@/markets/sled/clients/md-comptroller/flowKit';
import { dataPosturePanel } from '@/components/common/bindDataPosture';
import { COMPTROLLER_WAREHOUSE_DATA_POSTURE } from '@/data/md-comptroller/_shared/dataPosture';
import { mdcCapabilityDiagrams } from '@/data/md-comptroller/_shared/diagrams';
import { bespoke, spec } from '@core/catalog/bespoke';
import type { ContractSpec } from '@core/contract/spec';

const chatFlows = {
  ...chatFlowsJson,
  [handoffFlowKey('md_comptroller_comms')]: handoffFlow('Stella'),
} as Record<string, { capability?: string; suggested_chips?: string[]; foundation?: string[] }>;

/** The golden path's chips, each to its turn (spec §10 Act 2, plan §3 G2–G4). */
const CHIP_ROUTES: Record<string, string> = {
  [F_CHIPS.ring]: 'mdf_ring',
  [F_CHIPS.hold]: 'mdf_hold',
  [F_CHIPS.triage]: 'mdf_triage',
  [F_CHIPS.whyLoad]: 'mdf_load',
  [F_CHIPS.rerun]: 'mdf_rerun',
  [F_CHIPS.lineage]: 'mdf_lineage',
  [F_CHIPS.referral]: 'mdf_referral',
};

/** Side questions: each answers from the same data and changes no state. */
const EXPLORE_ROUTES: Record<string, string> = {
  [F_EXPLORE.whyFlagged]: 'mdf_x_why_flagged',
  [F_EXPLORE.similar]: 'mdf_x_similar',
  [F_EXPLORE.fastLane]: 'mdf_x_fast_lane',
  [F_EXPLORE.modelPerformance]: 'mdf_x_model',
  [F_EXPLORE.feedOwner]: 'mdf_x_feed_owner',
  [F_EXPLORE.exportLineage]: 'mdf_x_export_lineage',
  [F_EXPLORE.qualityRules]: 'mdf_x_quality',
  [F_EXPLORE.openPackage]: 'mdf_x_open_package',
  [F_EXPLORE.execSummary]: 'mdf_x_exec_summary',
};

/** The spec's suggested prompts (§11), typed, route to their turns too. */
const TYPED_ROUTES: Record<string, string> = {
  "Show me rings in this week's queue": 'mdf_ring',
  'Which flags are likely legitimate?': 'mdf_triage',
  'Which feeds failed overnight?': 'mdf_load',
  'Show lineage for this score': 'mdf_lineage',
};

/** What each golden turn records in the store. */
const BEAT_OF: Record<string, string> = {
  mdf_ring: 'ring',
  mdf_hold: 'held',
  mdf_triage: 'triaged',
  mdf_load: 'loadDiagnosed',
  mdf_rerun: 'loadRerun',
  mdf_lineage: 'lineage',
  mdf_referral: 'referred',
};

const flows: ChatFlowConfig = {
  chatFlows: chatFlows as unknown as ChatFlowConfig['chatFlows'],

  /** One flat namespace: every label routes to its beat from anywhere. */
  chipToFlowKey: withAliases({
    ...CHIP_ROUTES,
    ...EXPLORE_ROUTES,
    ...TYPED_ROUTES,
    ...handoffRoutes([F_CHIPS.toStella]),
  }),

  askTurnSequence: ['mdf_ring', 'mdf_hold', 'mdf_triage', 'mdf_load', 'mdf_rerun', 'mdf_lineage', 'mdf_referral'],
  signalSequence: ['mdf_ring', 'mdf_load', 'mdf_triage'],

  /** Unrecognized text says so instead of landing on the turn she is already on. */
  strictMatch: true,

  /** "Switch to Stella's view" switches persona; it adds no turn. */
  interceptFlow: (flowKey) => interceptHandoff(flowKey),

  onFlowEnter: (flowKey) => {
    noteFlow('fraud', flowKey, foundationOf(chatFlows, flowKey));
    if (BEAT_OF[flowKey]) reach('fraud', BEAT_OF[flowKey]);
  },
};

/** Typed chip labels match with or without punctuation, before the fuzzy rungs (see flowKit). */
flows.matchUtterance = looseMatcher(flows.chipToFlowKey);

/**
 * The highlighted chip per turn — the golden path: brief → ring → hold →
 * triage → load → rerun → lineage → referral → Stella. Side answers highlight
 * the golden chip they offer first, so the presenter picks up where they left.
 */
const goldenPathChip: Record<string, string> = {
  mdf_greeting: F_CHIPS.ring,
  mdf_ring: F_CHIPS.hold,
  mdf_hold: F_CHIPS.triage,
  mdf_triage: F_CHIPS.whyLoad,
  mdf_load: F_CHIPS.rerun,
  mdf_rerun: F_CHIPS.lineage,
  mdf_lineage: F_CHIPS.referral,
  mdf_referral: F_CHIPS.toStella,
  ...Object.fromEntries(
    Object.values(EXPLORE_ROUTES).map((key) => [key, chatFlows[key]?.suggested_chips?.[0] ?? F_CHIPS.ring]),
  ),
  __default__: F_CHIPS.ring,
};

const manifest: PersonaManifest = {
  id: 'md_comptroller_fraud',
  clientId: 'md_comptroller',
  marketId: 'sled',

  identity: {
    name: 'Faye D.',
    initials: 'FD',
    role: 'Director, Fraud Detection and BI',
    greeting: 'Faye',
  },
  capabilities: ['Proactive Intelligence', 'Anomaly Detection', 'Predictive Intelligence', 'Friction Observability', 'Automated Action'],

  flows,
  signals: signalsJson as unknown as Signal[],
  dataSources: dataSourcesJson as unknown as DataSource[],

  layout: 'inline',

  capabilityDiagrams: mdcCapabilityDiagrams('md_comptroller_fraud'),

  pages: { dataSourcesPanel: dataPosturePanel(COMPTROLLER_WAREHOUSE_DATA_POSTURE) },

  features: {
    // Card buttons run their turn's chip through the conversation (warehouse/handoff.js).
    askEvent: ASK_EVENT,
    navSlots: ['ask', 'fraudWorkspace', 'warehouseHealth', 'caseFiles', 'dataFoundation', 'dataSources'],
    wideInlineComponents: true,
    topAlignedInitial: true,
    // Her pages sit beside the conversation; visiting one and coming back
    // lands on the turn she left.
    persistConversation: true,
  },

  /** The bell. Relative times only, all already read. */
  notifications: [
    {
      id: 'mdf-n1',
      unread: false,
      title: 'Death-record match load failed',
      detail: 'The monthly file arrived with a new column order and was rejected. 14 dependent refunds are paused.',
      at: 'Today, 5:40 AM',
      tone: 'warning',
    },
    {
      id: 'mdf-n2',
      unread: false,
      title: 'Queue up 40% on last week',
      detail: '1,240 returns are waiting for review.',
      at: 'Today, 6:00 AM',
      tone: 'info',
    },
  ],

  ui: {
    greetingFlowKey: 'mdf_greeting',
    initialChips: [F_CHIPS.ring, F_CHIPS.whyLoad, F_CHIPS.triage],
    goldenPathChip,
    flowKeyToCapabilityTrigger: capabilityTriggers(chatFlows),
    capabilityCallouts: capabilityCallouts as PersonaManifest['ui']['capabilityCallouts'],
    // Kept for the manifest contract; FayeKpiStrip renders the live values.
    stats: fayeKpis().map((k) => ({
      id: k.id,
      label: k.short,
      value: k.value,
      trend: k.note,
      positive: k.good,
      icon: Users,
      iconTone: 'brand',
      chipText: null,
    })),
    signalToChip: {
      'SIG-MDF-001': F_CHIPS.ring,
      'SIG-MDF-002': F_CHIPS.whyLoad,
      'SIG-MDF-003': F_CHIPS.triage,
    },
    contentMaxWidth: 'max-w-6xl',
    inputPlaceholder: 'Ask about the queue, a cluster, a feed, or where a score comes from…',
    greetingLabel: 'Good morning',
  },

  workspaceFooter: V3Footer,
  signalsComponent: FayeSignalsBar,
  statsComponent: FayeKpiStrip,

  /** The card switchboard, keyed on the message's flowKey. Side answers render no card, except the rules list. */
  answers: (msg) => {
    const key = (msg as { flowKey?: string }).flowKey;
    // Each card sits in its own block in the chat column (the entries' `frame`).
    const one = (node: ContractSpec) => [node];
    switch (key) {
      case 'mdf_greeting':
        return one(spec("md_comptroller.queue_histogram"));
      case 'mdf_ring':
        return one(spec("md_comptroller.ring_graph"));
      case 'mdf_hold':
        return one(spec("md_comptroller.hold_receipt"));
      case 'mdf_triage':
        return one(spec("md_comptroller.triage_lanes"));
      case 'mdf_load':
        return one(spec("md_comptroller.load_monitor"));
      case 'mdf_rerun':
        return one(spec("md_comptroller.rerun_result"));
      case 'mdf_lineage':
        return one(spec("md_comptroller.lineage_view"));
      case 'mdf_x_quality':
        return one(qualityRules());
      case 'mdf_referral':
        return one(spec("md_comptroller.referral_package"));
      default:
        return undefined;
    }
  },
  catalog: [
    bespoke({ type: "md_comptroller.queue_histogram", component: QueueHistogram, frame: true }),
    bespoke({ type: "md_comptroller.ring_graph", component: RingGraph, frame: true }),
    bespoke({ type: "md_comptroller.hold_receipt", component: HoldReceipt, frame: true }),
    bespoke({ type: "md_comptroller.triage_lanes", component: TriageLanes, frame: true }),
    bespoke({ type: "md_comptroller.load_monitor", component: LoadMonitor, frame: true }),
    bespoke({ type: "md_comptroller.rerun_result", component: RerunResult, frame: true }),
    bespoke({ type: "md_comptroller.lineage_view", component: LineageView, frame: true }),
    bespoke({ type: "md_comptroller.referral_package", component: ReferralPackage, frame: true }),
  ],
};

export default manifest;
