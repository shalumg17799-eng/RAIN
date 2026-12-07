/**
 * Persona: Contact Center Operations Manager (Sofia Reyes) — Newfold Digital.
 *
 * Second persona. Owns daily care for Billing & Renewals plus Hosting Support.
 * The renewal-spike thread at the operating level: the 210% spike, the cross-
 * cycle comparison, the wait-time forecast, the agent reroute with the Bluehost
 * trade-off, the hosting-outage correlation, and the save-desk at-risk queue.
 */
import { BrandSignals } from '@/components/contact-center/brand-care/brandFilter';
import type { PersonaManifest } from '@core/types';

import newfoldOpsFlows from '@/data/newfold-digital/flows/newfold_ops';
import signals from '@/data/newfold-digital/ops/signals.json';
import dataSources from '@/data/newfold-digital/_shared/dataSources.json';
import capabilityCallouts from '@/data/newfold-digital/ops/capabilityCallouts.json';

import WaitTimeForecast from '@/components/contact-center/brand-care/operations/WaitTimeForecast';
import AgentAllocationPanel from '@/components/contact-center/brand-care/operations/AgentAllocationPanel';
import SiteDownCorrelation from '@/components/contact-center/brand-care/operations/SiteDownCorrelation';
import SaveDeskPanel from '@/components/contact-center/brand-care/operations/SaveDeskPanel';
import DailyOpsReport from '@/components/contact-center/brand-care/operations/DailyOpsReport';
import { RENEWAL_SPIKE } from '@/data/newfold-digital/_shared/constants';
import WorkforceIntelligencePage from '@/components/contact-center/brand-care/workforce/WorkforceIntelligencePage';
import QualitySignalsPage from '@/components/contact-center/brand-care/quality/QualitySignalsPage';
import newfoldCapabilityDiagrams from '@/data/newfold-digital/_shared/capabilityDiagrams';
import BrandSelector from '@/components/contact-center/brand-care/BrandSelector';
import opsMetrics from '@/data/newfold-digital/ops/metrics.json';
import qualitySignalsPagePage from '@/data/newfold-digital/quality/pageData.json';
import workforceIntelligencePagePage from '@/data/newfold-digital/workforce/pageData.json';
import qualityMetrics from '@/data/newfold-digital/quality/metrics.json';
import workforceMetrics from '@/data/newfold-digital/workforce/metrics.json';
import { bespoke, spec } from '@core/catalog/bespoke';

/** The renewal-cycle comparison as shared blocks: the hourly bars, the two handle-time tiles and the staffing callout. */
const mmss = (minutes: number) => `${Math.floor(minutes)}:${String(Math.round((minutes % 1) * 60)).padStart(2, '0')}`;
const [standardHandle, priceHandle] = opsMetrics.handleTimeDiff;
const renewalComparison = spec('stack', {
  gap: 'sm',
  children: [
    { type: 'text', props: { text: 'Renewal batch volume — April 18 vs today' } },
    { type: 'text', props: { tone: 'muted', size: 'sm', text: "April drove 1.9x with 48 hours' notice and a pre-staffed save desk. Today: no notice, 3.1x." } },
    {
      type: 'chart',
      props: {
        kind: 'bar',
        series: [
          { name: 'April 18 (pre-notified)', points: opsMetrics.cycleComparison.map((h) => ({ label: h.hour, value: h.april })) },
          { name: 'Today (no notice)', points: opsMetrics.cycleComparison.map((h) => ({ label: h.hour, value: h.today })) },
        ],
        height: 200,
      },
    },
    {
      type: 'grid',
      props: {
        columns: 2,
        children: opsMetrics.handleTimeDiff.map((h) => ({
          type: 'stat',
          props: { label: h.type, value: mmss(h.handleTime), caption: `${h.savePct}% move to a save conversation`, ...(h === priceHandle ? { status: 'warning' } : {}) },
        })),
      },
    },
    {
      type: 'callout',
      props: {
        status: 'warning',
        title: `Price-increase contacts run ${mmss(priceHandle.handleTime)} handle time vs ${mmss(standardHandle.handleTime)} normal, and far more move to a save conversation.`,
        body: 'The team is staffed for standard volume, not a price-increase batch.',
      },
    },
  ],
});

/** The renewals-queue spike as shared blocks: bars toned as the card toned them (an event hour critical, above 120 warning), and the top reasons. */
const spikeStatus = Object.fromEntries(
  opsMetrics.renewalVolume.flatMap((v) => (v.marker ? [[v.time, 'critical']] : v.volume > 120 ? [[v.time, 'warning']] : [])),
);
const renewalSpike = spec('stack', {
  gap: 'sm',
  children: [
    { type: 'text', props: { text: 'Renewals queue volume — last 4 hours' } },
    { type: 'text', props: { tone: 'muted', size: 'sm', text: `${RENEWAL_SPIKE.volumeMultiplier} normal within two hours. Markers: the ${RENEWAL_SPIKE.sendTime} Marketing send and the same-morning Billing batch.` } },
    {
      type: 'chart',
      props: {
        kind: 'bar',
        series: [{ name: 'Contacts', points: opsMetrics.renewalVolume.map((v) => ({ label: v.time, value: v.volume })) }],
        colors: ['brand'],
        pointStatus: spikeStatus,
        height: 200,
      },
    },
    { type: 'text', props: { text: 'Top contact reasons' } },
    {
      type: 'data_table',
      props: {
        caption: 'Top contact reasons',
        // The card drew 2.5% of the track per point, so a 40% share filled it.
        columns: [
          { key: 'reason', label: 'Reason' },
          { key: 'pct', label: 'Share of contacts (%)', kind: 'bar', max: 40 },
        ],
        rows: opsMetrics.contactReasons.map((r) => ({ reason: r.reason, pct: r.pct })),
      },
    },
  ],
});

const flows = (newfoldOpsFlows as unknown as PersonaManifest['flows']);

const manifest: PersonaManifest = {
  id: 'newfold_ops',
  clientId: 'newfold_digital',
  marketId: 'commercial',

  identity: { name: 'Sofia Reyes', initials: 'SR', role: 'Contact Center Operations Manager', greeting: 'Sofia' },
  capabilities: [
    'Proactive Intelligence',
    'Converged Conversation',
    'Friction Observability',
    'Predictive Intelligence',
    'Anomaly Detection',
    'Automated Action',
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
    greetingFlowKey: 'newfold_ops_greeting',
    initialChips: [
      'What is my service level right now?',
      'Show me queue performance by channel',
      'What is driving the renewals spike?',
      'Compare today\'s volume to the last renewal cycle',
      'Which agents are idle?',
      'Show me save-desk load and at-risk accounts',
      'Forecast this afternoon\'s staffing needs',
      'Generate my daily ops report',
    ],
    goldenPathChip: {
      newfold_ops_greeting: 'Yes, walk me through them',
      newfold_ops_walkthrough: 'How does this compare to the last renewal cycle?',
      newfold_ops_compare_cycle: 'What should we do?',
      newfold_ops_recommendations: 'Activate the cross-trained agents',
      newfold_ops_act_agents: 'Show me the second signal',
      newfold_ops_signal_2_outage: 'Show me the save-desk signal',
      newfold_ops_signal_3_savedesk: 'Generate my daily ops report',
    },
    flowKeyToCapabilityTrigger: {
      newfold_ops_greeting: 'home_load',
      newfold_ops_walkthrough: 'ask_turn_1',
      newfold_ops_spike_cause: 'ask_turn_1',
      newfold_ops_customers: 'ask_turn_1',
      newfold_ops_service_level: 'ask_turn_1',
      newfold_ops_queue_channel: 'ask_turn_1',
      newfold_ops_idle_agents: 'ask_turn_1',
      newfold_ops_compare_cycle: 'ask_turn_2',
      newfold_ops_savedesk_status: 'ask_turn_2',
      newfold_ops_recommendations: 'ask_turn_3',
      newfold_ops_deflect: 'ask_turn_3',
      newfold_ops_forecast_staffing: 'ask_turn_3',
      newfold_ops_highest_value: 'ask_turn_3',
      newfold_ops_fix_eta: 'ask_turn_3',
      newfold_ops_signal_3_savedesk: 'ask_turn_3',
      newfold_ops_act_agents: 'ask_turn_4',
      newfold_ops_act_explainer: 'ask_turn_4',
      newfold_ops_act_notification: 'ask_turn_4',
      newfold_ops_monitor: 'ask_turn_4',
      newfold_ops_act_macro: 'ask_turn_4',
      newfold_ops_act_offers: 'ask_turn_4',
      newfold_ops_add_agents: 'ask_turn_4',
      newfold_ops_daily_report: 'ask_turn_4',
      newfold_ops_signal_2_outage: 'ask_turn_5',
      newfold_ops_affected: 'ask_turn_5',
    },
    stats: [
      { id: 'in_queue', label: 'Active Contacts in Queue', value: '63', trend: 'Renewals driving it', positive: false, icon: 'users', iconTone: 'warning', chipText: 'What is my service level right now?' },
      { id: 'sl', label: 'Service Level (80/20)', value: '68.4%', trend: 'Below target', positive: false, icon: 'gauge', iconTone: 'critical', chipText: 'What is my service level right now?' },
      { id: 'aht', label: 'Average Handle Time', value: '9:52', trend: 'Price-increase premium', positive: false, icon: 'clock', iconTone: 'warning', chipText: 'What is driving the renewals spike?' },
      { id: 'abandon', label: 'Abandonment Rate', value: '16.1%', trend: 'Blended queues', positive: false, icon: 'phone-off', iconTone: 'critical', chipText: 'What is driving the renewals spike?' },
      { id: 'occupancy', label: 'Agent Occupancy', value: '92%', trend: 'Near ceiling', positive: false, icon: 'activity', iconTone: 'warning', chipText: 'Forecast this afternoon\'s staffing needs' },
      { id: 'csat', label: 'CSAT (trailing 7 days)', value: '3.6 / 5.0', trend: 'Softened on billing', positive: false, icon: 'star', iconTone: 'warning', chipText: 'Show me save-desk load and at-risk accounts' },
      { id: 'channels', label: 'Channels Active', value: '4', trend: 'Voice, chat, email, social', positive: true, icon: 'messages-square', iconTone: 'info', chipText: 'Show me queue performance by channel' },
      { id: 'sources', label: 'Data Sources Connected', value: '7', trend: 'Radiant Intelligence Layer', positive: true, icon: 'database', iconTone: 'neutral', chipText: null },
    ],
    signalToChip: {
      'SIG-NEWFOLD-OPS-001': 'Yes, walk me through them',
      'SIG-NEWFOLD-OPS-002': 'Show me the second signal',
      'SIG-NEWFOLD-OPS-003': 'Show me the save-desk signal',
    },
    capabilityCallouts: capabilityCallouts as PersonaManifest['ui']['capabilityCallouts'],
  },

  answers: (msg) => {
    const out = [];
    const k = msg.flowKey;
    // Greeting shows the message + the compact PRIORITY SIGNALS strip only; the
    // full signal detail appears when a priority tile is clicked.
    if (k === 'newfold_ops_walkthrough' || k === 'newfold_ops_spike_cause') out.push(renewalSpike);
    if (k === 'newfold_ops_compare_cycle') out.push(renewalComparison);
    if (k === 'newfold_ops_recommendations' || k === 'newfold_ops_forecast_staffing') out.push(spec("newfold.wait_time_forecast", { metrics: opsMetrics }));
    if (k === 'newfold_ops_act_agents' || k === 'newfold_ops_act_explainer') out.push(spec("newfold.agent_allocation_panel", { metrics: opsMetrics }));
    if (k === 'newfold_ops_signal_2_outage' || k === 'newfold_ops_affected' || k === 'newfold_ops_fix_eta' || k === 'newfold_ops_act_macro') out.push(spec("newfold.site_down_correlation", { metrics: opsMetrics }));
    if (k === 'newfold_ops_signal_3_savedesk' || k === 'newfold_ops_savedesk_status' || k === 'newfold_ops_highest_value' || k === 'newfold_ops_act_offers' || k === 'newfold_ops_add_agents') out.push(spec("newfold.save_desk_panel", { metrics: opsMetrics }));
    // The daily report was the one turn that ended in prose alone. Its closing
    // claim — service level back to target by 2 PM — is the only thing in the
    // summary a reader cannot verify from the text, so it gets the chart.
    if (k === 'newfold_ops_daily_report') out.push(spec("newfold.daily_ops_report", { metrics: opsMetrics }));
    return out.length ? out : undefined;
  },
  catalog: [
    bespoke({ type: "newfold.wait_time_forecast", component: WaitTimeForecast }),
    bespoke({ type: "newfold.agent_allocation_panel", component: AgentAllocationPanel }),
    bespoke({ type: "newfold.site_down_correlation", component: SiteDownCorrelation }),
    bespoke({ type: "newfold.save_desk_panel", component: SaveDeskPanel }),
    bespoke({ type: "newfold.daily_ops_report", component: DailyOpsReport }),
  ],
};

export default manifest;
