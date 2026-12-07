/**
 * Persona: Learning Administrator (Priya Raman) — Corven Energy Services
 * (fictional).
 *
 * The buyer. Her story is one continuous conversation: she sees the signals
 * (who is behind, in which regions, departments and crews), messages the
 * supervisors whose crews are behind, and sends a training request to
 * instructional design. Once the courses are approved she publishes them to
 * the LMS in two waves and tracks the rollout.
 *
 * SHE DOES NOT BUILD THE COURSE. Generating, reviewing and walking the
 * approval chain belong to Elena Marsh, the instructional designer persona.
 * Priya's part is `ld_request`, and `ld_courses_ready` shows her the same
 * request, now approved, over the same approval board Elena walked.
 *
 * Flows are imported directly, and every answer is composed from catalog
 * blocks (`../../answers*.ts`). There are no new routes: every artefact
 * renders inline in the conversation.
 */

import type { ChatFlowConfig, DataSource, PersonaManifest, Signal } from '@core/types';
import chatFlows from '@/data/corven/ld-director/chatFlows.json';
import signalsJson from '@/data/corven/ld-director/signals.json';
import dataSourcesJson from '@/data/corven/_shared/dataSources.json';
import {
  pc9Totals,
  lowestCoverageRegions,
  certCliffTotal,
  supervisorsBehind,
  CREW_SUPERVISORS,
} from '@/data/corven/_shared/constants';
import { dataPosturePanel } from '@/components/common/bindDataPosture';
import { CORVEN_DATA_POSTURE } from '@/data/corven/_shared/dataPosture';
import { approvalBoard, requestStrip, trainingRequest } from '@/markets/oil-gas/clients/corven/answers';
import { certCliff, deployment, gapByRegion, readinessReport, supervisorMessage } from '@/markets/oil-gas/clients/corven/answers.ldDirector';

const totals = pc9Totals();

const flows: ChatFlowConfig = {
  chatFlows: chatFlows as unknown as ChatFlowConfig['chatFlows'],

  /**
   * One flat namespace. Labels are specific on purpose: the substring rung
   * has no word boundary, so a bare "Approve" or "Send" would swallow any
   * typed text containing it. Nothing here approves a course: approval is the
   * chain's, and these labels only ever submit, check or publish.
   */
  chipToFlowKey: {
    'Show the PC-9 gap by region': 'ld_gap',
    'Message the crew supervisors': 'ld_nudge',
    'Send that message to the 27 supervisors': 'ld_nudge_sent',
    'Request the PC-9 training from instructional design': 'ld_request',
    'Check on the PC-9 courses': 'ld_courses_ready',
    'Publish to the LMS in two waves': 'ld_deployed',
    'Track the rollout': 'ld_tracking',
    'Remind their supervisors': 'ld_nudge_reminder',
    'What about the Q3 certification cliff?': 'ld_cliff',
    'Build the workforce readiness report': 'ld_report',
    'Why not report completion rates?': 'ld_why_outcomes',
  },

  /**
   * The beats, in order. The course is built in Elena's conversation between
   * `ld_request` and `ld_courses_ready`. The secondary turns (the cert cliff,
   * the report) are answerable and reachable by chip, but they do not bump the
   * turn counter or sit on the path the highlighted chips walk.
   */
  askTurnSequence: ['ld_gap', 'ld_nudge', 'ld_nudge_sent', 'ld_request', 'ld_courses_ready', 'ld_deployed', 'ld_tracking'],

  signalSequence: ['ld_gap', 'ld_cliff'],

  strictMatch: true,

};

const manifest: PersonaManifest = {
  id: 'corven_ld_director',
  clientId: 'corven',
  marketId: 'oil_gas',

  identity: {
    name: 'Priya Raman',
    initials: 'PR',
    // She is the administrator who runs this; the Director is her boss, round 3
    // of the approval chain.
    role: 'Learning Administrator',
    greeting: 'Priya',
  },
  capabilities: [
    'Proactive Intelligence',
    'Converged Conversation',
    'Predictive Intelligence',
    'Anomaly Detection',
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
  },

  notifications: [
    {
      id: 'corven-ld-n2',
      title: 'First High-Pressure certs lapse in 16 days',
      detail: `${certCliffTotal()} lapse between July 1 and September 30.`,
      at: '4:10 AM',
      tone: 'info',
    },
  ],

  ui: {
    greetingFlowKey: 'ld_greeting',
    initialChips: [
      'Show the PC-9 gap by region',
      'Message the crew supervisors',
      'Request the PC-9 training from instructional design',
      'What about the Q3 certification cliff?',
      'Build the workforce readiness report',
      'Why not report completion rates?',
    ],
    goldenPathChip: {
      ld_greeting: 'Show the PC-9 gap by region',
      ld_gap: 'Message the crew supervisors',
      ld_nudge: 'Send that message to the 27 supervisors',
      ld_nudge_sent: 'Request the PC-9 training from instructional design',
      ld_request: 'Check on the PC-9 courses',
      ld_courses_ready: 'Publish to the LMS in two waves',
      ld_deployed: 'Track the rollout',
      // ld_tracking is the end of the golden path: it is where the demo hands
      // over to Marcus. The readiness report stays one chip away.
      ld_cliff: 'Build the workforce readiness report',
      ld_why_outcomes: 'Build the workforce readiness report',
      ld_nudge_reminder: 'Build the workforce readiness report',
    },
    flowKeyToCapabilityTrigger: {},
    stats: [
      {
        id: 'pc9-coverage',
        label: 'PC-9 Coverage',
        value: `${totals.coverage}%`,
        trend: `${totals.gap} of ${totals.techs} technicians untrained`,
        positive: false,
        icon: 'gauge',
        iconTone: 'brand',
        chipText: 'Show the PC-9 gap by region',
      },
      {
        id: 'near-misses',
        label: 'PC-9 Near-Misses',
        value: `${totals.nearMisses}`,
        trend: `${lowestCoverageRegions(2).nearMisses} in the 2 least-covered regions`,
        positive: false,
        icon: 'shield-alert',
        iconTone: 'critical',
        chipText: 'Show the PC-9 gap by region',
      },
      {
        id: 'cert-cliff',
        label: 'Certs Lapsing in Q3',
        value: `${certCliffTotal()}`,
        trend: 'July 1 – September 30',
        positive: false,
        icon: 'calendar-clock',
        iconTone: 'warning',
        chipText: 'What about the Q3 certification cliff?',
      },
      {
        id: 'supervisors',
        label: 'Supervisors to Brief',
        value: `${supervisorsBehind()}`,
        trend: `of ${CREW_SUPERVISORS} crews have someone in the gap`,
        positive: false,
        icon: 'message-square',
        iconTone: 'neutral',
        chipText: 'Message the crew supervisors',
      },
    ],
    signalToChip: {
      'SIG-CORVEN-LD-001': 'Show the PC-9 gap by region',
      'SIG-CORVEN-LD-002': 'What about the Q3 certification cliff?',
    },
    capabilityCallouts: [],
    contentMaxWidth: 'max-w-4xl',
    inputPlaceholder: 'Ask about skill gaps, certifications, approvals or readiness…',
    greetingLabel: 'Good morning',
  },

  /** The card switchboard, keyed on the message's flowKey. */
  answers: (msg) => {
    switch (msg.flowKey) {
      case 'ld_gap':
        return [gapByRegion()];
      case 'ld_nudge':
        return [supervisorMessage('draft')];
      case 'ld_nudge_sent':
        return [supervisorMessage('sent')];
      case 'ld_nudge_reminder':
        return [supervisorMessage('reminder')];
      case 'ld_request':
        return [trainingRequest('received', 'requester')];
      case 'ld_courses_ready':
        return [trainingRequest('approved', 'requester'), approvalBoard('approved')];
      case 'ld_deployed':
        return [requestStrip('published', 'requester'), deployment('published')];
      case 'ld_tracking':
        return [deployment('tracking')];
      case 'ld_cliff':
        return [certCliff()];
      case 'ld_report':
        return [readinessReport()];
      default:
        return undefined;
    }
  },
};

export default manifest;
