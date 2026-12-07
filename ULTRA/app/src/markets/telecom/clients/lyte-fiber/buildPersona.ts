/**
 * The one shape every Lyte leader's manifest takes. The three personas differ
 * only in their act of the script, their signals, KPIs and notifications; the
 * shell, the store, the footer, the catalog and the capability copy are
 * shared, so handing the demo from Cora to Rowan to Parker feels like handing
 * the same data to the next leader (spec §15).
 */
import type { ComponentType } from 'react';
import type { ContractSpec } from '@core/contract/spec';
import type { DataSource, NavKey, PersonaIdentity, PersonaManifest, PersonaNotification, Signal, StatTile } from '@core/types';
import type { PersonaKey } from '@/data/lyte-fiber/_shared/constants';
import { PERSONAS } from '@/data/lyte-fiber/_shared/constants';
import type { LyteFlow } from '@/data/lyte-fiber/_shared/script';
import { KPIS } from '@/data/lyte-fiber/_shared/kpis';
import { SIGNALS, signalToChip } from '@/data/lyte-fiber/_shared/signals';
import { CAPABILITY_CALLOUTS, CAPABILITY_DIAGRAMS } from '@/data/lyte-fiber/_shared/capabilities';
import { ASK_EVENT } from '@/components/network-intelligence/shared/store';
import ChatFooter from '@/components/network-intelligence/shared/ChatFooter';
import PrioritySignalCards from '@/components/briefing/PrioritySignalCards';
import IllustrativeBanner from '@/components/network-intelligence/shared/IllustrativeBanner';
import { dataPosturePanel } from '@/components/common/bindDataPosture';
import { LYTE_DATA_POSTURE } from '@/data/lyte-fiber/_shared/dataPosture';
import { buildFlows } from './flowKit';
import { LYTE_CATALOG, lyteAnswers } from './answers';

export interface LytePersonaSpec {
  key: PersonaKey;
  identity: PersonaIdentity;
  own: Record<string, LyteFlow>;
  greetingFlowKey: string;
  askTurnSequence: string[];
  initialChips: string[];
  navSlots: NavKey[];
  statsComponent: ComponentType<Record<string, unknown>>;
  inputPlaceholder: string;
  greetingSubtitle: string;
  notifications?: PersonaNotification[];
  /** The integrations on the Data Sources page; every leader reads the same foundation. */
  dataSources: DataSource[];
}

/** Every type a list of specs draws, including inside grid and stack. */
function typesIn(specs: ContractSpec[] | undefined, out = new Set<string>()): Set<string> {
  for (const s of specs ?? []) {
    out.add(s.type);
    const children = (s.props as { children?: ContractSpec[] } | undefined)?.children;
    if (Array.isArray(children)) typesIn(children, out);
  }
  return out;
}

export function buildLytePersona(p: LytePersonaSpec): PersonaManifest {
  const signals = SIGNALS[p.key] as Signal[];
  const set = buildFlows(p.key, p.own, p.askTurnSequence, []);
  // Declare only the bespoke types this leader's turns draw.
  const drawn = new Set<string>();
  for (const flowKey of Object.keys(set.turns)) typesIn(lyteAnswers(flowKey, set.turns), drawn);
  const catalog = LYTE_CATALOG.filter((e) => drawn.has(e.type));
  const stats: StatTile[] = KPIS[p.key].map((k) => ({ id: k.id, label: k.label, value: k.value, trend: k.trend, positive: k.good, icon: k.icon, iconTone: 'brand', chipText: null }));

  return {
    id: PERSONAS[p.key],
    clientId: 'lyte_fiber',
    marketId: 'telecom',
    identity: p.identity,
    capabilities: ['Proactive Intelligence', 'Converged Conversation', 'Friction Observability', 'Predictive Intelligence', 'Anomaly Detection', 'Automated Action'],
    flows: set.flows,
    signals,
    dataSources: p.dataSources,
    layout: 'inline',
    capabilityDiagrams: CAPABILITY_DIAGRAMS,
    pages: { dataSourcesPanel: dataPosturePanel(LYTE_DATA_POSTURE) },
    features: {
      // Card buttons can ask their turn's question through the conversation.
      askEvent: ASK_EVENT,
      navSlots: p.navSlots,
      wideInlineComponents: true,
      topAlignedInitial: true,
      // Each leader keeps their thread when the demo hands off and comes back.
      persistConversation: true,
    },
    notifications: p.notifications,
    ui: {
      greetingFlowKey: p.greetingFlowKey,
      initialChips: p.initialChips,
      goldenPathChip: set.goldenPathChip,
      flowKeyToCapabilityTrigger: set.flowKeyToCapabilityTrigger,
      capabilityCallouts: CAPABILITY_CALLOUTS,
      stats,
      signalToChip: signalToChip(p.key),
      inputPlaceholder: p.inputPlaceholder,
      greetingLabel: 'Good morning',
      greetingSubtitle: p.greetingSubtitle,
      contentMaxWidth: 'max-w-6xl',
    },
    workspaceFooter: ChatFooter,
    signalsComponent: PrioritySignalCards as ComponentType<Record<string, unknown>>,
    statsComponent: p.statsComponent,
    initialExtras: IllustrativeBanner,
    answers: (msg) => lyteAnswers(msg.flowKey, set.turns),
    catalog,
  };
}
