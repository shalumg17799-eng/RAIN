// ─── NFCU: Agent-Assist (David Torres) ───────────────────────────
import nfcuAgentChatFlows from '../agent/chatFlows.json';

const nfcuAgentConfig = {
  chatFlows: nfcuAgentChatFlows,
  chipToFlowKey: {
    // Greeting follow-ups
    'Give me the full breakdown': 'nfcu_agent_step2_breakdown',
    'What do I tell her first?': 'nfcu_agent_what_first',
    'Show her account summary': 'nfcu_agent_account_summary',
    // Breakdown follow-ups
    'How do I explain this simply?': 'nfcu_agent_step3_explain',
    'Is there a late fee risk?': 'nfcu_agent_late_fee_risk',
    'Walk me through the fix': 'nfcu_agent_step5_identity',
    // Explain follow-ups
    "Good, I'll say that": 'nfcu_agent_step4_verify',
    'Now walk me through the fix': 'nfcu_agent_step5_identity',
    'Verify her identity first': 'nfcu_agent_step4_verify',
    // Verification follow-ups
    'Identity confirmed': 'nfcu_agent_step5_identity',
    'Why is this required here?': 'nfcu_agent_why_required',
    'Continue to the fix': 'nfcu_agent_step5_identity',
    // Resolution-outlook follow-ups
    'Do the routing fix and retry': 'nfcu_agent_step6_execute',
    'Just retry for now': 'nfcu_agent_retry_only',
    'Show me the callback risk detail': 'nfcu_agent_callback_risk',
    // Execution follow-ups
    'Confirm to the member': 'nfcu_agent_confirm_member',
    'Add a note to her CRM record': 'nfcu_agent_crm_note',
    'Wrap up the call': 'nfcu_agent_step7_wrapup',
    // Wrap-up follow-ups
    'Save and close': 'nfcu_agent_save_close',
    'Edit the note': 'nfcu_agent_edit_note',
    'Next call': 'nfcu_agent_next_call',
    // Suggested query bar (8)
    "Why was this member's payment declined?": 'nfcu_agent_step2_breakdown',
    'Correlate the decline across her accounts': 'nfcu_agent_step2_breakdown',
    'How do I explain this in plain language?': 'nfcu_agent_step3_explain',
    "What's the compliant resolution?": 'nfcu_agent_compliant_resolution',
    'Prompt the identity verification step': 'nfcu_agent_step4_verify',
    'Retry the payment after the fix': 'nfcu_agent_step6_execute',
    'Log AI vs. human actions for this call': 'nfcu_agent_action_log',
    'Draft my after-call summary': 'nfcu_agent_step7_wrapup',
  },
  signalSequence: ['nfcu_agent_step2_breakdown', 'nfcu_agent_step4_verify', 'nfcu_agent_step7_wrapup'],
  askTurnSequence: [
    'nfcu_agent_step2_breakdown',
    'nfcu_agent_step3_explain',
    'nfcu_agent_step4_verify',
    'nfcu_agent_step5_identity',
    'nfcu_agent_step6_execute',
    'nfcu_agent_step7_wrapup',
  ],
  actionTurnKey: 'nfcu_agent_step6_execute',
  actionConfirmMap: {},
};

export default nfcuAgentConfig;
