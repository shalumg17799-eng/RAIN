// USSFCU CEO — pure-executive state-of-the-business flow. Gated to
// clientId === 'ussfcu' in PersonaContext, so this config is safe to keep in
// the base registry (cannot be selected elsewhere).
import ussfcuCeoChatFlows from '../ceo/chatFlows.json';

const ussfcuCeoConfig = {
  chatFlows: ussfcuCeoChatFlows,
  chipToFlowKey: {
    'Next signal': '__next_signal__',

    // Suggested query bar + greeting drill chips
    'Where does the business stand this morning?': 'ussfcu_ceo_where_stands',
    'Walk me through the liquidity signal': 'ussfcu_ceo_turn_liquidity',
    'What happens if this continues?': 'ussfcu_ceo_turn_projection', // talk track v3
    'What happens to liquidity if this continues?': 'ussfcu_ceo_turn_projection',
    'Can I trust these numbers?': 'ussfcu_ceo_turn_trust',
    'Can I trust these numbers this morning?': 'ussfcu_ceo_turn_trust',
    'Trace net income back to source': 'ussfcu_ceo_trace_net_income',
    'Show me membership and growth': 'ussfcu_ceo_turn_membership',
    'What is the national membership opportunity?': 'ussfcu_ceo_national_opportunity',
    'Draft the board briefing': 'ussfcu_ceo_turn_board_briefing',

    // Briefing / Presentation Mode (Presentation Mode is a later build phase)
    'Open the full briefing': 'ussfcu_ceo_turn_full_briefing',
    'Export as document': 'ussfcu_ceo_export_document',
    'Add a recommendation slide': 'ussfcu_ceo_add_recommendation',
  },
  signalSequence: ['ussfcu_ceo_signal_1_liquidity', 'ussfcu_ceo_signal_2_membership', 'ussfcu_ceo_signal_3_trust'],
  askTurnSequence: [
    'ussfcu_ceo_turn_liquidity',
    'ussfcu_ceo_turn_projection',
    'ussfcu_ceo_turn_trust',
    'ussfcu_ceo_trace_net_income',
    'ussfcu_ceo_turn_membership',
    'ussfcu_ceo_turn_board_briefing',
  ],
  actionTurnKey: 'ussfcu_ceo_turn_board_briefing',
  actionConfirmMap: {
    'ACT-USSFCU-CEO-001': { responseKey: 'ACT-USSFCU-CEO-001', nextChips: ['Open the full briefing', 'Export as document', 'Add a recommendation slide'] },
    'ACT-USSFCU-CEO-002': { responseKey: 'ACT-USSFCU-CEO-002', nextChips: ['Open the full briefing', 'Export as document', 'Add a recommendation slide'] },
  },
};

export default ussfcuCeoConfig;
