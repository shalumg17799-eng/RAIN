/**
 * Persona: Chief Deputy, Revenue Operations (Rhea M.) — Comptroller of Maryland.
 *
 * Act 1 ("One trusted revenue data foundation", spec v4): the executive view
 * across six divisions, with every number showing its source. R1 brief → R2
 * one question across legacy and Tax Connect → R3 can I trust this number →
 * publish the reconciled figure (a confirm dialog first) → R4a spend against
 * budget and possible duplicate payments → R4b readiness of the financial data
 * for the new ERP that replaces FMIS → R5 receivables forecast → hand off to
 * Faye. Eleven side questions from the spec's chip lists answer off the path
 * without changing the demo state. R4a and R4b show the capability only (spec
 * v4 positioning note): no ERP requirement, vendor or migration approach.
 *
 * Representative and illustrative. The persona is modeled on a role, not a
 * person: no real name, and the surname initial avoids the real officeholder's.
 * Every figure comes from `data/md-comptroller/_shared/warehouse.ts`.
 *
 * Conventions shared with Faye and Stella (see ../../flowKit.ts):
 *   • FLOWS are a colocated chatFlows.json imported directly.
 *   • PROGRESS lives in the v3 warehouse store; `onFlowEnter` records it.
 *   • HAND-OFF chips switch persona through `interceptFlow`; they add no turn.
 *   • RESET (the footer) returns all three personas to the morning.
 */

import { ASK_EVENT } from '@/components/tax-agency/warehouse/handoff';
import type { ChatFlowConfig, DataSource, PersonaManifest, Signal } from '@core/types';
import { BadgeDollarSign } from 'lucide-react';
import chatFlowsJson from '@/data/md-comptroller/revops/chatFlows.json';
import signalsJson from '@/data/md-comptroller/revops/signals.json';
import capabilityCallouts from '@/data/md-comptroller/revops/capabilityCallouts.json';
import dataSourcesJson from '@/data/md-comptroller/revops/dataSources.json';
import { R_CHIPS, R_EXPLORE, rheaKpis } from '@/data/md-comptroller/_shared/warehouse';
import { SCENARIO_PCT } from '@/data/md-comptroller/revops/data';
import { getWarehouseState, noteFlow, reach } from '@/components/tax-agency/warehouse/warehouseState';
import { PUBLISH_CONFIRM_EVENT, requestPublish } from '@/components/tax-agency/revenue-operations/publishGate';
import PublishConfirm from '@/components/tax-agency/revenue-operations/PublishConfirm';
import DivisionTiles from '@/components/tax-agency/revenue-operations/DivisionTiles';
import RefundReconciliation from '@/components/tax-agency/revenue-operations/RefundReconciliation';
import PublishReceipt from '@/components/tax-agency/revenue-operations/PublishReceipt';
import ReceivablesForecast from '@/components/tax-agency/revenue-operations/ReceivablesForecast';
import { BriefingPreview, FailedFeed, RefundLineage, RegionTable } from '@/components/tax-agency/revenue-operations/SideCards';
import { RheaKpiStrip, RheaSignalsBar, V3Footer } from '@/components/tax-agency/warehouse/WarehouseChrome';
import { capabilityTriggers, foundationOf, handoffFlow, handoffFlowKey, handoffRoutes, interceptHandoff, looseMatcher, withAliases } from '@/markets/sled/clients/md-comptroller/flowKit';
import { dataPosturePanel } from '@/components/common/bindDataPosture';
import { COMPTROLLER_WAREHOUSE_DATA_POSTURE } from '@/data/md-comptroller/_shared/dataPosture';
import { mdcCapabilityDiagrams } from '@/data/md-comptroller/_shared/diagrams';
import { bespoke, spec } from '@core/catalog/bespoke';
import type { ContractSpec } from '@core/contract/spec';
import SpendAndDuplicates from '@/components/tax-agency/revenue-operations/SpendAndDuplicates';
import ErpReadiness from '@/components/tax-agency/revenue-operations/ErpReadiness';
import { corporateTiming, planVsActual } from '@/markets/sled/clients/md-comptroller/answers';

const chatFlows = {
  ...chatFlowsJson,
  [handoffFlowKey('md_comptroller_fraud')]: handoffFlow('Faye'),
} as Record<string, { capability?: string; suggested_chips?: string[]; foundation?: string[] }>;

/** Typed prompts that reach a boundary rather than a data view. */
const TYPED = {
  taxpayer: "Look up a taxpayer's refund",
  /** Spec v4: R4 is a capability showcase, so choosing the ERP stays out of scope. */
  erpChoice: 'Which ERP vendor should we pick?',
} as const;

/** Golden path and side questions: every label routes to its beat from anywhere. */
const ROUTES: Record<string, string> = {
  [R_CHIPS.collections]: 'mdr_collections',
  [R_CHIPS.whyDifferent]: 'mdr_reconcile',
  [R_CHIPS.publish]: 'mdr_publish',
  [R_CHIPS.spend]: 'mdr_spend',
  [R_CHIPS.readiness]: 'mdr_readiness',
  [R_CHIPS.receivables]: 'mdr_forecast',
  [R_EXPLORE.reconcile]: 'mdr_reconcile',
  [R_EXPLORE.failedOvernight]: 'mdr_failed',
  [R_EXPLORE.corporate]: 'mdr_corporate',
  [R_EXPLORE.region]: 'mdr_region',
  [R_EXPLORE.lineage]: 'mdr_lineage',
  [R_EXPLORE.scenario]: 'mdr_scenario',
  [R_EXPLORE.exportBrief]: 'mdr_export',
  [R_EXPLORE.pairs]: 'mdr_pairs',
  [R_EXPLORE.agenciesAhead]: 'mdr_agencies',
  [R_EXPLORE.vendorIssues]: 'mdr_vendor_issues',
  [R_EXPLORE.owners]: 'mdr_owners',
  [TYPED.taxpayer]: 'mdr_boundary',
  [TYPED.erpChoice]: 'mdr_erp_boundary',
};

/**
 * Publishing changes a figure of record, so a person confirms first (spec §10
 * R3). The chip, the typed request and the card's button all stop here; the
 * dialog's Confirm runs the turn. Once published, asking again just shows it.
 */
function interceptPublish(flowKey: string, proceed: () => void): boolean {
  if (flowKey !== 'mdr_publish' || getWarehouseState().revops.published) return false;
  requestPublish(proceed);
  return true;
}

const flows: ChatFlowConfig = {
  chatFlows: chatFlows as unknown as ChatFlowConfig['chatFlows'],

  /** One flat namespace: every label routes to its beat from anywhere. */
  chipToFlowKey: withAliases({
    ...ROUTES,
    ...handoffRoutes([R_CHIPS.toFaye]),
  }),

  askTurnSequence: ['mdr_collections', 'mdr_reconcile', 'mdr_publish', 'mdr_spend', 'mdr_readiness', 'mdr_forecast'],
  signalSequence: ['mdr_reconcile', 'mdr_failed'],

  /** Unrecognized text says so instead of landing on the turn she is already on. */
  strictMatch: true,

  /** "Switch to Faye's view" switches persona; publishing waits for a confirm. */
  interceptFlow: (flowKey, proceed) => interceptHandoff(flowKey) || interceptPublish(flowKey, proceed),

  /** Asking to publish after it is done shows the receipt, not a second publish. */
  resolveFlowKey: (flowKey) => (flowKey === 'mdr_publish' && getWarehouseState().revops.published ? 'mdr_publish_done' : flowKey),

  onFlowEnter: (flowKey) => {
    noteFlow('revops', flowKey, foundationOf(chatFlows, flowKey));
    switch (flowKey) {
      case 'mdr_collections':
        reach('revops', 'collections');
        break;
      case 'mdr_reconcile':
        reach('revops', 'reconciled');
        break;
      case 'mdr_publish':
        reach('revops', 'published');
        break;
      case 'mdr_spend':
        reach('revops', 'spend');
        break;
      case 'mdr_readiness':
        reach('revops', 'readiness');
        break;
      case 'mdr_forecast':
        reach('revops', 'forecast');
        break;
      default:
        break;
    }
  },
};

/** Typed chip labels match with or without punctuation, before the fuzzy rungs (see flowKit). */
flows.matchUtterance = looseMatcher(flows.chipToFlowKey);

/**
 * The highlighted chip per turn — the golden path: R1 → R2 → R3 → publish →
 * R4a → R4b → R5 → hand off to Faye. Side turns highlight the next beat of the turn that
 * offers them, so a side trip never sends the presenter backwards.
 */
const goldenPathChip: Record<string, string> = {
  mdr_greeting: R_CHIPS.collections,
  mdr_collections: R_CHIPS.whyDifferent,
  mdr_reconcile: R_CHIPS.publish,
  mdr_publish: R_CHIPS.spend,
  mdr_publish_done: R_CHIPS.spend,
  mdr_spend: R_CHIPS.readiness,
  mdr_readiness: R_CHIPS.receivables,
  mdr_forecast: R_CHIPS.toFaye,
  mdr_failed: R_CHIPS.collections,
  mdr_corporate: R_CHIPS.whyDifferent,
  mdr_region: R_CHIPS.whyDifferent,
  mdr_lineage: R_CHIPS.publish,
  mdr_scenario: R_CHIPS.toFaye,
  mdr_export: R_CHIPS.toFaye,
  mdr_pairs: R_CHIPS.readiness,
  mdr_agencies: R_CHIPS.readiness,
  mdr_vendor_issues: R_CHIPS.receivables,
  mdr_owners: R_CHIPS.receivables,
  mdr_boundary: R_CHIPS.collections,
  mdr_erp_boundary: R_CHIPS.readiness,
  __default__: R_CHIPS.collections,
};

const manifest: PersonaManifest = {
  id: 'md_comptroller_revops',
  clientId: 'md_comptroller',
  marketId: 'sled',

  identity: {
    name: 'Rhea M.',
    initials: 'RM',
    role: 'Chief Deputy, Revenue Operations',
    greeting: 'Rhea',
  },
  capabilities: ['Proactive Intelligence', 'Converged Conversation', 'Friction Observability', 'Anomaly Detection', 'Predictive Intelligence'],

  flows,
  signals: signalsJson as unknown as Signal[],
  dataSources: dataSourcesJson as unknown as DataSource[],

  layout: 'inline',

  capabilityDiagrams: mdcCapabilityDiagrams('md_comptroller_revops'),

  pages: { dataSourcesPanel: dataPosturePanel(COMPTROLLER_WAREHOUSE_DATA_POSTURE) },

  features: {
    // Card buttons run their turn's chip through the conversation (warehouse/handoff.js).
    askEvent: ASK_EVENT,
    navSlots: ['ask', 'execView', 'dataFoundation', 'dataSources'],
    wideInlineComponents: true,
    topAlignedInitial: true,
    // The executive view and the architecture page sit beside the
    // conversation; visiting one and coming back lands on the turn she left.
    persistConversation: true,
    // The publish confirm (spec §10 R3) opens on this event.
    overlayOpenEvent: PUBLISH_CONFIRM_EVENT,
  },

  /** The bell. Relative times only, all already read. */
  notifications: [
    {
      id: 'mdr-n1',
      unread: false,
      title: 'Briefing at 10 AM',
      detail: 'Division directors expect one refund figure, fiscal year to date.',
      at: 'Today, 7:00 AM',
      tone: 'info',
    },
    {
      id: 'mdr-n2',
      unread: false,
      title: 'Overnight load failed',
      detail: 'Fraud Detection and BI paused the refunds the missed match would have checked.',
      at: 'Today, 5:40 AM',
      tone: 'warning',
    },
  ],

  ui: {
    greetingFlowKey: 'mdr_greeting',
    initialChips: [R_CHIPS.collections, R_EXPLORE.reconcile, R_EXPLORE.failedOvernight],
    goldenPathChip,
    flowKeyToCapabilityTrigger: capabilityTriggers(chatFlows),
    capabilityCallouts: capabilityCallouts as PersonaManifest['ui']['capabilityCallouts'],
    // Kept for the manifest contract; RheaKpiStrip renders the live values.
    stats: rheaKpis().map((k) => ({
      id: k.id,
      label: k.short,
      value: k.value,
      trend: k.note,
      positive: k.good,
      icon: BadgeDollarSign,
      iconTone: 'brand',
      chipText: null,
    })),
    signalToChip: {
      'SIG-MDR-001': R_CHIPS.whyDifferent,
      'SIG-MDR-002': R_EXPLORE.failedOvernight,
      'SIG-MDR-003': R_CHIPS.toFaye,
    },
    contentMaxWidth: 'max-w-6xl',
    inputPlaceholder: 'Ask about revenue, refunds, spend, receivables, or a figure you need to trust…',
    greetingLabel: 'Good morning',
  },

  workspaceFooter: V3Footer,
  signalsComponent: RheaSignalsBar,
  statsComponent: RheaKpiStrip,

  overlayComponent: PublishConfirm,

  /** The card switchboard, keyed on the message's flowKey. */
  answers: (msg) => {
    const key = (msg as { flowKey?: string }).flowKey;
    // Each card sits in its own block in the chat column (the entries' `frame`).
    const card = (node: ContractSpec) => [node];
    switch (key) {
      case 'mdr_greeting':
        return card(spec("md_comptroller.division_tiles"));
      case 'mdr_collections':
        return card(planVsActual());
      case 'mdr_reconcile':
        return card(spec("md_comptroller.refund_reconciliation"));
      case 'mdr_publish':
      case 'mdr_publish_done':
        return card(spec("md_comptroller.publish_receipt"));
      case 'mdr_spend':
        return card(spec('md_comptroller.spend_and_duplicates'));
      case 'mdr_pairs':
        return card(spec('md_comptroller.spend_and_duplicates', { view: 'pairs' }));
      case 'mdr_agencies':
        return card(spec('md_comptroller.spend_and_duplicates', { view: 'agencies' }));
      case 'mdr_readiness':
        return card(spec('md_comptroller.erp_readiness'));
      case 'mdr_vendor_issues':
        return card(spec('md_comptroller.erp_readiness', { view: 'vendors' }));
      case 'mdr_owners':
        return card(spec('md_comptroller.erp_readiness', { view: 'owners' }));
      case 'mdr_forecast':
        return card(spec("md_comptroller.receivables_forecast"));
      case 'mdr_scenario':
        return card(spec("md_comptroller.receivables_forecast", { initialPct: SCENARIO_PCT }));
      case 'mdr_failed':
        return card(spec("md_comptroller.failed_feed"));
      case 'mdr_corporate':
        return card(corporateTiming());
      case 'mdr_region':
        return card(spec("md_comptroller.region_table"));
      case 'mdr_lineage':
        return card(spec("md_comptroller.refund_lineage"));
      case 'mdr_export':
        return card(spec("md_comptroller.briefing_preview"));
      default:
        return undefined;
    }
  },
  catalog: [
    bespoke({ type: "md_comptroller.division_tiles", component: DivisionTiles, frame: true }),
    bespoke({ type: "md_comptroller.refund_reconciliation", component: RefundReconciliation, frame: true }),
    bespoke({ type: "md_comptroller.publish_receipt", component: PublishReceipt, frame: true }),
    bespoke({ type: "md_comptroller.receivables_forecast", component: ReceivablesForecast, frame: true }),
    bespoke({ type: "md_comptroller.failed_feed", component: FailedFeed, frame: true }),
    bespoke({ type: "md_comptroller.region_table", component: RegionTable, frame: true }),
    bespoke({ type: "md_comptroller.refund_lineage", component: RefundLineage, frame: true }),
    bespoke({ type: "md_comptroller.briefing_preview", component: BriefingPreview, frame: true }),
    bespoke({
      type: 'md_comptroller.spend_and_duplicates',
      component: SpendAndDuplicates,
      frame: true,
    }),
    bespoke({
      type: 'md_comptroller.erp_readiness',
      component: ErpReadiness,
      frame: true,
    }),
  ],
};

export default manifest;
