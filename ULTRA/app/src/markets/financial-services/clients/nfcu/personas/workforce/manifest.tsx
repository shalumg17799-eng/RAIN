/**
 * Persona: Quality & Member Experience Analyst (Janelle Moreau) — NFCU.
 * Split layout with per-turn context panel (compliance chart, quality table).
 */

import type { PersonaManifest } from '@core/types';

import nfcuWorkforceFlows from '@/data/nfcu/flows/nfcu_workforce';
import signals from '@/data/nfcu/workforce/signals.json';
import dataSources from '@/data/nfcu/workforce/dataSources.json';
import capabilityCallouts from '@/data/nfcu/workforce/capabilityCallouts.json';

import ComplianceChart from '@/components/contact-center/workforce-analytics/ComplianceChart';
import QualityScoreTable from '@/components/contact-center/workforce-analytics/QualityScoreTable';
import { NFCU_PAGES } from '@/markets/financial-services/clients/nfcu/pages';
import nfcuCapabilityDiagrams from '@/data/nfcu/capabilityDiagrams';
import ModelGovernancePage from '@/components/ai-governance/pages/ModelGovernancePage';
import workforceGovernance from '@/data/nfcu/workforce/governance.json';
import { bespoke, spec } from '@core/catalog/bespoke';
import { normalizeSignal } from '@core/contract/signal';

const flows = (nfcuWorkforceFlows as unknown as PersonaManifest['flows']);

const manifest: PersonaManifest = {
  id: 'nfcu_workforce',
  clientId: 'nfcu',
  marketId: 'financial-services',

  identity: { name: 'Janelle Moreau', initials: 'JM', role: 'Quality & Member Experience Analyst', greeting: 'Janelle' },
  capabilities: ['Proactive Intelligence', 'Converged Conversation', 'Anomaly Detection', 'Automated Action'],

  flows,
  signals: signals as PersonaManifest['signals'],
  dataSources: dataSources as PersonaManifest['dataSources'],

  layout: 'split',

  capabilityDiagrams: nfcuCapabilityDiagrams,

  pages: { ...NFCU_PAGES, governance: () => <ModelGovernancePage data={workforceGovernance} /> },

  ui: {
    greetingFlowKey: 'nfcu_wf_greeting',
    initialChips: [
      'Walk me through the compliance issue',
      'Show me the repeat contact data',
      'Which agents are at risk?',
      'Show me quality scores by team this week',
      'Generate a quality scorecard',
    ],
    // The Oral Demo Talk Track v3 click sequence (Persona 4), the source of truth.
    // The two remediation actions can be executed by chip or by the card's
    // Confirm; the action_confirm_* keys keep the path lit on the card route.
    goldenPathChip: {
      nfcu_wf_greeting: 'Walk me through the compliance issue',
      nfcu_wf_turn_1_compliance_detail: 'Which accounts need remediation?',
      nfcu_wf_turn_2_remediation: 'Approve the script revert',
      nfcu_wf_act_script_revert: 'Show me the 8 accounts needing callbacks',
      'action_confirm_ACT-NFCU-WF-001': 'Show me the 8 accounts needing callbacks',
      nfcu_wf_act_remediation: 'Generate a compliance incident report',
      'action_confirm_ACT-NFCU-WF-002': 'Generate a compliance incident report',
    },
    flowKeyToCapabilityTrigger: {
      nfcu_wf_greeting: 'home_load',
      nfcu_wf_signal_1_compliance: 'home_load',
      nfcu_wf_signal_2_repeat_contact: 'home_load',
      nfcu_wf_signal_3_burnout: 'home_load',
      nfcu_wf_turn_1_compliance_detail: 'ask_turn_1',
      nfcu_wf_quality_scores: 'ask_turn_1',
      nfcu_wf_turn_2_remediation: 'ask_turn_2',
      nfcu_wf_turn_3_repeat_contacts: 'ask_turn_2',
      nfcu_wf_agent_coaching: 'ask_turn_3',
      nfcu_wf_quality_scorecard: 'ask_turn_3',
      nfcu_wf_cost_impact: 'ask_turn_3',
    },
    stats: [
      { id: 'quality', label: 'Quality Score (30-day)', value: '82/100', trend: 'Target: 85', positive: false, icon: 'award', iconTone: 'info', chipText: 'Show me quality scores by team this week' },
      { id: 'adherence', label: 'Process Adherence', value: '77%', trend: 'BSA/AML gap active', positive: false, icon: 'shield-alert', iconTone: 'critical', chipText: 'Walk me through the compliance issue' },
      { id: 'fcr', label: 'First Contact Resolution', value: '68%', trend: 'Bill pay: 54%', positive: false, icon: 'check-circle', iconTone: 'warning', chipText: 'Show me the repeat contact data' },
      { id: 'sentiment', label: 'Negative Sentiment', value: '18%', trend: 'Target: <15%', positive: false, icon: 'trending-down', iconTone: 'category1', chipText: 'Show me sentiment trends by queue' },
      { id: 'repeat', label: 'Repeat Contact (48hr)', value: '22%', trend: 'Target: <12%', positive: false, icon: 'alert-triangle', iconTone: 'warning', chipText: 'Show me the repeat contact data' },
    ],
    signalToChip: {
      'SIG-NFCU-WF-001': 'Walk me through the compliance issue',
      'SIG-NFCU-WF-002': 'Show me the repeat contact data',
      'SIG-NFCU-WF-003': 'Which agents are at risk?',
    },
    capabilityCallouts: capabilityCallouts as PersonaManifest['ui']['capabilityCallouts'],
  },

  contextPanel: {
    1: ComplianceChart,
    2: QualityScoreTable,
    3: 'actions',
  },

  answers: (msg, sigs) => {
    const out = [];
    const k = msg.flowKey;
    const pushSignal = (id: string, _key: string) => {
      const s = sigs.find((x) => x.id === id);
      if (s) out.push(spec("signal_card", { signal: normalizeSignal(s) }));
    };
    if (k === 'nfcu_wf_signal_1_compliance') { pushSignal('SIG-NFCU-WF-001', 'wfsig1'); out.push(spec("nfcu.compliance_chart")); }
    if (k === 'nfcu_wf_signal_2_repeat_contact') pushSignal('SIG-NFCU-WF-002', 'wfsig2');
    if (k === 'nfcu_wf_signal_3_burnout') pushSignal('SIG-NFCU-WF-003', 'wfsig3');
    if (k === 'nfcu_wf_turn_1_compliance_detail') out.push(spec("nfcu.compliance_chart"));
    if (k === 'nfcu_wf_quality_scores') out.push(spec("nfcu.quality_score_table"));
    return out.length ? out : undefined;
  },
  catalog: [
    bespoke({ type: "nfcu.compliance_chart", component: ComplianceChart }),
    bespoke({ type: "nfcu.quality_score_table", component: QualityScoreTable }),
  ],
};

export default manifest;
