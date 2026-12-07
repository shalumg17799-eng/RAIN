// ─── Aramco (TrackLynk.AI): Shift Supervisor, Units 2 and 3 ───────
import aramcoSupChatFlows from '../shift-supervisor/chatFlows.json';

const aramcoSupConfig = {
  chatFlows: aramcoSupChatFlows,
  chipToFlowKey: {
    'Show me the expired hot-work permits': 'aramco_sup_expired_permits',
    'What is the status on the Unit 3 confined space?': 'aramco_sup_confined_space',
    'What has been assigned to me?': 'aramco_sup_assigned',
    'Draft the stop-work notice': 'aramco_sup_stop_work',
    'Request an extension with fresh conditions': 'aramco_sup_extension',
    'Who is on location right now?': 'aramco_sup_on_location',
    'Remind the crew of the gas test': 'aramco_sup_gas_reminder',
    'How is my muster point looking?': 'aramco_sup_muster',
    'Next signal': '__next_signal__',
  },
  signalSequence: ['aramco_sup_expired_permits', 'aramco_sup_confined_space', 'aramco_sup_on_location'],
  askTurnSequence: [
    'aramco_sup_expired_permits',
    'aramco_sup_stop_work',
    'aramco_sup_confined_space',
    'aramco_sup_assigned',
    'aramco_sup_muster',
  ],
  actionTurnKey: 'aramco_sup_assigned',
};

export default aramcoSupConfig;
