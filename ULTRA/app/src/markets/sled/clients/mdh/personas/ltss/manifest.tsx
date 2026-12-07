/**
 * Persona: Eric Saber, Program Manager, Long-Term Services and Supports, MDH.
 *
 * The default persona and the lead story (spec: Persona: Eric Saber). Eric owns
 * the constituent-access problem: of 8,435 constituents invited last year, 128
 * reached services. The six-step guided demo traces the funnel across E&E,
 * LTSSMaryland and the Constituent Portal, finds the handoff no system owns,
 * scores who will fall out, and ends with an agent preparing the work while
 * Eric approves, corrects and rolls back.
 *
 * Layout follows the base prototype (Newfold's re-skin of NFCU): the briefing
 * with three priority signals and the KPI tiles, the guided conversation, and
 * the capability deep-dive behind every tag. The script is
 * data/mdh/ltss/script.ts; the visuals are ./answers.ts.
 */
import type { PersonaManifest, StatTile } from '@core/types';
import { bespoke } from '@core/catalog/bespoke';
import { dataPosturePanel } from '@/components/common/bindDataPosture';
import IntelligencePage from '@/components/constituent-access/pages/IntelligencePage';
import EnrollmentFunnel from '@/components/constituent-access/enrollment/EnrollmentFunnel';
import { APP_TO_SERVICE_DAYS, CONVERSION_PCT, DENIALS, FUNNEL, PROGRAM, STUCK, num } from '@/data/mdh/_shared/constants';
import { MDH_DATA_SOURCES } from '@/data/mdh/_shared/dataSources';
import { MDH_DATA_POSTURE } from '@/data/mdh/_shared/dataPosture';
import { MDH_CAPABILITY_CALLOUTS, MDH_CAPABILITY_DIAGRAMS } from '@/data/mdh/_shared/capabilities';
import { CHIP, GREETING_KEY, QUERY_BAR, ROUTES, RUN, SIDE_NEXT, TURNS } from '@/data/mdh/ltss/script';
import { LTSS_SIGNALS } from '@/data/mdh/ltss/signals';
import { LTSS_PAGES } from '@markets/sled/clients/mdh/pages';
import { buildMdhFlows } from '@markets/sled/clients/mdh/flowKit';
import { ltssAnswers } from './answers';

const set = buildMdhFlows({ turns: TURNS, routes: ROUTES, run: RUN, sideNext: SIDE_NEXT });

/** The spec's seven dashboard KPIs; each tile asks the question that explains it. */
const stats: StatTile[] = [
  { id: 'invited_enrolled', label: 'Invited to Enrolled (last year)', value: `${FUNNEL.enrolled} of ${num(FUNNEL.invited)}`, trend: 'E&E + LTSSMaryland', positive: false, icon: 'filter', iconTone: 'critical', chipText: CHIP.funnel },
  { id: 'conversion', label: 'Enrollment Conversion Rate', value: `${CONVERSION_PCT}%`, trend: 'Enrollment Funnel', positive: false, icon: 'percent', iconTone: 'critical', chipText: CHIP.funnel },
  { id: 'app_to_service', label: 'Avg. Application-to-Service Time', value: `${APP_TO_SERVICE_DAYS} days`, trend: 'E&E + LTSSMaryland', positive: false, icon: 'timer', iconTone: 'warning', chipText: CHIP.whyStall },
  { id: 'stuck', label: `Stuck Eligibility Cases (${STUCK.days}+ days)`, value: num(STUCK.cases), trend: 'E&E + LTSSMaryland', positive: false, icon: 'alert-triangle', iconTone: 'critical', chipText: CHIP.stuckNow },
  { id: 'denials', label: 'Procedural Denials (YTD)', value: num(DENIALS.procedural), trend: 'E&E', positive: false, icon: 'file-warning', iconTone: 'warning', chipText: CHIP.denials },
  { id: 'reviews', label: 'Overdue Level-of-Care Reviews', value: num(DENIALS.overdueReviews), trend: 'LTSSMaryland', positive: false, icon: 'calendar-clock', iconTone: 'warning', chipText: CHIP.denials },
  { id: 'spend', label: 'LTSS Spend Under Management', value: PROGRAM.ltssSpend, trend: 'MMIS + Finance', tone: 'neutral', icon: 'dollar-sign', iconTone: 'brand', chipText: CHIP.report },
];

const manifest: PersonaManifest = {
  id: 'mdh_ltss',
  clientId: 'mdh',
  marketId: 'sled',
  identity: { name: 'Eric Saber', initials: 'ES', role: 'Program Manager, Long-Term Services and Supports', greeting: 'Eric' },
  capabilities: ['Proactive Intelligence', 'Converged Conversation', 'Friction Observability', 'Predictive Intelligence', 'Anomaly Detection', 'Automated Action'],

  flows: set.flows,
  signals: LTSS_SIGNALS,
  dataSources: MDH_DATA_SOURCES,

  layout: 'inline',
  features: { navSlots: ['ask', 'journey', 'risk', 'dataSources'], wideInlineComponents: true },
  capabilityDiagrams: MDH_CAPABILITY_DIAGRAMS,
  pages: {
    journey: () => <IntelligencePage {...LTSS_PAGES.journey} />,
    risk: () => <IntelligencePage {...LTSS_PAGES.risk} />,
    dataSourcesPanel: dataPosturePanel(MDH_DATA_POSTURE),
  },

  answers: (msg) => (msg.flowKey ? ltssAnswers(msg.flowKey) : undefined),
  catalog: [bespoke({ type: 'mdh.enrollment_funnel', component: EnrollmentFunnel })],

  ui: {
    greetingFlowKey: GREETING_KEY,
    greetingLabel: 'Good morning',
    initialChips: [...QUERY_BAR],
    goldenPathChip: set.goldenPathChip,
    flowKeyToCapabilityTrigger: set.flowKeyToCapabilityTrigger,
    capabilityCallouts: MDH_CAPABILITY_CALLOUTS,
    stats,
    signalToChip: Object.fromEntries(LTSS_SIGNALS.map((s) => [s.id, s.chip])),
    inputPlaceholder: 'Ask about constituent access, cases or enrollment…',
  },
};

export default manifest;
