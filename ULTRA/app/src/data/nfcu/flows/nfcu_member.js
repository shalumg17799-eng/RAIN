// ─── NFCU: Member Self-Service (Elena Ruiz) ──────────────────────
import nfcuMemberChatFlows from '../member/chatFlows.json';

const nfcuMemberConfig = {
  chatFlows: nfcuMemberChatFlows,
  chipToFlowKey: {
    // Greeting follow-ups
    'Tell me why it was declined': 'nfcu_member_step3_decline',
    "What's my balance?": 'nfcu_member_step2_balance',
    'Will I be charged a late fee?': 'nfcu_member_step5_latefee',
    // Balance follow-ups
    'Why was my auto loan payment declined?': 'nfcu_member_step3_decline', // talk track v3
    'Now tell me about the declined payment': 'nfcu_member_step3_decline',
    'Show my pending transactions': 'nfcu_member_transactions',
    "What's my auto loan balance?": 'nfcu_member_autoloan_balance',
    // Decline follow-ups
    "Why isn't my salary being applied?": 'nfcu_member_step4_salary',
    'Can you fix the direct deposit?': 'nfcu_member_step6_fix',
    'Will this happen again next month?': 'nfcu_member_recurrence',
    // Salary / exception follow-ups
    'Fix the direct deposit now': 'nfcu_member_step6_fix',
    'What happens to the held funds?': 'nfcu_member_held_funds',
    'Retry my auto loan payment': 'nfcu_member_step6_fix',
    // Late-fee / predictive follow-ups
    'Do the fix and retry the payment': 'nfcu_member_step6_fix',
    'Just retry with my current balance': 'nfcu_member_retry_only',
    'Remind me tomorrow instead': 'nfcu_member_remind_tomorrow',
    // Action confirmation follow-ups
    'Great, confirm when it posts': 'nfcu_member_confirm_posts',
    'Set this up for my credit card too': 'nfcu_member_creditcard',
    'Anything else I should know?': 'nfcu_member_step7_anything_else',
    // Wrap-up follow-ups
    "Thanks, that's all": 'nfcu_member_thanks',
    'Show my full activity': 'nfcu_member_transactions',
    'Turn on alerts for declined payments': 'nfcu_member_alerts',
    // Suggested query bar (8)
    'Why was my payment declined?': 'nfcu_member_step3_decline',
    'Is my paycheck deposited yet?': 'nfcu_member_step4_salary',
    'Fix my direct deposit': 'nfcu_member_step6_fix',
    'When is my next auto loan payment due?': 'nfcu_member_next_payment',
    'Retry my declined payment': 'nfcu_member_step6_fix',
    'Show my recent transactions': 'nfcu_member_transactions',
  },
  signalSequence: ['nfcu_member_step3_decline', 'nfcu_member_step4_salary', 'nfcu_member_step5_latefee'],
  askTurnSequence: [
    'nfcu_member_step2_balance',
    'nfcu_member_step3_decline',
    'nfcu_member_step4_salary',
    'nfcu_member_step5_latefee',
    'nfcu_member_step6_fix',
    'nfcu_member_step7_anything_else',
  ],
  actionTurnKey: 'nfcu_member_step6_fix',
  actionConfirmMap: {},
};

export default nfcuMemberConfig;
