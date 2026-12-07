/**
 * What the three SCLAC personas share: one card switchboard keyed by flowKey,
 * the generated "ask your own question" answers, the capability wiring, and
 * the platform's own chrome (TopInsightsBar for the priority signals,
 * DataOverviewBar for the KPI row, the capability deep-dive modal). Spec §1.15:
 * switching persona swaps greeting, signals, KPIs, flow and suggested queries;
 * shell, seed, evidence and action components stay the same.
 */

import type { ComponentType } from 'react';
import type { ChatFlow, ChatFlowConfig, DataSource, PersonaManifest, Signal, StatTile } from '@core/types';
import dataSourcesJson from '@/data/sclac/_shared/dataSources.json';
import { buildQueryFlows, makeMatcher, parseQueryFlowKey, type ScenePattern } from '@/data/sclac/_shared/queryFlows';
import { FEEDBACK, belowTarget, newSignals } from '@/data/sclac/_shared/selectors';
import { approveAction, resetSclacState, toggleEdit } from '@/components/court-performance/shared/store';
import { ChatFooter, PrioritySignalsBar } from '@/components/court-performance/shared/CourtChrome';
import { ScorecardCard } from '@/components/court-performance/cards/ScorecardCards';
import { RecentCommentsCard, ThemeAlert, ThemeBySourceCard } from '@/components/court-performance/cards/ThemeSpike';
import { CompareCourthousesCard, MoskCommentsCard, MoskDrillCard } from '@/components/court-performance/cards/CourthouseMap';
import { LoopStatusBar, NoOwnerCard, SignalListCard, StallCard } from '@/components/court-performance/cards/FeedbackLoop';
import { FailedItemsCard, PostedVsObservedCard } from '@/components/court-performance/cards/InfoAccuracy';
import { AllPairingsCard, RiskLinkCard } from '@/components/court-performance/cards/RiskLink';
import { ExportCard, HonestLimitsCard } from '@/components/court-performance/cards/SourceRegistry';
import { AuditTrail, ApprovalActionCard } from '@/components/court-performance/cards/ActionApproval';
import { CourthouseTrendCard, KpiAnswerCard, SourceDetailCard } from '@/components/court-performance/cards/Answers';
import { CourthouseHeatGrid, GapSourcesCard, NoTargetCard, OwnersCard, PlanCoverageStrip, ProjectionCard, WhereFromCard } from '@/components/court-performance/cards/Plan';
import { ThemeStatusMatrix, VoiceSplitView } from '@/components/court-performance/cards/Voices';
import { CoverageCard, StaffVoiceCard } from '@/components/court-performance/cards/CxIndex';
import { AccessNeededCard, DivisionSpaceCard } from '@/components/court-performance/cards/DivisionCards';
import { AnswerDataLine } from '@/components/court-performance/shared/labels';
import { CardBlock, FollowUp, Stack } from '@/components/court-performance/shared/AnswerLayout';
import JourneyGate from '@/components/court-performance/pages/JourneyGate';
import DataSourcesGate from '@/components/court-performance/pages/DataSourcesGate';
import sclacCapabilityDiagrams from '@/data/sclac/_shared/capabilityDiagrams';
import { bespoke, spec, type BespokeEntry } from '@core/catalog/bespoke';
import type { ContractSpec } from '@core/contract/spec';

const stack = (...nodes: ContractSpec[]) => spec('sclac.stack', { children: nodes });

/** Each scripted turn's card. Action turns are listed separately below. */
const CARD_BY_FLOW: Record<string, () => ContractSpec> = {
  // ── Mina ──
  scl_s1: () => spec("sclac.scorecard_card", { highlight: belowTarget() }),
  scl_s2: () => spec("sclac.theme_by_source_card"),
  scl_s3: () => spec("sclac.mosk_drill_card"),
  scl_s4: () => stack(spec("sclac.no_owner_card"), spec("sclac.action_card", { actionId: "wait_ticket" })),
  scl_s5: () => spec("sclac.posted_vs_observed_card"),
  scl_s6: () => spec("sclac.access_needed_card"),
  scl_coverage: () => spec("sclac.coverage_card"),
  scl_s7: () => spec("sclac.risk_link_card"),
  scl_s8: () => spec("sclac.honest_limits_card"),
  scl_trend_courthouse: () => spec("sclac.courthouse_trend_card"),
  scl_comments: () => spec("sclac.recent_comments_card"),
  scl_compare: () => spec("sclac.compare_courthouses_card"),
  scl_failed_items: () => spec("sclac.failed_items_card"),
  scl_all_pairings: () => spec("sclac.all_pairings_card"),
  scl_kiosk_owner: () => spec("sclac.source_detail_card", { sourceId: "S04" }),
  scl_export: () => spec("sclac.export_card"),
  scl_audit: () => spec("sclac.audit_trail"),
  // ── Jeff ──
  jeff_greeting: () => spec("sclac.plan_coverage_strip"),
  // The greeting already carries the readiness strip; the answer adds the scorecard preview.
  jeff_s2: () => spec("sclac.scorecard_card", { ribbon: true }),
  jeff_division: () => spec("sclac.division_space_card"),
  jeff_s3: () => spec("sclac.where_from_card", { kpiId: "K05" }),
  jeff_s4: () => spec("sclac.courthouse_heat_grid"),
  jeff_s5: () => spec("sclac.projection_card"),
  jeff_no_target: () => spec("sclac.no_target_card"),
  jeff_targets_first: () => spec("sclac.no_target_card", { prioritize: true }),
  jeff_gap_sources: () => spec("sclac.gap_sources_card"),
  jeff_owners: () => spec("sclac.owners_card"),
  jeff_mosk_comments: () => spec("sclac.mosk_comments_card"),
  jeff_speed_up: () => spec("sclac.gap_sources_card"),
  jeff_roadmap: () => spec("sclac.action_card", { actionId: "data_roadmap" }),
  jeff_audit: () => spec("sclac.audit_trail"),
  // ── Nancy ──
  nancy_greeting: () => spec("sclac.loop_status_bar"),
  nancy_s1: () => spec("sclac.loop_status_bar"),
  nancy_s2: () => spec("sclac.voice_split_view"),
  nancy_s3: () => spec("sclac.stall_card"),
  nancy_s4: () => spec("sclac.theme_status_matrix"),
  nancy_s5: () => spec("sclac.projection_card", { kpiIds: ['K32'], title: "At this pace, where the review rate would land" }),
  nancy_s6: () => stack(spec("sclac.action_card", { actionId: "you_said_we_did" }), spec("sclac.action_card", { actionId: "recognition" }), spec("sclac.action_card", { actionId: "wait_ticket" })),
  nancy_approve_all: () => stack(spec("sclac.action_card", { actionId: "you_said_we_did" }), spec("sclac.action_card", { actionId: "recognition" }), spec("sclac.action_card", { actionId: "wait_ticket" }), spec("sclac.audit_trail")),
  nancy_edit_note: () => spec("sclac.action_card", { actionId: "you_said_we_did" }),
  nancy_wait_times: () => (
    spec("sclac.signal_list_card", { title: "Wait-time complaints", subtitle: "All four are still New.", signals: FEEDBACK.filter((s) => s.theme === 'Wait times') })
  ),
  nancy_staff: () => spec("sclac.staff_voice_card"),
  nancy_new_signals: () => spec("sclac.signal_list_card", { title: "Signals nobody has reviewed", subtitle: `${newSignals().length} of ${FEEDBACK.length} still New.`, signals: newSignals() }),
  nancy_audit: () => spec("sclac.audit_trail"),
};

/** Turns whose card is one drafted action. */
const ACTION_BY_FLOW: Record<string, string> = {
  scl_a1_slide: 'set_slide',
  scl_a2_email: 'family_law_email',
  scl_a3_meeting: 'mosk_meeting',
  scl_a4_ticket: 'wait_ticket',
  scl_a4_note: 'you_said_we_did',
  scl_a5_audit: 'mosk_field_audit',
  scl_a6_access: 'access_request',
  scl_a7_risk: 'risk_review',
  scl_a8_roadmap: 'data_roadmap',
  jeff_s6: 'charter_teams',
  jeff_a_send: 'charter_teams',
  jeff_a_packet: 'set_packet',
  jeff_a_brief: 'brief_mina',
  nancy_channels: 'routing_rule',
  nancy_recognition: 'recognition',
  nancy_ticket: 'wait_ticket',
  nancy_steering: 'steering_export',
};

/** Chip text that IS the approval of a draft already on screen. */
const APPROVES: Record<string, string[]> = {
  scl_a4_ticket: ['wait_ticket'],
  jeff_a_send: ['charter_teams'],
  nancy_approve_all: ['you_said_we_did', 'recognition', 'wait_ticket'],
};

/** The scene 2 question the unprompted theme spike leads to. */
const SPIKE_CHIP = 'What is the loudest pain point in Family Law across all sources in the last three weeks?';

/**
 * What each answer's values rest on (CX program feedback: "every answer ends
 * with one line"). Counted from the answer text, so the line cannot drift from
 * what was said: a percentage, a minutes figure or a 1–5 score is a measured
 * value unless it is a target or a benchmark. Every measured value in this
 * prototype is illustrative except the ones a flow lists as `court_values`.
 */
const FLOW_TEXT: Record<string, { text: string; court: number }> = {};
const VALUE_RE = /(\d+(?:\.\d+)?)\s?(%|-minute|\s?minutes?\b|\s?min\b)|\b[1-5]\.\d{2}\b/g;
const NOT_A_VALUE = /(target|against|reach(es)?|provisional|national|benchmark|more than|above|at least|under)\W+(of\W+|a\W+|an\W+)?$/i;
export function countValues(text: string) {
  let n = 0;
  for (const m of text.matchAll(VALUE_RE)) {
    const at = m.index ?? 0;
    const before = text.slice(Math.max(0, at - 28), at);
    const after = text.slice(at + m[0].length, at + m[0].length + 10);
    if (!NOT_A_VALUE.test(before) && !/^\s*target/i.test(after)) n += 1;
  }
  return n;
}
const dataLine = (key: string) => {
  const f = FLOW_TEXT[key];
  if (!f) return null;
  const all = countValues(f.text);
  return spec("sclac.answer_data_line", { court: Math.min(f.court, all), illustrative: Math.max(0, all - f.court) });
};

export function answers(msg: { flowKey?: string }): ContractSpec[] | undefined {
  const key = msg.flowKey;
  if (!key) return undefined;
  const line = dataLine(key);
  const withLine = (nodes: ContractSpec[]) => (line ? [...nodes, line] : nodes);
  const card = CARD_BY_FLOW[key];
  if (card) return withLine([spec('sclac.card_block', { children: [card()] })]);
  const actionId = ACTION_BY_FLOW[key];
  if (actionId) {
    const out: ContractSpec[] = [spec("sclac.action_card", { actionId: actionId })];
    // The theme spike arrives unprompted after the slide (criterion 6).
    if (key === 'scl_a1_slide') out.push(spec('sclac.follow_up', { children: [spec('sclac.theme_alert', { chip: SPIKE_CHIP })] }));
    if (APPROVES[key]) out.push(spec('sclac.follow_up', { children: [spec('sclac.audit_trail')] }));
    return withLine(out);
  }
  const q = parseQueryFlowKey(key);
  if (q) return withLine([spec("sclac.kpi_answer_card", { kpiId: q.kpiId, intent: q.intent, scope: q.scope })]);
  return line ? [line] : undefined;
}

/** Typing a chip label works in any case, with or without its punctuation. */
export const loose = (t: string) => t.toLowerCase().replace(/[?.!,"“”]/g, '').replace(/\s+/g, ' ').trim();
export const withAliases = (routes: Record<string, string>) => {
  const out: Record<string, string> = { ...routes };
  for (const [label, key] of Object.entries(routes)) {
    out[label.toLowerCase()] = key;
    out[loose(label)] = key;
  }
  return out;
};

const TRIGGER_BY_CAPABILITY: Record<string, string> = {
  'Proactive Intelligence': 'briefing',
  'Converged Conversation': 'converged',
  'Friction Observability': 'friction',
  'Predictive Intelligence': 'predictive',
  'Anomaly Detection': 'anomaly',
  'Automated Action': 'action',
};

interface PersonaSpec {
  id: string;
  identity: PersonaManifest['identity'];
  /** The approver this persona writes to the audit trail. */
  actor: string;
  scripted: Record<string, ChatFlow>;
  routes: Record<string, string>;
  overrides?: ScenePattern[];
  scenes: ScenePattern[];
  askTurnSequence: string[];
  greetingFlowKey: string;
  initialChips: string[];
  /** flowKey → the next chip of the talk track; anything absent uses the turn's first chip. */
  goldenPath?: Record<string, string>;
  signals: Signal[];
  signalToChip: Record<string, string>;
  callouts: PersonaManifest['ui']['capabilityCallouts'];
  stats: StatTile[];
  inputPlaceholder: string;
  onFlowEnter?: (flowKey: string) => void;
}

/** One SCLAC persona manifest from its spec-specific parts. */
export function buildManifest(p: PersonaSpec): PersonaManifest {
  const chatFlows = { ...p.scripted, ...buildQueryFlows() };
  for (const [key, f] of Object.entries(chatFlows)) {
    if (key.startsWith('__')) continue;
    FLOW_TEXT[key] = { text: f.ai_message ?? '', court: Number((f as { court_values?: number }).court_values ?? 0) };
  }
  const matcher = makeMatcher({ overrides: p.overrides, scenes: p.scenes });
  const reset = () => resetSclacState(p.actor);

  const flows: ChatFlowConfig = {
    chatFlows,
    chipToFlowKey: withAliases(p.routes),
    askTurnSequence: p.askTurnSequence,
    signalSequence: p.askTurnSequence.slice(0, 4),
    strictMatch: true,
    matchUtterance: (input) => matcher(input) ?? matcher(loose(input)),
    onSessionStart: reset,
    onFlowEnter: (flowKey) => {
      for (const id of APPROVES[flowKey] ?? []) approveAction(id);
      if (flowKey === 'nancy_edit_note') toggleEdit('you_said_we_did');
      if (flowKey.endsWith('_restart')) reset();
      p.onFlowEnter?.(flowKey);
    },
  };

  const flowKeyToCapabilityTrigger = Object.fromEntries(
    Object.entries(chatFlows)
      .filter(([key, f]) => !key.startsWith('__') && f.capability && TRIGGER_BY_CAPABILITY[f.capability as string])
      .map(([key, f]) => [key, TRIGGER_BY_CAPABILITY[f.capability as string]]),
  );
  const goldenPathChip = {
    ...Object.fromEntries(Object.entries(chatFlows).map(([key, f]) => [key, f.suggested_chips?.[0] ?? p.initialChips[0]])),
    ...p.goldenPath,
    __default__: chatFlows.__default__?.suggested_chips?.[0] ?? p.initialChips[0],
  };

  return {
    id: p.id,
    clientId: 'sclac',
    marketId: 'sled',
    identity: p.identity,
    capabilities: ['Proactive Intelligence', 'Converged Conversation', 'Friction Observability', 'Predictive Intelligence', 'Anomaly Detection', 'Automated Action'],
    flows,
    signals: p.signals,
    dataSources: dataSourcesJson as unknown as DataSource[],
    layout: 'inline',
    capabilityDiagrams: sclacCapabilityDiagrams,
    pages: { dataSources: () => <DataSourcesGate sources={dataSourcesJson} />, journey: JourneyGate },
    features: {
      navSlots: ['cxProgram', 'ask', 'journey', 'scorecard', 'feedbackLoop', 'dataSources', 'architecture'],
      wideInlineComponents: true,
      topAlignedInitial: true,
      // The pages sit beside the conversation; coming back lands on the turn she left.
      persistConversation: true,
    },
    navLabels: { journey: 'Meet Dana' },
    ui: {
      greetingFlowKey: p.greetingFlowKey,
      initialChips: p.initialChips,
      goldenPathChip,
      flowKeyToCapabilityTrigger,
      capabilityCallouts: p.callouts,
      stats: p.stats,
      signalToChip: p.signalToChip,
      contentMaxWidth: 'max-w-6xl',
      inputPlaceholder: p.inputPlaceholder,
      greetingLabel: 'Good morning',
      greetingSubtitle: "Today's briefing is ready: what changed, and what each number rests on.",
      conversationLabel: 'Ask the Data',
    },
    workspaceFooter: ChatFooter,
    signalsComponent: PrioritySignalsBar as unknown as ComponentType<Record<string, unknown>>,
    answers,
    catalog,
  };
}


/** Bespoke (tier 4) types the answers above draw. */
export const catalog: BespokeEntry[] = [
  bespoke({ type: "sclac.action_card", component: ApprovalActionCard }),
  bespoke({ type: "sclac.kpi_answer_card", component: KpiAnswerCard }),
  bespoke({ type: "sclac.scorecard_card", component: ScorecardCard }),
  bespoke({ type: "sclac.theme_by_source_card", component: ThemeBySourceCard }),
  bespoke({ type: "sclac.mosk_drill_card", component: MoskDrillCard }),
  bespoke({ type: "sclac.no_owner_card", component: NoOwnerCard }),
  bespoke({ type: "sclac.posted_vs_observed_card", component: PostedVsObservedCard }),
  bespoke({ type: "sclac.access_needed_card", component: AccessNeededCard }),
  bespoke({ type: "sclac.coverage_card", component: CoverageCard }),
  bespoke({ type: "sclac.risk_link_card", component: RiskLinkCard }),
  bespoke({ type: "sclac.honest_limits_card", component: HonestLimitsCard }),
  bespoke({ type: "sclac.courthouse_trend_card", component: CourthouseTrendCard }),
  bespoke({ type: "sclac.recent_comments_card", component: RecentCommentsCard }),
  bespoke({ type: "sclac.compare_courthouses_card", component: CompareCourthousesCard }),
  bespoke({ type: "sclac.failed_items_card", component: FailedItemsCard }),
  bespoke({ type: "sclac.all_pairings_card", component: AllPairingsCard }),
  bespoke({ type: "sclac.source_detail_card", component: SourceDetailCard }),
  bespoke({ type: "sclac.export_card", component: ExportCard }),
  bespoke({ type: "sclac.audit_trail", component: AuditTrail }),
  bespoke({ type: "sclac.plan_coverage_strip", component: PlanCoverageStrip }),
  bespoke({ type: "sclac.division_space_card", component: DivisionSpaceCard }),
  bespoke({ type: "sclac.where_from_card", component: WhereFromCard }),
  bespoke({ type: "sclac.courthouse_heat_grid", component: CourthouseHeatGrid }),
  bespoke({ type: "sclac.projection_card", component: ProjectionCard }),
  bespoke({ type: "sclac.no_target_card", component: NoTargetCard }),
  bespoke({ type: "sclac.gap_sources_card", component: GapSourcesCard }),
  bespoke({ type: "sclac.owners_card", component: OwnersCard }),
  bespoke({ type: "sclac.mosk_comments_card", component: MoskCommentsCard }),
  bespoke({ type: "sclac.loop_status_bar", component: LoopStatusBar }),
  bespoke({ type: "sclac.voice_split_view", component: VoiceSplitView }),
  bespoke({ type: "sclac.stall_card", component: StallCard }),
  bespoke({ type: "sclac.theme_status_matrix", component: ThemeStatusMatrix }),
  bespoke({ type: "sclac.signal_list_card", component: SignalListCard }),
  bespoke({ type: "sclac.staff_voice_card", component: StaffVoiceCard }),
  bespoke({ type: "sclac.answer_data_line", component: AnswerDataLine }),
  bespoke({ type: "sclac.theme_alert", component: ThemeAlert }),
  bespoke({ type: "sclac.card_block", component: CardBlock }),
  bespoke({ type: "sclac.follow_up", component: FollowUp }),
  bespoke({ type: "sclac.stack", component: Stack }),
];
