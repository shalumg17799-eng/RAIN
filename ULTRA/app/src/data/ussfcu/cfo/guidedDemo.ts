/**
 * The USSFCU CFO's guided demo, read by its manifest as `guidedDemo`; played by
 * src/demo/DemoRunner.js.
 */
import type { GuidedDemo, GuidedDemoStep } from '@core/types';

// ─── USSFCU CFO (Sylvia Reyes) — 7 steps, 6 capabilities ─────────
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
    label: 'Step 2 — Converged Conversation',
    actions: [
      { type: 'clickChip', partial: 'where the numbers break' },
      { type: 'waitTyping' },
      { type: 'sleep', ms: 2200 },
      { type: 'clickCapability', name: 'Converged Conversation' },
      { type: 'sleep', ms: 1000 },
    ],
  },
  {
    label: 'Step 3 — Friction Observability',
    actions: [
      { type: 'clickChip', partial: 'data flow that produced' },
      { type: 'waitTyping' },
      { type: 'sleep', ms: 2200 },
      { type: 'clickCapability', name: 'Friction Observability' },
      { type: 'sleep', ms: 1000 },
    ],
  },
  {
    label: 'Step 4 — Predictive Intelligence',
    actions: [
      { type: 'clickChip', partial: 'full lineage do for the audit' },
      { type: 'waitTyping' },
      { type: 'sleep', ms: 2200 },
      { type: 'clickCapability', name: 'Predictive Intelligence' },
      { type: 'sleep', ms: 1000 },
    ],
  },
  {
    label: 'Step 5 — Anomaly Detection',
    actions: [
      { type: 'clickChip', partial: 'parity gap' },
      { type: 'waitTyping' },
      { type: 'sleep', ms: 2200 },
      { type: 'clickCapability', name: 'Anomaly Detection' },
      { type: 'sleep', ms: 1000 },
    ],
  },
  {
    label: 'Step 6 — Automated Action',
    actions: [
      { type: 'clickChip', partial: 'audit evidence package' },
      { type: 'waitTyping' },
      { type: 'sleep', ms: 2200 },
      { type: 'clickCapability', name: 'Automated Action' },
      { type: 'sleep', ms: 1000 },
      { type: 'confirmAction' },
      { type: 'sleep', ms: 1500 },
    ],
  },
  {
    label: 'Step 7 — Remediation Plan (Predictive Intelligence)',
    actions: [
      { type: 'clickChip', partial: 'remediation plan' },
      { type: 'waitTyping' },
      { type: 'sleep', ms: 2200 },
      { type: 'clickCapability', name: 'Predictive Intelligence' },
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
