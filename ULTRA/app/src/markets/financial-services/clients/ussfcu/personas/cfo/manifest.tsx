/**
 * Persona: Chief Financial Officer (Sylvia Reyes) — USSFCU-only. Enterprise
 * data-governance / audit story. Inline layout (visuals compose into the chat
 * thread, actions inline at the action turn), 8 KPIs via the paginated carousel.
 */

import type { PersonaManifest } from '@core/types';

import ussfcuCfoFlows from '@/data/ussfcu/flows/ussfcu_cfo';
import signals from '@/data/ussfcu/cfo/signals.json';
import dataSources from '@/data/ussfcu/cfo/dataSources.json';
import capabilityCallouts from '@/data/ussfcu/cfo/capabilityCallouts.json';

import KpiCarousel from '@/components/kpi/KpiCarousel';
import DataFlowLineageMap from '@/components/finance/reconciliation-close/DataFlowLineageMap';
import EvidencePackagePreview from '@/components/finance/reconciliation-close/EvidencePackagePreview';
import RemediationRoadmap from '@/components/finance/reconciliation-close/RemediationRoadmap';
import { CfoLineagePage, CfoGovernanceSignalsPage } from '@/components/finance/reconciliation-close/pages/CfoPages';
import cfoCapabilityDiagrams from '@/data/ussfcu/cfo/capabilityDiagrams';
import dataFlowLineageMapLineage from '@/data/ussfcu/cfo/dataFlowLineage.json';
import { bespoke, spec } from '@core/catalog/bespoke';
import { auditForecastCard, portfolioDivergenceCard, reconciliationWaterfallCard } from './cards';
import { normalizeSignal } from '@core/contract/signal';
import { guidedDemo } from '@/data/ussfcu/cfo/guidedDemo';

const flows = (ussfcuCfoFlows as unknown as PersonaManifest['flows']);

const manifest: PersonaManifest = {
  id: 'ussfcu_cfo',
  clientId: 'ussfcu',
  marketId: 'financial-services',

  identity: { name: 'Sylvia Reyes', initials: 'SR', role: 'Chief Financial Officer', greeting: 'Sylvia' },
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

  capabilityDiagrams: cfoCapabilityDiagrams,

  pages: {
    journey: () => <CfoLineagePage lineage={dataFlowLineageMapLineage} />,
    risk: () => <CfoGovernanceSignalsPage signals={signals} />,
  },
  statsComponent: KpiCarousel as unknown as PersonaManifest['statsComponent'],
  // Reframe the ops nav pages as the data-governance story.
  navLabels: { journey: 'Data Flow & Lineage', risk: 'Governance Signals' },

  ui: {
    greetingFlowKey: 'ussfcu_cfo_greeting',
    initialChips: [
      "Why doesn't my loan-loss number match Lending?",
      'Show me the data flow from the core to Tableau',
      'Which board figures have no lineage?',
      'Reconcile the portfolio balance to one governed number',
      'How long until the audit closes?',
      'How many hours are we spending on manual reconciliation?',
      'Generate the audit evidence package',
      'Draft the data-governance remediation plan',
    ],
    // Oral Demo Talk Track v3: the highlight ends where the talk track does.
    goldenPathChip: {
      ussfcu_cfo_greeting: 'Show me where the numbers break',
      ussfcu_cfo_turn_show_break: 'Show me the data flow that produced this',
      ussfcu_cfo_turn_data_flow: 'What would full lineage do for the audit?',
      ussfcu_cfo_turn_full_lineage: 'Show me the CFO and Lending parity gap',
      ussfcu_cfo_turn_parity_gap: 'Generate the audit evidence package',
      ussfcu_cfo_turn_evidence_package: 'Draft the data-governance remediation plan',
    },
    flowKeyToCapabilityTrigger: {
      ussfcu_cfo_greeting: 'home_load',
      ussfcu_cfo_signal_1_loanloss: 'ask_turn_1',
      ussfcu_cfo_signal_2_parity: 'ask_turn_4',
      ussfcu_cfo_signal_3_lineage: 'ask_turn_2',
      ussfcu_cfo_turn_show_break: 'ask_turn_1',
      ussfcu_cfo_turn_data_flow: 'ask_turn_2',
      ussfcu_cfo_turn_full_lineage: 'ask_turn_3',
      ussfcu_cfo_turn_parity_gap: 'ask_turn_4',
      ussfcu_cfo_turn_evidence_package: 'ask_turn_5',
      ussfcu_cfo_turn_remediation_plan: 'ask_turn_3',
    },
    stats: [
      { id: 'audit_items', label: 'Audit Items Open', value: '38 of 64', trend: 'Audit / GRC System', positive: false, icon: 'clipboard-list', iconTone: 'warning', chipText: 'How long until the audit closes?' },
      { id: 'recon_breaks', label: 'Reconciliation Breaks', value: '19', trend: 'GL + Ledger, unresolved', positive: false, icon: 'git-compare', iconTone: 'critical', chipText: 'Show me where the numbers break' },
      { id: 'parity', label: 'CFO-to-Lending Parity', value: '82%', trend: 'GL vs. Origination', positive: false, icon: 'scale', iconTone: 'warning', chipText: 'Show me the CFO and Lending parity gap' },
      { id: 'lineage_gap', label: 'Figures Lacking Lineage', value: '47', trend: 'Tableau dashboards', positive: false, icon: 'file-warning', iconTone: 'critical', chipText: 'Which board figures have no lineage?' },
      { id: 'recon_hours', label: 'Manual Recon Hours (MTD)', value: '164 hrs', trend: 'Finance time logs', positive: false, icon: 'clock', iconTone: 'warning', chipText: 'How many hours are we spending on manual reconciliation?' },
      { id: 'close_cycle', label: 'Month-End Close Cycle', value: '9.5 days', trend: 'Finance Close Tracker', positive: false, icon: 'calendar', iconTone: 'category1', chipText: null },
      { id: 'audit_days', label: 'Days to Audit Completion', value: '31 days', trend: 'Projected', positive: false, icon: 'target', iconTone: 'warning', chipText: 'How long until the audit closes?' },
      { id: 'sources', label: 'Data Sources Connected', value: '6', trend: '1 partial (Tableau)', positive: true, icon: 'database', iconTone: 'category2', chipText: null },
    ],
    signalToChip: {
      'SIG-USSFCU-CFO-001': 'Show me where the numbers break',
      'SIG-USSFCU-CFO-002': 'Show me the CFO and Lending parity gap',
      'SIG-USSFCU-CFO-003': 'Show me the data flow that produced this',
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

    if (k === 'ussfcu_cfo_signal_1_loanloss') { pushSignal('SIG-USSFCU-CFO-001', 'cfosig1'); out.push(reconciliationWaterfallCard); }
    if (k === 'ussfcu_cfo_signal_2_parity') { pushSignal('SIG-USSFCU-CFO-002', 'cfosig2'); out.push(portfolioDivergenceCard); }
    if (k === 'ussfcu_cfo_signal_3_lineage') { pushSignal('SIG-USSFCU-CFO-003', 'cfosig3'); out.push(spec("ussfcu.data_flow_lineage_map", { lineage: dataFlowLineageMapLineage })); }
    if (k === 'ussfcu_cfo_turn_show_break' || k === 'ussfcu_cfo_reconcile_now' || k === 'ussfcu_cfo_reconcile_parity') out.push(reconciliationWaterfallCard);
    if (k === 'ussfcu_cfo_turn_data_flow' || k === 'ussfcu_cfo_highest_risk_figures' || k === 'ussfcu_cfo_fix_worst_gap') out.push(spec("ussfcu.data_flow_lineage_map", { lineage: dataFlowLineageMapLineage }));
    if (k === 'ussfcu_cfo_turn_full_lineage' || k === 'ussfcu_cfo_audit_timeline' || k === 'ussfcu_cfo_time_cost') out.push(auditForecastCard);
    if (k === 'ussfcu_cfo_turn_parity_gap' || k === 'ussfcu_cfo_who_sees_what') out.push(portfolioDivergenceCard);
    if (k === 'ussfcu_cfo_turn_evidence_package' || k === 'ussfcu_cfo_route_and_notify' || k === 'ussfcu_cfo_whats_open') out.push(spec("ussfcu.evidence_package_preview"));
    if (k === 'ussfcu_cfo_turn_remediation_plan' || k === 'ussfcu_cfo_export_leadership' || k === 'ussfcu_cfo_access_routing') out.push(spec("ussfcu.remediation_roadmap"));

    return out.length ? out : undefined;
  },
  catalog: [
    bespoke({ type: "ussfcu.data_flow_lineage_map", component: DataFlowLineageMap }),
    bespoke({ type: "ussfcu.evidence_package_preview", component: EvidencePackagePreview }),
    bespoke({ type: "ussfcu.remediation_roadmap", component: RemediationRoadmap }),
  ],
};

export default manifest;
