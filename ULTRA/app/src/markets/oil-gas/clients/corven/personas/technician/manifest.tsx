/**
 * Persona: Field Service Technician II (Marcus Bell) — Corven Energy Services
 * (fictional). The staff learner.
 *
 * The individual altitude: one person, one lapsing cert, one near-miss. He was
 * moved onto the PC-9 without training, it showed up as a near-miss on PP-417
 * and as rework, and his High-Pressure cert lapses in 58 days.
 *
 * HOME VIEW. Not signal cards. His home is a My Training dashboard that reads
 * like the LMS he already knows (required, due, days left, why), with what an
 * LMS does not have: a recommended order and a reason on every row. It comes
 * in through `signalsComponent`, and `statsComponent` renders nothing.
 *
 * ONE COURSE, FOUR WAYS. The PC-9 lockout course is data
 * (`data/corven/_shared/courses`). He can take it inline in the conversation,
 * as a full course in the course player, on a phone, or inside the Corven
 * Learning mock, and `techState` carries his place between them.
 *
 * THE DEVICE RULE. Nothing inside the conversation draws a device frame. A
 * phone appears only on the phone stage, and then it is the only thing shown.
 *
 * TIMELINE. His brief is pinned to the AFTERNOON of the same day Priya works
 * in the morning, so his course is already the rev D regeneration, and slide
 * 10 already carries the review edit.
 *
 * No new routes. The course player, the LMS and the phone are overlays behind
 * the single `overlayComponent` slot (components/workforce-training/shared).
 */

import type { ChatFlowConfig, DataSource, PersonaManifest, Signal } from '@core/types';
import { bespoke, spec } from '@core/catalog/bespoke';
import { EVENTS } from '@core/contract/events';
import chatFlows from '@/data/corven/technician/chatFlows.json';
import signalsJson from '@/data/corven/technician/signals.json';
import dataSourcesJson from '@/data/corven/_shared/dataSources.json';
import { CORVEN_DATA_POSTURE } from '@/data/corven/_shared/dataPosture';
import { APPROVAL_TIMELINE, MARCUS, MODULE_DUE, MODULE_MINUTES, SOP_CHANGE } from '@/data/corven/_shared/constants';
import { dataPosturePanel } from '@/components/common/bindDataPosture';
import { allCorrect, getTechState, markPassed, markScheduled } from '@/components/workforce-training/technician/techState';
import { openOverlay } from '@/components/workforce-training/shared/overlayStore';
import TrainingOverlayHost from '@/components/workforce-training/shared/TrainingOverlayHost';

import MyTrainingDashboard, { NoStatTiles } from '@/components/workforce-training/technician/MyTrainingDashboard';
import MicroModuleCard from '@/components/workforce-training/technician/MicroModuleCard';
import { CourseLaunchCard, KnowledgeCheckCard, LmsRecordCard } from '@/components/workforce-training/technician/TechCards';
import { certRenewal, passed, whyAssigned } from '@/markets/oil-gas/clients/corven/answers.technician';

/**
 * The turns whose text depends on what he has already done. Whichever member
 * of a group is asked for, he gets the one that is true right now, so a typed
 * question cannot land on a stale variant either.
 */
function resolveTechFlow(flowKey: string): string {
  const s = getTechState();
  switch (flowKey) {
    // The pass rule: lockout is a critical task, so it is every question.
    case 'tech_passed':
    case 'tech_check_retry':
      return s.passed || allCorrect(s) ? 'tech_passed' : 'tech_check_retry';
    case 'tech_greeting':
    case 'tech_greeting_passed':
    case 'tech_greeting_scheduled':
      if (!s.passed) return 'tech_greeting';
      return s.scheduled ? 'tech_greeting_scheduled' : 'tech_greeting_passed';
    // "Already on your transcript" is only true once he has passed.
    case 'tech_lms':
    case 'tech_lms_open':
      return s.passed ? 'tech_lms' : 'tech_lms_open';
    default:
      return flowKey;
  }
}

const flows: ChatFlowConfig = {
  chatFlows: chatFlows as unknown as ChatFlowConfig['chatFlows'],

  chipToFlowKey: {
    'Start my PC-9 lockout module': 'tech_module',
    'Open it as a full course': 'tech_course',
    'Show it on my phone': 'tech_phone',
    'Why was this assigned to me?': 'tech_why',
    'Take the knowledge check': 'tech_check',
    'Submit my knowledge check': 'tech_passed',
    'Show it in my LMS': 'tech_lms',
    'Renew my high-pressure cert': 'tech_cert',
    'Add it to my calendar': 'tech_scheduled',
    // The spec's suggested prompts for the query bar, routed exactly so the
    // typeahead cannot land them on a neighbouring turn.
    'What do I have to do this week?': 'tech_greeting',
    'Why is the PC-9 module first?': 'tech_why',
    'Can I do this one in the LMS?': 'tech_lms',
    'How long until my high-pressure cert runs out?': 'tech_cert',
  },

  askTurnSequence: ['tech_module', 'tech_course', 'tech_check', 'tech_passed', 'tech_lms', 'tech_cert', 'tech_scheduled'],

  signalSequence: ['tech_module', 'tech_cert', 'tech_why'],

  strictMatch: true,

  resolveFlowKey: resolveTechFlow,

  /**
   * Progress and overlays, once the turn has landed. Progress is recorded here
   * and not in a button handler because every confirm label is also a chip.
   * Nothing is reset on the greeting: "Back to briefing" has to show the work
   * he has done. The clean run comes from the dashboard unmounting, which is
   * what a persona switch does.
   */
  onFlowEnter: (flowKey) => {
    switch (flowKey) {
      case 'tech_passed':
        markPassed();
        break;
      case 'tech_scheduled':
        markScheduled();
        break;
      case 'tech_course':
        openOverlay('course', { mode: 'learner' });
        break;
      case 'tech_lms':
      case 'tech_lms_open':
        openOverlay('lms', { view: 'learner' });
        break;
      case 'tech_phone':
        openOverlay('phone');
        break;
      default:
    }
  },
};

const manifest: PersonaManifest = {
  id: 'corven_technician',
  clientId: 'corven',
  marketId: 'oil_gas',

  identity: {
    name: 'Marcus Bell',
    initials: 'MB',
    role: 'Field Service Technician II',
    greeting: 'Marcus',
  },
  capabilities: [
    'Proactive Intelligence',
    'Converged Conversation',
    'Friction Observability',
    'Predictive Intelligence',
    'Automated Action',
  ],

  flows,
  signals: signalsJson as unknown as Signal[],
  dataSources: dataSourcesJson as unknown as DataSource[],
  pages: { dataSourcesPanel: dataPosturePanel(CORVEN_DATA_POSTURE) },

  layout: 'inline',

  features: {
    navSlots: ['ask', 'dataSources'],
    wideInlineComponents: true,
    topAlignedInitial: true,
    overlayOpenEvent: EVENTS.corvenOpenOverlay,
  },

  // His home is his training list, not a place to ask the company anything.
  navLabels: { ask: 'My Training' },

  notifications: [
    {
      id: 'corven-tech-n1',
      title: 'New: PC-9 lockout module',
      detail: `${MODULE_MINUTES} minutes, built for ${MARCUS.unit}. Due ${MODULE_DUE.label}.`,
      at: APPROVAL_TIMELINE.published,
      tone: 'info',
    },
    {
      id: 'corven-tech-n2',
      title: 'Your module was updated',
      detail: 'The PC-9 lockout SOP changed this morning. You have the current version.',
      at: SOP_CHANGE.regeneratedAt,
      tone: 'info',
    },
  ],

  ui: {
    greetingFlowKey: 'tech_greeting',
    // Rendered as buttons only for the instant before the greeting lands; what
    // they are really for is the query bar's typeahead.
    initialChips: [
      'Start my PC-9 lockout module',
      'Why was this assigned to me?',
      'Renew my high-pressure cert',
      'What do I have to do this week?',
      'Why is the PC-9 module first?',
      'Can I do this one in the LMS?',
      'How long until my high-pressure cert runs out?',
      'Show it on my phone',
    ],
    goldenPathChip: {
      tech_greeting: 'Start my PC-9 lockout module',
      tech_module: 'Open it as a full course',
      tech_course: 'Take the knowledge check',
      tech_phone: 'Take the knowledge check',
      tech_why: 'Take the knowledge check',
      tech_check: 'Submit my knowledge check',
      tech_check_retry: 'Submit my knowledge check',
      tech_passed: 'Show it in my LMS',
      tech_lms: 'Renew my high-pressure cert',
      tech_lms_open: 'Start my PC-9 lockout module',
      tech_cert: 'Add it to my calendar',
      // tech_scheduled is the end of the golden path.
      tech_greeting_passed: 'Renew my high-pressure cert',
    },
    flowKeyToCapabilityTrigger: {},
    // His home view is the My Training dashboard, which carries its own summary
    // tiles, so the generic stat row has nothing to show.
    stats: [],
    signalToChip: {
      'SIG-CORVEN-TECH-001': 'Start my PC-9 lockout module',
      'SIG-CORVEN-TECH-002': 'Renew my high-pressure cert',
      'SIG-CORVEN-TECH-003': 'Why was this assigned to me?',
    },
    capabilityCallouts: [],
    contentMaxWidth: 'max-w-4xl',
    inputPlaceholder: 'Ask about your training, your certs or the PC-9…',
    greetingLabel: 'Good afternoon',
  },

  signalsComponent: MyTrainingDashboard,
  statsComponent: NoStatTiles,
  overlayComponent: TrainingOverlayHost,

  answers: (msg) => {
    switch (msg.flowKey) {
      case 'tech_module':
        return [spec('corven.micro_module_card')];
      case 'tech_course':
        return [spec('corven.course_launch_card')];
      case 'tech_why':
        return [whyAssigned()];
      case 'tech_check':
        return [spec('corven.knowledge_check_card')];
      case 'tech_check_retry':
        return [spec('corven.knowledge_check_card', { variant: 'retry' })];
      case 'tech_passed':
        return [passed()];
      case 'tech_lms':
      case 'tech_lms_open':
        return [spec('corven.lms_record_card')];
      case 'tech_cert':
        return [certRenewal('plan')];
      case 'tech_scheduled':
        return [certRenewal('scheduled')];
      default:
        return undefined;
    }
  },
  catalog: [
    bespoke({ type: 'corven.micro_module_card', component: MicroModuleCard }),
    bespoke({ type: 'corven.course_launch_card', component: CourseLaunchCard }),
    bespoke({ type: 'corven.knowledge_check_card', component: KnowledgeCheckCard }),
    bespoke({ type: 'corven.lms_record_card', component: LmsRecordCard }),
  ],
};

export default manifest;
