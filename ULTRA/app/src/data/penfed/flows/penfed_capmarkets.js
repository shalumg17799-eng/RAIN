// ─── PenFed-only: Capital Markets Risk (Sowmya Ha) ───────────────
// This config is added ONLY to penfedPersonaFlowConfigs below — never to the
// base registry — so the capmarkets persona has no chat flows outside PenFed.
import penfedCapmChatFlows from '../capmarkets/chatFlows.json';

const capmarketsConfig = {
  chatFlows: penfedCapmChatFlows,
  chipToFlowKey: {
    // Step 1 → Step 2 walkthrough
    'Yes, walk me through them': 'turn_1_walkthrough',
    'Next signal': '__next_signal__',

    // Signal-detail chips
    'What is driving the delinquency spike?': 'delinquency_drivers',
    'Show me hedge positions': 'turn_4_hedge_anomaly',
    'Show me the hedge effectiveness signal': 'turn_4_hedge_anomaly',
    'Show me the dealer concentration signal': 'signal_3_dealer',
    'Show me the dealer-level breakdown': 'turn_2_dealer_breakdown',

    // Trigger scenarios
    'What happens if we breach the trigger?': 'turn_3_trigger_scenarios',
    'How do our other trusts compare?': 'trust_compare',
    'What should we do about these dealers?': 'dealer_remediation_action',
    'Are these dealers in our pipeline for 2025-B?': 'dealers_in_2025b',
    'Execute Scenario B': 'execute_scenario_b',
    'Draft a trustee notification for Scenario C': 'trustee_notification_draft',
    'Show me the action set': 'turn_6_actions',

    // Capital + remediation
    'What does this mean for our capital ratio?': 'turn_5_capital_impact',
    'Execute the remediation path': 'turn_6_actions',
    'Generate a board risk summary': 'board_risk_summary',
    'Add the capital impact analysis to the board package': 'board_risk_summary',
    'Add the capital impact analysis': 'board_risk_summary',
    'Prepare the S&P surveillance package': 'sp_surveillance_package',
    'Model additional rate scenarios': 'additional_rate_scenarios',
    'Show me the +50 bps detail': 'q_rate_scenario_50bps',
    'Show me the +100 bps detail': 'additional_rate_scenarios',

    // Hedge follow-ups
    'What are my options to fix the hedge?': 'hedge_fix_options',
    'Model the P&L impact if we lose hedge accounting': 'pnl_no_hedge_accounting',

    // Post-action chips
    'Confirm all three': 'confirm_all_three',
    'Review the dealer brief first': 'review_dealer_brief',
    'Show me the full portfolio summary': 'full_portfolio_summary',

    // Suggested query bar (8)
    'Show me ABS collateral performance across all trusts': 'q_abs_collateral_overview',
    'What is our current interest rate exposure?': 'q_interest_rate_exposure',
    'Compare prepayment speeds: 2024-A vs. 2025-A': 'q_cpr_compare',
    'Which dealer partners are underperforming?': 'q_underperforming_dealers',
    'Model a 50 bps rate increase on the investment portfolio': 'q_rate_scenario_50bps',
    'What is our capital ratio sensitivity to credit losses?': 'q_capital_sensitivity',
    'Prepare the monthly capital markets risk report': 'q_monthly_report',
    'Show me the rating agency timeline and open items': 'q_rating_agency_timeline',

    // KPI tile triggers
    'Show me ABS portfolio outstanding': 'kpi_abs_outstanding',
    'Show me connected data sources': 'kpi_data_sources_overview',
    'Drill into PNFED 2024-A': 'signal_1_abs',

    // Terminal action chips — every chip surfaces a meaningful mock response
    // so the chat thread never dead-ends on an unmapped chip.
    'Edit dealer brief': 'edit_dealer_brief',
    'Save changes': 'save_changes',
    'Draft 2025-B pipeline change memo': 'draft_2025b_pipeline_memo',
    'Draft 2025-B timing memo': 'draft_2025b_timing_memo',
    'Send to legal for review': 'send_to_legal',
    'Send to board secretary': 'send_to_board_secretary',
    'Submit to S&P': 'submit_to_sp',
    'Submit to Fitch': 'submit_to_fitch',
    'Also prepare Fitch package': 'also_prepare_fitch',
    'Send to SVP Treasury': 'send_to_svp_treasury',
    'Export as PDF': 'export_as_pdf',
  },
  signalSequence: ['signal_1_abs', 'signal_2_hedge', 'signal_3_dealer'],
  askTurnSequence: [
    'turn_1_walkthrough',
    'turn_2_dealer_breakdown',
    'turn_3_trigger_scenarios',
    'turn_4_hedge_anomaly',
    'turn_5_capital_impact',
    'turn_6_actions',
  ],
  actionTurnKey: 'turn_6_actions',
  actionConfirmMap: {
    'ACT-CAPM-001': { responseKey: 'ACT-CAPM-001', nextChips: ['Confirm all three', 'Review the dealer brief first'] },
    'ACT-CAPM-002': { responseKey: 'ACT-CAPM-002', nextChips: ['Confirm all three', 'Show me the full portfolio summary'] },
    'ACT-CAPM-003': { responseKey: 'ACT-CAPM-003', nextChips: ['Confirm all three', 'Generate a board risk summary'] },
  },
};

export default capmarketsConfig;
