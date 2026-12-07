/**
 * Persona: President & CEO (Timothy L. Anderson) — USSFCU-only. Pure executive
 * altitude: state-of-the-business roll-up with a first-class Data Trust Strip and
 * a full-screen Presentation Mode.
 *
 * Exercises the most PersonaWorkspace slots: `signalsComponent` (CeoHomeSignals),
 * `initialExtras` (DataTrustStrip), `overlayComponent` (Presentation Mode) opened
 * via a window event, `statsComponent` (KPI carousel), and top-aligned initial.
 */

import type { PersonaManifest } from '@core/types';

import ussfcuCeoFlows from '@/data/ussfcu/flows/ussfcu_ceo';
import signals from '@/data/ussfcu/ceo/signals.json';
import dataSources from '@/data/ussfcu/ceo/dataSources.json';
import capabilityCallouts from '@/data/ussfcu/ceo/capabilityCallouts.json';

import KpiCarousel from '@/components/kpi/KpiCarousel';
import CeoHomeSignals from '@/components/leadership/liquidity-watch/LiquidityHomeSignals';
import BoardTrustStrip from '@/components/leadership/liquidity-watch/BoardTrustStrip';
import LiquidityReconciliation from '@/components/leadership/liquidity-watch/LiquidityReconciliation';
import LiquidityProjectionChart from '@/components/leadership/liquidity-watch/LiquidityProjectionChart';
import BoardBriefingPreview from '@/components/leadership/liquidity-watch/LiquidityBoardBriefingPreview';
import NetIncomeTrace from '@/components/leadership/liquidity-watch/NetIncomeTrace';
import PresentationMode from '@/components/decks/liquidity-board-deck/LiquidityDeckPresentationMode';
import { EVENTS } from '@core/contract/events';
import BusinessPerformanceView from '@/components/leadership/liquidity-watch/performance/LiquidityPerformanceView';
import PrioritySignalsView from '@/components/leadership/liquidity-watch/LiquidityPrioritySignalsView';
import liquidityProjectionChartProj from '@/data/ussfcu/ceo/projection.json';
import liquidityReconciliationConv from '@/data/ussfcu/ceo/convergence.json';
import ceoLineage from '@/data/ussfcu/ceo/lineage.json';
import ceoTrust from '@/data/ussfcu/ceo/trustStrip.json';
import ceoPresentation from '@/data/ussfcu/ceo/presentation.json';
import ceoNarration from '@/data/ussfcu/ceo/presentationNarration.json';
import businessPerformanceViewPerf from '@/data/ussfcu/ceo/performance.json';
import { bespoke, spec } from '@core/catalog/bespoke';
import { businessHealthCard } from './cards';
import { normalizeSignal } from '@core/contract/signal';
import { guidedDemo } from '@/data/ussfcu/ceo/guidedDemo';

const flows = (ussfcuCeoFlows as unknown as PersonaManifest['flows']);

const manifest: PersonaManifest = {
  id: 'ussfcu_ceo',
  clientId: 'ussfcu',
  marketId: 'financial-services',

  identity: { name: 'Timothy L. Anderson', initials: 'TA', role: 'President & Chief Executive Officer', greeting: 'Tim' },
  guidedDemo,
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

  pages: { journey: ((props) => <BusinessPerformanceView {...props} perf={businessPerformanceViewPerf} />), risk: ((props) => <PrioritySignalsView {...props} signals={signals} trust={ceoTrust} lineage={ceoLineage} pres={ceoPresentation} narration={ceoNarration} />) },
  statsComponent: KpiCarousel as unknown as PersonaManifest['statsComponent'],
  signalsComponent: CeoHomeSignals as unknown as PersonaManifest['signalsComponent'],
  // Drawn with no props by PersonaWorkspace, so no `onTrace`: the strip opens its own trace modal.
  initialExtras: () => <BoardTrustStrip trust={ceoTrust} lineage={ceoLineage} onTrace={undefined} />,
  overlayComponent: (props) => <PresentationMode {...props} pres={ceoPresentation} lineage={ceoLineage} narration={ceoNarration} trust={ceoTrust} />,
  features: {
    topAlignedInitial: true,
    overlayOpenEvent: EVENTS.ussfcuCeoOpenPresentation,
  },
  // Pure executive altitude — reframe the nav pages.
  navLabels: { journey: 'Business Performance', risk: 'Priority Signals' },

  ui: {
    greetingFlowKey: 'ussfcu_ceo_greeting',
    initialChips: [
      'Where does the business stand this morning?',
      'Walk me through the liquidity signal',
      'Can I trust these numbers?',
      'What happens if this continues?',
      'Show me membership and growth',
      'Trace net income back to source',
      'Draft the board briefing',
      'Open the full briefing',
    ],
    // The Oral Demo Talk Track v3 click sequence (Tim Anderson, Act 1), the
    // source of truth: liquidity → projection → trust → board briefing → open.
    goldenPathChip: {
      ussfcu_ceo_greeting: 'Walk me through the liquidity signal',
      ussfcu_ceo_turn_liquidity: 'What happens if this continues?',
      ussfcu_ceo_turn_projection: 'Can I trust these numbers?',
      ussfcu_ceo_turn_trust: 'Draft the board briefing',
      ussfcu_ceo_trace_net_income: 'Draft the board briefing',
      ussfcu_ceo_turn_membership: 'Draft the board briefing',
      ussfcu_ceo_turn_board_briefing: 'Open the full briefing',
    },
    flowKeyToCapabilityTrigger: {
      ussfcu_ceo_greeting: 'home_load',
      ussfcu_ceo_signal_1_liquidity: 'home_load',
      ussfcu_ceo_signal_2_membership: 'home_load',
      ussfcu_ceo_signal_3_trust: 'home_load',
      ussfcu_ceo_where_stands: 'home_load',
      ussfcu_ceo_turn_liquidity: 'ask_turn_1',
      ussfcu_ceo_turn_membership: 'ask_turn_1',
      ussfcu_ceo_turn_projection: 'ask_turn_2',
      ussfcu_ceo_turn_trust: 'ask_turn_3',
      ussfcu_ceo_trace_net_income: 'ask_turn_4',
      ussfcu_ceo_turn_board_briefing: 'ask_turn_5',
    },
    stats: [
      { id: 'assets', label: 'Total Assets', value: '$1.53B', trend: '+4.1% YoY', positive: true, icon: 'dollar-sign', iconTone: 'info', chipText: 'Where does the business stand this morning?' },
      { id: 'members', label: 'Members', value: '52,488', trend: '+3.1% YTD', positive: true, icon: 'users', iconTone: 'category2', chipText: 'Show me membership and growth' },
      { id: 'net_worth', label: 'Net Worth Ratio', value: '7.50%', trend: 'Well capitalized', positive: true, icon: 'shield-alert', iconTone: 'info', chipText: null },
      { id: 'loan_to_share', label: 'Loan-to-Share Ratio', value: '84%', trend: '+3 pts · 5-yr high', positive: false, icon: 'scale', iconTone: 'warning', chipText: 'Walk me through the liquidity signal' },
      { id: 'net_income', label: 'Net Income, YTD', value: '$9.4M', trend: '+6.8% vs plan', positive: true, icon: 'trending-up', iconTone: 'good', chipText: null },
      { id: 'nps', label: 'Member NPS', value: '71', trend: 'Voice of Member', positive: true, icon: 'star', iconTone: 'category1', chipText: null },
      { id: 'data_trust', label: 'Data Trust Score', value: '98%', trend: 'Validated 6:00 AM ET', positive: true, icon: 'check-circle', iconTone: 'good', chipText: 'Can I trust these numbers?' },
      { id: 'sources', label: 'Data Sources Connected', value: '6', trend: '1 in migration', positive: true, icon: 'database', iconTone: 'neutral', chipText: null },
    ],
    signalToChip: {
      'SIG-USSFCU-CEO-001': 'Walk me through the liquidity signal',
      'SIG-USSFCU-CEO-002': 'Show me membership and growth',
      'SIG-USSFCU-CEO-003': 'Can I trust these numbers?',
    },
    capabilityCallouts: capabilityCallouts as PersonaManifest['ui']['capabilityCallouts'],
  },

  answers: (msg, sigs) => {
    const out = [];
    const k = msg.flowKey;
    const pushSignal = (id: string, _key: string) => {
      const s = sigs.find((x) => x.id === id);
      if (s) out.push(spec("signal_card", { signal: normalizeSignal(s) }));
    };

    if (k === 'ussfcu_ceo_signal_1_liquidity') { pushSignal('SIG-USSFCU-CEO-001', 'ceosig1'); out.push(spec("ussfcu.liquidity_reconciliation", { conv: liquidityReconciliationConv, lineage: ceoLineage })); }
    if (k === 'ussfcu_ceo_signal_2_membership') { pushSignal('SIG-USSFCU-CEO-002', 'ceosig2'); out.push(businessHealthCard); }
    // Legacy JSX components take extra callbacks; the old screen passed none
    // (undefined → no-op). No-op handlers keep identical behavior + satisfy TS.
    if (k === 'ussfcu_ceo_signal_3_trust') { pushSignal('SIG-USSFCU-CEO-003', 'ceosig3'); out.push(spec("ussfcu.board_trust_strip", { trust: ceoTrust, lineage: ceoLineage, compact: true })); }
    if (k === 'ussfcu_ceo_turn_liquidity') out.push(spec("ussfcu.liquidity_reconciliation", { conv: liquidityReconciliationConv, lineage: ceoLineage }));
    if (k === 'ussfcu_ceo_turn_projection' || k === 'ussfcu_ceo_national_opportunity') out.push(spec("ussfcu.liquidity_projection_chart", { proj: liquidityProjectionChartProj }));
    if (k === 'ussfcu_ceo_turn_trust') out.push(spec("ussfcu.board_trust_strip", { trust: ceoTrust, lineage: ceoLineage, expanded: true }));
    if (k === 'ussfcu_ceo_trace_net_income') out.push(spec("ussfcu.net_income_trace", { lineage: ceoLineage }));
    if (k === 'ussfcu_ceo_turn_membership') out.push(businessHealthCard);
    if (k === 'ussfcu_ceo_turn_board_briefing' || k === 'ussfcu_ceo_turn_full_briefing' || k === 'ussfcu_ceo_export_document' || k === 'ussfcu_ceo_add_recommendation') {
      // No handler on purpose: without one the button dispatches
      // `features.overlayOpenEvent`, which PersonaWorkspace listens for. A no-op
      // here made the in-chat "View Full Briefing" dead.
      out.push(spec("ussfcu.board_briefing_preview"));
    }

    return out.length ? out : undefined;
  },
  catalog: [
    bespoke({ type: "ussfcu.liquidity_reconciliation", component: LiquidityReconciliation }),
    bespoke({ type: "ussfcu.board_trust_strip", component: BoardTrustStrip, adapt: (p) => ({ ...p, onTrace: () => {} }) }),
    bespoke({ type: "ussfcu.liquidity_projection_chart", component: LiquidityProjectionChart }),
    bespoke({ type: "ussfcu.net_income_trace", component: NetIncomeTrace }),
    bespoke({ type: "ussfcu.board_briefing_preview", component: BoardBriefingPreview }),
  ],
};

export default manifest;
