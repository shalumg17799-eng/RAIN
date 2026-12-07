/**
 * Persona: Operations & Analytics (Maya J.) — the generic financial-services
 * "ops" persona, shared across clients that don't override it.
 *
 * This module is the single source of truth for the persona: identity, flows,
 * signals, data sources, UI config, and the context-panel / inline-component
 * switchboard that used to live as `contextPanelRegistries.ops` /
 * `inlineComponentRegistries.ops` inside the 1,276-line AskTheAI god-screen.
 */

import type { PersonaManifest } from '@core/types';

import { sharedPersonaFlows } from '@/data/financial-services/flows/shared';
import signals from '@/data/financial-services/signals.json';
import dataSources from '@/data/financial-services/dataSources.json';
import capabilityCallouts from '@/data/financial-services/capabilityCallouts.json';

// Context-panel components (generic, shared across personas).
import MortgageFunnelBar from '@/components/charts/MortgageFunnelBar';
import SegmentBreakdownTable from '@/components/tables/SegmentBreakdownTable';
import ChurnRiskTable from '@/components/tables/ChurnRiskTable';
import AnomalyResultsTable from '@/components/tables/AnomalyResultsTable';

import { sharedPersonaPages, sharedPersonaDataSources } from '../pages';
import behavioralAnalytics from '@/data/financial-services/behavioral_analytics.json';
import mortgageFunnel from '@/data/financial-services/mortgage_funnel.json';
import autoLoanTrends from '@/data/financial-services/auto_loan_trends.json';
import { spec } from '@core/catalog/bespoke';
import { normalizeSignal } from '@core/contract/signal';
import { guidedDemo } from '@/data/financial-services/guidedDemo';

/**
 * Factory: the generic ops persona is shared across clients. `clientId` selects
 * the client-specific flow overrides (PenFed ships its own ops chatFlows); all
 * other clients get the base flows. Signals/UI/components are client-agnostic.
 */
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
/** '2026-03-21' → 'Mar 21', without a timezone shift. */
const dayLabel = (iso: string) => `${MONTHS[Number(iso.slice(5, 7)) - 1]} ${Number(iso.slice(8, 10))}`;

/** Step 4 (income verification) completion by day, as a trend against the 60% line the chart has always flagged. */
const STEP4_FLOOR = 60;
const step4Points = mortgageFunnel.daily_data.map((day) => ({ label: dayLabel(day.date), value: Math.round(day.steps[3].completion_rate * 100) }));
const step4Below = step4Points.filter((p) => p.value < STEP4_FLOOR).length;
const step4Chart = spec('trend_chart', {
  points: step4Points,
  format: { suffix: '%' },
  target: STEP4_FLOOR,
  targetLabel: `${STEP4_FLOOR}% floor`,
  summary: `Step 4 completion was below ${STEP4_FLOOR}% on ${step4Below} of the last ${step4Points.length} days; it is ${step4Points[step4Points.length - 1].value}% today.`,
  tone: 'worsening',
  tableCaption: 'Step 4 completion rate by day',
});

/** Auto loan inquiry abandonment by week. */
const autoLoanPoints = autoLoanTrends.weekly_data.map((week) => ({ label: `W${week.week.split('W')[1]}`, value: Math.round(week.abandonment_rate * 100) }));
const autoLoanChart = spec('trend_chart', {
  points: autoLoanPoints,
  format: { suffix: '%' },
  summary: `Auto loan inquiry abandonment rose from ${autoLoanPoints[0].value}% to ${autoLoanPoints[autoLoanPoints.length - 1].value}% in ${autoLoanPoints.length} weeks.`,
  tone: 'worsening',
  tableCaption: 'Auto loan inquiry abandonment rate by week',
});

export default function createOpsManifest(clientId: string): PersonaManifest {
  const flows = sharedPersonaFlows(clientId, 'ops');

  return {
  id: 'ops',
  clientId,
  marketId: 'financial-services',

  identity: { name: 'Maya J.', initials: 'MJ', role: 'Operations & Analytics', greeting: 'Maya' },
  guidedDemo,
  capabilities: [
    'Proactive Intelligence',
    'Converged Conversation',
    'Friction Observability',
    'Predictive Intelligence',
    'Anomaly Detection',
    'Automated Action',
  ],

  flows,
  signals: signals as PersonaManifest['signals'],
  dataSources: sharedPersonaDataSources(clientId, 'ops') ?? (dataSources as PersonaManifest['dataSources']),

  layout: 'split',

  pages: sharedPersonaPages(clientId),

  ui: {
    greetingFlowKey: 'greeting',
    initialChips: [
      'Yes, walk me through them',
      "What's driving the mortgage drop-off?",
      'Which members are most at risk of leaving?',
      'Tell me about the CD complaint cluster',
      'Scan for anomalies across systems',
    ],
    goldenPathChip: {
      greeting: "What's driving the mortgage drop-off?",
      turn_1_mortgage_dropoff: "Yes, show me who's affected",
      turn_2_segmentation: 'Not yet — show me more',
      turn_3_predictive: 'Scan for anomalies across systems',
      turn_5_anomaly_detection: 'Help me act on this',
    },
    flowKeyToCapabilityTrigger: {
      greeting: 'home_load',
      signal_1_mortgage: 'home_load',
      turn_1_mortgage_dropoff: 'ask_turn_1',
      turn_2_segmentation: 'ask_turn_2',
      turn_3_predictive: 'ask_turn_3',
      turn_5_anomaly_detection: 'ask_turn_4',
      turn_4_actions: 'ask_turn_5',
    },
    stats: [
      { id: 'members', label: 'Active Members', value: '2,304', trend: '+12%', positive: true, icon: 'users', iconTone: 'info', chipText: 'Show me active member breakdown' },
      { id: 'alerts', label: 'Alerts', value: '3', trend: '2 critical', positive: false, icon: 'alert-triangle', iconTone: 'warning', chipText: 'Summarize active alerts' },
      { id: 'processes', label: 'Processes', value: '456K', trend: '99.2%', positive: true, icon: 'cpu', iconTone: 'category1', chipText: 'Show process health' },
      { id: 'sources', label: 'Data Sources', value: '8', trend: '7 active', positive: true, icon: 'database', iconTone: 'category2', chipText: null },
    ],
    signalToChip: {
      'SIG-001': "What's driving the mortgage drop-off?",
      'SIG-002': 'Tell me about the auto loan trend',
      'SIG-003': 'Tell me about the CD complaint cluster',
    },
    capabilityCallouts: capabilityCallouts as PersonaManifest['ui']['capabilityCallouts'],
  },

  // ─── the relocated switchboard ──────────────────────────────
  contextPanel: {
    1: () => <MortgageFunnelBar behavioralAnalytics={behavioralAnalytics} />,
    // The tables draw the client's own turn data (PenFed's differs).
    2: () => <SegmentBreakdownTable data={flows.chatFlows.turn_2_segmentation.ui_components_to_render[0]} />,
    3: () => <ChurnRiskTable data={flows.chatFlows.turn_3_predictive.ui_components_to_render[0]} />,
    4: () => <AnomalyResultsTable data={flows.chatFlows.turn_5_anomaly_detection.ui_components_to_render[0]} />,
    5: 'actions',
  },

  answers: (msg, sigs) => {
    const out = [];
    if (msg.flowKey === 'signal_1_mortgage') out.push(step4Chart);
    if (msg.flowKey === 'signal_2_auto_loan') out.push(autoLoanChart);
    if (msg.flowKey === 'signal_3_cd_complaint') {
      const signal = sigs.find((s) => s.id === 'SIG-003');
      if (signal) out.push(spec("signal_card", { signal: normalizeSignal(signal) }));
    }
    return out.length ? out : undefined;
  },
  };
}
