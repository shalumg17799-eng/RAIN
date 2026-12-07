/**
 * Persona: Don Horan, Chief Information Officer, MDH.
 *
 * The enterprise altitude of the same intelligence layer (spec: Persona: Don
 * Horan). Don owns the technology estate behind the Medicaid program, from the
 * MMIS mainframe to the AWS data lake. His six-step guided demo moves from the
 * AWS Transform coverage gaps through parity proof and cost and lock-in to the
 * operational view across the estate and one governance layer.
 *
 * Same shape as Eric's: the script is data/mdh/cio/script.ts, the visuals
 * ./answers.ts (all catalog types), the flows built by ../../flowKit.
 */
import type { PersonaManifest, StatTile } from '@core/types';
import { dataPosturePanel } from '@/components/common/bindDataPosture';
import IntelligencePage from '@/components/constituent-access/pages/IntelligencePage';
import { COMPLIANCE, MODERNIZATION as M, PROGRAM, num } from '@/data/mdh/_shared/constants';
import { MDH_DATA_SOURCES } from '@/data/mdh/_shared/dataSources';
import { MDH_DATA_POSTURE } from '@/data/mdh/_shared/dataPosture';
import { MDH_CAPABILITY_CALLOUTS, MDH_CAPABILITY_DIAGRAMS } from '@/data/mdh/_shared/capabilities';
import { CHIP, GREETING_KEY, QUERY_BAR, ROUTES, RUN, SIDE_NEXT, TURNS } from '@/data/mdh/cio/script';
import { CIO_SIGNALS } from '@/data/mdh/cio/signals';
import { CIO_PAGES } from '@markets/sled/clients/mdh/pages';
import { buildMdhFlows } from '@markets/sled/clients/mdh/flowKit';
import { cioAnswers } from './answers';

const set = buildMdhFlows({ turns: TURNS, routes: ROUTES, run: RUN, sideNext: SIDE_NEXT });

/** The spec's seven dashboard KPIs; each tile asks the question that explains it. */
const stats: StatTile[] = [
  { id: 'program', label: 'Medicaid Program Under Management', value: PROGRAM.medicaidSpend, trend: 'MDH IT Portfolio', tone: 'neutral', icon: 'dollar-sign', iconTone: 'brand', chipText: CHIP.execSummary },
  { id: 'rules', label: 'Business Rules Recovered (PEM pilot)', value: num(M.rulesRecovered), trend: 'Radiant Context Engine', positive: true, icon: 'list-checks', iconTone: 'good', chipText: CHIP.assessment },
  { id: 'complexities', label: 'Hidden Complexities Surfaced', value: num(M.hiddenComplexities), trend: 'Context Engine + Agents', positive: true, icon: 'search', iconTone: 'good', chipText: CHIP.assessment },
  { id: 'missed', label: 'AWS Transform Items Missed', value: num(M.transformMissed), trend: 'Assessment Audit', positive: false, icon: 'file-warning', iconTone: 'critical', chipText: CHIP.agentsClose },
  { id: 'parity', label: 'Mainframe-to-Java Reconciliation', value: `${M.parityPct}%`, trend: 'Parity Harness', positive: true, icon: 'git-compare', iconTone: 'good', chipText: CHIP.oldEqualsNew },
  { id: 'gaps', label: 'AWS Transform Gaps Closed', value: `${M.agents} agents`, trend: 'Migration Factory', positive: true, icon: 'cpu', iconTone: 'brand', chipText: CHIP.agentsClose },
  { id: 'controls', label: 'Federal Compliance Controls', value: COMPLIANCE.join(' / '), trend: 'Compliance Engine', tone: 'neutral', icon: 'shield-check', iconTone: 'good', chipText: CHIP.complianceAll },
];

const manifest: PersonaManifest = {
  id: 'mdh_cio',
  clientId: 'mdh',
  marketId: 'sled',
  identity: { name: 'Don Horan', initials: 'DH', role: 'Chief Information Officer', greeting: 'Don' },
  capabilities: ['Proactive Intelligence', 'Converged Conversation', 'Friction Observability', 'Predictive Intelligence', 'Anomaly Detection', 'Automated Action'],

  flows: set.flows,
  signals: CIO_SIGNALS,
  dataSources: MDH_DATA_SOURCES,

  layout: 'inline',
  features: { navSlots: ['ask', 'journey', 'risk', 'dataSources'], wideInlineComponents: true },
  capabilityDiagrams: MDH_CAPABILITY_DIAGRAMS,
  pages: {
    journey: () => <IntelligencePage {...CIO_PAGES.journey} />,
    risk: () => <IntelligencePage {...CIO_PAGES.risk} />,
    dataSourcesPanel: dataPosturePanel(MDH_DATA_POSTURE),
  },

  answers: (msg) => (msg.flowKey ? cioAnswers(msg.flowKey) : undefined),

  ui: {
    greetingFlowKey: GREETING_KEY,
    greetingLabel: 'Good morning',
    initialChips: [...QUERY_BAR],
    goldenPathChip: set.goldenPathChip,
    flowKeyToCapabilityTrigger: set.flowKeyToCapabilityTrigger,
    capabilityCallouts: MDH_CAPABILITY_CALLOUTS,
    stats,
    signalToChip: Object.fromEntries(CIO_SIGNALS.map((s) => [s.id, s.chip])),
    inputPlaceholder: 'Ask about the estate, modernization or compliance…',
  },
};

export default manifest;
