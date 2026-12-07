/**
 * The financial-services shared CX (cx) persona's guided demo (FS, PenFed and
 * USSFCU offer this persona), read by its manifest as `guidedDemo`; played by
 * src/demo/DemoRunner.js.
 */
import type { GuidedDemo, GuidedDemoStep } from '@core/types';

// ─── CX Operator (Priya K.) — 10 steps, 4 capabilities ──────────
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
      { type: 'clickChip', partial: 'members hitting friction' },
      { type: 'waitTyping' },
      { type: 'sleep', ms: 2000 },
      { type: 'clickCapability', name: 'Converged Conversation' },
      { type: 'sleep', ms: 1000 },
    ],
  },
  {
    label: 'Turn 2 — Friction Observability',
    actions: [
      { type: 'clickChip', partial: 'journeys underperform' },
      { type: 'waitTyping' },
      { type: 'sleep', ms: 2000 },
      { type: 'clickCapability', name: 'Friction Observability' },
      { type: 'sleep', ms: 1000 },
    ],
  },
  {
    label: 'Turn 3 — Automated Action',
    actions: [
      { type: 'clickChip', partial: 'intervention is needed' },
      { type: 'waitTyping' },
      { type: 'sleep', ms: 2000 },
      { type: 'clickCapability', name: 'Automated Action' },
      { type: 'sleep', ms: 1000 },
    ],
  },
  {
    label: 'Confirm action — Proactive callback outreach',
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
    'Friction Observability',
    'Automated Action',
  ] };
