// ─── NFCU: Quality & Member Experience (Janelle Moreau) ──────────
import nfcuWfChatFlows from '../workforce/chatFlows.json';

const nfcuWfConfig = {
  chatFlows: nfcuWfChatFlows,
  chipToFlowKey: {
    // Signal walkthrough
    'Walk me through the compliance issue': 'nfcu_wf_turn_1_compliance_detail',
    'Show me the repeat contact data': 'nfcu_wf_turn_3_repeat_contacts',
    'Which agents are at risk?': 'nfcu_wf_signal_3_burnout',
    // Golden path out of remediation: names the signal, because 'Next signal'
    // counts signals visited and the path reaches here by chips, not signals.
    'Show me the repeat-contact signal': 'nfcu_wf_signal_2_repeat_contact',
    'Next signal': '__next_signal__',
    // Compliance detail
    'Which accounts need remediation?': 'nfcu_wf_turn_2_remediation',
    'Recommend a fix': 'nfcu_wf_turn_2_remediation',
    'Show me the agent breakdown': 'nfcu_wf_turn_1_compliance_detail',
    'How does this affect our compliance posture?': 'nfcu_wf_turn_1_compliance_detail',
    // Remediation actions
    'Approve the script revert': 'nfcu_wf_act_script_revert',
    'Show me the 8 accounts needing callbacks': 'nfcu_wf_act_remediation',
    'Generate a compliance incident report': 'nfcu_wf_act_compliance_report',
    // Repeat contacts
    'What should we tell agents?': 'nfcu_wf_agent_coaching',
    'Show me the member impact': 'nfcu_wf_turn_3_repeat_contacts',
    'When is the IT fix expected?': 'nfcu_wf_turn_3_repeat_contacts',
    'How much is this costing us?': 'nfcu_wf_cost_impact',
    'Have Finance refresh the Q1 cost model': 'nfcu_wf_cost_impact_resolved',
    'Push the script note to agents': 'nfcu_wf_agent_coaching',
    // Quality
    'Show me interaction quality scores': 'nfcu_wf_quality_scores',
    'Show me quality scores by team this week': 'nfcu_wf_quality_scores',
    'Which agents need coaching?': 'nfcu_wf_quality_scores',
    'Show me sentiment trends by queue': 'nfcu_wf_quality_scores',
    'What are the top 5 call drivers today?': 'nfcu_wf_quality_scores',
    'Show me member complaints by category': 'nfcu_wf_quality_scores',
    'Which process steps have the lowest adherence?': 'nfcu_wf_turn_1_compliance_detail',
    'Generate a quality scorecard': 'nfcu_wf_quality_scorecard',
    'Generate a quality scorecard for my team': 'nfcu_wf_quality_scorecard',
    'Generate a quality scorecard for my leadership meeting': 'nfcu_wf_quality_scorecard',
    'Compare FCR this month vs. last month': 'nfcu_wf_turn_3_repeat_contacts',
  },
  signalSequence: ['nfcu_wf_signal_1_compliance', 'nfcu_wf_signal_2_repeat_contact', 'nfcu_wf_signal_3_burnout'],
  askTurnSequence: ['nfcu_wf_turn_1_compliance_detail', 'nfcu_wf_turn_2_remediation', 'nfcu_wf_turn_3_repeat_contacts'],
  actionTurnKey: 'nfcu_wf_turn_2_remediation',
  actionConfirmMap: {
    'ACT-NFCU-WF-001': { responseKey: 'ACT-NFCU-WF-001', nextChips: ['Show me the 8 accounts needing callbacks', 'Generate a compliance incident report'] },
    'ACT-NFCU-WF-002': { responseKey: 'ACT-NFCU-WF-002', nextChips: ['Generate a compliance incident report', 'Next signal'] },
  },
};

export default nfcuWfConfig;
