/**
 * Persona: Contact Center Agent-Assist (David Torres) — NFCU. Live-call copilot;
 * inline layout, signature cards compose into the thread.
 */

import type { PersonaManifest } from '@core/types';

import nfcuAgentFlows from '@/data/nfcu/flows/nfcu_agent';
import signals from '@/data/nfcu/agent/signals.json';
import dataSources from '@/data/nfcu/agent/dataSources.json';
import capabilityCallouts from '@/data/nfcu/agent/capabilityCallouts.json';

import AgentRootCauseCard from '@/components/contact-center/agent-assist/AgentRootCauseCard';
import AgentComplianceGate from '@/components/contact-center/agent-assist/AgentComplianceGate';
import { NFCU_PAGES } from '@/markets/financial-services/clients/nfcu/pages';
import nfcuCapabilityDiagrams from '@/data/nfcu/capabilityDiagrams';
import { bespoke, spec } from '@core/catalog/bespoke';
import { agentActionLog } from '@/markets/financial-services/clients/nfcu/cards';

const flows = (nfcuAgentFlows as unknown as PersonaManifest['flows']);

const manifest: PersonaManifest = {
  id: 'nfcu_agent',
  clientId: 'nfcu',
  marketId: 'financial-services',

  identity: { name: 'David Torres', initials: 'DT', role: 'Contact Center Agent (Agent-Assist)', greeting: 'David' },
  capabilities: [
    'Proactive Intelligence',
    'Converged Conversation',
    'Friction Observability',
    'Anomaly Detection',
    'Predictive Intelligence',
    'Automated Action',
  ],

  flows,
  signals: signals as PersonaManifest['signals'],
  dataSources: dataSources as PersonaManifest['dataSources'],

  layout: 'inline',

  capabilityDiagrams: nfcuCapabilityDiagrams,

  pages: NFCU_PAGES,
  features: { focusedNav: true },

  ui: {
    greetingFlowKey: 'nfcu_agent_greeting',
    initialChips: [
      "Why was this member's payment declined?",
      'Correlate the decline across her accounts',
      'How do I explain this in plain language?',
      "What's the compliant resolution?",
      'Prompt the identity verification step',
    ],
    // The Oral Demo Talk Track v3 click sequence (Persona 7), the source of
    // truth: breakdown → verify → routing fix. The explain and identity-confirmed
    // turns stay reachable off-path and still lead back onto it.
    goldenPathChip: {
      nfcu_agent_greeting: 'Give me the full breakdown',
      nfcu_agent_step2_breakdown: 'Verify her identity first',
      nfcu_agent_step3_explain: 'Verify her identity first',
      nfcu_agent_step4_verify: 'Do the routing fix and retry',
      nfcu_agent_step5_identity: 'Do the routing fix and retry',
    },
    flowKeyToCapabilityTrigger: {
      nfcu_agent_greeting: 'home_load',
      nfcu_agent_step2_breakdown: 'ask_turn_1',
      nfcu_agent_step3_explain: 'ask_turn_2',
      nfcu_agent_step4_verify: 'ask_turn_3',
      nfcu_agent_step5_identity: 'ask_turn_4',
      nfcu_agent_step6_execute: 'ask_turn_5',
      nfcu_agent_step7_wrapup: 'ask_turn_6',
    },
    stats: [
      { id: 'aht', label: 'Avg Handle Time (Today)', value: '7:48', trend: 'Dynamics 365', positive: true, icon: 'clock', iconTone: 'info', chipText: null },
      { id: 'fcr', label: 'First Contact Resolution', value: '74%', trend: 'Dynamics 365 + CRM', positive: true, icon: 'check-circle', iconTone: 'good', chipText: null },
      { id: 'quality', label: 'Quality Score (30d)', value: '91/100', trend: 'Quality Management', positive: true, icon: 'award', iconTone: 'category1', chipText: null },
      { id: 'calls', label: 'Calls Handled (Today)', value: '23', trend: 'Dynamics 365', positive: true, icon: 'headphones', iconTone: 'category2', chipText: null },
      { id: 'sentiment', label: 'Live Sentiment (Current Call)', value: 'Negative', trend: 'Rising — 90s window', positive: false, icon: 'trending-down', iconTone: 'critical', chipText: 'How do I explain this in plain language?' },
      { id: 'adherence', label: 'Schedule Adherence', value: '93%', trend: 'Dynamics 365 WFM', positive: true, icon: 'gauge', iconTone: 'info', chipText: null },
    ],
    signalToChip: {
      'SIG-NFCU-AGT-001': 'Give me the full breakdown',
      'SIG-NFCU-AGT-002': 'How do I explain this in plain language?',
      'SIG-NFCU-AGT-003': 'Prompt the identity verification step',
    },
    capabilityCallouts: capabilityCallouts as PersonaManifest['ui']['capabilityCallouts'],
  },

  answers: (msg) => {
    const out = [];
    const k = msg.flowKey;
    if (k === 'nfcu_agent_step2_breakdown') out.push(spec("nfcu.agent_root_cause_card"));
    if (k === 'nfcu_agent_step4_verify') out.push(spec("nfcu.agent_compliance_gate"));
    if (k === 'nfcu_agent_step6_execute' || k === 'nfcu_agent_action_log') out.push(agentActionLog());
    return out.length ? out : undefined;
  },
  catalog: [
    bespoke({ type: "nfcu.agent_root_cause_card", component: AgentRootCauseCard }),
    bespoke({ type: "nfcu.agent_compliance_gate", component: AgentComplianceGate }),
  ],
};

export default manifest;
