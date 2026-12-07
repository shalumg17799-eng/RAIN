/**
 * Persona: President & CEO (Girado Smith, CPA) — ESFCU's only persona.
 *
 * Executive altitude, built around one hero issue: loan demand outpacing member
 * deposit growth, with the Howard University merger and the education sector's
 * deposit seasonality fragmenting the funding picture across systems.
 *
 * Modelled on the USSFCU CEO manifest — same PersonaWorkspace slots
 * (`signalsComponent`, `initialExtras`, `overlayComponent`, `statsComponent`,
 * top-aligned initial) — with ESFCU's own components and content. Nothing under
 * USSFCU's components is touched.
 */

import type { ComponentProps } from 'react';
import type { PersonaManifest } from '@core/types';

import esfcuCeoFlows from '@/data/esfcu/flows/esfcu_ceo';
import signals from '@/data/esfcu/ceo/signals.json';
import { withComponents, signalCardSpec } from '@core/contract/recorded';
import dataSources from '@/data/esfcu/ceo/dataSources.json';
import capabilityCallouts from '@/data/esfcu/ceo/capabilityCallouts.json';

import ProvenanceKpiCarousel from '@/components/leadership/briefing-shared/ProvenanceKpiCarousel';
import CeoHomeSignals from '@/components/leadership/merger-integration/MergerHomeSignals';
import CeoDataTrustStrip from '@/components/leadership/merger-integration/CeoDataTrustStrip';
import LoansVsSharesChart from '@/components/leadership/merger-integration/LoansVsSharesChart';
import LiquidityForecastChart from '@/components/leadership/merger-integration/LiquidityForecastChart';
import MergerReconciliationPanel from '@/components/leadership/merger-integration/MergerReconciliationPanel';
import AnomalyList from '@/components/leadership/merger-integration/AnomalyList';
import DepositLineageTrace from '@/components/leadership/merger-integration/DepositLineageTrace';
import BoardBriefingPreview from '@/components/leadership/merger-integration/MergerBoardBriefingPreview';
import LaunchPresentation from '@/components/leadership/merger-integration/LaunchPresentation';
import PresentationMode from '@/components/decks/merger-board-deck/MergerDeckPresentationMode';
import { EVENTS } from '@core/contract/events';
import EsfcuBusinessPerformanceView from '@/components/leadership/merger-integration/performance/MergerPerformanceView';
import EsfcuPrioritySignalsView from '@/components/leadership/merger-integration/MergerPrioritySignalsView';
import { dataPosturePanel } from '@/components/common/bindDataPosture';
import { ESFCU_CEO_DATA_POSTURE } from '@/data/esfcu/_shared/dataPosture';
import anomalyListAnomalies from '@/data/esfcu/ceo/anomalies.json';
import boardBriefingPreviewBrief from '@/data/esfcu/ceo/boardBriefing.json';
import ceoLineage from '@/data/esfcu/ceo/lineage.json';
import loansVsSharesChartData from '@/data/esfcu/ceo/loansVsShares.json';
import membershipPanelBh from '@/data/esfcu/ceo/businessHealth.json';
import businessPerformanceViewPerf from '@/data/esfcu/ceo/performance.json';
import ceoKpis from '@/data/esfcu/ceo/kpis.json';
import ceoTrust from '@/data/esfcu/ceo/trustStrip.json';
import ceoProjection from '@/data/esfcu/ceo/projection.json';
import ceoReconciliation from '@/data/esfcu/ceo/reconciliation.json';
import ceoPresentation from '@/data/esfcu/ceo/presentation.json';
import ceoNarration from '@/data/esfcu/ceo/presentationNarration.json';
import ceoChatBank from '@/data/esfcu/ceo/presentationChat.json';
import { bespoke, spec } from '@core/catalog/bespoke';
import { membershipCard } from '@/markets/financial-services/clients/esfcu/exhibitCards';

const baseFlows = (esfcuCeoFlows as unknown as PersonaManifest['flows']);
const signalList = signals as Array<Record<string, unknown>>;

// The contract pilot: the three signal turns' cards are declared as data, in
// the shape `POST /ask` returns, and drawn by the catalog renderer. The
// switchboard below keeps only the bespoke (tier 4) visuals.
const flows = withComponents(baseFlows, {
  esfcu_ceo_signal_1_liquidity: [signalCardSpec(signalList, 'SIG-ESFCU-CEO-001', { showAction: true })],
  esfcu_ceo_signal_2_reconciliation: [signalCardSpec(signalList, 'SIG-ESFCU-CEO-002', { showAction: true })],
  esfcu_ceo_signal_3_seasonality: [signalCardSpec(signalList, 'SIG-ESFCU-CEO-003', { showAction: true })],
});

// The board deck's data, shared by the deck overlay and the Priority Signals
// page that also opens it.
const ceoDeck = { pres: ceoPresentation, narrationData: ceoNarration, chatBank: ceoChatBank, lineage: ceoLineage, trust: ceoTrust };

const manifest: PersonaManifest = {
  id: 'esfcu_ceo',
  clientId: 'esfcu',
  marketId: 'financial-services',

  identity: { name: 'Girado Smith', initials: 'GS', role: 'President & Chief Executive Officer', greeting: 'Girado' },
  capabilities: [
    'Proactive Intelligence',
    'Converged Conversation',
    'Friction Observability',
    'Predictive Intelligence',
    'Anomaly Detection',
    'Automated Action',
  ],

  flows,
  signals: signals as PersonaManifest['signals'],
  dataSources: dataSources as PersonaManifest['dataSources'],

  layout: 'inline',

  pages: { dataSourcesPanel: dataPosturePanel(ESFCU_CEO_DATA_POSTURE), journey: ((props) => <EsfcuBusinessPerformanceView {...props} perf={businessPerformanceViewPerf} />), risk: ((props) => <EsfcuPrioritySignalsView {...props} signals={signals} trust={ceoTrust} lineage={ceoLineage} deck={ceoDeck} netWorthRatioPct={membershipPanelBh.capital.net_worth_ratio_pct} />) },
  statsComponent: ((props: ComponentProps<typeof ProvenanceKpiCarousel>) => <ProvenanceKpiCarousel {...props} meta={ceoKpis.kpis} />) as unknown as PersonaManifest['statsComponent'],
  signalsComponent: CeoHomeSignals as unknown as PersonaManifest['signalsComponent'],
  initialExtras: () => <CeoDataTrustStrip trust={ceoTrust} lineage={ceoLineage} />,
  overlayComponent: (props) => <PresentationMode {...props} {...ceoDeck} />,
  features: {
    topAlignedInitial: true,
    overlayOpenEvent: EVENTS.esfcuCeoOpenPresentation,
    // The reconciliation panel, the two exhibit charts and the deck preview all
    // want more measure than a chat bubble allows.
    wideInlineComponents: true,
    // Explicit rather than inherited. ESFCU now has two personas whose navs
    // diverge, and the fallback path builds its list from the *client's*
    // navLabels — which are the CEO's. Left implicit, adding a client-level
    // label for the CRO would silently appear in the CEO's sidebar too.
    navSlots: ['ask', 'journey', 'risk', 'dataSources'],
  },
  // Executive altitude — the two detail pages are the business roll-up and the
  // state-of-the-business signal set. Duplicated on the client manifest and in
  // TopHeader's personaNavLabels; all three must agree.
  navLabels: { journey: 'Business Performance', risk: 'Priority Signals' },

  ui: {
    greetingFlowKey: 'esfcu_ceo_greeting',
    // Spec §11, verbatim.
    initialChips: [
      'Where does the business stand this morning?',
      'Walk me through the liquidity signal',
      'Can I trust these numbers after the Howard University merger?',
      'What happens to liquidity if loan demand keeps outpacing deposits?',
      'Show me membership and growth',
      'Trace the deposit figure back to source',
      'Draft the board briefing',
      'Open the full briefing',
    ],
    // The golden path walks spec §10's seven turns in order. Each value must be
    // among that turn's suggested_chips — manifests.test.ts asserts it.
    goldenPathChip: {
      esfcu_ceo_greeting: 'Walk me through the liquidity signal',
      esfcu_ceo_where_stands: 'Walk me through the liquidity signal',
      esfcu_ceo_turn_liquidity: 'Can I trust these numbers?',
      esfcu_ceo_turn_trust: 'What happens to liquidity if this continues?',
      esfcu_ceo_trace_deposit: 'What happens to liquidity if this continues?',
      esfcu_ceo_reconcile_division: 'Is anything out of policy?',
      esfcu_ceo_turn_projection: 'Is anything out of policy?',
      esfcu_ceo_show_options: 'Draft the board briefing',
      esfcu_ceo_turn_anomalies: 'Draft the board briefing',
      esfcu_ceo_turn_membership: 'Draft the board briefing',
      esfcu_ceo_turn_board_briefing: 'Open the full briefing',
    },
    flowKeyToCapabilityTrigger: {
      esfcu_ceo_greeting: 'home_load',
      esfcu_ceo_signal_1_liquidity: 'home_load',
      esfcu_ceo_signal_2_reconciliation: 'home_load',
      esfcu_ceo_signal_3_seasonality: 'home_load',
      esfcu_ceo_where_stands: 'home_load',
      esfcu_ceo_turn_liquidity: 'ask_turn_1',
      esfcu_ceo_turn_membership: 'ask_turn_1',
      esfcu_ceo_turn_trust: 'ask_turn_2',
      esfcu_ceo_trace_deposit: 'ask_turn_2',
      esfcu_ceo_reconcile_division: 'ask_turn_2',
      esfcu_ceo_turn_projection: 'ask_turn_3',
      esfcu_ceo_show_options: 'ask_turn_3',
      esfcu_ceo_turn_anomalies: 'ask_turn_4',
      esfcu_ceo_turn_board_briefing: 'ask_turn_5',
      esfcu_ceo_adjust_action: 'ask_turn_5',
      esfcu_ceo_assign_owners: 'ask_turn_5',
      esfcu_ceo_turn_full_briefing: 'ask_turn_5',
    },
    // Spec §7. The real/illustrative marker and each KPI's source and
    // calculation live in data/esfcu/ceo/kpis.json, keyed by these ids.
    stats: [
      { id: 'assets', label: 'Total Assets', value: '≈$1.36B', trend: 'Real · NCUA Dec 2025', positive: true, icon: 'dollar-sign', iconTone: 'info', chipText: 'Where does the business stand this morning?' },
      { id: 'members', label: 'Members', value: '≈84,000', trend: 'Real · NCUA Dec 2025', positive: true, icon: 'users', iconTone: 'category2', chipText: 'Show me membership and growth' },
      { id: 'net_worth', label: 'Net Worth Ratio', value: '9.62%', trend: 'Well capitalized', positive: true, icon: 'shield-check', iconTone: 'good', chipText: null },
      { id: 'loan_to_share', label: 'Loan-to-Share Ratio', value: '89.7%', trend: '+5.3 pts · rising', positive: false, icon: 'scale', iconTone: 'warning', chipText: 'Walk me through the liquidity signal' },
      { id: 'share_growth', label: 'Deposit Growth, YoY', value: '+3.1%', trend: 'Slowing', positive: false, icon: 'piggy-bank', iconTone: 'info', chipText: null },
      { id: 'loan_growth', label: 'Loan Growth, YoY', value: '+6.4%', trend: 'Outpacing shares', positive: false, icon: 'trending-up', iconTone: 'warning', chipText: 'What happens to liquidity if loan demand keeps outpacing deposits?' },
      { id: 'on_hand_liquidity', label: 'On-Hand Liquidity', value: '11.2%', trend: 'Drifting toward floor', positive: false, icon: 'droplets', iconTone: 'category2', chipText: null },
      { id: 'data_trust', label: 'Data Confidence', value: '92%', trend: 'HU division pending', positive: false, icon: 'database', iconTone: 'neutral', chipText: 'Can I trust these numbers after the Howard University merger?' },
    ],
    signalToChip: {
      'SIG-ESFCU-CEO-001': 'Walk me through the liquidity signal',
      'SIG-ESFCU-CEO-002': 'Can I trust these numbers after the Howard University merger?',
      'SIG-ESFCU-CEO-003': 'What happens to liquidity if loan demand keeps outpacing deposits?',
      'SIG-ESFCU-CEO-004': 'Show me membership and growth',
      'SIG-ESFCU-CEO-005': 'Where does the business stand this morning?',
    },
    capabilityCallouts: capabilityCallouts as PersonaManifest['ui']['capabilityCallouts'],
  },

  // Spec §13's response-appropriate rendering table: each answer generates the
  // visualization that fits it, not one fixed layout.
  answers: (msg) => {
    const out = [];
    const k = msg.flowKey;

    if (k === 'esfcu_ceo_signal_1_liquidity') out.push(spec("esfcu.loans_vs_shares_chart", { data: loansVsSharesChartData }));
    if (k === 'esfcu_ceo_signal_2_reconciliation') out.push(spec("esfcu.merger_reconciliation_panel", { recon: ceoReconciliation, lineage: ceoLineage }));
    if (k === 'esfcu_ceo_signal_3_seasonality') out.push(spec("esfcu.liquidity_forecast_chart", { proj: ceoProjection }));

    // Step 1 — situational briefing card plus the trust strip. No chart yet.
    if (k === 'esfcu_ceo_where_stands') out.push(spec("esfcu.ceo_data_trust_strip", { trust: ceoTrust, lineage: ceoLineage, compact: true }));
    // Step 2 — dual-line loans versus shares with the ratio overlay.
    if (k === 'esfcu_ceo_turn_liquidity') out.push(spec("esfcu.loans_vs_shares_chart", { data: loansVsSharesChartData }));
    // Step 3 — the reconciliation panel, plus the trust strip flipping to pending.
    if (k === 'esfcu_ceo_turn_trust') {
      out.push(spec("esfcu.merger_reconciliation_panel", { recon: ceoReconciliation, lineage: ceoLineage }));
      // `highlight` is the spec's "trust strip updates" beat for this turn.
      out.push(spec("esfcu.ceo_data_trust_strip", { trust: ceoTrust, lineage: ceoLineage, expanded: true, highlight: true }));
    }
    if (k === 'esfcu_ceo_reconcile_division') out.push(spec("esfcu.merger_reconciliation_panel", { recon: ceoReconciliation, lineage: ceoLineage }));
    if (k === 'esfcu_ceo_trace_deposit') out.push(spec("esfcu.deposit_lineage_trace", { lineage: ceoLineage }));
    // Step 4 — forecast, baseline vs with-campaign, seasonality band, ceiling.
    if (k === 'esfcu_ceo_turn_projection' || k === 'esfcu_ceo_show_options') out.push(spec("esfcu.liquidity_forecast_chart", { proj: ceoProjection }));
    // Step 5 — anomaly list with evidence links and a trend-breaking sparkline.
    if (k === 'esfcu_ceo_turn_anomalies') out.push(spec("esfcu.anomaly_list", { anomalies: anomalyListAnomalies, lineage: ceoLineage }));
    if (k === 'esfcu_ceo_turn_membership') out.push(membershipCard(membershipPanelBh));
    // Step 6/7 — the drafted briefing with owners, timeframes and the deck.
    // Step 7's visualization IS the deck, per spec — it launches rather than
    // offering a button that launches.
    if (k === 'esfcu_ceo_turn_full_briefing') out.push(spec("esfcu.launch_presentation"));
    if (
      k === 'esfcu_ceo_turn_board_briefing'
      || k === 'esfcu_ceo_adjust_action'
      || k === 'esfcu_ceo_assign_owners'
    ) {
      // No onViewFullBriefing prop on purpose: without one the component falls
      // back to dispatching `esfcu-ceo:open-presentation`, which PersonaWorkspace
      // already listens for. Passing a no-op here would make the button dead.
      out.push(spec("esfcu.board_briefing_preview", { brief: boardBriefingPreviewBrief }));
    }

    return out.length ? out : undefined;
  },
  catalog: [
    bespoke({ type: "esfcu.loans_vs_shares_chart", component: LoansVsSharesChart }),
    bespoke({ type: "esfcu.merger_reconciliation_panel", component: MergerReconciliationPanel }),
    bespoke({ type: "esfcu.liquidity_forecast_chart", component: LiquidityForecastChart }),
    bespoke({ type: "esfcu.ceo_data_trust_strip", component: CeoDataTrustStrip, adapt: (p) => ({ ...p, onTrace: () => {} }) }),
    bespoke({ type: "esfcu.deposit_lineage_trace", component: DepositLineageTrace }),
    bespoke({ type: "esfcu.anomaly_list", component: AnomalyList }),
    bespoke({ type: "esfcu.launch_presentation", component: LaunchPresentation }),
    bespoke({ type: "esfcu.board_briefing_preview", component: BoardBriefingPreview }),
  ],
};

export default manifest;
