// USSFCU Nadia Hassan — Compliance Analyst. The operator version: run the query,
// drill into a single file, apply the tests, build the checklist/calendar, log
// the complaint. Gated to clientId === 'ussfcu' in PersonaContext.
import ussfcuNadiaChatFlows from '../nadia/chatFlows.json';

const ussfcuNadiaConfig = {
  chatFlows: ussfcuNadiaChatFlows,
  chipToFlowKey: {
    'Next signal': '__next_signal__',

    // Exceptions & file open
    "Show me today's file exceptions": 'ussfcu_nadia_today_exceptions',
    'Open file 20-4471': 'ussfcu_nadia_turn_openfile',
    'Open a member file and build its timeline': 'ussfcu_nadia_turn_openfile',
    'Run a population query': 'ussfcu_nadia_run_population',
    'Show me the ESIGN gap': 'ussfcu_nadia_esign_gap',

    // Procedure & tests
    'Compare to procedure': 'ussfcu_nadia_turn_procedure',
    'Compare this file to procedure': 'ussfcu_nadia_turn_procedure',
    'Run the tests on this file': 'ussfcu_nadia_run_tests',
    'Run the compliance tests on this file': 'ussfcu_nadia_run_tests',
    'Flag the branch intake issue': 'ussfcu_nadia_flag_branch',

    // Checklist & calendar
    'Build the disclosure checklist': 'ussfcu_nadia_turn_checklist',
    'Build the disclosure checklist and calendar': 'ussfcu_nadia_turn_checklist',
    'Document the cure': 'ussfcu_nadia_document_cure',

    // Complaint & reporting
    'Log the fee complaint': 'ussfcu_nadia_turn_complaint',
    'Log this interaction as a complaint': 'ussfcu_nadia_turn_complaint',
    'Generate the daily exception report': 'ussfcu_nadia_exception_report',
    'Send the file to Evelyn': 'ussfcu_nadia_send_evelyn',
    'Next file': 'ussfcu_nadia_next_file',
  },
  signalSequence: ['ussfcu_nadia_signal_1_lateloan', 'ussfcu_nadia_signal_2_esign', 'ussfcu_nadia_signal_3_dissatisfaction'],
  askTurnSequence: [
    'ussfcu_nadia_turn_openfile',
    'ussfcu_nadia_turn_procedure',
    'ussfcu_nadia_turn_checklist',
    'ussfcu_nadia_turn_complaint',
  ],
};

export default ussfcuNadiaConfig;
