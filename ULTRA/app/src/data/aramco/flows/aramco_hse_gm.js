// ─── Aramco (TrackLynk.AI): General Manager, HSE ──────────────────
// The six scripted turns are the spec's demo flow verbatim. Chip labels are
// taken from the spec's own follow-up options and suggested prompts, so every
// clickable string in the demo traces back to the specification.
import aramcoHseChatFlows from '../hse-gm/chatFlows.json';

const aramcoHseConfig = {
  chatFlows: aramcoHseChatFlows,
  chipToFlowKey: {
    // Step 1 — situational briefing follow-ups
    'Show the three flagged jobs': 'aramco_hse_flagged_jobs',
    'Show the Unit 3 confined-space entry': 'aramco_hse_confined_space',
    'Why do the headcounts disagree?': 'aramco_hse_trust',
    'Next signal': '__next_signal__',
    // Suggested query prompts (spec §11) — the query-bar entry points
    'What is the riskiest job on site right now?': 'aramco_hse_riskiest_job',
    'Show me every job in a hazard zone without a valid permit.': 'aramco_hse_flagged_jobs',
    'Show me every job running in a hazardous zone without a valid permit.': 'aramco_hse_flagged_jobs',
    'Walk me through the confined-space entry on Unit 3.': 'aramco_hse_confined_space',
    "Can I trust today's headcount, and where does it come from?": 'aramco_hse_trust',
    'Can I trust these numbers?': 'aramco_hse_trust',
    'What are the top three actions to take before the night shift?': 'aramco_hse_actions',
    'What should I act on before the night shift?': 'aramco_hse_actions',
    'During a muster, who is unaccounted for?': 'aramco_hse_muster',
    // Step 2 — permit violation follow-ups
    'Open the evidence for job 1': 'aramco_hse_evidence_job1',
    'Notify the permit issuer': 'aramco_hse_notify_issuer',
    'Show these on the site map': 'aramco_hse_site_map',
    // Step 3 — confined-space follow-ups
    'Remind the crew of the gas test': 'aramco_hse_gas_test_reminder',
    'Who is the standby person?': 'aramco_hse_standby_person',
    'Show the entry and exit log': 'aramco_hse_entry_exit_log',
    // Step 4 — trust and reconciliation follow-ups
    'Show the 28 unmatched people': 'aramco_hse_unmatched_28',
    'Export the reconciliation for audit': 'aramco_hse_export_recon',
    'Which source is usually off?': 'aramco_hse_source_reliability',
    // Step 5 — action follow-ups
    'Hand all three to supervisors': 'aramco_hse_hand_off',
    'Edit action 1': 'aramco_hse_edit_action_1',
    'Add to the shift handover report': 'aramco_hse_handover_report',
    // Step 6 — muster follow-ups
    'Show the 2 with no signal': 'aramco_hse_no_signal_2',
    'Message the zone wardens': 'aramco_hse_message_wardens',
    'Start the incident log': 'aramco_hse_incident_log',
    // Priority signal cards
    'Show me the contractor surge exposure': 'aramco_hse_surge_exposure',
    'Where is verification idle time coming from?': 'aramco_hse_idle_time',
    // Equipment and device health — the third domain pattern. Off the golden
    // path on purpose: the six canonical spec turns stay the walkthrough.
    'How is the compressor on Unit 2?': 'aramco_hse_asset_health',
    'Show me the whole equipment fleet': 'aramco_hse_asset_fleet',
    'Which permits are inside the exclusion radius?': 'aramco_hse_exclusion_permits',
    // Current state, future state and the journey map (spec §8 and §9)
    'How does this work today, without TrackLynk?': 'aramco_hse_current_state',
    'Where does TrackLynk change the picture?': 'aramco_hse_future_state',
    'Walk me through my turnaround day': 'aramco_hse_journey',
    'How long did the last muster actually take?': 'aramco_hse_muster_benchmark',
  },
  // The three priority signal cards, risk-ranked (critical → warning → info).
  signalSequence: ['aramco_hse_trust', 'aramco_hse_surge_exposure', 'aramco_hse_idle_time'],
  // The six-turn guided demo, in spec order.
  askTurnSequence: [
    'aramco_hse_flagged_jobs',
    'aramco_hse_confined_space',
    'aramco_hse_trust',
    'aramco_hse_actions',
    'aramco_hse_muster',
  ],
  actionTurnKey: 'aramco_hse_actions',
};

export default aramcoHseConfig;
