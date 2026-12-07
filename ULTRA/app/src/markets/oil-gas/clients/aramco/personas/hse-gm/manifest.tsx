/**
 * Persona: Gina "GM", General Manager Health, Safety and Environment — Aramco (illustrative).
 *
 * The TrackLynk.AI reference demo. One turnaround morning, six scripted turns:
 * where do things stand → which jobs are running outside their permit → the
 * confined-space drill-in → can I trust these numbers → what do I act on before
 * the night shift → who is unaccounted for in a muster.
 *
 * Every figure is illustrative and labeled. Aramco company-level facts are real
 * and sourced (FY2025 Annual Report); nothing confidential is used.
 */
import { FileText, Flame, Users, AlertTriangle, Activity, ShieldAlert, ClipboardList, Timer } from 'lucide-react';
import type { ComponentType } from 'react';
import type { PersonaManifest, StatTile } from '@core/types';

import aramcoHseGmFlows from '@/data/aramco/flows/aramco_hse_gm';
import signals from '@/data/aramco/hse-gm/signals.json';
import dataSources from '@/data/aramco/_shared/dataSources.json';
import capabilityCallouts from '@/data/aramco/hse-gm/capabilityCallouts.json';
import kpis from '@/data/aramco/hse-gm/kpis.json';

import LazySiteMap from '@/components/site-safety/LazySiteMap';
import FlaggedJobsTable from '@/components/site-safety/FlaggedJobsTable';
import PermitDetailCard from '@/components/site-safety/PermitDetailCard';
import LazyIndoorViewer from '@/components/site-safety/LazyIndoorViewer';
import HeadcountReconciliationPanel from '@/components/site-safety/HeadcountReconciliationPanel';
import PrioritizedActionCards from '@/components/site-safety/PrioritizedActionCards';
import MusterBoard from '@/components/site-safety/MusterBoard';
import MusterLocationMap from '@/components/site-safety/MusterLocationMap';
import AssetHealthCard from '@/components/site-safety/AssetHealthCard';
import { dataPosturePanel } from '@/components/common/bindDataPosture';
import PublicFactsPanel from '@/components/site-safety/PublicFactsPanel';
import { ARAMCO_DATA_POSTURE } from '@/data/aramco/_shared/dataPosture';
import aramcoCapabilityDiagrams from '@/data/aramco/_shared/capabilityDiagrams';
import CriticalAlertBand from '@/components/site-safety/CriticalAlertBand';
import CriticalAlertDrawer from '@/components/site-safety/CriticalAlertDrawer';
import { getCriticalAlert } from '@/data/aramco/hse-gm';
import { bespoke, spec } from '@core/catalog/bespoke';
import { evidenceTrust } from '@/markets/oil-gas/clients/aramco/answers';
import currentState from '@/data/aramco/hse-gm/currentState.json';
import journey from '@/data/aramco/hse-gm/journey.json';

const flows = (aramcoHseGmFlows as unknown as PersonaManifest['flows']);

/**
 * KPI presentation, keyed by the id in kpis.json. Values, sources, targets and
 * freshness stay in the fixture; only the icon and its tint live here, because
 * a lucide component cannot be expressed in JSON.
 */
const KPI_PRESENTATION: Record<string, { icon: ComponentType<Record<string, unknown>>; iconTone: StatTile['iconTone']; }> = {
  active_permits: { icon: FileText, iconTone: 'info' },
  high_risk_permits: { icon: Flame, iconTone: 'warning' },
  people_on_site: { icon: Users, iconTone: 'info' },
  jobs_without_permit: { icon: AlertTriangle, iconTone: 'critical' },
  trcr: { icon: Activity, iconTone: 'good' },
  near_misses: { icon: ShieldAlert, iconTone: 'good' },
  overdue_actions: { icon: ClipboardList, iconTone: 'warning' },
  muster_time: { icon: Timer, iconTone: 'neutral' },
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
  id: 'aramco_hse_gm',
  clientId: 'aramco',
  marketId: 'oil_gas',

  identity: {
    name: 'Gina "GM"',
    initials: 'GM',
    role: 'General Manager, Health, Safety and Environment',
    greeting: 'Gina',
  },
  capabilities: [
    'Proactive Intelligence',
    'Anomaly Detection',
    'Converged Conversation',
    'Friction Observability',
    'Automated Action',
    'Predictive Intelligence',
  ],

  flows,
  signals: signals as PersonaManifest['signals'],
  dataSources: dataSources as PersonaManifest['dataSources'],

  layout: 'inline',

  shell: { alertBand: CriticalAlertBand, alertDrawer: CriticalAlertDrawer },
  criticalAlert: getCriticalAlert,

  capabilityDiagrams: aramcoCapabilityDiagrams,

  pages: { dataSourcesPanel: dataPosturePanel(ARAMCO_DATA_POSTURE, PublicFactsPanel) },

  features: {
    // The spec's five routes, in spec order. Journey/risk/governance are not
    // borrowed — this market has its own HSE routes.
    // The camera estate on the Live Site Picture is authored for her site.
    siteCameras: true,
    navSlots: ['ask', 'liveSite', 'permits', 'muster', 'dataSources'],
    // These answers render site plans, roll-up tables and process rails. At the
    // default 3xl measure they scroll horizontally inside a column that has
    // ~400px of unused space either side of it.
    wideInlineComponents: true,
    // Eight KPI tiles plus three signal cards make a tall briefing; centering it
    // would push the greeting off the top on shorter viewports.
    topAlignedInitial: true,
    // Her conversation has to survive leaving `/ask`. The man-down alert's first
    // action opens the Unit 3 camera on the Live Site Picture, and before this
    // flag, following that link dropped her back at the greeting — the alert
    // punished her for using it. She now comes back to the turn she left.
    persistConversation: true,
  },

  ui: {
    greetingFlowKey: 'aramco_hse_greeting',
    contentMaxWidth: 'max-w-6xl',
    inputPlaceholder: 'Ask anything about people, permits, hazard zones, or the muster…',
    // Spec §11 suggested prompts, plus the two signal-card entry points.
    initialChips: [
      'What is the riskiest job on site right now?',
      'Show me every job in a hazard zone without a valid permit.',
      'Walk me through the confined-space entry on Unit 3.',
      "Can I trust today's headcount, and where does it come from?",
      'What are the top three actions to take before the night shift?',
      'During a muster, who is unaccounted for?',
      'Show me the contractor surge exposure',
      'How does this work today, without TrackLynk?',
      'Walk me through my turnaround day',
      'How is the compressor on Unit 2?',
    ],
    // The golden path walks the six spec turns in order. Every value here is a
    // chip that exists in that turn's suggested_chips.
    goldenPathChip: {
      aramco_hse_greeting: 'Show the three flagged jobs',
      aramco_hse_flagged_jobs: 'Walk me through the confined-space entry on Unit 3.',
      aramco_hse_confined_space: 'Can I trust these numbers?',
      aramco_hse_trust: 'What should I act on before the night shift?',
      aramco_hse_actions: 'During a muster, who is unaccounted for?',
      aramco_hse_riskiest_job: 'Show me every job in a hazard zone without a valid permit.',
      aramco_hse_evidence_job1: 'What should I act on before the night shift?',
      aramco_hse_site_map: 'Walk me through the confined-space entry on Unit 3.',
      aramco_hse_standby_person: 'Can I trust these numbers?',
      aramco_hse_unmatched_28: 'What should I act on before the night shift?',
      aramco_hse_hand_off: 'During a muster, who is unaccounted for?',
      aramco_hse_no_signal_2: 'Message the zone wardens',
      aramco_hse_surge_exposure: 'Show me every job in a hazard zone without a valid permit.',
      aramco_hse_idle_time: 'What should I act on before the night shift?',
      aramco_hse_current_state: 'Where does TrackLynk change the picture?',
      aramco_hse_future_state: 'Walk me through my turnaround day',
      aramco_hse_journey: 'How long did the last muster actually take?',
      aramco_hse_muster_benchmark: 'During a muster, who is unaccounted for?',
      aramco_hse_asset_health: 'Which permits are inside the exclusion radius?',
      aramco_hse_asset_fleet: 'What should I act on before the night shift?',
      aramco_hse_exclusion_permits: 'What should I act on before the night shift?',
    },
    // All six capabilities are exercised across the six turns, per spec §1.
    flowKeyToCapabilityTrigger: {
      aramco_hse_greeting: 'home_load',
      aramco_hse_riskiest_job: 'home_load',
      aramco_hse_surge_exposure: 'ask_turn_5',
      aramco_hse_flagged_jobs: 'ask_turn_1',
      aramco_hse_evidence_job1: 'ask_turn_1',
      aramco_hse_no_signal_2: 'ask_turn_1',
      aramco_hse_confined_space: 'ask_turn_2',
      aramco_hse_standby_person: 'ask_turn_2',
      aramco_hse_site_map: 'ask_turn_2',
      aramco_hse_trust: 'ask_turn_3',
      aramco_hse_unmatched_28: 'ask_turn_3',
      aramco_hse_source_reliability: 'ask_turn_3',
      aramco_hse_entry_exit_log: 'ask_turn_3',
      aramco_hse_idle_time: 'ask_turn_3',
      aramco_hse_actions: 'ask_turn_4',
      aramco_hse_notify_issuer: 'ask_turn_4',
      aramco_hse_gas_test_reminder: 'ask_turn_4',
      aramco_hse_export_recon: 'ask_turn_4',
      aramco_hse_hand_off: 'ask_turn_4',
      aramco_hse_edit_action_1: 'ask_turn_4',
      aramco_hse_handover_report: 'ask_turn_4',
      aramco_hse_message_wardens: 'ask_turn_4',
      aramco_hse_incident_log: 'ask_turn_4',
      aramco_hse_muster: 'ask_turn_5',
      aramco_hse_muster_benchmark: 'ask_turn_5',
      aramco_hse_current_state: 'ask_turn_3',
      aramco_hse_journey: 'ask_turn_3',
      // Equipment condition is a forecast about consequence, so it carries the
      // predictive tag; the fleet view fuses three sources, so it carries
      // converged conversation.
      aramco_hse_asset_health: 'ask_turn_5',
      aramco_hse_asset_fleet: 'ask_turn_2',
      aramco_hse_exclusion_permits: 'ask_turn_1',
      aramco_hse_future_state: 'ask_turn_2',
    },
    stats,
    signalToChip: {
      'SIG-ARAMCO-HSE-001': 'Can I trust these numbers?',
      'SIG-ARAMCO-HSE-002': 'Show me the contractor surge exposure',
      'SIG-ARAMCO-HSE-003': 'Where is verification idle time coming from?',
      'SIG-ARAMCO-HSE-004': 'How is the compressor on Unit 2?',
    },
    capabilityCallouts: capabilityCallouts as PersonaManifest['ui']['capabilityCallouts'],
  },

  // Visualizations per spec §10. Attached by flowKey rather than declared in the
  // chat JSON, so the script stays pure content and the components stay typed.
  answers: (msg) => {
    const out = [];
    const k = msg.flowKey as string | undefined;

    // Step 1 — situational briefing: TEXT ONLY, deliberately.
    //
    // The greeting reads as an executive brief and reveals visuals on demand as
    // Gina drills in. Holding the map back is also what makes the reveal land
    // when she asks for it. The standing signal cards and KPI tiles above the
    // conversation stay visible — those are the dashboard, not the AI turn.
    if (k === 'aramco_hse_site_map' || k === 'aramco_hse_surge_exposure') {
      out.push(spec("aramco.lazy_site_map"));
    }

    // Step 2 — permit violations: the map *and* the evidence, per the response
    // mapping. The map is zoomed to the three flagged jobs and its worker layer
    // is off, so the markers are the only thing competing for attention.
    if (k === 'aramco_hse_flagged_jobs' || k === 'aramco_hse_evidence_job1' || k === 'aramco_hse_riskiest_job') {
      out.push(spec("aramco.lazy_site_map", { variant: "flagged", height: "340px", title: "Where the three flagged jobs are" }));
      out.push(spec("aramco.flagged_jobs_table"));
    }

    // Step 3 — the confined-space drill-in.
    if (k === 'aramco_hse_confined_space' || k === 'aramco_hse_standby_person' || k === 'aramco_hse_entry_exit_log') {
      // The interior first, then the permit record. The conditions read as
      // positions you can check against each other before they read as rows.
      out.push(spec("aramco.lazy_indoor_viewer"));
      out.push(spec("aramco.permit_detail_card", { compact: k === 'aramco_hse_standby_person' }));
    }

    // Step 4 — trust: every figure sourced, the one that disagreed reconciled.
    if (k === 'aramco_hse_trust') {
      out.push(evidenceTrust);
      out.push(spec("aramco.headcount_reconciliation_panel"));
    }
    if (k === 'aramco_hse_unmatched_28' || k === 'aramco_hse_source_reliability' || k === 'aramco_hse_export_recon') {
      out.push(spec("aramco.headcount_reconciliation_panel"));
    }

    // Step 5 — prioritized actions with the hand-off control.
    if (k === 'aramco_hse_actions' || k === 'aramco_hse_edit_action_1' || k === 'aramco_hse_hand_off' || k === 'aramco_hse_handover_report') {
      out.push(spec("aramco.prioritized_action_cards"));
    }

    // Step 6 — muster: the board, then where the unaccounted were last seen.
    // "28 outstanding" is a number; three pins on a map is a search plan.
    if (k === 'aramco_hse_muster' || k === 'aramco_hse_no_signal_2' || k === 'aramco_hse_message_wardens' || k === 'aramco_hse_incident_log' || k === 'aramco_hse_muster_benchmark') {
      out.push(spec("aramco.muster_board"));
      out.push(spec("aramco.muster_location_map"));
    }

    // Device and equipment health — the third domain pattern. Equipment
    // condition earns a place in an HSE product because it changes the risk of
    // the permits around it, not on its own account.
    if (k === 'aramco_hse_asset_health' || k === 'aramco_hse_exclusion_permits') {
      out.push(spec("aramco.asset_health_card"));
    }
    if (k === 'aramco_hse_asset_fleet') {
      out.push(spec("aramco.asset_health_card", { fleet: true }));
    }

    // Spec §8 — how high-risk work runs today, and the four interventions.
    if (k === 'aramco_hse_current_state' || k === 'aramco_hse_future_state') {
      out.push(spec('current_state_diagram', { data: currentState, productName: "TrackLynk.AI" }));
    }

    // Spec §9 — the turnaround-day journey and its traceability to signals.
    if (k === 'aramco_hse_journey') {
      out.push(spec('journey_map', { data: journey, title: "Gina 'GM' — Turnaround Day Journey", idleHint: "Hover a phase for its pain points, Gina's own words, and the opportunity that answers them. The emotional low is Phase 4 — the muster — which is where this demo's payoff sits." }));
    }

    return out.length ? out : undefined;
  },
  catalog: [
    bespoke({ type: "aramco.lazy_site_map", component: LazySiteMap }),
    bespoke({ type: "aramco.flagged_jobs_table", component: FlaggedJobsTable }),
    bespoke({ type: "aramco.lazy_indoor_viewer", component: LazyIndoorViewer }),
    bespoke({ type: "aramco.permit_detail_card", component: PermitDetailCard }),
    bespoke({ type: "aramco.headcount_reconciliation_panel", component: HeadcountReconciliationPanel }),
    bespoke({ type: "aramco.prioritized_action_cards", component: PrioritizedActionCards }),
    bespoke({ type: "aramco.muster_board", component: MusterBoard }),
    bespoke({ type: "aramco.muster_location_map", component: MusterLocationMap }),
    bespoke({ type: "aramco.asset_health_card", component: AssetHealthCard }),
  ],
};

export default manifest;
