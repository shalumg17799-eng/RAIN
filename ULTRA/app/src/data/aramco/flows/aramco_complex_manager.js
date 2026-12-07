// ─── Aramco (TrackLynk.AI): Complex Manager (site VP) ─────────────
import aramcoCmChatFlows from '../complex-manager/chatFlows.json';

const aramcoCmConfig = {
  chatFlows: aramcoCmChatFlows,
  chipToFlowKey: {
    'Show me safety exposure by unit': 'aramco_cm_unit_rollup',
    'What is the schedule versus safety trade-off?': 'aramco_cm_schedule_safety',
    'Why are the headcounts disagreeing?': 'aramco_cm_headcount',
    'What happens at the next surge?': 'aramco_cm_surge',
    "What would I tell the board's safety committee today?": 'aramco_cm_board',
    'Assemble the committee pack': 'aramco_cm_committee_pack',
    'Next signal': '__next_signal__',
  },
  signalSequence: ['aramco_cm_unit_rollup', 'aramco_cm_headcount', 'aramco_cm_surge'],
  askTurnSequence: [
    'aramco_cm_unit_rollup',
    'aramco_cm_schedule_safety',
    'aramco_cm_surge',
    'aramco_cm_board',
    'aramco_cm_committee_pack',
  ],
  actionTurnKey: 'aramco_cm_committee_pack',
};

export default aramcoCmConfig;
