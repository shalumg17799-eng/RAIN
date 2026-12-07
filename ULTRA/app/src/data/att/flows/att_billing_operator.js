// ─── AT&T — Billing Operator (Bianca), AI Billing Workbench ──────
import attOpChatFlows from '../billing-operator/chatFlows.json';

const attOpConfig = {
  chatFlows: attOpChatFlows,
  chipToFlowKey: {
    // Step 1 — situational briefing follow-ups
    'Show me the patterns': 'att_op_patterns',
    'What is the biggest dollar risk?': 'att_op_biggest_risk',
    'How much time do I have left?': 'att_op_sla_remaining',
    'Next signal': '__next_signal__',
    // Suggested query prompts (spec §11A) — the query-bar entry points
    'Where does this cycle stand and how much time do I have?': 'att_op_greeting',
    'Where does cycle 2026-02 stand?': 'att_op_greeting',
    'Show me the anomaly patterns by dollar impact': 'att_op_sort_by_impact',
    'Open the Missing AutoPay Discount pattern and explain the root cause': 'att_op_hero_pattern',
    'Can I trust these corrections before I apply them?': 'att_op_trust',
    'Apply the fix to all eligible accounts and log it for audit': 'att_op_apply_fix',
    // Step 2 — pattern grid follow-ups
    'Open Missing AutoPay Discount': 'att_op_hero_pattern',
    'Sort by dollar impact': 'att_op_sort_by_impact',
    'Which has the highest confidence?': 'att_op_highest_confidence',
    // Step 3 — hero pattern follow-ups
    'Can I trust these corrections?': 'att_op_trust',
    'What happens if I wait?': 'att_op_look_ahead',
    'What happens if I do not fix these this cycle?': 'att_op_look_ahead',
    'Show only accounts below 90% confidence': 'att_op_low_confidence_rows',
    // Step 4 — trust follow-ups
    'Apply to accounts above 90% only': 'att_op_apply_above_90',
    'Escalate the low-confidence accounts': 'att_op_escalate_low',
    'Apply Fix to All': 'att_op_apply_fix',
    'Apply the fix to all 87 accounts': 'att_op_apply_fix',
    // Step 5 — look-ahead follow-ups
    'Show the next-highest-impact pattern': 'att_op_next_pattern',
    'What is my fastest path to close the cycle?': 'att_op_fastest_path',
    // Step 6 — action follow-ups
    'Open Duplicate Device Installments': 'att_op_next_pattern',
    'Export the audit report': 'att_op_export_audit',
    'Summarize what I have resolved': 'att_op_close_and_prove',
    'Summarize what I have resolved and export the audit report': 'att_op_close_and_prove',
    // Step 7 — close-and-prove follow-ups
    'Export as PDF': 'att_op_export_pdf',
    'Show escalated items': 'att_op_escalated_items',
    'Return to cycle overview': 'att_op_return_overview',
    // Current state, future state and the journey map (spec §8A and §9A)
    'How does this work today, without the workbench?': 'att_op_current_state',
    'Where does the workbench change the picture?': 'att_op_future_state',
    'Walk me through my cycle': 'att_op_journey',
  },
  // The three signal cards shown on the briefing, in the order the demo ranks
  // them: the hero pattern, then the two critical-severity ones.
  signalSequence: ['att_op_hero_pattern', 'att_op_next_pattern', 'att_op_biggest_risk'],
  // The seven-turn guided demo, in spec §10A order.
  askTurnSequence: [
    'att_op_patterns',
    'att_op_hero_pattern',
    'att_op_trust',
    'att_op_look_ahead',
    'att_op_apply_fix',
    'att_op_close_and_prove',
  ],
  actionTurnKey: 'att_op_apply_fix',
};

export default attOpConfig;
