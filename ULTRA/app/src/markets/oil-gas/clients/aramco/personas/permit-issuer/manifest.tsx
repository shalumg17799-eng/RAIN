/**
 * Persona: Permit Issuing Authority — Aramco (illustrative).
 *
 * The altitude where the permit book's two structural blind spots become
 * visible: a permit that reads closed while the work continues, and a valid
 * permit whose crew has walked into a zone it does not authorize. Neither
 * changes the permit record, so neither can be found by reading permits.
 *
 * No muster slot — accounting for people is not this role's job.
 */
import { FileText, FilePlus2, Timer, AlertTriangle, ShieldAlert, Clock, TrendingDown, Flame } from 'lucide-react';
import type { ComponentType } from 'react';
import type { PersonaManifest, StatTile } from '@core/types';

import aramcoPermitIssuerFlows from '@/data/aramco/flows/aramco_permit_issuer';
import signals from '@/data/aramco/permit-issuer/signals.json';
import dataSources from '@/data/aramco/_shared/dataSources.json';
import capabilityCallouts from '@/data/aramco/permit-issuer/capabilityCallouts.json';
import kpis from '@/data/aramco/permit-issuer/kpis.json';

import FlaggedJobsTable from '@/components/site-safety/FlaggedJobsTable';
import PermitDetailCard from '@/components/site-safety/PermitDetailCard';
import LazyIndoorViewer from '@/components/site-safety/LazyIndoorViewer';
import LazySiteMap from '@/components/site-safety/LazySiteMap';
import { dataPosturePanel } from '@/components/common/bindDataPosture';
import PublicFactsPanel from '@/components/site-safety/PublicFactsPanel';
import { ARAMCO_DATA_POSTURE } from '@/data/aramco/_shared/dataPosture';
import aramcoCapabilityDiagrams from '@/data/aramco/_shared/capabilityDiagrams';
import { bespoke, spec } from '@core/catalog/bespoke';
import currentState from '@/data/aramco/hse-gm/currentState.json';

const flows = (aramcoPermitIssuerFlows as unknown as PersonaManifest['flows']);

const KPI_PRESENTATION: Record<string, { icon: ComponentType<Record<string, unknown>>; iconTone: StatTile['iconTone']; }> = {
  open_permits: { icon: FileText, iconTone: 'info' },
  issued_today: { icon: FilePlus2, iconTone: 'good' },
  expiring: { icon: Timer, iconTone: 'warning' },
  lapsed_occupied: { icon: AlertTriangle, iconTone: 'critical' },
  scope_breach: { icon: ShieldAlert, iconTone: 'critical' },
  awaiting_verification: { icon: Clock, iconTone: 'warning' },
  late_close_rate: { icon: TrendingDown, iconTone: 'warning' },
  high_risk_open: { icon: Flame, iconTone: 'critical' },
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
  id: 'aramco_permit_issuer',
  clientId: 'aramco',
  marketId: 'oil_gas',

  identity: {
    name: 'Penny "Permit"',
    initials: 'PP',
    role: 'Permit Issuing Authority, Turnaround',
    greeting: 'Penny',
  },
  capabilities: [
    'Proactive Intelligence',
    'Anomaly Detection',
    'Predictive Intelligence',
    'Friction Observability',
    'Automated Action',
    'Converged Conversation',
  ],

  flows,
  signals: signals as PersonaManifest['signals'],
  dataSources: dataSources as PersonaManifest['dataSources'],

  layout: 'inline',

  capabilityDiagrams: aramcoCapabilityDiagrams,

  pages: { dataSourcesPanel: dataPosturePanel(ARAMCO_DATA_POSTURE, PublicFactsPanel) },

  features: {
    // No muster — accounting for people is not this role's job.
    navSlots: ['ask', 'permits', 'liveSite', 'dataSources'],
    // These answers render site plans, roll-up tables and process rails. At the
    // default 3xl measure they scroll horizontally inside a column that has
    // ~400px of unused space either side of it.
    wideInlineComponents: true,
    topAlignedInitial: true,
  },

  ui: {
    greetingFlowKey: 'aramco_iss_greeting',
    contentMaxWidth: 'max-w-6xl',
    inputPlaceholder: 'Ask anything about permits, conditions, expiries, or verification…',
    initialChips: [
      'Show me the permits that lapsed with workers still on location',
      'Which permits expire in the next hour?',
      'Show me the general permit in the confined-space zone',
      'Where is my issue-to-verify time going?',
      'Why did the night shift not log an extension?',
    ],
    goldenPathChip: {
      aramco_iss_greeting: 'Show me the permits that lapsed with workers still on location',
      aramco_iss_lapsed: 'Issue an extension with fresh conditions',
      aramco_iss_extension: 'Show me the general permit in the confined-space zone',
      aramco_iss_general_permit: 'Notify the crew and the supervisor',
      aramco_iss_notify: 'Where is my issue-to-verify time going?',
      aramco_iss_expiring: 'Issue an extension with fresh conditions',
      aramco_iss_night_shift: 'Where is my issue-to-verify time going?',
      aramco_iss_cycle_time: 'Which permits expire in the next hour?',
    },
    flowKeyToCapabilityTrigger: {
      aramco_iss_greeting: 'home_load',
      aramco_iss_lapsed: 'ask_turn_1',
      aramco_iss_general_permit: 'ask_turn_1',
      aramco_iss_expiring: 'ask_turn_2',
      aramco_iss_night_shift: 'ask_turn_3',
      aramco_iss_cycle_time: 'ask_turn_3',
      aramco_iss_extension: 'ask_turn_4',
      aramco_iss_notify: 'ask_turn_4',
    },
    stats,
    signalToChip: {
      'SIG-ARAMCO-ISS-001': 'Show me the permits that lapsed with workers still on location',
      'SIG-ARAMCO-ISS-002': 'Show me the general permit in the confined-space zone',
      'SIG-ARAMCO-ISS-003': 'Why did the night shift not log an extension?',
    },
    capabilityCallouts: capabilityCallouts as PersonaManifest['ui']['capabilityCallouts'],
  },

  answers: (msg) => {
    const out = [];
    const k = msg.flowKey as string | undefined;

    // The greeting is text only; the map arrives when Penny asks for a location.
    if (k === 'aramco_iss_expiring') out.push(spec("aramco.lazy_site_map"));
    if (k === 'aramco_iss_lapsed' || k === 'aramco_iss_general_permit' || k === 'aramco_iss_notify' || k === 'aramco_iss_extension') {
      out.push(spec("aramco.flagged_jobs_table"));
    }
    if (k === 'aramco_iss_expiring') {
      out.push(spec("aramco.lazy_indoor_viewer"));
      out.push(spec("aramco.permit_detail_card", { compact: true }));
    }
    if (k === 'aramco_iss_night_shift' || k === 'aramco_iss_cycle_time') {
      out.push(spec('current_state_diagram', { data: currentState, productName: "TrackLynk.AI" }));
    }

    return out.length ? out : undefined;
  },
  catalog: [
    bespoke({ type: "aramco.lazy_site_map", component: LazySiteMap }),
    bespoke({ type: "aramco.flagged_jobs_table", component: FlaggedJobsTable }),
    bespoke({ type: "aramco.lazy_indoor_viewer", component: LazyIndoorViewer }),
    bespoke({ type: "aramco.permit_detail_card", component: PermitDetailCard }),
  ],
};

export default manifest;
