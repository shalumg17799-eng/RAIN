/**
 * Persona: Director, Contact Center Operations (Marcus Tillman) — NFCU. Executive
 * altitude of the supervisor story: briefing panel + intraday dashboard + team
 * rollups, migration timeline, and scenario tables composed inline.
 */

import type { PersonaManifest } from '@core/types';

import nfcuDirectorFlows from '@/data/nfcu/flows/nfcu_director';
import signals from '@/data/nfcu/director/signals.json';
import dataSources from '@/data/nfcu/director/dataSources.json';
import capabilityCallouts from '@/data/nfcu/director/capabilityCallouts.json';
import intradayBaseline from '@/data/nfcu/director/intraday.json';

import BriefingPanel from '@/components/briefing/BriefingPanel';
import RootCauseTree from '@/components/contact-center/workforce-analytics/RootCauseTree';
import MigrationPhaseTimeline from '@/components/contact-center/workforce-analytics/MigrationPhaseTimeline';
import OvertimeBudgetBar from '@/components/contact-center/workforce-analytics/OvertimeBudgetBar';
import { NFCU_PAGES } from '@/markets/financial-services/clients/nfcu/pages';
import nfcuCapabilityDiagrams from '@/data/nfcu/capabilityDiagrams';
import ModelGovernancePage from '@/components/ai-governance/pages/ModelGovernancePage';
import directorGovernance from '@/data/nfcu/director/governance.json';
import directorMetrics from '@/data/nfcu/director/director_metrics.json';
import { bespoke, spec } from '@core/catalog/bespoke';
import { stabilizationScenarios } from '@/markets/financial-services/clients/nfcu/cards';

/** The manager roll-up as shared blocks: the team table and the aggregate-against-target callout. */
const teams = directorMetrics.team_rollup;
const slTarget = teams[0].target;
// The aggregate is the data's own figure (the roll-up the chat quotes), not a simple mean of the team rows.
const aggregateKpi = directorMetrics.kpis.find((k) => k.id === 'agg_sl')!;
const aggregateSl = parseFloat(aggregateKpi.value);
const statusWord = (s: string) => (s === 'healthy' ? 'Healthy' : s.charAt(0).toUpperCase() + s.slice(1));
const statusCount = (s: string) => teams.filter((t) => t.status === s).length;
const teamRollup = spec('stack', {
  gap: 'sm',
  children: [
    { type: 'text', props: { text: 'Manager roll-up — service level by team' } },
    { type: 'text', props: { tone: 'muted', size: 'sm', text: 'Source: Dynamics 365 Contact Center (4-team aggregation)' } },
    {
      type: 'data_table',
      props: {
        caption: 'Service level by team',
        columns: [
          { key: 'team', label: 'Team' },
          { key: 'manager', label: 'Manager' },
          { key: 'status', label: 'Status', kind: 'status' },
          { key: 'sl', label: 'SL', kind: 'number' },
          { key: 'agents', label: 'Agents', kind: 'number' },
          { key: 'waiting', label: 'Waiting', kind: 'number' },
        ],
        rows: teams.map((t) => ({ team: t.note ? `${t.name} · ${t.note}` : t.name, manager: t.manager, status: statusWord(t.status), sl: `${t.service_level}%`, agents: t.agents, waiting: t.members_waiting })),
      },
    },
    {
      type: 'callout',
      props: {
        status: aggregateSl < slTarget ? 'critical' : 'good',
        title: `Aggregate ${aggregateSl}% — ${aggregateSl < slTarget ? 'below' : 'at or above'} target`,
        body: `Target SL across all teams: ${slTarget}/20 · ${statusCount('critical')} critical · ${statusCount('warning')} warning · ${statusCount('healthy')} healthy`,
      },
    },
  ],
});
import { normalizeSignal } from '@core/contract/signal';
import { guidedDemo } from '@/data/nfcu/director/guidedDemo';

const flows = (nfcuDirectorFlows as unknown as PersonaManifest['flows']);

const manifest: PersonaManifest = {
  id: 'nfcu_director',
  clientId: 'nfcu',
  marketId: 'financial-services',

  identity: { name: 'Marcus Tillman', initials: 'MT', role: 'Director, Contact Center Operations', greeting: 'Marcus' },
  guidedDemo,
  capabilities: [
    'Proactive Intelligence',
    'Converged Conversation',
    'Predictive Intelligence',
    'Anomaly Detection',
    'Automated Action',
    'Friction Observability',
  ],

  flows,
  signals: signals as PersonaManifest['signals'],
  dataSources: dataSources as PersonaManifest['dataSources'],

  layout: 'inline',

  capabilityDiagrams: nfcuCapabilityDiagrams,

  pages: { ...NFCU_PAGES, governance: () => <ModelGovernancePage data={directorGovernance} /> },

  briefing: {
    baseline: intradayBaseline as NonNullable<PersonaManifest['briefing']>['baseline'],
    tiers: ['executive', 'supervisor', 'agent'],
    panelComponent: BriefingPanel as unknown as NonNullable<PersonaManifest['briefing']>['panelComponent'],
    rootCauseFlowKeys: ['nfcu_dir_root_cause_correlation'],
    rootCauseComponent: RootCauseTree as unknown as NonNullable<PersonaManifest['briefing']>['rootCauseComponent'],
  },

  ui: {
    greetingFlowKey: 'nfcu_dir_greeting',
    initialChips: [
      'Walk me through the service level issue',
      'Show me the migration risk',
      'What is my budget exposure?',
      'Show root cause correlation',
      'Generate my weekly leadership report',
    ],
    // The Oral Demo Talk Track v3 click sequence (Persona 5), the source of truth.
    goldenPathChip: {
      nfcu_dir_greeting: 'Walk me through the service level issue',
      nfcu_dir_signal_1_service: 'What are my options to stabilize both teams?',
      nfcu_dir_turn_2_scenarios: 'Execute Scenario C',
      nfcu_dir_act_scenario_c: 'Generate my weekly leadership report',
      nfcu_dir_act_si_escalation: 'Generate my weekly leadership report',
      intraday_dir_t1_greeting: 'Walk me through the SIP impact',
      intraday_dir_t2_walkthrough: 'What about the rate promotion impact?',
      intraday_dir_t3_correlate: 'What are my options?',
      intraday_dir_t4_options: 'Execute Plan C',
      intraday_dir_t5_execute: 'What should I tell the COO right now?',
      intraday_dir_t6_brief: 'Show me historical incidents like this',
    },
    flowKeyToCapabilityTrigger: {
      nfcu_dir_greeting: 'home_load',
      nfcu_dir_signal_1_service: 'home_load',
      nfcu_dir_signal_2_migration: 'home_load',
      nfcu_dir_signal_3_budget: 'home_load',
      nfcu_dir_root_cause_correlation: 'ask_turn_2',
      nfcu_dir_turn_1_team_rollup: 'ask_turn_1',
      nfcu_dir_cascade_impact: 'ask_turn_5',
      nfcu_dir_turn_2_scenarios: 'ask_turn_2',
      nfcu_dir_migration_detail: 'ask_turn_3',
      nfcu_dir_deadline_impact: 'ask_turn_3',
      nfcu_dir_budget_exposure: 'ask_turn_5',
      nfcu_dir_turn_3_actions: 'ask_turn_4',
      nfcu_dir_act_scenario_c: 'ask_turn_4',
      nfcu_dir_act_si_escalation: 'ask_turn_4',
      nfcu_dir_weekly_report: 'ask_turn_4',
      intraday_dir_t1_greeting: 'home_load',
      intraday_dir_t2_walkthrough: 'ask_turn_1',
      intraday_dir_t3_correlate: 'ask_turn_2',
      intraday_dir_t4_options: 'ask_turn_3',
    },
    stats: [
      { id: 'agg_sl', label: 'Aggregate Service Level', value: '68%', trend: 'Below 80% target', positive: false, icon: 'gauge', iconTone: 'critical', chipText: 'Show me service levels across all teams' },
      { id: 'cost', label: 'Cost per Contact', value: '$7.42', trend: '+7.7% MoM', positive: false, icon: 'dollar-sign', iconTone: 'warning', chipText: 'Show me cost per contact trend' },
      { id: 'csat', label: 'CSAT (30-day)', value: '3.9/5.0', trend: 'Stable despite SL dip', positive: true, icon: 'star', iconTone: 'info', chipText: "Compare to last month's report" },
      { id: 'attrition', label: 'Agent Attrition (90d)', value: '16.4%', trend: '+2.3pts QoQ', positive: false, icon: 'trending-down', iconTone: 'category1', chipText: 'Drill into the attrition data' },
      { id: 'migration', label: 'Migration Phase 2', value: '64%', trend: '12 days behind', positive: false, icon: 'alert-triangle', iconTone: 'critical', chipText: 'What is my migration status?' },
      { id: 'ot', label: 'Q2 Overtime Spend', value: '$287K / $412K', trend: 'Trajectory: 138%', positive: false, icon: 'briefcase', iconTone: 'warning', chipText: 'What is my overtime budget exposure?' },
    ],
    signalToChip: {
      'SIG-NFCU-DIR-001': 'Walk me through the service level issue',
      'SIG-NFCU-DIR-002': 'Show me the migration risk',
      'SIG-NFCU-DIR-003': 'What is my budget exposure?',
      'SIG-INTRA-DIR-001': 'Walk me through the SIP degradation',
      'SIG-INTRA-DIR-002': 'Show the rate promo volume surge',
      'SIG-INTRA-DIR-003': 'Show the cross-team cascade risk',
      'TREND-DIR-001': 'Show the member sentiment trend',
      'TREND-DIR-002': 'Show the mortgage repeat-contact pattern',
      'TREND-DIR-003': 'Show the staffing availability outlook',
    },
    capabilityCallouts: capabilityCallouts as PersonaManifest['ui']['capabilityCallouts'],
  },

  answers: (msg, sigs) => {
    const out = [];
    const k = msg.flowKey;
    const pushSignal = (id: string, _key: string) => {
      const s = sigs.find((x) => x.id === id);
      if (s) out.push(spec("signal_card", { signal: normalizeSignal(s) }));
    };
    // Briefing-tile responses
    if (k === 'nfcu_dir_brief_sip_degradation') out.push(teamRollup);
    if (k === 'nfcu_dir_brief_promo_surge') out.push(spec("nfcu.migration_timeline", { metrics: directorMetrics }));
    if (k === 'nfcu_dir_brief_cascade_risk') out.push(teamRollup);
    if (k === 'nfcu_dir_brief_sentiment_trend') out.push(teamRollup);
    if (k === 'nfcu_dir_brief_mortgage_repeat') out.push(spec("nfcu.migration_timeline", { metrics: directorMetrics }));
    if (k === 'nfcu_dir_brief_staffing_outlook') out.push(spec("nfcu.overtime_budget_bar", { variant: "director" }));
    // Signal cards
    if (k === 'nfcu_dir_signal_1_service') { pushSignal('SIG-NFCU-DIR-001', 'nfcudirsig1'); out.push(teamRollup); }
    if (k === 'nfcu_dir_signal_2_migration') { pushSignal('SIG-NFCU-DIR-002', 'nfcudirsig2'); out.push(spec("nfcu.migration_timeline", { metrics: directorMetrics })); }
    if (k === 'nfcu_dir_signal_3_budget') { pushSignal('SIG-NFCU-DIR-003', 'nfcudirsig3'); out.push(spec("nfcu.overtime_budget_bar", { variant: "director" })); }
    // Conversation turns
    if (k === 'nfcu_dir_turn_1_team_rollup') out.push(teamRollup);
    if (k === 'nfcu_dir_turn_2_scenarios') out.push(stabilizationScenarios());
    if (k === 'nfcu_dir_migration_detail' || k === 'nfcu_dir_phase_2_options' || k === 'nfcu_dir_deadline_impact') out.push(spec("nfcu.migration_timeline", { metrics: directorMetrics }));
    if (k === 'nfcu_dir_cascade_impact') out.push(teamRollup);
    return out.length ? out : undefined;
  },
  catalog: [
    bespoke({ type: "nfcu.migration_timeline", component: MigrationPhaseTimeline }),
    bespoke({ type: "nfcu.overtime_budget_bar", component: OvertimeBudgetBar }),
  ],
};

export default manifest;
