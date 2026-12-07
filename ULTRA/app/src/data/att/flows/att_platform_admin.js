// ─── AT&T — Platform Admin (Aria), AI Billing Workbench ──────────
import attAdmChatFlows from '../platform-admin/chatFlows.json';

const attAdmConfig = {
  chatFlows: attAdmChatFlows,
  chipToFlowKey: {
    // Step 1 — fleet health follow-ups
    'Why is Root Cause Analysis degraded?': 'att_adm_diagnose',
    'Why is the Root Cause Analysis agent degraded?': 'att_adm_diagnose',
    'Show latency trends': 'att_adm_latency_trends',
    'What is driving anomalies this cycle?': 'att_adm_root_causes',
    'Next signal': '__next_signal__',
    // Suggested query prompts (spec §11B)
    'Are all the AI agents healthy right now?': 'att_adm_greeting',
    'Why is response time elevated on the Root Cause Analysis agent?': 'att_adm_diagnose',
    'What is the dominant root cause of anomalies this cycle?': 'att_adm_root_causes',
    'Will the next retraining improve tax-rule detection, and by how much?': 'att_adm_forecast',
    'Raise the auto-resolve threshold and show me the review-load trade-off': 'att_adm_threshold',
    // Step 2 — diagnosis follow-ups
    'What is causing the anomalies themselves?': 'att_adm_root_causes',
    'Should I retrain early?': 'att_adm_should_retrain',
    'Show error-rate history': 'att_adm_error_history',
    // Step 3 — root-cause follow-ups
    'Will retraining improve tax detection?': 'att_adm_forecast',
    'Will retraining improve detection, and by how much?': 'att_adm_forecast',
    'Harden sync detection': 'att_adm_harden_sync',
    'Show which agents handle each cause': 'att_adm_agents_by_cause',
    // Step 4 — forecast follow-ups
    'Trigger early retraining': 'att_adm_retrain',
    'Trigger early retraining now': 'att_adm_retrain',
    'Keep the March 1 schedule': 'att_adm_keep_schedule',
    'Raise the auto-resolve threshold': 'att_adm_threshold',
    'Raise the high-confidence auto-resolve threshold to 92%': 'att_adm_threshold',
    // Step 5 — threshold follow-ups
    'Confirm and save': 'att_adm_confirm_save',
    'Keep it at 90%': 'att_adm_keep_90',
    'Require SME approval for high-risk': 'att_adm_sme_high_risk',
    // Step 6 — commit follow-ups
    'Notify operators': 'att_adm_notify_operators',
    'Return to agent health': 'att_adm_return_health',
    'Save all configuration': 'att_adm_save_all',
    // Current state, future state and the journey map (spec §8B and §9B)
    'How does platform tuning work today, without the console?': 'att_adm_current_state',
    'Where does the console change the picture?': 'att_adm_future_state',
    'Walk me through the decision': 'att_adm_journey',
  },
  // The five admin signal cards; the briefing renders the first three.
  signalSequence: ['att_adm_diagnose', 'att_adm_root_causes', 'att_adm_forecast'],
  // The six-turn guided demo, in spec §10B order.
  askTurnSequence: [
    'att_adm_diagnose',
    'att_adm_root_causes',
    'att_adm_forecast',
    'att_adm_threshold',
    'att_adm_retrain',
  ],
  actionTurnKey: 'att_adm_retrain',
};

export default attAdmConfig;
