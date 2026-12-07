/**
 * Persona: Billing Operator — AI Billing Workbench (illustrative).
 *
 * Spec §10A, seven scripted turns: where does the cycle stand → group the 207
 * anomalies → open the hero pattern → trust the number → look ahead → take the
 * action → close and prove it.
 *
 * The whole demo turns on one moment: 207 individually-flagged anomalies become
 * six decisions, and one of them is safe enough to execute in bulk. Everything
 * in this manifest exists to make that moment legible — the pattern grid, the
 * per-account confidence, and the audit trail written as she acts.
 *
 * Every figure is illustrative. There is no named customer behind this data
 * (spec §2); see the Data Sources screen for the full statement.
 */
import { AlertTriangle, Layers, DollarSign, Target, Timer, CheckCircle2, Clock, Gauge } from 'lucide-react';
import type { ComponentType } from 'react';
import type { PersonaManifest, StatTile } from '@core/types';

import attBillingOperatorFlows from '@/data/att/flows/att_billing_operator';
import signals from '@/data/att/billing-operator/signals.json';
import kpis from '@/data/att/billing-operator/kpis.json';
import capabilityCallouts from '@/data/att/billing-operator/capabilityCallouts.json';
import dataSources from '@/data/att/_shared/dataSources.json';

import CycleOverviewCards from '@/components/billing-operations/CycleOverviewCards';
import BusinessImpactStrip from '@/components/billing-operations/BusinessImpactStrip';
import PatternCardGrid from '@/components/billing-operations/PatternCardGrid';
import PatternDetailPanel from '@/components/billing-operations/PatternDetailPanel';
import ResolutionLogPanel from '@/components/billing-operations/ResolutionLogPanel';
import { dataPosturePanel } from '@/components/common/bindDataPosture';
import { ATT_DATA_POSTURE } from '@/data/att/_shared/dataPosture';
import attCapabilityDiagrams from '@/data/att/_shared/capabilityDiagrams';
import { bespoke, spec } from '@core/catalog/bespoke';
import currentState from '@/data/att/billing-operator/currentState.json';
import journey from '@/data/att/billing-operator/journey.json';

const flows = (attBillingOperatorFlows as unknown as PersonaManifest['flows']);

/**
 * KPI presentation, keyed by the id in kpis.json. Values, sources, targets and
 * freshness stay in the fixture; only the icon and its tint live here, because
 * a lucide component cannot be expressed in JSON.
 */
const KPI_PRESENTATION: Record<string, { icon: ComponentType<Record<string, unknown>>; iconTone: StatTile['iconTone']; }> = {
  total_anomalies: { icon: AlertTriangle, iconTone: 'warning' },
  in_patterns: { icon: Layers, iconTone: 'brand' },
  revenue_at_risk: { icon: DollarSign, iconTone: 'critical' },
  avg_confidence: { icon: Target, iconTone: 'good' },
  sla_remaining: { icon: Timer, iconTone: 'warning' },
  auto_corrected: { icon: CheckCircle2, iconTone: 'good' },
  pending_review: { icon: Clock, iconTone: 'neutral' },
  detection_accuracy: { icon: Gauge, iconTone: 'brand' },
};

const stats: StatTile[] = (kpis as Array<Record<string, unknown>>).map((k) => ({
  id: k.id as string,
  label: k.label as string,
  value: k.value as string,
  trend: k.trend as string,
  positive: k.positive as boolean,
  chipText: (k.chipText as string | null) ?? null,
  ...KPI_PRESENTATION[k.id as string],
}));

const manifest: PersonaManifest = {
  id: 'att_billing_operator',
  clientId: 'att',
  marketId: 'telecom',

  identity: {
    name: 'Bianca R.',
    initials: 'BR',
    role: 'Billing Operator — Anomaly Resolution',
    greeting: 'Bianca',
  },
  capabilities: [
    'Proactive Intelligence',
    'Anomaly Detection',
    'Converged Conversation',
    'Friction Observability',
    'Predictive Intelligence',
    'Automated Action',
  ],

  flows,
  signals: signals as PersonaManifest['signals'],
  dataSources: dataSources as PersonaManifest['dataSources'],

  layout: 'inline',

  capabilityDiagrams: attCapabilityDiagrams,

  pages: { dataSourcesPanel: dataPosturePanel(ATT_DATA_POSTURE) },

  features: {
    // Spec §12's operator routes, in demo order. Journey/risk/governance are
    // not borrowed — this client has its own.
    navSlots: ['ask', 'patterns', 'dashboard', 'history', 'dataSources'],
    // The answers here render six-card grids and an 87-row table. At the
    // default 3xl measure those scroll horizontally inside a column with room
    // to spare either side.
    wideInlineComponents: true,
    // Eight KPI tiles plus three signal cards is a tall briefing; centering it
    // pushes the greeting off the top on shorter viewports.
    topAlignedInitial: true,
  },

  ui: {
    greetingFlowKey: 'att_op_greeting',
    contentMaxWidth: 'max-w-6xl',
    inputPlaceholder: 'Ask about the cycle, a pattern, a root cause, or what happens if you wait…',
    // Spec §11A suggested prompts, plus the process/journey entry points.
    initialChips: [
      'Where does this cycle stand and how much time do I have?',
      'Show me the anomaly patterns by dollar impact',
      'Open the Missing AutoPay Discount pattern and explain the root cause',
      'Can I trust these corrections before I apply them?',
      'Apply the fix to all eligible accounts and log it for audit',
      'What is my fastest path to close the cycle?',
      'How does this work today, without the workbench?',
      'Walk me through my cycle',
    ],
    // The golden path walks the spec's seven turns. Every value is a chip that
    // exists in that turn's suggested_chips.
    //
    // One deviation worth naming: step 4 (trust) points at "Apply Fix to All"
    // rather than at step 5 (look ahead), because §10A's step-4 follow-ups do
    // not offer step 5's question. The full 7-turn order lives in
    // `askTurnSequence`, which is what the guided runner walks.
    goldenPathChip: {
      att_op_greeting: 'Show me the patterns',
      att_op_patterns: 'Open Missing AutoPay Discount',
      att_op_hero_pattern: 'Can I trust these corrections?',
      att_op_trust: 'Apply Fix to All',
      att_op_look_ahead: 'Apply Fix to All',
      att_op_apply_fix: 'Summarize what I have resolved',
      att_op_close_and_prove: 'Export as PDF',
      att_op_biggest_risk: 'Show me the patterns',
      att_op_sla_remaining: 'Show me the patterns',
      att_op_sort_by_impact: 'Open Missing AutoPay Discount',
      att_op_highest_confidence: 'Open Missing AutoPay Discount',
      att_op_low_confidence_rows: 'Apply to accounts above 90% only',
      att_op_apply_above_90: 'Escalate the low-confidence accounts',
      att_op_escalate_low: 'Summarize what I have resolved',
      att_op_next_pattern: 'Summarize what I have resolved',
      att_op_fastest_path: 'Apply Fix to All',
      att_op_export_audit: 'Export as PDF',
      att_op_export_pdf: 'Show escalated items',
      att_op_escalated_items: 'Return to cycle overview',
      att_op_return_overview: 'Show me the patterns',
      att_op_current_state: 'Where does the workbench change the picture?',
      att_op_future_state: 'Walk me through my cycle',
      att_op_journey: 'Show me the patterns',
    },
    // All six capabilities across the seven turns, per spec §1.
    flowKeyToCapabilityTrigger: {
      att_op_greeting: 'home_load',
      att_op_return_overview: 'home_load',
      att_op_patterns: 'ask_turn_1',
      att_op_sort_by_impact: 'ask_turn_1',
      att_op_biggest_risk: 'ask_turn_1',
      att_op_next_pattern: 'ask_turn_1',
      att_op_hero_pattern: 'ask_turn_2',
      att_op_future_state: 'ask_turn_2',
      att_op_journey: 'ask_turn_2',
      att_op_trust: 'ask_turn_3',
      att_op_highest_confidence: 'ask_turn_3',
      att_op_low_confidence_rows: 'ask_turn_3',
      att_op_escalated_items: 'ask_turn_3',
      att_op_current_state: 'ask_turn_3',
      att_op_look_ahead: 'ask_turn_4',
      att_op_sla_remaining: 'ask_turn_4',
      att_op_fastest_path: 'ask_turn_4',
      att_op_apply_fix: 'ask_turn_5',
      att_op_apply_above_90: 'ask_turn_5',
      att_op_escalate_low: 'ask_turn_5',
      att_op_close_and_prove: 'ask_turn_5',
      att_op_export_audit: 'ask_turn_5',
      att_op_export_pdf: 'ask_turn_5',
    },
    stats,
    signalToChip: {
      'SIG-ATT-OPS-001': 'Open Missing AutoPay Discount',
      'SIG-ATT-OPS-002': 'Open Duplicate Device Installments',
      'SIG-ATT-OPS-003': 'What is the biggest dollar risk?',
      'SIG-ATT-OPS-004': 'Show me the patterns',
      'SIG-ATT-OPS-005': 'Which has the highest confidence?',
      'SIG-ATT-OPS-006': 'Show me the patterns',
    },
    capabilityCallouts: capabilityCallouts as PersonaManifest['ui']['capabilityCallouts'],
  },

  // Visualizations per spec §10A/§13, attached by flowKey rather than declared
  // in the chat JSON, so the script stays pure content and components stay typed.
  answers: (msg) => {
    const out = [];
    const k = msg.flowKey as string | undefined;

    // Step 1 — situational briefing. Scope and clock, then the modeled impact.
    if (k === 'att_op_greeting' || k === 'att_op_return_overview' || k === 'att_op_sla_remaining') {
      out.push(spec("att.cycle_overview_cards"));
    }
    if (k === 'att_op_greeting') {
      out.push(spec("att.business_impact_strip"));
    }

    // Step 2 — 207 anomalies as six decisions.
    if (k === 'att_op_patterns' || k === 'att_op_sort_by_impact' || k === 'att_op_biggest_risk' || k === 'att_op_highest_confidence') {
      out.push(spec("att.pattern_card_grid"));
    }

    // Step 3 — the hero pattern drill-in: root cause, projection, 87 rows.
    if (k === 'att_op_hero_pattern') {
      out.push(spec("att.pattern_detail_panel"));
    }
    // The next-pattern turn is about Duplicate Device Installments, so it has
    // to render PATTERN-002's 34 rows — not the hero's 87.
    if (k === 'att_op_next_pattern') {
      out.push(spec("att.pattern_detail_panel", { patternId: "PATTERN-002" }));
    }

    // Step 4 — trust: the reconciliation and the confidence distribution.
    if (k === 'att_op_trust') {
      out.push(spec("att.pattern_detail_panel", { mode: "trust" }));
    }
    if (k === 'att_op_low_confidence_rows') {
      out.push(spec("att.pattern_detail_panel", { mode: "lowConf" }));
    }

    // Step 5 — look ahead: the projection against the SLA clock.
    if (k === 'att_op_look_ahead' || k === 'att_op_fastest_path') {
      out.push(spec("att.pattern_detail_panel", { mode: "impact" }));
    }

    // Step 6 — the success state, then the audit rows it just wrote.
    if (k === 'att_op_apply_fix') {
      out.push(
        spec("att.resolution_log_panel", { success: {
            title: 'Missing AutoPay Discount — cleared',
            stats: [
              { value: '87', label: 'accounts corrected' },
              { value: '$850.14', label: 'returned to customers' },
              { value: '93%', label: 'average confidence' },
              { value: '0', label: 'failures' },
            ],
          } }),
      );
    }
    if (k === 'att_op_apply_above_90') {
      out.push(
        spec("att.resolution_log_panel", { success: {
            title: 'Applied to the 70 accounts at or above 90%',
            stats: [
              { value: '70', label: 'accounts corrected' },
              { value: '$687.96', label: 'returned to customers' },
              { value: '17', label: 'held, not dropped' },
              { value: '0', label: 'failures' },
            ],
          } }),
      );
    }
    if (k === 'att_op_escalate_low') {
      out.push(
        spec("att.resolution_log_panel", { success: {
            title: '17 accounts escalated to SME review',
            stats: [
              { value: '17', label: 'accounts escalated' },
              { value: '$0', label: 'written to bills' },
              { value: '3', label: 'evidence artefacts attached' },
              { value: '—', label: 'resolves outside this cycle' },
            ],
          } }),
      );
    }
    // Step 7 — close and prove: session tiles plus the export action.
    if (k === 'att_op_close_and_prove' || k === 'att_op_export_audit' || k === 'att_op_export_pdf') {
      out.push(spec("att.resolution_log_panel", { withSummary: true, withExport: true }));
    }
    if (k === 'att_op_escalated_items') {
      out.push(spec("att.resolution_log_panel", { filterStatus: "Escalated" }));
    }

    // Spec §8A — how a cycle is cleared today, and the five interventions.
    if (k === 'att_op_current_state' || k === 'att_op_future_state') {
      out.push(
        spec('current_state_diagram', { data: currentState, productName: "AI Billing Workbench", gapLegend: "Outside any system — the trust gap" }),
      );
    }

    // Spec §9A — the operator's four-phase cycle journey.
    if (k === 'att_op_journey') {
      out.push(
        spec('journey_map', { data: journey, title: "Billing Operator — Cycle Journey", idleHint: "Hover a phase for its pain points, the operator's own words, and the opportunity that answers them. The emotional low is Phase 1 — the cycle opening with no sense of scope — and the payoff is Phase 4, one reviewed action landing in an audit log." }),
      );
    }

    return out.length ? out : undefined;
  },
  catalog: [
    bespoke({ type: "att.cycle_overview_cards", component: CycleOverviewCards }),
    bespoke({ type: "att.business_impact_strip", component: BusinessImpactStrip }),
    bespoke({ type: "att.pattern_card_grid", component: PatternCardGrid }),
    bespoke({ type: "att.pattern_detail_panel", component: PatternDetailPanel }),
    bespoke({ type: "att.resolution_log_panel", component: ResolutionLogPanel }),
  ],
};

export default manifest;
