// ─── NFCU: Platform Administrator, AI Governance & LLMOps (Daniel Okonkwo) ──
// Six-turn assurance journey per NFCU_CCaaS_Prototype_Spec.docx. Every chip the
// spec offers maps to a flow — no dead ends.
import nfcuPaChatFlows from '../platform-admin/chatFlows.json';

const nfcuPaConfig = {
  chatFlows: nfcuPaChatFlows,
  chipToFlowKey: {
    // Turn 1 — Assurance Briefing. Talk track v3 reviews the spike first ("did
    // anything leave?") and only then opens the ledger.
    'Review the auto loan spike': 'nfcu_pa_spike_review',
    'Show me where every field went': 'nfcu_pa_field_sovereignty',
    'Show me contact center spend': 'nfcu_pa_spend_on_track',
    'What did the graph catch?': 'nfcu_pa_kag_provenance',
    // Turn 2 — Field Sovereignty
    'Why did the rate stay local?': 'nfcu_pa_kag_provenance', // talk track v3
    'Why did the auto loan rate stay local?': 'nfcu_pa_kag_provenance',
    'Show me the routing logic': 'nfcu_pa_routing_logic',
    'What did the frontier model do?': 'nfcu_pa_frontier_task',
    // Turn 3 — Sensitivity Provenance (KAG)
    'Show all fields flagged sensitive': 'nfcu_pa_field_sovereignty',
    // Turn 4 — Routing Logic (three gates)
    'What happens at the budget cap?': 'nfcu_pa_budget_guardrail', // talk track v3
    'Show me the budget guardrail': 'nfcu_pa_budget_guardrail',
    'Run the cost report': 'nfcu_pa_cost_usage',
    'Show me the field ledger again': 'nfcu_pa_field_sovereignty',
    'Which tasks used the frontier model?': 'nfcu_pa_frontier_task',
    // Turn 5 — Budget Guardrail
    'Show me who is near their budget': 'nfcu_pa_near_budget',
    'Show the routing logic': 'nfcu_pa_routing_logic',
    // Turn 6 — LLM Cost and Usage
    'Show me the highest-cost tasks': 'nfcu_pa_highest_cost',
    'Break it down by persona': 'nfcu_pa_by_persona',
    'Show frontier usage this month': 'nfcu_pa_observability',
    // Turn 7 — Semantic Cache Reuse
    'Where did we reuse an answer?': 'nfcu_pa_cache_reuse', // talk track v3
    'Show cache hit rate this month': 'nfcu_pa_cache_hit_rate',
    'Which answers are cached?': 'nfcu_pa_cache_hit_rate',
    // Turn 8 — Enterprise Agent Observability
    'Show agent activity across the enterprise': 'nfcu_pa_observability', // talk track v3
    'Expand a flagged action': 'nfcu_pa_expand_action',
    'Show the spend trend': 'nfcu_pa_spend_trend',
    // Spec v2 Step 8 words it without the "me"; keep both so either lands.
    'Show the enterprise agent inventory': 'nfcu_pa_agent_inventory',
    'Show me the enterprise agent inventory': 'nfcu_pa_agent_inventory',
    'Compare governance across initiatives': 'nfcu_pa_by_foundry',
    'Generate a governance summary': 'nfcu_pa_gov_summary',
    'Generate an enterprise governance summary': 'nfcu_pa_gov_summary',
    // Turn 9 — Enterprise Agent Inventory
    'Show me every agent and what it is built on': 'nfcu_pa_agent_inventory', // talk track v3
    'Group these by foundry': 'nfcu_pa_by_foundry',
    'Show anything not yet under governance': 'nfcu_pa_ungoverned',
    'Onboard an agent to governance': 'nfcu_pa_onboard_agent',
    // ─── Floating assistant bar: page-scoped Q&A (not offered on /ask) ──────
    // Governance page
    "What's the governance posture?": 'nfcu_pa_ask_gov_posture',
    "What's the open item?": 'nfcu_pa_ask_gov_open_item',
    'Which policies are applied?': 'nfcu_pa_ask_gov_policies',
    'How much did routing save?': 'nfcu_pa_savings',
    // Agent Observability page
    'Why is Card Disputes degraded?': 'nfcu_pa_ask_obs_degraded',
    "What's the frontier share by initiative?": 'nfcu_pa_ask_obs_frontier',
    'How many agents are healthy?': 'nfcu_pa_ask_obs_health',
    // Agent Inventory page
    'How many agents are ungoverned?': 'nfcu_pa_ask_inv_ungoverned',
    'Which foundries are in use?': 'nfcu_pa_ask_inv_foundries',
    "What isn't PII-safe?": 'nfcu_pa_ask_inv_pii',
    // Data Sources page
    'What feeds the routing decision?': 'nfcu_pa_ask_ds_routing',
    'Where does sensitivity classification come from?': 'nfcu_pa_ask_ds_sensitivity',
    'Which sources are live?': 'nfcu_pa_ask_ds_live',
    // Suggested query bar (12, verbatim from spec v2)
    'Show me where every field in this response went': 'nfcu_pa_field_sovereignty',
    'Did any PII reach the frontier model?': 'nfcu_pa_pii_check',
    'Why was this field classified sensitive?': 'nfcu_pa_kag_provenance',
    'Show me the routing logic as a diagram': 'nfcu_pa_routing_logic',
    'Which tasks used the frontier model, and why?': 'nfcu_pa_frontier_task',
    'Run the LLM cost report for this session': 'nfcu_pa_cost_usage',
    'How much did routing save versus all-frontier?': 'nfcu_pa_savings',
    'Show me agent activity and frontier usage across the enterprise': 'nfcu_pa_observability',
    'What happens when someone hits their budget cap?': 'nfcu_pa_budget_guardrail',
    'Show me where we reused an answer instead of calling a model': 'nfcu_pa_cache_reuse',
    'Show me every AI agent and foundry in the enterprise': 'nfcu_pa_agent_inventory',
    'Show me every AI agent running across the enterprise and what it is built on': 'nfcu_pa_agent_inventory',
  },
  signalSequence: ['nfcu_pa_field_sovereignty', 'nfcu_pa_spend_on_track', 'nfcu_pa_kag_provenance'],
  // Spec v2's nine turns. Turn 1 is the greeting, which is seeded rather than
  // sequenced, so this holds turns 2–9.
  askTurnSequence: [
    'nfcu_pa_field_sovereignty',
    'nfcu_pa_kag_provenance',
    'nfcu_pa_routing_logic',
    'nfcu_pa_budget_guardrail',
    'nfcu_pa_cost_usage',
    'nfcu_pa_cache_reuse',
    'nfcu_pa_observability',
    'nfcu_pa_agent_inventory',
  ],
};

export default nfcuPaConfig;
