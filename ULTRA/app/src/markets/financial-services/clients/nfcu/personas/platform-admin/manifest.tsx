/**
 * Persona: Platform Administrator, AI Governance & LLMOps (Daniel Okonkwo) — NFCU.
 *
 * The governance persona and the only Gen-UI-wired surface for this build. Per
 * NFCU_CCaaS_Prototype_Spec.docx this is an ASSURANCE JOURNEY, not a leak hunt:
 * Daniel verifies member data stayed in-environment, confirms every frontier use
 * was justified, and reviews cost. Two gates govern routing — safe to send (PII
 * stays in the SLM) and worth sending (only a task that needs the frontier gets
 * it). Fields never route to the frontier; tasks do.
 *
 * Turns 2–6 render the five Gen UI components, all fed by the governanceData
 * layer (static now, live API later — swapping a getter is the only change).
 */

import type { ComponentType } from 'react';
import type { PersonaManifest } from '@core/types';

import nfcuPlatformAdminFlows from '@/data/nfcu/flows/nfcu_platform_admin';
import signals from '@/data/nfcu/platform-admin/signals.json';
import dataSources from '@/data/nfcu/platform-admin/dataSources.json';
import capabilityCallouts from '@/data/nfcu/platform-admin/capabilityCallouts.json';

import PlatformAdminKpiCarousel from '@/components/ai-governance/platform-admin/PlatformAdminKpiCarousel';
import KagNodeView from '@/components/ai-governance/platform-admin/KagNodeView';
import RoutingDiagram from '@/components/ai-governance/platform-admin/RoutingDiagram';
import LlmCostUsageReport from '@/components/ai-governance/platform-admin/LlmCostUsageReport';
import AgentObservabilityGovernanceDashboard from '@/components/ai-governance/platform-admin/AgentObservabilityGovernanceDashboard';
import GovernanceSummaryCard from '@/components/ai-governance/platform-admin/GovernanceSummaryCard';
import BudgetGuardrailPanel from '@/components/ai-governance/platform-admin/BudgetGuardrailPanel';
import CacheReusePanel from '@/components/ai-governance/platform-admin/CacheReusePanel';
import EnterpriseAgentInventory from '@/components/ai-governance/platform-admin/EnterpriseAgentInventory';
import { NFCU_PAGES } from '@/markets/financial-services/clients/nfcu/pages';
import nfcuCapabilityDiagrams from '@/data/nfcu/capabilityDiagrams';
import PlatformAdminAssistantBar from '@/components/ai-governance/platform-admin/PlatformAdminAssistantBar';
import { ASSISTANT_ROUTES } from '@/data/nfcu/platform-admin/assistantContext';
import PlatformAdminGovernance from '@/components/ai-governance/platform-admin/PlatformAdminGovernance';
import PlatformAdminObservability from '@/components/ai-governance/platform-admin/observability/PlatformAdminObservability';
import PlatformAdminAgentInventory from '@/components/ai-governance/platform-admin/PlatformAdminAgentInventory';
import { bespoke, spec } from '@core/catalog/bespoke';
import { fieldLedger } from '@/markets/financial-services/clients/nfcu/cards';

const flows = (nfcuPlatformAdminFlows as unknown as PersonaManifest['flows']);

const manifest: PersonaManifest = {
  id: 'nfcu_platform_admin',
  clientId: 'nfcu',
  marketId: 'financial-services',

  // Role label per CR-01 / spec v2. The persona id (`nfcu_platform_admin`) and
  // the platform-admin/ paths deliberately do NOT change — CR-01 scopes the
  // rename to the label only.
  identity: { name: 'Daniel Okonkwo', initials: 'DO', role: 'AI Governance Admin, LLMOps', greeting: 'Daniel' },
  capabilities: [
    'Proactive Intelligence',
    'Anomaly Detection',
    'Automated Action',
    'Friction Observability',
  ],

  flows,
  signals: signals as PersonaManifest['signals'],
  dataSources: dataSources as PersonaManifest['dataSources'],

  layout: 'inline',

  shell: { routeAssistant: { component: PlatformAdminAssistantBar as unknown as ComponentType<{ route: string }>, routes: ASSISTANT_ROUTES } },

  capabilityDiagrams: nfcuCapabilityDiagrams,

  pages: { ...NFCU_PAGES, governance: PlatformAdminGovernance, agentObservability: PlatformAdminObservability, agentInventory: PlatformAdminAgentInventory },

  // 'Governance' rather than 'Governance & Observability': Agent Observability is
  // now its own page, and two sidebar entries both claiming observability is a
  // coin-flip for a presenter mid-demo.
  // Spec v2: "Ask the AI (Home), plus Governance, Observability, and Agent
  // Inventory modules". Data Sources is kept — the spec lists the governance
  // modules, it isn't enumerating the whole sidebar.
  // ⚠ TopHeader.jsx keeps its OWN copy of these labels; change both.
  navLabels: {
    governance: 'Governance',
    agentObservability: 'Agent Observability',
    agentInventory: 'Agent Inventory',
  },
  features: {
    navSlots: ['ask', 'governance', 'agentObservability', 'agentInventory', 'dataSources'],
    staticCapabilityBadges: true,
  },

  // 7 governance KPIs shown 4-up in a paginated carousel.
  statsComponent: PlatformAdminKpiCarousel as unknown as PersonaManifest['statsComponent'],

  ui: {
    greetingFlowKey: 'nfcu_pa_greeting',
    // Spec v2's always-visible query bar. The four new entries are the turns the
    // executives asked for: budget cap, response reuse, and the cross-foundry
    // inventory.
    initialChips: [
      'Review the auto loan spike',
      'Did any PII reach the frontier model?',
      'Show me the routing logic',
      'What happens at the budget cap?',
      'Run the cost report',
      'Where did we reuse an answer?',
      'Show agent activity across the enterprise',
      'Show me every agent and what it is built on',
    ],
    // The Oral Demo Talk Track v3 click sequence (Persona 2), the source of
    // truth: 1 brief · 2 spike review → field ledger · 3 KAG · 4 routing
    // · 5 budget cap · 6 cost · 7 cache · 8 enterprise observability
    // · 9 agent inventory, where the talk track ends.
    goldenPathChip: {
      nfcu_pa_greeting: 'Review the auto loan spike',
      nfcu_pa_spike_review: 'Show me where every field went',
      nfcu_pa_field_sovereignty: 'Why did the rate stay local?',
      nfcu_pa_kag_provenance: 'Show me the routing logic',
      nfcu_pa_routing_logic: 'What happens at the budget cap?',
      nfcu_pa_budget_guardrail: 'Run the cost report',
      nfcu_pa_cost_usage: 'Where did we reuse an answer?',
      nfcu_pa_cache_reuse: 'Show agent activity across the enterprise',
      nfcu_pa_observability: 'Show me every agent and what it is built on',
    },
    flowKeyToCapabilityTrigger: {
      nfcu_pa_greeting: 'step_briefing',
      nfcu_pa_spike_review: 'step_field_sovereignty',
      nfcu_pa_field_sovereignty: 'step_field_sovereignty',
      nfcu_pa_pii_check: 'step_field_sovereignty',
      nfcu_pa_kag_provenance: 'step_kag',
      nfcu_pa_routing_logic: 'step_routing',
      // Budget is a routing gate, so it shares the routing capability.
      nfcu_pa_budget_guardrail: 'step_routing',
      nfcu_pa_near_budget: 'step_routing',
      nfcu_pa_cost_usage: 'step_cost',
      nfcu_pa_frontier_task: 'step_cost',
      nfcu_pa_spend_on_track: 'step_cost',
      nfcu_pa_savings: 'step_cost',
      nfcu_pa_highest_cost: 'step_cost',
      nfcu_pa_by_persona: 'step_cost',
      // Cache reuse is a cost/token story.
      nfcu_pa_cache_reuse: 'step_cost',
      nfcu_pa_cache_hit_rate: 'step_cost',
      nfcu_pa_observability: 'step_observability',
      nfcu_pa_expand_action: 'step_observability',
      nfcu_pa_spend_trend: 'step_observability',
      nfcu_pa_gov_summary: 'step_observability',
      nfcu_pa_agent_inventory: 'step_observability',
      nfcu_pa_by_foundry: 'step_observability',
      nfcu_pa_ungoverned: 'step_observability',
      nfcu_pa_onboard_agent: 'step_observability',
    },
    // Dashboard KPIs — spec: Daniel Okonkwo.
    stats: [
      { id: 'pii_frontier', label: 'PII Sent to Frontier Model', value: '0', trend: 'Routing log + KAG', positive: true, icon: 'shield-off', iconTone: 'good', chipText: 'Did any PII reach the frontier model?' },
      { id: 'sensitive_local', label: 'Sensitive Fields Kept In-Environment', value: '100%', trend: 'Routing log', positive: true, icon: 'shield-check', iconTone: 'good', chipText: 'Show me where every field in this response went' },
      { id: 'frontier_share', label: 'Frontier Task Share (today)', value: '12%', trend: 'LLM usage log', positive: true, icon: 'sparkles', iconTone: 'category1', chipText: 'Which tasks used the frontier model, and why?' },
      { id: 'token_split', label: 'SLM / Frontier Token Split', value: '88% / 12%', trend: 'LiteLLM gateway', positive: true, icon: 'cpu', iconTone: 'brand', chipText: 'Show me the routing logic as a diagram' },
      { id: 'spend_vs_all', label: 'Frontier Spend vs All-Frontier', value: '-71%', trend: 'Cost and usage report', positive: true, icon: 'trending-down', iconTone: 'good', chipText: 'How much did routing save versus all-frontier?' },
      { id: 'cost_query', label: 'Average Cost per Query', value: '$0.11', trend: 'LiteLLM cost records', positive: true, icon: 'receipt', iconTone: 'info', chipText: 'Run the LLM cost report for this session' },
      { id: 'models', label: 'Models in Production', value: '2', trend: 'In-environment SLM + Claude Sonnet', positive: true, icon: 'layers', iconTone: 'neutral', chipText: null },
    ],
    signalToChip: {
      'SIG-NFCU-PA-001': 'Review the auto loan spike',
      'SIG-NFCU-PA-002': 'Show me contact center spend',
      'SIG-NFCU-PA-003': 'What did the graph catch?',
    },
    capabilityCallouts: capabilityCallouts as PersonaManifest['ui']['capabilityCallouts'],
  },

  // The field ledger is shared blocks built from the governance data
  // (nfcu/cards.governance.ts); every other card is bespoke and reads its own
  // data-layer getter, so swapping a getter to the live API needs no change here.
  answers: (msg) => {
    const out = [];
    const k = msg.flowKey;
    if (k === 'nfcu_pa_field_sovereignty') out.push(fieldLedger());
    if (k === 'nfcu_pa_kag_provenance') out.push(spec("nfcu.kag_node_view"));
    if (k === 'nfcu_pa_routing_logic') out.push(spec("nfcu.routing_diagram"));
    if (k === 'nfcu_pa_cost_usage' || k === 'nfcu_pa_highest_cost') out.push(spec("nfcu.llm_cost_usage_report"));
    if (k === 'nfcu_pa_observability' || k === 'nfcu_pa_expand_action' || k === 'nfcu_pa_spend_trend') {
      out.push(spec("nfcu.agent_observability_governance_dashboard"));
    }
    // Turn 5 — CR-05. Budget as a live control, not a healthy KPI.
    if (k === 'nfcu_pa_budget_guardrail' || k === 'nfcu_pa_near_budget') {
      out.push(spec("nfcu.budget_guardrail_panel"));
    }
    // Turn 7 — CR-04. Shankar's response-reuse example.
    if (k === 'nfcu_pa_cache_reuse' || k === 'nfcu_pa_cache_hit_rate') {
      out.push(spec("nfcu.cache_reuse_panel"));
    }
    // Turn 9 — CR-08. The crescendo: every agent, every foundry, one layer.
    if (k === 'nfcu_pa_agent_inventory' || k === 'nfcu_pa_by_foundry'
        || k === 'nfcu_pa_ungoverned' || k === 'nfcu_pa_onboard_agent') {
      out.push(spec("nfcu.enterprise_agent_inventory"));
    }
    // The closing summary: four numbers and an open item, not a wall of prose.
    if (k === 'nfcu_pa_gov_summary') out.push(spec("nfcu.governance_summary_card"));
    return out.length ? out : undefined;
  },
  catalog: [
    bespoke({ type: "nfcu.kag_node_view", component: KagNodeView }),
    bespoke({ type: "nfcu.routing_diagram", component: RoutingDiagram }),
    bespoke({ type: "nfcu.llm_cost_usage_report", component: LlmCostUsageReport }),
    bespoke({ type: "nfcu.agent_observability_governance_dashboard", component: AgentObservabilityGovernanceDashboard }),
    bespoke({ type: "nfcu.budget_guardrail_panel", component: BudgetGuardrailPanel }),
    bespoke({ type: "nfcu.cache_reuse_panel", component: CacheReusePanel }),
    bespoke({ type: "nfcu.enterprise_agent_inventory", component: EnterpriseAgentInventory }),
    bespoke({ type: "nfcu.governance_summary_card", component: GovernanceSummaryCard }),
  ],
};

export default manifest;
