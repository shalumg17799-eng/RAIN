/**
 * The USSFCU CEO's guided demo, read by its manifest as `guidedDemo`; played by
 * src/demo/DemoRunner.js.
 */
import type { GuidedDemo, GuidedDemoStep } from '@core/types';

// ─── USSFCU CEO (Timothy L. Anderson) — 7 beats, 6 capabilities ──
// Pure executive state-of-the-business walkthrough anchored on the primary
// liquidity issue and culminating in the board briefing + View Full Briefing.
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
    label: 'Step 2 — Converged Conversation (liquidity)',
    actions: [
      { type: 'clickChip', partial: 'Walk me through the liquidity' },
      { type: 'waitTyping' },
      { type: 'sleep', ms: 2200 },
      { type: 'clickCapability', name: 'Converged Conversation' },
      { type: 'sleep', ms: 1000 },
    ],
  },
  {
    label: 'Step 3 — Predictive Intelligence (projection)',
    actions: [
      { type: 'clickChip', partial: 'What happens if this continues' },
      { type: 'waitTyping' },
      { type: 'sleep', ms: 2200 },
      { type: 'clickCapability', name: 'Predictive Intelligence' },
      { type: 'sleep', ms: 1000 },
    ],
  },
  {
    label: 'Step 4 — Anomaly Detection (data trust)',
    actions: [
      { type: 'clickChip', partial: 'Can I trust these numbers' },
      { type: 'waitTyping' },
      { type: 'sleep', ms: 2200 },
      { type: 'clickCapability', name: 'Anomaly Detection' },
      { type: 'sleep', ms: 1000 },
    ],
  },
  {
    label: 'Step 5 — Friction Observability (lineage trace)',
    actions: [
      { type: 'clickChip', partial: 'Trace net income back to source' },
      { type: 'waitTyping' },
      { type: 'sleep', ms: 2200 },
      { type: 'clickCapability', name: 'Friction Observability' },
      { type: 'sleep', ms: 1000 },
    ],
  },
  {
    label: 'Step 6 — Automated Action (board briefing)',
    actions: [
      { type: 'clickChip', partial: 'Draft the board briefing' },
      { type: 'waitTyping' },
      { type: 'sleep', ms: 2200 },
      { type: 'clickCapability', name: 'Automated Action' },
      { type: 'sleep', ms: 1000 },
      { type: 'confirmAction' },
      { type: 'sleep', ms: 1500 },
    ],
  },
  {
    label: 'Step 7 — View Full Briefing',
    actions: [
      { type: 'clickChip', partial: 'Open the full briefing' },
      { type: 'waitTyping' },
      { type: 'sleep', ms: 2000 },
    ],
  },
];

export const guidedDemo: GuidedDemo = { steps, capabilities: [
    'Proactive Intelligence',
    'Converged Conversation',
    'Predictive Intelligence',
    'Anomaly Detection',
    'Friction Observability',
    'Automated Action',
  ] };
