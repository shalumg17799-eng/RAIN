/**
 * Persona: Director, Global Customer Care (Marisol Castellano) — Newfold Digital.
 *
 * The default persona and flagship guided demo. Executive altitude across every
 * consumer brand: cross-brand roll-up, stabilization scenarios, the Network
 * Solutions consolidation cutover, an SI escalation, the weekly CCO report, and
 * month-over-month. The renewal-spike thread's revenue-and-churn spine.
 */
import { BrandSignals, BrandRollupTable } from '@/components/contact-center/brand-care/brandFilter';
import type { PersonaManifest } from '@core/types';

import newfoldDirectorFlows from '@/data/newfold-digital/flows/newfold_director';
import signals from '@/data/newfold-digital/director/signals.json';
import dataSources from '@/data/newfold-digital/_shared/dataSources.json';
import capabilityCallouts from '@/data/newfold-digital/director/capabilityCallouts.json';

import ServiceLevelByBrandChart from '@/components/contact-center/brand-care/director/ServiceLevelByBrandChart';
import MigrationTimeline from '@/components/contact-center/brand-care/director/MigrationTimeline';
import MonthComparisonTable from '@/components/contact-center/brand-care/director/MonthComparisonTable';
import CascadeDiagram from '@/components/contact-center/brand-care/director/CascadeDiagram';
import MemoPreview from '@/components/contact-center/brand-care/director/MemoPreview';
import WorkforceIntelligencePage from '@/components/contact-center/brand-care/workforce/WorkforceIntelligencePage';
import QualitySignalsPage from '@/components/contact-center/brand-care/quality/QualitySignalsPage';
import newfoldCapabilityDiagrams from '@/data/newfold-digital/_shared/capabilityDiagrams';
import BrandSelector from '@/components/contact-center/brand-care/BrandSelector';
import directorMetrics from '@/data/newfold-digital/director/metrics.json';
import qualitySignalsPagePage from '@/data/newfold-digital/quality/pageData.json';
import workforceIntelligencePagePage from '@/data/newfold-digital/workforce/pageData.json';
import qualityMetrics from '@/data/newfold-digital/quality/metrics.json';
import workforceMetrics from '@/data/newfold-digital/workforce/metrics.json';
import { bespoke, spec } from '@core/catalog/bespoke';

/** The flow-parity table as shared blocks; the footer quotes the escalation memo's figures. */
const capitalize = (w: string) => w.charAt(0).toUpperCase() + w.slice(1);
const memoFact = (label: string) => directorMetrics.escalationMemo.highlights.find((h) => h.label === label)?.value ?? '';
const flowParity = spec('stack', {
  gap: 'sm',
  children: [
    { type: 'text', props: { text: 'Flow parity status — legacy vs unified platform' } },
    { type: 'text', props: { tone: 'muted', size: 'sm', text: 'Source: Legacy brand configuration · Unified-platform routing rules · Migration PMO' } },
    {
      type: 'data_table',
      props: {
        caption: 'Flow parity status, legacy vs unified platform',
        columns: [
          { key: 'flow', label: 'Flow' },
          { key: 'legacy', label: 'Legacy macro logic' },
          { key: 'unified', label: 'Unified platform' },
          { key: 'parity', label: 'Parity', kind: 'status' },
        ],
        rows: directorMetrics.flowParity.map((f) => ({ flow: f.flow, legacy: f.legacy, unified: f.unified, parity: capitalize(f.status) })),
      },
    },
    {
      type: 'callout',
      props: {
        status: 'critical',
        title: `These ${directorMetrics.flowParity.length} flows carry ${memoFact('Volume at risk')}.`,
        body: `Escalation requests a ${memoFact('Requested').charAt(0).toLowerCase()}${memoFact('Requested').slice(1)}.`,
      },
    },
  ],
});

const recommendedScenario = directorMetrics.scenarios.find((s) => s.highlight) ?? directorMetrics.scenarios[0];

/** The stabilization scenarios as shared blocks; service levels and budget use are toned by the card's own thresholds. */
const pctValue = (s: string) => parseInt(s, 10);
const slTone = (sl: string) => (pctValue(sl) >= 80 ? 'good' : pctValue(sl) >= 75 ? 'warning' : 'critical');
const budgetTone = (b: string) => (pctValue(b) >= 95 ? 'critical' : pctValue(b) >= 85 ? 'warning' : 'good');
const scenarioTable = spec('stack', {
  gap: 'sm',
  children: [
    { type: 'text', props: { text: 'Cross-brand stabilization scenarios — today' } },
    { type: 'text', props: { tone: 'muted', size: 'sm', text: 'Source: Genesys Cloud forecasting · Agent skill profiles · Billing deflection eligibility · Finance budget model' } },
    {
      type: 'data_table',
      props: {
        caption: 'Cross-brand stabilization scenarios',
        columns: [
          { key: 'scenario', label: 'Scenario', subKey: 'notes' },
          { key: 'netsol', label: 'Network Sol.', toneKey: 'netsolTone' },
          { key: 'bluehost', label: 'Bluehost', toneKey: 'bluehostTone' },
          { key: 'aggregate', label: 'Aggregate', toneKey: 'aggregateTone' },
          { key: 'cost', label: 'Cost', align: 'right' },
          { key: 'budget', label: 'Q4 budget (%)', kind: 'bar', toneKey: 'budgetTone' },
        ],
        rows: directorMetrics.scenarios.map((s) => ({
          scenario: s.highlight ? `${s.label} · Recommended` : s.label,
          notes: s.notes,
          netsol: s.netsol_sl,
          netsolTone: slTone(s.netsol_sl),
          bluehost: s.bluehost_sl,
          bluehostTone: slTone(s.bluehost_sl),
          aggregate: s.aggregate_sl,
          aggregateTone: slTone(s.aggregate_sl),
          cost: s.cost,
          budget: pctValue(s.budget_impact),
          budgetTone: budgetTone(s.budget_impact),
        })),
        highlightRows: directorMetrics.scenarios.flatMap((s, i) => (s.highlight ? [i] : [])),
      },
    },
    {
      type: 'callout',
      props: {
        status: 'info',
        title: `${recommendedScenario.label} delivers the highest aggregate service level (${recommendedScenario.aggregate_sl}) at a cost of ${recommendedScenario.cost} and protects the save desk — recommended.`,
      },
    },
  ],
});

/** The weekly CCO report as shared blocks: one row per section with its value and trend, and the recommendation. */
const TREND: Record<string, { word: string; tone: string }> = {
  down: { word: 'Down', tone: 'critical' },
  up: { word: 'Up', tone: 'good' },
  flat: { word: 'Flat', tone: 'neutral' },
};
const weeklyReport = spec('stack', {
  gap: 'sm',
  children: [
    { type: 'text', props: { text: 'Weekly customer care report — Chief Customer Officer' } },
    { type: 'text', props: { tone: 'muted', size: 'sm', text: 'Week of Jul 28, 2026 · Cross-brand roll-up' } },
    {
      type: 'data_table',
      props: {
        caption: 'Weekly customer care report',
        columns: [
          { key: 'section', label: 'Section', subKey: 'detail' },
          { key: 'value', label: 'Value', align: 'right' },
          { key: 'trend', label: 'Trend', toneKey: 'tone' },
        ],
        rows: directorMetrics.weeklyReport.map((s, i) => ({
          section: `${i + 1}. ${s.section}`,
          detail: s.detail,
          value: s.value,
          trend: (TREND[s.trend] ?? TREND.flat).word,
          tone: (TREND[s.trend] ?? TREND.flat).tone,
        })),
      },
    },
    { type: 'callout', props: { status: 'info', title: 'Recommended: a mandatory 48-hour care-notification rule for any renewal batch above 20,000 customers.' } },
  ],
});

const flows = (newfoldDirectorFlows as unknown as PersonaManifest['flows']);

const manifest: PersonaManifest = {
  id: 'newfold_director',
  clientId: 'newfold_digital',
  marketId: 'commercial',

  identity: { name: 'Marisol Castellano', initials: 'MC', role: 'Director, Global Customer Care', greeting: 'Marisol' },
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

  shell: { headerExtra: BrandSelector },

  capabilityDiagrams: newfoldCapabilityDiagrams,

  pages: { journey: ((props) => <WorkforceIntelligencePage {...props} page={workforceIntelligencePagePage} metrics={workforceMetrics} />), risk: ((props) => <QualitySignalsPage {...props} page={qualitySignalsPagePage} metrics={qualityMetrics} />) },

  // Priority signals filter to the brand-context selection (cross-brand default).
  signalsComponent: BrandSignals as unknown as PersonaManifest['signalsComponent'],

  ui: {
    greetingFlowKey: 'newfold_dir_greeting',
    initialChips: [
      'Show me service levels across all brands',
      'Which brand needs attention right now?',
      'What is my consolidation status?',
      'Show me cost per contact trend',
      'What is my churn and save exposure this week?',
      'Compare brand performance this week versus last week',
      'What is my overtime budget exposure?',
      'Generate my weekly leadership report',
    ],
    goldenPathChip: {
      newfold_dir_greeting: 'Walk me through the service level issue',
      newfold_dir_signal_1_service: 'What are my options to stabilize both brands?',
      newfold_dir_turn_2_scenarios: 'Execute Scenario C',
      newfold_dir_act_scenario_c: 'What about the consolidation risk?',
      newfold_dir_consolidation_detail: 'Draft an escalation to the SI partner',
      newfold_dir_act_si_escalation: 'Generate my weekly leadership report',
      newfold_dir_weekly_report: "Compare to last month's report",
      newfold_dir_signal_2_consolidation: 'Draft an escalation to the SI partner',
      newfold_dir_signal_3_churn: 'What are my options to stabilize both brands?',
    },
    flowKeyToCapabilityTrigger: {
      newfold_dir_greeting: 'home_load',
      newfold_dir_signal_1_service: 'ask_turn_1',
      newfold_dir_cascade_impact: 'ask_turn_5',
      newfold_dir_brand_priority: 'ask_turn_2',
      newfold_dir_quarter_compare: 'ask_turn_5',
      newfold_dir_turn_2_scenarios: 'ask_turn_2',
      newfold_dir_fourth_scenario: 'ask_turn_2',
      newfold_dir_save_desk_impact: 'ask_turn_2',
      newfold_dir_act_scenario_c: 'ask_turn_4',
      newfold_dir_consolidation_detail: 'ask_turn_3',
      newfold_dir_signal_2_consolidation: 'ask_turn_3',
      newfold_dir_signal_3_churn: 'ask_turn_2',
      newfold_dir_accelerate: 'ask_turn_4',
      newfold_dir_failing_flows: 'ask_turn_3',
      newfold_dir_license_window: 'ask_turn_2',
      newfold_dir_act_si_escalation: 'ask_turn_4',
      newfold_dir_send_manual: 'ask_turn_4',
      newfold_dir_benchmarks: 'ask_turn_2',
      newfold_dir_weekly_report: 'ask_turn_5',
      newfold_dir_report_pdf: 'ask_turn_4',
      newfold_dir_report_recommendation: 'ask_turn_4',
      newfold_dir_month_compare: 'ask_turn_2',
      newfold_dir_churn_detail: 'ask_turn_3',
      newfold_dir_save_rate_driver: 'ask_turn_2',
      newfold_dir_prioritize_week: 'ask_turn_5',
      newfold_dir_export_comparison: 'ask_turn_4',
      newfold_dir_budget_exposure: 'ask_turn_2',
      newfold_dir_cost_trend: 'ask_turn_2',
    },
    stats: [
      { id: 'agg_sl', label: 'Aggregate Service Level', value: '66%', trend: 'Below 80% target', positive: false, icon: 'gauge', iconTone: 'critical', chipText: 'Show me service levels across all brands' },
      { id: 'cost', label: 'Cost per Contact', value: '$9.40', trend: '+5.6% MoM', positive: false, icon: 'dollar-sign', iconTone: 'warning', chipText: 'Show me cost per contact trend' },
      { id: 'save_rate', label: 'Save Rate (7-day)', value: '41%', trend: '-5 pts, desk over capacity', positive: false, icon: 'shield-check', iconTone: 'warning', chipText: 'Show me the save-rate driver' },
      { id: 'churn', label: 'Gross Churn (MTD)', value: '2.9%', trend: '+0.5 pts, renewal cohort', positive: false, icon: 'trending-down', iconTone: 'critical', chipText: 'What is my churn and save exposure this week?' },
      { id: 'consolidation', label: 'Consolidation (Network Sol.)', value: '61%', trend: '11 days behind', positive: false, icon: 'layers', iconTone: 'critical', chipText: 'What is my consolidation status?' },
      { id: 'ot', label: 'Q4 Overtime Spend', value: '$2.1M / $3.0M', trend: 'Trajectory: 135%', positive: false, icon: 'briefcase', iconTone: 'warning', chipText: 'What is my overtime budget exposure?' },
      { id: 'contacts', label: 'Total Contacts Handled (MTD)', value: '981,400', trend: 'Genesys Cloud + legacy brands', positive: true, icon: 'phone-call', iconTone: 'info', chipText: 'Compare brand performance this week versus last week' },
      { id: 'csat', label: 'CSAT (30-day)', value: '3.7 / 5.0', trend: 'Softened on Network Sol. billing', positive: false, icon: 'star', iconTone: 'warning', chipText: "Compare to last month's report" },
    ],
    signalToChip: {
      'SIG-NEWFOLD-DIR-001': 'Walk me through the service level issue',
      'SIG-NEWFOLD-DIR-002': 'Show me the consolidation risk',
      'SIG-NEWFOLD-DIR-003': 'What is my churn exposure?',
    },
    capabilityCallouts: capabilityCallouts as PersonaManifest['ui']['capabilityCallouts'],
  },

  answers: (msg) => {
    const out = [];
    const k = msg.flowKey;
    // The greeting shows only the message + the compact PRIORITY SIGNALS strip
    // above; the full signal detail appears when a priority tile is clicked.
    // Step 2 — brand roll-up + service-level divergence + the cascade diagram.
    if (k === 'newfold_dir_signal_1_service') {
      out.push(spec("newfold.brand_rollup_table", { metrics: directorMetrics }));
      out.push(spec("newfold.service_level_by_brand_chart", { metrics: directorMetrics }));
      out.push(spec("newfold.cascade_diagram", { metrics: directorMetrics }));
    }
    if (k === 'newfold_dir_cascade_impact') out.push(spec("newfold.cascade_diagram", { metrics: directorMetrics }));
    // Step 3 — stabilization scenarios (recommend C).
    if (k === 'newfold_dir_turn_2_scenarios' || k === 'newfold_dir_fourth_scenario') out.push(scenarioTable);
    // Step 4 — consolidation / migration timeline.
    if (k === 'newfold_dir_consolidation_detail' || k === 'newfold_dir_signal_2_consolidation') out.push(spec("newfold.migration_timeline", { metrics: directorMetrics }));
    // Step 5 — SI escalation: draft memo preview + flow-parity side-by-side.
    if (k === 'newfold_dir_act_si_escalation') out.push(spec("newfold.memo_preview", { metrics: directorMetrics }));
    if (k === 'newfold_dir_failing_flows' || k === 'newfold_dir_act_si_escalation') out.push(flowParity);
    // Step 6 — weekly leadership report.
    if (k === 'newfold_dir_weekly_report') out.push(weeklyReport);
    // Step 7 — month-over-month comparison.
    if (k === 'newfold_dir_month_compare' || k === 'newfold_dir_export_comparison') out.push(spec("newfold.month_comparison_table", { metrics: directorMetrics }));
    return out.length ? out : undefined;
  },
  catalog: [
    bespoke({ type: "newfold.brand_rollup_table", component: BrandRollupTable }),
    bespoke({ type: "newfold.service_level_by_brand_chart", component: ServiceLevelByBrandChart }),
    bespoke({ type: "newfold.cascade_diagram", component: CascadeDiagram }),
    bespoke({ type: "newfold.migration_timeline", component: MigrationTimeline }),
    bespoke({ type: "newfold.memo_preview", component: MemoPreview }),
    bespoke({ type: "newfold.month_comparison_table", component: MonthComparisonTable }),
  ],
};

export default manifest;
