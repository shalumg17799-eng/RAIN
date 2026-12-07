// ─── NFCU: Workforce Analyst (Derek Whitfield) ───────────────────
import nfcuAnaChatFlows from '../analyst/chatFlows.json';

const nfcuAnaConfig = {
  chatFlows: nfcuAnaChatFlows,
  chipToFlowKey: {
    // Signal walkthrough
    'Walk me through the tax season risk': 'nfcu_ana_turn_1_tax_season',
    'Show me the training cohort data': 'nfcu_ana_turn_3_cohort',
    'Next signal': '__next_signal__',
    // Tax season
    'What are my options to close the gap?': 'nfcu_ana_turn_2_what_if',
    'Run a what-if with 15 overtime shifts': 'nfcu_ana_turn_2_what_if',
    'Show me which queues are most impacted': 'nfcu_ana_turn_1_tax_season',
    'How did we handle it last year?': 'nfcu_ana_turn_1_tax_season',
    // Scenarios
    'Go with the hybrid option': 'nfcu_ana_act_hybrid_confirm',
    'Show me cross-trainable agents': 'nfcu_ana_cross_trainable_agents',
    'What about the new hire cohort?': 'nfcu_ana_turn_3_cohort',
    'Model a fourth scenario': 'nfcu_ana_fourth_scenario',
    'Add an agency-rate constraint and re-model': 'nfcu_ana_fourth_scenario_resolved',
    // Cohort
    'Which agents are furthest behind?': 'nfcu_ana_turn_3_cohort',
    'Schedule targeted coaching': 'nfcu_ana_turn_3_cohort',
    'Can any of them handle tax season volume?': 'nfcu_ana_turn_3_cohort',
    // Budget & reporting
    'What is my overtime trajectory?': 'nfcu_ana_ot_trajectory',
    'Forecast next week\'s volume by 15-minute interval': 'nfcu_ana_turn_1_tax_season',
    'Show me force-to-load ratio by queue': 'nfcu_ana_turn_1_tax_season',
    'Compare actual vs. forecast accuracy this month': 'nfcu_ana_schedule_adherence',
    'Which shifts are understaffed this week?': 'nfcu_ana_turn_2_what_if',
    'What is my agent attrition trend?': 'nfcu_ana_ot_trajectory',
    'Show me schedule adherence by team': 'nfcu_ana_schedule_adherence',
    'Generate the weekly workforce report': 'nfcu_ana_weekly_report',
    'Model staffing for a 20% volume increase': 'nfcu_ana_turn_2_what_if',
  },
  signalSequence: ['nfcu_ana_signal_1_tax_season', 'nfcu_ana_signal_2_training', 'nfcu_ana_signal_3_ot_budget'],
  askTurnSequence: ['nfcu_ana_turn_1_tax_season', 'nfcu_ana_turn_2_what_if', 'nfcu_ana_turn_3_cohort'],
  actionTurnKey: 'nfcu_ana_turn_2_what_if',
  actionConfirmMap: {
    'ACT-NFCU-ANA-001': { responseKey: 'ACT-NFCU-ANA-001', nextChips: ['Generate the weekly workforce report', 'Show me cross-trainable agents', 'Show me the training cohort data'] },
  },
};

export default nfcuAnaConfig;
