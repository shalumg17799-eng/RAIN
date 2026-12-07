// ─── USSFCU-only: Chief Financial Officer (Sylvia Reyes) ─────────
// Data-governance / audit story. Gated to clientId === 'ussfcu' in PersonaContext,
// so this config is safe to keep in the base registry (cannot be selected elsewhere).
import ussfcuCfoChatFlows from '../cfo/chatFlows.json';

const ussfcuCfoConfig = {
  chatFlows: ussfcuCfoChatFlows,
  chipToFlowKey: {
    'Next signal': '__next_signal__',

    // Suggested query bar + greeting drill chips
    "Why doesn't my loan-loss number match Lending?": 'ussfcu_cfo_turn_show_break',
    'Show me where the numbers break': 'ussfcu_cfo_turn_show_break',
    'Show me the data flow from the core to Tableau': 'ussfcu_cfo_turn_data_flow',
    'Show me the data flow that produced this': 'ussfcu_cfo_turn_data_flow',
    'Which board figures have no lineage?': 'ussfcu_cfo_highest_risk_figures',
    'Which figures are highest risk?': 'ussfcu_cfo_highest_risk_figures',
    'Reconcile the portfolio balance to one governed number': 'ussfcu_cfo_reconcile_parity',
    'Reconcile this to one governed number': 'ussfcu_cfo_reconcile_parity',
    'How long until the audit closes?': 'ussfcu_cfo_audit_timeline',
    'How many hours are we spending on manual reconciliation?': 'ussfcu_cfo_time_cost',
    'How much time is this costing us?': 'ussfcu_cfo_time_cost',
    'Generate the audit evidence package': 'ussfcu_cfo_turn_evidence_package',
    'Draft the data-governance remediation plan': 'ussfcu_cfo_turn_remediation_plan',

    // Parity
    "Why don't the CFO and Lending figures match?": 'ussfcu_cfo_turn_parity_gap',
    'Show me the CFO and Lending parity gap': 'ussfcu_cfo_turn_parity_gap',
    'Show me the CFO-Lending parity gap': 'ussfcu_cfo_turn_parity_gap', // legacy alias
    'Who has been seeing which figure?': 'ussfcu_cfo_who_sees_what',

    // Reconciliation drill
    'Why are these systems out of sync?': 'ussfcu_cfo_systems_out_of_sync',
    'Reconcile the loan-loss figure now': 'ussfcu_cfo_reconcile_now',

    // Lineage drill
    'What would full lineage do for the audit?': 'ussfcu_cfo_turn_full_lineage',
    'Fix the worst gap first': 'ussfcu_cfo_fix_worst_gap',
    'What does remediation require?': 'ussfcu_cfo_remediation_requires',

    // Evidence package
    'Route it and notify Lending': 'ussfcu_cfo_route_and_notify',
    'Show me what is still open': 'ussfcu_cfo_whats_open',

    // Remediation plan branches
    'Export for the leadership event': 'ussfcu_cfo_export_leadership',
    'Add a budget estimate': 'ussfcu_cfo_budget_estimate',
    'Show me the access-routing detail': 'ussfcu_cfo_access_routing',
    'Compare to peer audit benchmarks': 'ussfcu_cfo_peer_benchmarks',
  },
  signalSequence: ['ussfcu_cfo_signal_1_loanloss', 'ussfcu_cfo_signal_2_parity', 'ussfcu_cfo_signal_3_lineage'],
  askTurnSequence: [
    'ussfcu_cfo_turn_show_break',
    'ussfcu_cfo_turn_data_flow',
    'ussfcu_cfo_turn_full_lineage',
    'ussfcu_cfo_turn_parity_gap',
    'ussfcu_cfo_turn_evidence_package',
    'ussfcu_cfo_turn_remediation_plan',
  ],
  actionTurnKey: 'ussfcu_cfo_turn_evidence_package',
  actionConfirmMap: {
    'ACT-USSFCU-CFO-001': { responseKey: 'ACT-USSFCU-CFO-001', nextChips: ['Draft the data-governance remediation plan', 'Show me what is still open'] },
    'ACT-USSFCU-CFO-002': { responseKey: 'ACT-USSFCU-CFO-002', nextChips: ['Draft the data-governance remediation plan', 'Show me what is still open'] },
  },
};

export default ussfcuCfoConfig;
