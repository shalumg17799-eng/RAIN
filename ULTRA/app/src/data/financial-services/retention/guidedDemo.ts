/**
 * The financial-services shared retention persona's guided demo (FS, PenFed and
 * USSFCU offer this persona), read by its manifest as `guidedDemo`; played by
 * src/demo/DemoRunner.js.
 */
import type { GuidedDemo, GuidedDemoStep } from '@core/types';

// ─── Member Retention Analyst (Derek T.) — 10 steps, 4 capabilities ─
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
      { type: 'clickChip', partial: 'churn signals' },
      { type: 'waitTyping' },
      { type: 'sleep', ms: 2000 },
      { type: 'clickCapability', name: 'Converged Conversation' },
      { type: 'sleep', ms: 1000 },
    ],
  },
  {
    label: 'Turn 2 — Predictive Intelligence',
    actions: [
      { type: 'clickChip', partial: 'segments are most at risk' },
      { type: 'waitTyping' },
      { type: 'sleep', ms: 2000 },
      { type: 'clickCapability', name: 'Predictive Intelligence' },
      { type: 'sleep', ms: 1000 },
    ],
  },
  {
    label: 'Turn 3 — Automated Action',
    actions: [
      { type: 'clickChip', partial: 'Model the retention impact' },
      { type: 'waitTyping' },
      { type: 'sleep', ms: 2000 },
      { type: 'clickCapability', name: 'Automated Action' },
      { type: 'sleep', ms: 1000 },
    ],
  },
  {
    label: 'Confirm action — Generate retention brief',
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
    label: 'Risk — View risk dashboard',
    actions: [
      { type: 'navigate', path: '/risk' },
      { type: 'sleep', ms: 3500 },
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
    'Predictive Intelligence',
    'Automated Action',
  ] };
