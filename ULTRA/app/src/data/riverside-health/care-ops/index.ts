/**
 * Riverside Health — the Care Operations persona's data (Dana W.).
 *
 * The persona itself is the healthcare market's shared care-ops persona
 * (markets/healthcare/shared/personas/care-ops); this file is everything
 * Riverside supplies to it: the script, the two signals, the five systems the
 * conversation cites and the stat tiles. Illustrative figures; authored
 * freshness strings, because the demo clock is fixed.
 */
import type { CareOpsData } from '@/markets/healthcare/shared/personas/care-ops/types';

const flows: CareOpsData['flows'] = {
  chatFlows: {
    greeting: {
      ai_message:
        'Good morning, Dana. 2 signals need your attention across the care network this morning. ED boarding is climbing and the discharge pipeline is backing up. Want me to walk you through them?',
      data_sources_used: ['EHR (Epic)', 'Bed Management', 'Staffing Grid'],
      suggested_chips: ['Walk me through the ED boarding signal', 'Show me discharge bottlenecks'],
      confidence: 93,
      capability: 'Proactive Intelligence',
    },
    ed_boarding: {
      user_query: 'Walk me through the ED boarding signal',
      ai_message:
        'ED boarding hit 18 patients (up from a baseline of 6). The driver is inpatient bed availability — 22 discharge orders are written but not executed, so beds are not turning over. This correlates with a delayed AM discharge-rounds start on 4 West.',
      data_sources_used: ['EHR (Epic)', 'Bed Management'],
      suggested_chips: ['What would clear the backlog fastest?', 'Show me discharge bottlenecks'],
      confidence: 91,
      capability: 'Anomaly Detection',
    },
    discharge_bottlenecks: {
      user_query: 'Show me discharge bottlenecks',
      ai_message:
        'The top bottleneck is pharmacy turnaround on discharge meds (avg 2h14m vs. 45m target), followed by transport availability. Clearing pharmacy alone frees an estimated 9 beds by noon.',
      data_sources_used: ['Pharmacy System', 'Transport Dispatch'],
      suggested_chips: ['What would clear the backlog fastest?'],
      confidence: 89,
      capability: 'Predictive Intelligence',
    },
    recommendation: {
      user_query: 'What would clear the backlog fastest?',
      ai_message:
        'Recommended: prioritize the 9 discharge-ready patients with pending pharmacy orders and page the pharmacy lead to expedite. Projected impact: ED boarding down to 7 by 13:00, wait time −38%.',
      data_sources_used: ['Pharmacy System', 'Bed Management'],
      suggested_chips: ['Page the pharmacy lead', 'Show me the discharge list'],
      confidence: 90,
      capability: 'Automated Action',
    },
    // The recommendation's two follow-ups had no turns behind them, so a click
    // fell through to the fuzzy matcher and repeated an earlier answer.
    page_pharmacy: {
      user_query: 'Page the pharmacy lead',
      ai_message:
        'Done. I paged the pharmacy lead with the 9 discharge-ready patients and their pending orders, and copied the 4 West charge nurse. I will confirm here as each order is verified.',
      data_sources_used: ['Pharmacy System'],
      suggested_chips: ['Show me the discharge list'],
      confidence: 90,
      capability: 'Automated Action',
    },
    discharge_list: {
      user_query: 'Show me the discharge list',
      ai_message:
        'The 9 discharge-ready patients waiting on pharmacy: 5 on 4 West, 3 on 3 East and 1 on 5 North. Working the list in that order frees the beds closest to the ED first.',
      data_sources_used: ['EHR (Epic)', 'Pharmacy System'],
      suggested_chips: ['Page the pharmacy lead'],
      confidence: 89,
      capability: 'Predictive Intelligence',
    },
    // What a typed question nothing else matches gets, instead of silence.
    __default__: {
      ai_message:
        "I can't answer that from the care-network data I can see.\n\nI can walk you through the ED boarding signal, show the discharge bottlenecks, or work out what would clear the backlog fastest.",
      data_sources_used: [],
      suggested_chips: ['Walk me through the ED boarding signal', 'Show me discharge bottlenecks', 'What would clear the backlog fastest?'],
      capability: 'Converged Conversation',
    },
  },
  chipToFlowKey: {
    'Walk me through the ED boarding signal': 'ed_boarding',
    'Show me discharge bottlenecks': 'discharge_bottlenecks',
    'What would clear the backlog fastest?': 'recommendation',
    'Page the pharmacy lead': 'page_pharmacy',
    'Show me the discharge list': 'discharge_list',
  },
  askTurnSequence: ['ed_boarding', 'discharge_bottlenecks', 'recommendation'],
  signalSequence: ['ed_boarding', 'discharge_bottlenecks'],
};

export const careOpsData: CareOpsData = {
  flows,
  signals: [
    { id: 'SIG-ED-001', title: 'ED Boarding Surge — 18 Patients', severity: 'critical', impact: 'high', description: 'ED boarding 3× baseline; inpatient beds not turning over.' },
    { id: 'SIG-DC-001', title: 'Discharge Pipeline Backing Up', severity: 'warning', impact: 'medium', description: '22 discharge orders written but not executed.' },
  ],
  dataSources: [
    { id: 'ehr', name: 'EHR (Epic)', status: 'connected', icon: 'database', description: 'Admissions, orders, discharge status and ED boarding', recordCount: 1840000, freshness: '4m ago' },
    { id: 'beds', name: 'Bed Management', status: 'connected', icon: 'monitor', description: 'Bed availability and turnover by unit', recordCount: 412000, freshness: '2m ago' },
    { id: 'staffing', name: 'Staffing Grid', status: 'connected', icon: 'users', description: 'Nursing and support staffing by unit and shift', recordCount: 96000, freshness: '15m ago' },
    { id: 'pharmacy', name: 'Pharmacy System', status: 'connected', icon: 'cog', description: 'Discharge medication orders and turnaround', recordCount: 538000, freshness: '6m ago' },
    { id: 'transport', name: 'Transport Dispatch', status: 'partial', icon: 'route', description: 'Patient transport requests and availability', recordCount: 74000, freshness: '1h ago' },
  ],
  initialChips: ['Walk me through the ED boarding signal', 'Show me discharge bottlenecks', 'What would clear the backlog fastest?'],
  goldenPathChip: {
    greeting: 'Walk me through the ED boarding signal',
    ed_boarding: 'Show me discharge bottlenecks',
    discharge_bottlenecks: 'What would clear the backlog fastest?',
  },
  stats: [
    { id: 'boarding', label: 'ED Boarding', value: '18', trend: '3× baseline', positive: false, icon: 'heart-pulse', iconTone: 'critical', chipText: 'Walk me through the ED boarding signal' },
    { id: 'beds', label: 'Available Beds', value: '4', trend: '22 pending discharge', positive: false, icon: 'bed', iconTone: 'warning', chipText: 'Show me discharge bottlenecks' },
    { id: 'los', label: 'Avg Length of Stay', value: '5.1d', trend: '+0.4d MoM', positive: false, icon: 'timer', iconTone: 'category1', chipText: null },
    { id: 'census', label: 'Inpatient Census', value: '312', trend: '94% capacity', positive: false, icon: 'users', iconTone: 'info', chipText: null },
  ],
  signalToChip: {
    'SIG-ED-001': 'Walk me through the ED boarding signal',
    'SIG-DC-001': 'Show me discharge bottlenecks',
  },
};

export default careOpsData;
