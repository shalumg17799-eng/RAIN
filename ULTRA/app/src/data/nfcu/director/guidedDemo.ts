/**
 * The NFCU director's guided demo, read by its manifest as `guidedDemo`; played by
 * src/demo/DemoRunner.js.
 * Its checklist is the six-capability list the overlay showed before steps
 * moved out of shared code.
 */
import type { GuidedDemo, GuidedDemoStep } from '@core/types';

// ─── NFCU Director (Marcus T.) — Intraday demo, 9 steps ────────────
const steps: GuidedDemoStep[] = [
  {
    label: 'Open Intraday Dashboard — Executive view',
    actions: [
      { type: 'navigate', path: '/?intraday=1' },
      { type: 'waitTyping' },
      { type: 'sleep', ms: 2500 },
    ],
  },
  {
    label: 'Step 1 — Live Intraday Status',
    actions: [
      { type: 'submitQuery', query: 'Show me the live intraday status' },
      { type: 'waitTyping' },
      { type: 'sleep', ms: 2500 },
    ],
  },
  {
    label: 'Step 2 — SIP impact across teams',
    actions: [
      { type: 'clickChip', partial: 'SIP impact' },
      { type: 'waitTyping' },
      { type: 'sleep', ms: 2500 },
    ],
  },
  {
    label: 'Step 3 — Rate promotion impact',
    actions: [
      { type: 'clickChip', partial: 'rate promotion impact' },
      { type: 'waitTyping' },
      { type: 'sleep', ms: 2500 },
    ],
  },
  {
    label: 'Step 4 — Scenarios for cross-team stabilization',
    actions: [
      { type: 'clickChip', partial: 'are my options' },
      { type: 'waitTyping' },
      { type: 'sleep', ms: 2500 },
    ],
  },
  {
    label: 'Step 5 — Execute Plan C across teams',
    actions: [
      { type: 'clickChip', partial: 'Execute Plan C' },
      { type: 'waitTyping' },
      { type: 'sleep', ms: 2500 },
    ],
  },
  {
    label: 'Step 6 — COO briefing',
    actions: [
      { type: 'clickChip', partial: 'tell the COO' },
      { type: 'waitTyping' },
      { type: 'sleep', ms: 2500 },
    ],
  },
  {
    label: 'Step 7 — Historical incidents (ROI evidence)',
    actions: [
      { type: 'clickChip', partial: 'historical incidents' },
      { type: 'waitTyping' },
      { type: 'sleep', ms: 2500 },
    ],
  },
  {
    label: 'Data Sources — Cross-source integrations',
    actions: [
      { type: 'navigate', path: '/data-sources' },
      { type: 'sleep', ms: 4000 },
      { type: 'navigate', path: '/?intraday=1' },
      { type: 'sleep', ms: 1500 },
    ],
  },
];

export const guidedDemo: GuidedDemo = { steps, capabilities: [
    'Proactive Intelligence',
    'Converged Conversation',
    'Friction Observability',
    'Predictive Intelligence',
    'Anomaly Detection',
    'Automated Action',
  ] };
