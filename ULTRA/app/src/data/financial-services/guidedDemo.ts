/**
 * The financial-services shared operations (ops) persona's guided demo (FS, PenFed and
 * USSFCU offer this persona), read by its manifest as `guidedDemo`; played by
 * src/demo/DemoRunner.js.
 */
import type { GuidedDemo, GuidedDemoStep } from '@core/types';

// ─── Operations & Analytics (Maya J.) — 14 steps, 6 capabilities ──
const steps: GuidedDemoStep[] = [
  {
    label: 'Greeting — Proactive Intelligence',
    actions: [
      { type: 'navigate', path: '/' },
      { type: 'waitTyping' },
      { type: 'sleep', ms: 2000 },
      { type: 'clickCapability', name: 'Proactive Intelligence' },
    ],
  },
  {
    label: 'Turn 1 — Converged Conversation',
    actions: [
      { type: 'clickChip', partial: 'mortgage drop-off' },
      { type: 'waitTyping' },
      { type: 'sleep', ms: 2000 },
      { type: 'clickCapability', name: 'Converged Conversation' },
      { type: 'sleep', ms: 1000 },
    ],
  },
  {
    label: 'Turn 2 — Friction Observability',
    actions: [
      { type: 'clickChip', partial: 'show me who' },
      { type: 'waitTyping' },
      { type: 'sleep', ms: 2000 },
      { type: 'clickCapability', name: 'Friction Observability' },
      { type: 'sleep', ms: 1000 },
    ],
  },
  {
    label: 'Turn 3 — Predictive Intelligence',
    actions: [
      { type: 'clickChip', partial: 'Not yet' },
      { type: 'waitTyping' },
      { type: 'sleep', ms: 2000 },
      { type: 'clickCapability', name: 'Predictive Intelligence' },
      { type: 'sleep', ms: 1000 },
    ],
  },
  {
    label: 'Turn 4 — Anomaly Detection',
    actions: [
      { type: 'clickChip', partial: 'anomalies across systems' },
      { type: 'waitTyping' },
      { type: 'sleep', ms: 2000 },
      { type: 'clickCapability', name: 'Anomaly Detection' },
      { type: 'sleep', ms: 1500 },
    ],
  },
  {
    label: 'Turn 5 — Automated Action',
    actions: [
      { type: 'clickChip', partial: 'act on this' },
      { type: 'waitTyping' },
      { type: 'sleep', ms: 2000 },
      { type: 'clickCapability', name: 'Automated Action' },
      { type: 'sleep', ms: 1000 },
    ],
  },
  {
    label: 'Confirm JIRA ticket & Slack notification',
    actions: [
      { type: 'sleep', ms: 1000 },
      { type: 'confirmAction' },
      { type: 'waitTyping' },
      { type: 'sleep', ms: 2000 },
    ],
  },
  {
    label: 'Journey — View member journey map',
    actions: [
      { type: 'navigate', path: '/journey' },
      { type: 'sleep', ms: 3500 },
    ],
  },
  {
    label: 'Journey — Ask about friction points',
    actions: [
      { type: 'submitQuery', query: "What's driving the mortgage drop-off?", hint: 'journey' },
      { type: 'waitTyping' },
      { type: 'sleep', ms: 3500 },
      { type: 'closeDrawer' },
    ],
  },
  {
    label: 'Risk — View risk dashboard',
    actions: [
      { type: 'navigate', path: '/risk' },
      { type: 'sleep', ms: 3500 },
    ],
  },
  {
    label: 'Risk — Analyze transaction anomalies',
    actions: [
      { type: 'clickChip', partial: 'transaction anomaly' },
      { type: 'waitTyping' },
      { type: 'sleep', ms: 3500 },
      { type: 'closeDrawer' },
    ],
  },
  {
    label: 'Risk — NCUA posture comparison',
    actions: [
      { type: 'clickChip', partial: 'NCUA posture' },
      { type: 'waitTyping' },
      { type: 'sleep', ms: 3500 },
      { type: 'closeDrawer' },
    ],
  },
  {
    label: 'Data Sources — View connected integrations',
    actions: [
      { type: 'navigate', path: '/data-sources' },
      { type: 'sleep', ms: 4000 },
    ],
  },
  {
    label: 'Return to Ask the AI — Demo complete',
    actions: [
      { type: 'navigate', path: '/' },
      { type: 'sleep', ms: 2000 },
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
