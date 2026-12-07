/**
 * Persona: Contact Center Operations Manager (Priya Kapoor) — NFCU. The most
 * feature-rich persona: an always-on briefing panel + live intraday dashboard
 * (snapshot syncing, root-cause correlation tree) + inline queue/agent tables and
 * the governance recovery cards. Exercises the manifest `briefing` machinery.
 */

import type { PersonaManifest } from '@core/types';

import nfcuSupervisorFlows from '@/data/nfcu/flows/nfcu_supervisor';
import signals from '@/data/nfcu/supervisor/signals.json';
import dataSources from '@/data/nfcu/supervisor/dataSources.json';
import capabilityCallouts from '@/data/nfcu/supervisor/capabilityCallouts.json';
import intradayBaseline from '@/data/nfcu/supervisor/intraday.json';

import BriefingPanel from '@/components/briefing/BriefingPanel';
import RootCauseTree from '@/components/contact-center/workforce-analytics/RootCauseTree';
import QualityScoreTable from '@/components/contact-center/workforce-analytics/QualityScoreTable';
import { NFCU_PAGES } from '@/markets/financial-services/clients/nfcu/pages';
import nfcuCapabilityDiagrams from '@/data/nfcu/capabilityDiagrams';
import ModelGovernancePage from '@/components/ai-governance/pages/ModelGovernancePage';
import supervisorGovernance from '@/data/nfcu/supervisor/governance.json';
import { bespoke, spec } from '@core/catalog/bespoke';
import { governanceLink, modelAdjust, overtimeAgents, queueHealth, type ModelAdjust } from '@/markets/financial-services/clients/nfcu/cards';
import { normalizeSignal } from '@core/contract/signal';
import { guidedDemo } from '@/data/nfcu/supervisor/guidedDemo';

const flows = (nfcuSupervisorFlows as unknown as PersonaManifest['flows']);

const manifest: PersonaManifest = {
  id: 'nfcu_supervisor',
  clientId: 'nfcu',
  marketId: 'financial-services',

  identity: { name: 'Priya Kapoor', initials: 'PK', role: 'Contact Center Operations Manager', greeting: 'Priya' },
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

  capabilityDiagrams: nfcuCapabilityDiagrams,

  pages: { ...NFCU_PAGES, governance: () => <ModelGovernancePage data={supervisorGovernance} /> },

  briefing: {
    baseline: intradayBaseline as NonNullable<PersonaManifest['briefing']>['baseline'],
    tiers: ['supervisor', 'executive', 'agent'],
    panelComponent: BriefingPanel as unknown as NonNullable<PersonaManifest['briefing']>['panelComponent'],
    rootCauseFlowKeys: ['nfcu_sup_root_cause_correlation'],
    rootCauseComponent: RootCauseTree as unknown as NonNullable<PersonaManifest['briefing']>['rootCauseComponent'],
  },

  ui: {
    greetingFlowKey: 'nfcu_sup_greeting',
    initialChips: [
      'Yes, walk me through them',
      'What caused the auto loan spike?',
      'Show me staffing for Friday',
      'Show root cause correlation',
      'What is my service level right now?',
    ],
    // The Oral Demo Talk Track v3 click sequence (Persona 1). The talk track is
    // the source of truth: each value is the chip it says to click on that turn.
    goldenPathChip: {
      nfcu_sup_greeting: 'Yes, walk me through them',
      nfcu_sup_signal_1_queue_spike: 'What should we do?',
      nfcu_sup_rate_promo_comparison: 'What should we do?',
      nfcu_sup_turn_2_recommendations: 'Activate the cross-trained agents',
      nfcu_sup_act_agents_confirm: 'Show me the second signal',
      'action_confirm_ACT-NFCU-SUP-001': 'Show me the second signal',
      nfcu_sup_signal_2_staffing: 'Who is available for overtime?',
      nfcu_sup_overtime_agents: 'Send overtime offers to top 3',
      intraday_t1_greeting: 'Walk me through the SIP impact',
      intraday_t2_walkthrough: 'What about the rate promotion impact?',
      intraday_t3_correlate: 'What are my options?',
      intraday_t4_options: 'Execute Plan C',
      intraday_t5_execute: 'What should I tell leadership right now?',
      intraday_t6_brief: 'Show me historical incidents like this',
    },
    flowKeyToCapabilityTrigger: {
      nfcu_sup_greeting: 'home_load',
      nfcu_sup_signal_1_queue_spike: 'home_load',
      nfcu_sup_signal_2_staffing: 'home_load',
      nfcu_sup_signal_3_sentiment: 'home_load',
      nfcu_sup_root_cause_correlation: 'ask_turn_2',
      nfcu_sup_turn_1_queue_health: 'ask_turn_1',
      nfcu_sup_service_level_now: 'ask_turn_1',
      nfcu_sup_rate_promo_comparison: 'ask_turn_2',
      nfcu_sup_migration_status: 'ask_turn_2',
      nfcu_sup_turn_2_recommendations: 'ask_turn_3',
      nfcu_sup_overtime_agents: 'ask_turn_3',
      intraday_t1_greeting: 'home_load',
      intraday_t2_walkthrough: 'ask_turn_1',
      intraday_t3_correlate: 'ask_turn_2',
      intraday_t4_options: 'ask_turn_3',
    },
    stats: [
      { id: 'queue', label: 'Active Calls in Queue', value: '47', trend: '↑ spike active', positive: false, icon: 'headphones', iconTone: 'critical', chipText: 'What is my service level right now?' },
      { id: 'sla', label: 'Service Level (80/20)', value: '71.3%', trend: 'Below 80% target', positive: false, icon: 'gauge', iconTone: 'warning', chipText: "Show me today's queue health" },
      { id: 'aht', label: 'Avg Handle Time', value: '8:42', trend: 'Promo: 11:20 avg', positive: false, icon: 'cpu', iconTone: 'category1', chipText: 'What is driving the longest handle times?' },
      { id: 'csat', label: 'CSAT (7-day)', value: '3.8/5.0', trend: '↓ Sentiment alert', positive: false, icon: 'star', iconTone: 'info', chipText: 'Show me the sentiment signal' },
      { id: 'abandon', label: 'Abandonment Rate', value: '14.2%', trend: 'D365 + Genesys blended', positive: false, icon: 'trending-down', iconTone: 'critical', chipText: 'Show me queue performance by channel' },
    ],
    signalToChip: {
      'SIG-NFCU-SUP-001': 'What caused the auto loan spike?',
      'SIG-NFCU-SUP-002': 'Show me staffing for Friday',
      'SIG-NFCU-SUP-003': 'Show me the sentiment signal',
      'SIG-INTRA-SUP-001': 'Walk me through the dual incident',
      'SIG-INTRA-SUP-002': 'Show me the PinDrop auth failures',
      'SIG-INTRA-SUP-003': 'Why is IVR containment dropping?',
      'TREND-SUP-001': 'Show the auto loans sentiment trend',
      'TREND-SUP-002': 'Show the repeat-contact pattern',
      'TREND-SUP-003': 'Show the agent fatigue watch list',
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
    // Briefing-tile click responses
    if (k === 'nfcu_sup_brief_dual_incident') out.push(queueHealth());
    if (k === 'nfcu_sup_brief_pindrop_failures') out.push(overtimeAgents());
    if (k === 'nfcu_sup_brief_ivr_containment') out.push(queueHealth());
    if (k === 'nfcu_sup_brief_sentiment_trend') out.push(spec("nfcu.quality_score_table"));
    if (k === 'nfcu_sup_brief_repeat_contact') out.push(spec("nfcu.quality_score_table"));
    if (k === 'nfcu_sup_brief_agent_fatigue') out.push(overtimeAgents());
    // Signal cards
    if (k === 'nfcu_sup_signal_1_queue_spike') { pushSignal('SIG-NFCU-SUP-001', 'nfcususig1'); out.push(queueHealth()); }
    if (k === 'nfcu_sup_signal_2_staffing') pushSignal('SIG-NFCU-SUP-002', 'nfcususig2');
    if (k === 'nfcu_sup_signal_3_sentiment') pushSignal('SIG-NFCU-SUP-003', 'nfcususig3');
    // Conversation turns
    if (k === 'nfcu_sup_turn_1_queue_health') out.push(queueHealth());
    if (k === 'nfcu_sup_overtime_agents') out.push(overtimeAgents());
    // Failure & recovery scripted path — model-adjust + governance link cards
    const uiComps = (msg.uiComponents || []) as Array<{ type?: string; title?: string; description?: string; trigger?: string; model_version?: string; weights?: unknown; label?: string }>;
    if (k === 'nfcu_sup_recovery_t4_human_override') {
      const adjust = uiComps.find((c) => c.type === 'model_adjust');
      if (adjust) out.push(modelAdjust({ title: adjust.title, description: adjust.description, trigger: adjust.trigger, modelVersion: adjust.model_version, weights: adjust.weights as ModelAdjust['weights'] }));
    }
    if (k === 'nfcu_sup_recovery_t6_audit_link') {
      const navBtn = uiComps.find((c) => c.type === 'governance_nav_button');
      if (navBtn) out.push(governanceLink({ label: navBtn.label, description: navBtn.description }));
    }
    return out.length ? out : undefined;
  },
  catalog: [
    bespoke({ type: "nfcu.quality_score_table", component: QualityScoreTable }),
  ],
};

export default manifest;
