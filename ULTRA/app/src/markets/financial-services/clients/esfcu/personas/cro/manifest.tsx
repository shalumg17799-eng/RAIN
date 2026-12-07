/**
 * Persona: Chief Risk Officer (Renata Alvarez) — ESFCU's second persona.
 *
 * Owns fraud, BSA/AML and enterprise risk, and reports to Girado Smith and the
 * board's supervisory committee. Together the two ESFCU personas are the
 * two-persona pilot story spec §16 says wins the funded PoC.
 *
 * IMPORTANT: unlike Girado Smith, who is ESFCU's real, named CEO, Renata is a
 * REPRESENTATIVE persona — ESFCU's actual risk leader is not public (spec §3,
 * §17). Nothing in this build attributes a quote or a decision to a real named
 * risk officer, and the Data Sources posture panel says so on screen.
 *
 * Hero issue: scam and impersonation losses rising across channels while the
 * fraud signals sit in silos — card, ACH, digital, core, and the un-scored
 * Howard University book — so real fraud is caught late and a lean team burns
 * hours on false positives.
 *
 * The shared ESFCU shell (KPI carousel, hero signals, trust strip, lineage
 * trace, exhibit chrome) is the CEO's, parameterised rather than forked; only
 * the fraud surfaces under components/fraud/member-fraud-risk/ are new.
 */

import type { ComponentProps } from 'react';
import type { PersonaManifest } from '@core/types';

import esfcuCroFlows from '@/data/esfcu/flows/esfcu_cro';
import signals from '@/data/esfcu/cro/signals.json';
import dataSources from '@/data/esfcu/cro/dataSources.json';
import capabilityCallouts from '@/data/esfcu/cro/capabilityCallouts.json';

import ProvenanceKpiCarousel from '@/components/leadership/briefing-shared/ProvenanceKpiCarousel';
import CroHomeSignals from '@/components/fraud/member-fraud-risk/CroHomeSignals';
import CroDataTrustStrip from '@/components/fraud/member-fraud-risk/CroDataTrustStrip';
import ScamTrendChart from '@/components/fraud/member-fraud-risk/ScamTrendChart';
import FraudLinkGraph from '@/components/fraud/member-fraud-risk/FraudLinkGraph';
import FraudReconciliationPanel from '@/components/fraud/member-fraud-risk/FraudReconciliationPanel';
import ExposureForecastChart from '@/components/fraud/member-fraud-risk/ExposureForecastChart';
import AlertQueue from '@/components/fraud/member-fraud-risk/AlertQueue';
import ResponseOptionsPanel from '@/components/fraud/member-fraud-risk/ResponseOptionsPanel';
import NextStepsPanel from '@/components/fraud/member-fraud-risk/NextStepsPanel';
import LaunchRiskBriefing from '@/components/fraud/member-fraud-risk/LaunchRiskBriefing';
import CroPresentationMode from '@/components/decks/fraud-risk-deck/FraudDeckPresentationMode';
import { EVENTS } from '@core/contract/events';
import EsfcuRiskSignalsView from '@/components/fraud/member-fraud-risk/RiskSignalsView';
import { dataPosturePanel } from '@/components/common/bindDataPosture';
import { ESFCU_CRO_DATA_POSTURE } from '@/data/esfcu/_shared/dataPosture';
import exposureForecastChartForecast from '@/data/esfcu/cro/forecast.json';
import croResponse from '@/data/esfcu/cro/response.json';
import croScamTrend from '@/data/esfcu/cro/scamTrend.json';
import croKpis from '@/data/esfcu/cro/kpis.json';
import croTrust from '@/data/esfcu/cro/trustStrip.json';
import croLineage from '@/data/esfcu/cro/lineage.json';
import croCoverage from '@/data/esfcu/cro/coverage.json';
import croAlertQueue from '@/data/esfcu/cro/alertQueue.json';
import croLinkGraph from '@/data/esfcu/cro/linkGraph.json';
import croPresentation from '@/data/esfcu/cro/presentation.json';
import croNarration from '@/data/esfcu/cro/presentationNarration.json';
import croChatBank from '@/data/esfcu/cro/presentationChat.json';
import { bespoke, spec } from '@core/catalog/bespoke';
import { normalizeSignal } from '@core/contract/signal';

const flows = (esfcuCroFlows as unknown as PersonaManifest['flows']);

// The risk deck's data, shared by the deck overlay and the Risk Signals page
// that also opens it.
const croDeck = { pres: croPresentation, narrationData: croNarration, chatBank: croChatBank, lineage: croLineage, trust: croTrust };

const manifest: PersonaManifest = {
  id: 'esfcu_cro',
  clientId: 'esfcu',
  marketId: 'financial-services',

  identity: { name: 'Renata Alvarez', initials: 'RA', role: 'Chief Risk Officer', greeting: 'Renata' },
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

  pages: { dataSourcesPanel: dataPosturePanel(ESFCU_CRO_DATA_POSTURE), risk: ((props) => <EsfcuRiskSignalsView {...props} signals={signals} trust={croTrust} lineage={croLineage} response={croResponse} deck={croDeck} />) },
  statsComponent: ((props: ComponentProps<typeof ProvenanceKpiCarousel>) => <ProvenanceKpiCarousel {...props} meta={croKpis.kpis} />) as unknown as PersonaManifest['statsComponent'],
  signalsComponent: CroHomeSignals as unknown as PersonaManifest['signalsComponent'],
  initialExtras: () => <CroDataTrustStrip trust={croTrust} lineage={croLineage} />,
  overlayComponent: (props) => <CroPresentationMode {...props} {...croDeck} />,
  features: {
    topAlignedInitial: true,
    overlayOpenEvent: EVENTS.esfcuCroOpenPresentation,
    // The link graph, the alert queue and the reconciliation panel all want more
    // measure than a chat bubble allows.
    wideInlineComponents: true,
    // Spec §12's routes, plus Risk Signals so all five §6 signal cards are
    // reachable. Explicit rather than inherited: the CEO's default set includes
    // Business Performance, which is not this persona's page.
    navSlots: ['ask', 'fraudOperations', 'risk', 'dataSources'],
  },
  // Overrides the client-level labels, which are the CEO's. Duplicated in
  // TopHeader's personaNavLabels — both must agree.
  navLabels: { fraudOperations: 'Fraud Operations', risk: 'Risk Signals' },

  ui: {
    greetingFlowKey: 'esfcu_cro_greeting',
    // Spec §11, verbatim.
    initialChips: [
      'Where does our fraud risk stand this morning?',
      'Walk me through the scam surge',
      'Can I trust this picture, and is the Howard University book covered?',
      'If this scam campaign continues, what is our exposure?',
      'What is unusual right now?',
      'Re-rank my alert queue by real-fraud likelihood',
      'Draft the SAR and the member alert',
      'Open the full risk briefing',
    ],
    // Walks spec §10's seven turns in order. Every value must appear in that
    // turn's suggested_chips — manifests.test.ts asserts it.
    goldenPathChip: {
      esfcu_cro_greeting: 'Walk me through the scam surge',
      esfcu_cro_where_stands: 'Walk me through the scam surge',
      esfcu_cro_turn_surge: 'Can I trust this picture?',
      esfcu_cro_turn_trust: 'If this continues, what is our exposure?',
      esfcu_cro_bring_into_scope: 'If this continues, what is our exposure?',
      esfcu_cro_turn_exposure: 'What is unusual right now?',
      esfcu_cro_show_options: 'Draft the response',
      esfcu_cro_turn_unusual: 'Draft the response',
      esfcu_cro_rerank_queue: 'Draft the response',
      esfcu_cro_turn_response: 'Open the full risk briefing',
    },
    flowKeyToCapabilityTrigger: {
      esfcu_cro_greeting: 'home_load',
      esfcu_cro_signal_1_surge: 'home_load',
      esfcu_cro_signal_2_coverage: 'home_load',
      esfcu_cro_signal_3_mule: 'home_load',
      esfcu_cro_where_stands: 'home_load',
      esfcu_cro_turn_surge: 'ask_turn_1',
      esfcu_cro_turn_trust: 'ask_turn_2',
      esfcu_cro_bring_into_scope: 'ask_turn_2',
      esfcu_cro_turn_exposure: 'ask_turn_3',
      esfcu_cro_show_options: 'ask_turn_3',
      esfcu_cro_turn_unusual: 'ask_turn_4',
      esfcu_cro_rerank_queue: 'ask_turn_4',
      esfcu_cro_turn_response: 'ask_turn_5',
      esfcu_cro_adjust_response: 'ask_turn_5',
      esfcu_cro_assign_owners: 'ask_turn_5',
      esfcu_cro_turn_full_briefing: 'ask_turn_5',
    },
    // Spec §7. Provenance, target and calculation live in data/esfcu/cro/kpis.json,
    // keyed by these ids.
    stats: [
      { id: 'net_fraud_loss', label: 'Net Fraud Loss, YTD', value: '$612K', trend: 'Up on prior year', positive: false, icon: 'dollar-sign', iconTone: 'warning', chipText: 'Where does our fraud risk stand this morning?' },
      { id: 'scam_cases', label: 'Scam Cases, 30 Days', value: '148', trend: 'Up from 94', positive: false, icon: 'shield-alert', iconTone: 'critical', chipText: 'Walk me through the scam surge' },
      { id: 'caught_before_loss', label: 'Caught Before Loss', value: '71%', trend: 'Improving · target 85%', positive: false, icon: 'shield-check', iconTone: 'good', chipText: null },
      { id: 'false_positive_rate', label: 'False-Positive Rate', value: '62%', trend: 'Improving · target 40%', positive: false, icon: 'filter', iconTone: 'info', chipText: 'Re-rank my alert queue by real-fraud likelihood' },
      { id: 'time_to_detect', label: 'Avg Time to Detect', value: '2.4 days', trend: 'Down · target under 1 day', positive: false, icon: 'clock', iconTone: 'category2', chipText: null },
      { id: 'open_sars', label: 'Open SAR Cases', value: '9', trend: '96% on-time · 2 due ≤7 days', positive: false, icon: 'file-text', iconTone: 'neutral', chipText: null },
      { id: 'model_coverage', label: 'Fraud-Model Coverage', value: '88%', trend: 'Howard Univ. pending', positive: false, icon: 'activity', iconTone: 'warning', chipText: 'Can I trust this picture, and is the Howard University book covered?' },
      { id: 'attrition_after_fraud', label: 'Attrition After Fraud', value: '≈31%', trend: 'Real · industry benchmark', positive: false, icon: 'user-minus', iconTone: 'category1', chipText: 'If this scam campaign continues, what is our exposure?' },
    ],
    signalToChip: {
      'SIG-ESFCU-CRO-001': 'Walk me through the scam surge',
      'SIG-ESFCU-CRO-002': 'Can I trust this picture, and is the Howard University book covered?',
      'SIG-ESFCU-CRO-003': 'What is unusual right now?',
      'SIG-ESFCU-CRO-004': 'Re-rank my alert queue by real-fraud likelihood',
      'SIG-ESFCU-CRO-005': 'Draft the SAR and the member alert',
    },
    capabilityCallouts: capabilityCallouts as PersonaManifest['ui']['capabilityCallouts'],
  },

  // Spec §13's response-appropriate rendering table. Each answer generates the
  // visualization that fits it, not one fixed layout.
  answers: (msg, sigs) => {
    const out = [];
    const k = msg.flowKey;
    const pushSignal = (id: string, _key: string) => {
      const s = sigs.find((x) => x.id === id);
      if (s) out.push(spec("signal_card", { signal: normalizeSignal(s), showAction: true }));
    };

    // Home signal drill-downs — the card, then the exhibit behind it.
    if (k === 'esfcu_cro_signal_1_surge') { pushSignal('SIG-ESFCU-CRO-001', 'sig1'); out.push(spec("esfcu.scam_trend_chart", { trend: croScamTrend })); }
    if (k === 'esfcu_cro_signal_2_coverage') { pushSignal('SIG-ESFCU-CRO-002', 'sig2'); out.push(spec("esfcu.fraud_reconciliation_panel", { coverage: croCoverage, lineage: croLineage })); }
    if (k === 'esfcu_cro_signal_3_mule') { pushSignal('SIG-ESFCU-CRO-003', 'sig3'); out.push(spec("esfcu.fraud_link_graph", { graph: croLinkGraph })); }

    // Step 1 — "text briefing card plus the trust strip, no inline chart".
    if (k === 'esfcu_cro_where_stands') out.push(spec("esfcu.cro_data_trust_strip", { trust: croTrust, lineage: croLineage, compact: true }));

    // Step 2 — "trend chart with channel breakdown plus a receiving-account
    // link graph". Both, in that order: the trend says how big, the graph says
    // what to pull on.
    if (k === 'esfcu_cro_turn_surge') {
      out.push(spec("esfcu.scam_trend_chart", { trend: croScamTrend }));
      out.push(spec("esfcu.fraud_link_graph", { graph: croLinkGraph, compact: true }));
    }

    // Step 3 — "reconciliation panel with lineage and the coverage gap
    // highlighted", plus the trust strip's visible flip to pending.
    if (k === 'esfcu_cro_turn_trust') {
      out.push(spec("esfcu.fraud_reconciliation_panel", { coverage: croCoverage, lineage: croLineage }));
      out.push(spec("esfcu.cro_data_trust_strip", { trust: croTrust, lineage: croLineage, expanded: true, highlight: true }));
    }
    if (k === 'esfcu_cro_bring_into_scope') out.push(spec("esfcu.fraud_reconciliation_panel", { coverage: croCoverage, lineage: croLineage }));

    // Step 4 — "forecast chart, baseline vs with-response, attrition risk
    // called out".
    if (k === 'esfcu_cro_turn_exposure') out.push(spec("esfcu.exposure_forecast_chart", { forecast: exposureForecastChartForecast }));
    if (k === 'esfcu_cro_show_options') out.push(spec("esfcu.response_options_panel", { response: croResponse }));

    // Step 5 — "anomaly cluster (link graph) plus a re-ranked alert queue".
    if (k === 'esfcu_cro_turn_unusual') {
      out.push(spec("esfcu.fraud_link_graph", { graph: croLinkGraph }));
      out.push(spec("esfcu.alert_queue", { queue: croAlertQueue }));
    }
    if (k === 'esfcu_cro_rerank_queue') out.push(spec("esfcu.alert_queue", { queue: croAlertQueue }));

    // Step 6 — the action set is rendered by the chat engine from
    // chatFlows.json's action_cards; what it does not carry is who owns each
    // one, which is the half of the answer a committee asks about.
    // Step 7's visualization IS the deck, per spec — it launches rather than
    // offering a button that launches.
    if (k === 'esfcu_cro_turn_full_briefing') out.push(spec("esfcu.launch_risk_briefing"));
    if (
      k === 'esfcu_cro_turn_response'
      || k === 'esfcu_cro_adjust_response'
      || k === 'esfcu_cro_assign_owners'
    ) {
      out.push(spec("esfcu.next_steps_panel", { response: croResponse }));
    }

    return out.length ? out : undefined;
  },
  catalog: [
    bespoke({ type: "esfcu.scam_trend_chart", component: ScamTrendChart }),
    bespoke({ type: "esfcu.fraud_reconciliation_panel", component: FraudReconciliationPanel }),
    bespoke({ type: "esfcu.fraud_link_graph", component: FraudLinkGraph }),
    bespoke({ type: "esfcu.cro_data_trust_strip", component: CroDataTrustStrip, adapt: (p) => ({ ...p, onTrace: () => {} }) }),
    bespoke({ type: "esfcu.exposure_forecast_chart", component: ExposureForecastChart }),
    bespoke({ type: "esfcu.response_options_panel", component: ResponseOptionsPanel }),
    bespoke({ type: "esfcu.alert_queue", component: AlertQueue }),
    bespoke({ type: "esfcu.launch_risk_briefing", component: LaunchRiskBriefing }),
    bespoke({ type: "esfcu.next_steps_panel", component: NextStepsPanel }),
  ],
};

export default manifest;
