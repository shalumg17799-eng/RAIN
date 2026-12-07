// ─── Newfold Digital: Contact Center Operations Manager (Sofia Reyes) ──
import newfoldOpsChatFlows from '../ops/chatFlows.json';

const newfoldOpsConfig = {
  chatFlows: newfoldOpsChatFlows,
  chipToFlowKey: {
    'Yes, walk me through them': 'newfold_ops_walkthrough',
    'What caused the renewal spike?': 'newfold_ops_spike_cause',
    'Show me the save-desk status': 'newfold_ops_savedesk_status',
    'Next signal': '__next_signal__',
    // Walkthrough follow-ups
    'What should we do?': 'newfold_ops_recommendations',
    'Who are these customers?': 'newfold_ops_customers',
    'How does this compare to the last renewal cycle?': 'newfold_ops_compare_cycle',
    // Compare-cycle follow-ups
    'Show me save-desk load right now': 'newfold_ops_savedesk_status',
    'Can we deflect the simple ones?': 'newfold_ops_deflect',
    // Recommendation actions
    'Activate the cross-trained agents': 'newfold_ops_act_agents',
    'Enable the billing explainer and callback': 'newfold_ops_act_explainer',
    'Draft the notification rule': 'newfold_ops_act_notification',
    // Agent-reroute follow-ups
    'Yes, enable the explainer and callback': 'newfold_ops_act_explainer',
    'Show me the second signal': 'newfold_ops_signal_2_outage',
    'Monitor and report back in 30 min': 'newfold_ops_monitor',
    // Outage follow-ups
    'Push a known-issue macro to agents': 'newfold_ops_act_macro',
    'Who is affected?': 'newfold_ops_affected',
    'When is the fix expected?': 'newfold_ops_fix_eta',
    'Show me the save-desk signal': 'newfold_ops_signal_3_savedesk',
    // Save-desk follow-ups
    'Draft the tailored save offers': 'newfold_ops_act_offers',
    'Show me the highest-value at-risk accounts': 'newfold_ops_highest_value',
    'Add save agents from another queue': 'newfold_ops_add_agents',
    'Generate my daily ops report': 'newfold_ops_daily_report',
    // Always-visible suggested-query bar
    'What is my service level right now?': 'newfold_ops_service_level',
    'Show me queue performance by channel': 'newfold_ops_queue_channel',
    'What is driving the renewals spike?': 'newfold_ops_spike_cause',
    "Compare today's volume to the last renewal cycle": 'newfold_ops_compare_cycle',
    'Show me save-desk load and at-risk accounts': 'newfold_ops_savedesk_status',
    'Forecast this afternoon\'s staffing needs': 'newfold_ops_forecast_staffing',
    'Which agents are idle?': 'newfold_ops_idle_agents',
  },
  signalSequence: ['newfold_ops_walkthrough', 'newfold_ops_signal_2_outage', 'newfold_ops_signal_3_savedesk'],
  askTurnSequence: ['newfold_ops_walkthrough', 'newfold_ops_compare_cycle', 'newfold_ops_recommendations', 'newfold_ops_act_agents', 'newfold_ops_signal_2_outage'],
  actionTurnKey: 'newfold_ops_act_agents',
};

export default newfoldOpsConfig;
