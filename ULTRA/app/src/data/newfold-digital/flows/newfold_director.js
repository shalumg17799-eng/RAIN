// ─── Newfold Digital: Director, Global Customer Care (Marisol Castellano) ──
import newfoldDirChatFlows from '../director/chatFlows.json';

const newfoldDirConfig = {
  chatFlows: newfoldDirChatFlows,
  chipToFlowKey: {
    // Greeting walkthrough
    'Walk me through the service level issue': 'newfold_dir_signal_1_service',
    'Show me the consolidation risk': 'newfold_dir_signal_2_consolidation',
    'What is my churn exposure?': 'newfold_dir_signal_3_churn',
    'Next signal': '__next_signal__',
    // Service-level signal follow-ups
    'What are my options to stabilize both brands?': 'newfold_dir_turn_2_scenarios',
    'Show me the cascade impact': 'newfold_dir_cascade_impact',
    'Which brand should I prioritize?': 'newfold_dir_brand_priority',
    'How does this compare to last quarter?': 'newfold_dir_quarter_compare',
    // Scenario follow-ups
    'Execute Scenario C': 'newfold_dir_act_scenario_c',
    'Show me the save-desk impact': 'newfold_dir_save_desk_impact',
    'What about the consolidation risk?': 'newfold_dir_consolidation_detail',
    'Model a fourth scenario': 'newfold_dir_fourth_scenario',
    // Consolidation follow-ups
    'What are my options to accelerate?': 'newfold_dir_accelerate',
    'Show me the 3 failing flows': 'newfold_dir_failing_flows',
    'What happens if we miss the license window?': 'newfold_dir_license_window',
    'Draft an escalation to the SI partner': 'newfold_dir_act_si_escalation',
    // Escalation follow-ups
    'Review and send manually': 'newfold_dir_send_manual',
    'Show me the churn exposure': 'newfold_dir_signal_3_churn',
    'Compare this pace to industry benchmarks': 'newfold_dir_benchmarks',
    // Weekly report follow-ups
    'Generate my weekly leadership report': 'newfold_dir_weekly_report',
    'Export as PDF': 'newfold_dir_report_pdf',
    'Add a recommendation section': 'newfold_dir_report_recommendation',
    'Show me the churn detail': 'newfold_dir_churn_detail',
    "Compare to last month's report": 'newfold_dir_month_compare',
    // Month-compare follow-ups
    'What should I prioritize this week?': 'newfold_dir_prioritize_week',
    'Drill into the churn data': 'newfold_dir_churn_detail',
    'Show me the save-rate driver': 'newfold_dir_save_rate_driver',
    'Export the comparison': 'newfold_dir_export_comparison',
    // Always-visible suggested-query bar
    'Show me service levels across all brands': 'newfold_dir_signal_1_service',
    'Which brand needs attention right now?': 'newfold_dir_signal_1_service',
    'What is my consolidation status?': 'newfold_dir_signal_2_consolidation',
    'Show me cost per contact trend': 'newfold_dir_cost_trend',
    'What is my churn and save exposure this week?': 'newfold_dir_signal_3_churn',
    'Compare brand performance this week versus last week': 'newfold_dir_signal_1_service',
    'What is my overtime budget exposure?': 'newfold_dir_budget_exposure',
  },
  signalSequence: ['newfold_dir_signal_1_service', 'newfold_dir_signal_2_consolidation', 'newfold_dir_signal_3_churn'],
  askTurnSequence: ['newfold_dir_signal_1_service', 'newfold_dir_turn_2_scenarios', 'newfold_dir_consolidation_detail', 'newfold_dir_act_si_escalation', 'newfold_dir_weekly_report'],
  actionTurnKey: 'newfold_dir_act_scenario_c',
};

export default newfoldDirConfig;
