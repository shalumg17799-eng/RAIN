/**
 * Persona: Instructional Designer (Elena Marsh) — Corven Energy Services
 * (fictional).
 *
 * The author. Priya Raman decides what training is needed and sends the
 * request; Elena builds it. Her conversation starts from that request and
 * ends when the courses are approved and handed back to Priya to publish:
 * she generates the PC-9 courses for every role, reads the technician course
 * as a reviewer, and walks all three through the approval chain, answering
 * the one change design review sends back.
 *
 * The approval board is the same builder Priya's "Check on the PC-9 courses"
 * draws, at the stage each turn was posted.
 *
 * THE REQUEST IS THE SPINE. Her conversation opens on Priya's training
 * request, the same request follows every turn as a one-line strip with its
 * status, and the approval turn closes it.
 *
 * SECONDARY TURN. The rev D amendment sits after the ending, behind one
 * optional chip, for when the room asks what happens when the SOP changes.
 */

import type { ChatFlowConfig, DataSource, PersonaManifest, Signal } from '@core/types';
import { bespoke, spec } from '@core/catalog/bespoke';
import { EVENTS } from '@core/contract/events';
import chatFlows from '@/data/corven/instructional-designer/chatFlows.json';
import signalsJson from '@/data/corven/instructional-designer/signals.json';
import dataSourcesJson from '@/data/corven/_shared/dataSources.json';
import { CORVEN_DATA_POSTURE } from '@/data/corven/_shared/dataPosture';
import {
  APPROVAL_TIMELINE,
  COURSE_REQUESTS,
  INSTRUCTIONAL_DESIGNER,
  PC9_GENERATION,
  PC9_SOURCE_DOCS,
  pc9AssignmentTotal,
} from '@/data/corven/_shared/constants';
import { dataPosturePanel } from '@/components/common/bindDataPosture';
import { startSopDiff } from '@/components/workforce-training/learning-admin/sopDiffState';
import TrainingOverlayHost from '@/components/workforce-training/shared/TrainingOverlayHost';
import { SopChangeCard, RegeneratedCard } from '@/components/workforce-training/learning-admin/UpdateLoopCards';
import MicroModuleCard from '@/components/workforce-training/technician/MicroModuleCard';
import { approvalBoard, requestStrip, trainingRequest } from '@/markets/oil-gas/clients/corven/answers';
import { reviewerCheck, sourceTrace, trainingVariants } from '@/markets/oil-gas/clients/corven/answers.designer';

const flows: ChatFlowConfig = {
  chatFlows: chatFlows as unknown as ChatFlowConfig['chatFlows'],

  /** The labels are the ones Priya's conversation used before Elena had her own. */
  chipToFlowKey: {
    'Generate the PC-9 training for every role': 'id_generated',
    'Review the technician course': 'id_review',
    'Show me where each lesson came from': 'id_review',
    'Send the PC-9 courses for approval': 'id_submitted',
    'Check the approval status': 'id_approval_round',
    "Apply the designer's change and resubmit": 'id_approval_resolved',
    'What happens when the SOP changes?': 'id_sop_change',
    'Show what rev D changes': 'id_sop_change',
    'Regenerate and re-flag the 142': 'id_regenerated',
  },

  askTurnSequence: ['id_generated', 'id_review', 'id_submitted', 'id_approval_round', 'id_approval_resolved'],

  signalSequence: ['id_generated'],

  strictMatch: true,

  /** The live rev D comparison starts on the turn, never from a button (every confirm label is also a chip). */
  onFlowEnter: (flowKey) => {
    switch (flowKey) {
      case 'id_sop_change':
      case 'id_regenerated':
        void startSopDiff();
        break;
      default:
    }
  },
};

const manifest: PersonaManifest = {
  id: 'corven_instructional_designer',
  clientId: 'corven',
  marketId: 'oil_gas',

  identity: {
    name: INSTRUCTIONAL_DESIGNER.name,
    initials: INSTRUCTIONAL_DESIGNER.initials,
    role: INSTRUCTIONAL_DESIGNER.role,
    greeting: 'Elena',
  },
  capabilities: ['Proactive Intelligence', 'Converged Conversation', 'Automated Action'],

  flows,
  signals: signalsJson as unknown as Signal[],
  dataSources: dataSourcesJson as unknown as DataSource[],
  pages: { dataSourcesPanel: dataPosturePanel(CORVEN_DATA_POSTURE) },

  layout: 'inline',

  features: {
    navSlots: ['ask', 'dataSources'],
    wideInlineComponents: true,
    topAlignedInitial: true,
    // The reviewer preview opens behind the one overlay slot.
    overlayOpenEvent: EVENTS.corvenOpenOverlay,
  },

  notifications: [
    {
      id: 'corven-id-n1',
      title: 'Training request from Priya Raman',
      detail: `PC-9 lockout, ${pc9AssignmentTotal()} people. Approval due ${APPROVAL_TIMELINE.due}.`,
      at: COURSE_REQUESTS.pc9.sentAt,
      tone: 'warning',
    },
  ],

  ui: {
    greetingFlowKey: 'id_greeting',
    initialChips: ['Generate the PC-9 training for every role'],
    goldenPathChip: {
      id_greeting: 'Generate the PC-9 training for every role',
      id_generated: 'Review the technician course',
      id_review: 'Send the PC-9 courses for approval',
      id_submitted: 'Check the approval status',
      id_approval_round: "Apply the designer's change and resubmit",
      // id_approval_resolved is the end: the request closes and the courses go
      // back to Priya to publish. Rev D is offered there, but not highlighted.
      id_sop_change: 'Regenerate and re-flag the 142',
    },
    flowKeyToCapabilityTrigger: {},
    stats: [
      {
        id: 'open-request',
        label: 'Open Requests',
        value: '1',
        trend: `PC-9 lockout · from Priya Raman, ${COURSE_REQUESTS.pc9.sentAt}`,
        positive: false,
        icon: 'clipboard-list',
        iconTone: 'brand',
        chipText: 'Generate the PC-9 training for every role',
      },
      {
        id: 'learners',
        label: 'Learners in Scope',
        value: `${pc9AssignmentTotal()}`,
        trend: 'Across 3 roles',
        positive: false,
        icon: 'users',
        iconTone: 'neutral',
        chipText: 'Generate the PC-9 training for every role',
      },
      {
        id: 'sources',
        label: 'Source Documents',
        value: `${PC9_SOURCE_DOCS.length}`,
        trend: 'Attached to the request',
        positive: true,
        icon: 'file-text',
        iconTone: 'neutral',
        chipText: 'Generate the PC-9 training for every role',
      },
      {
        id: 'approval-due',
        label: 'Approval Due',
        value: '9:00 AM',
        trend: `Storyline today: ${PC9_GENERATION.legacyWeeks}`,
        positive: false,
        icon: 'timer',
        iconTone: 'warning',
        chipText: 'Generate the PC-9 training for every role',
      },
    ],
    signalToChip: {
      'SIG-CORVEN-ID-001': 'Generate the PC-9 training for every role',
    },
    capabilityCallouts: [],
    contentMaxWidth: 'max-w-4xl',
    inputPlaceholder: 'Ask about the courses, reviews or approvals…',
    greetingLabel: 'Good morning',
  },

  overlayComponent: TrainingOverlayHost,

  /**
   * Each turn passes the request's status as it stood when that message was
   * posted: the strip on "Send for approval" still reads In review after the
   * courses have cleared, the way an earlier message would.
   */
  answers: (msg) => {
    switch (msg.flowKey) {
      case 'id_greeting':
        return [trainingRequest('received')];
      case 'id_generated':
        return [requestStrip('development'), trainingVariants()];
      case 'id_review':
        return [requestStrip('development'), spec('corven.micro_module_card', { reviewer: true }), reviewerCheck(), sourceTrace()];
      case 'id_submitted':
        return [requestStrip('review'), approvalBoard('submitted')];
      case 'id_approval_round':
        return [requestStrip('revisions'), approvalBoard('changes')];
      case 'id_approval_resolved':
        return [trainingRequest('approved'), approvalBoard('approved')];
      case 'id_sop_change':
        return [spec('corven.sop_change_card')];
      case 'id_regenerated':
        return [spec('corven.regenerated_card')];
      default:
        return undefined;
    }
  },
  catalog: [
    bespoke({ type: 'corven.micro_module_card', component: MicroModuleCard }),
    bespoke({ type: 'corven.sop_change_card', component: SopChangeCard }),
    bespoke({ type: 'corven.regenerated_card', component: RegeneratedCard }),
  ],
};

export default manifest;
