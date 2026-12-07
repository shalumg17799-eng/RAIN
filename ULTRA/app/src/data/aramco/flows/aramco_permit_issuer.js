// ─── Aramco (TrackLynk.AI): Permit Issuing Authority ──────────────
import aramcoIssChatFlows from '../permit-issuer/chatFlows.json';

const aramcoIssConfig = {
  chatFlows: aramcoIssChatFlows,
  chipToFlowKey: {
    'Show me the permits that lapsed with workers still on location': 'aramco_iss_lapsed',
    'Which permits expire in the next hour?': 'aramco_iss_expiring',
    'Show me the general permit in the confined-space zone': 'aramco_iss_general_permit',
    'Issue an extension with fresh conditions': 'aramco_iss_extension',
    'Why did the night shift not log an extension?': 'aramco_iss_night_shift',
    'Notify the crew and the supervisor': 'aramco_iss_notify',
    'Where is my issue-to-verify time going?': 'aramco_iss_cycle_time',
    'Next signal': '__next_signal__',
  },
  signalSequence: ['aramco_iss_lapsed', 'aramco_iss_general_permit', 'aramco_iss_night_shift'],
  askTurnSequence: [
    'aramco_iss_lapsed',
    'aramco_iss_extension',
    'aramco_iss_general_permit',
    'aramco_iss_notify',
    'aramco_iss_cycle_time',
  ],
  actionTurnKey: 'aramco_iss_extension',
};

export default aramcoIssConfig;
