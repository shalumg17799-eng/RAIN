/**
 * The NFCU supervisor's guided demo, read by its manifest as `guidedDemo`; played by
 * src/demo/DemoRunner.js.
 * Its checklist is the six-capability list the overlay showed before steps
 * moved out of shared code.
 */
import type { GuidedDemo, GuidedDemoStep } from '@core/types';

// ─── NFCU Supervisor (Priya K.) — Intraday demo, 9 steps ──────────
// Auto-opens the intraday dashboard via the `?intraday=1` deep-link
// query param so the dashboard panel is visible from the first turn.
const steps: GuidedDemoStep[] = [
  {
    label: 'Open Intraday Dashboard — Proactive Intelligence',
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
    label: 'Step 2 — Walk me through the SIP impact',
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
    label: 'Step 4 — Predictive Intelligence (scenarios)',
    actions: [
      { type: 'clickChip', partial: 'are my options' },
      { type: 'waitTyping' },
      { type: 'sleep', ms: 2500 },
    ],
  },
  {
    label: 'Step 5 — Execute Plan C',
    actions: [
      { type: 'clickChip', partial: 'Execute Plan C' },
      { type: 'waitTyping' },
      { type: 'sleep', ms: 2500 },
    ],
  },
  {
    label: 'Step 6 — Leadership briefing',
    actions: [
      { type: 'clickChip', partial: 'tell leadership' },
      { type: 'waitTyping' },
      { type: 'sleep', ms: 2500 },
    ],
  },
  {
    label: 'Step 7 — Historical comparison',
    actions: [
      { type: 'clickChip', partial: 'historical incidents' },
      { type: 'waitTyping' },
      { type: 'sleep', ms: 2500 },
    ],
  },
  {
    label: 'Data Sources — Show new cross-source integrations',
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
