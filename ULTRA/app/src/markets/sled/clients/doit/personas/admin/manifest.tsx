/**
 * Persona: Survey Administrator (Marcus Johnson) — Maryland DoIT.
 *
 * Queries a portfolio of surveys across VOCE, Qualtrics, Microsoft Forms and
 * Google Forms and gets cited, governed answers; clears an approval queue.
 *
 * The cross-survey query is this persona's headline: one question answered over
 * six surveys and four platforms, with the response count assembled from the
 * actual selection rather than asserted.
 *
 * Same two conventions as the Author — flows imported directly, and cards
 * wired through `answers`. (Contract-form `{ type, props }` entries in
 * `ui_components_to_render` are now drawn by the catalog renderer; this
 * persona's legacy entries are not.)
 */

import { ClipboardCheck, Layers, MessageSquareText, Star } from 'lucide-react';
import type { ChatFlowConfig, DataSource, PersonaManifest, Signal } from '@core/types';
import { myReportsPage } from '@/components/reports/MyReportsPage';
import chatFlows from '@/data/doit/admin/chatFlows.json';
import signalsJson from '@/data/doit/admin/signals.json';
import dataSourcesJson from '@/data/doit/_shared/dataSources.json';

import SurveyPickerCard from '@/components/surveys/admin/SurveyPickerCard';
import CrossSurveyInsightCard from '@/components/surveys/admin/CrossSurveyInsightCard';
import RegionalBreakdownCard from '@/components/surveys/admin/RegionalBreakdownCard';
import SurveyBreakdownCard from '@/components/surveys/admin/SurveyBreakdownCard';
import LeadershipBriefCard from '@/components/surveys/admin/LeadershipBriefCard';
import DataQualityFlagCard from '@/components/surveys/admin/DataQualityFlagCard';
import ApprovalQueueCard, { ApprovalCard } from '@/components/surveys/admin/ApprovalQueueCard';
import SavedReportReceiptCard from '@/components/reports/SavedReportReceiptCard';
import { AdminSignalsBar, AdminStatsBar } from '@/components/surveys/shared/SurveyBriefingBars';
import ResidentQuoteCard from '@/components/surveys/author/ResidentQuoteCard';
import {
  ApproveBothModal,
  ApprovePermitModal,
  ApproveServiceCenterModal,
  SendBackPermitModal,
  SendBackServiceCenterModal,
  SendBriefModal,
} from '@/components/surveys/admin/AdminModals';
import {
  getAdminState,
  markAdminDone,
  approvalsOutstanding,
  setAdminState,
} from '@/components/surveys/shared/adminState';
import { saveReport } from '@/components/reports/reportsState';
import { APPROVAL_QUEUE, CROSS_SURVEY_TOTAL } from '@/data/doit/_shared/constants';
import { dataPosturePanel } from '@/components/common/bindDataPosture';
import { DOIT_DATA_POSTURE } from '@/data/doit/_shared/dataPosture';
import { bespoke, spec } from '@core/catalog/bespoke';

const flows: ChatFlowConfig = {
  chatFlows: chatFlows as unknown as ChatFlowConfig['chatFlows'],
  /**
   * The renames that make the approval queue representable at all. The prototype
   * used a bare "Approve" on both surveys and a bare "Send back to author" on
   * both — each of those is one label with two destinations, which this map
   * cannot express and the resolver would mis-route without warning. A bare
   * "Send" was worse still: four characters that the substring rung matches
   * against any user_query containing them.
   */
  chipToFlowKey: {
    // Entry points
    'Ask across surveys': 'admin_picker',
    'Ask another question': 'admin_picker',
    'Review approvals (2)': 'admin_queue',
    'Show me the data-quality flag': 'admin_flag',
    'Back to my briefing': 'admin_greeting',
    "That's all for now": 'admin_done',

    // Cross-survey query
    'What are the top complaints about wait times?': 'admin_results',
    'How has satisfaction changed over time?': 'admin_trend',
    "I'll type my own question": 'admin_custom',
    'Break down by region': 'admin_regional',
    'Break down by region instead': 'admin_regional',
    'Break down by survey': 'admin_by_survey',
    'Show verbatims from the Western region': 'admin_verbatims',

    // Data-quality flag
    'Keep and flag in results': 'admin_flag_kept',
    'Exclude these responses': 'admin_flag_excluded',

    // Leadership brief
    'Draft brief for leadership': 'admin_brief',
    'Send the brief': 'admin_send_confirm',
    'Yes, send it to leadership': 'admin_brief_sent',
    'Go back to the brief': 'admin_brief',
    'Save to reports': 'admin_saved',

    // Approval queue — every confirm label distinct, per survey.
    'Review each': 'admin_survey_1',
    'Approve both': 'admin_approve_both_confirm',
    'Yes, approve both surveys': 'admin_both_approved',
    'Approve Permit Renewal Feedback': 'admin_approve_1_confirm',
    'Yes, approve Permit Renewal': 'admin_survey_2',
    'Send Permit Renewal back to Sarah': 'admin_send_back_1_confirm',
    'Yes, return it to Sarah': 'admin_sent_back_1',
    // Distinct from 'Yes, approve Permit Renewal', which also lands on survey 2
    // — that path opens "Approved and scheduled", which is untrue of a draft the
    // reviewer just sent back.
    'Continue to Survey 2': 'admin_survey_2_after_return',
    'Approve Service Center Exit Survey': 'admin_approve_2_confirm',
    'Yes, approve Service Center': 'admin_both_approved',
    'Send Service Center back to James': 'admin_send_back_2_confirm',
    'Yes, return it to James': 'admin_sent_back_2',
    'Back to the queue': 'admin_queue',
  },
  askTurnSequence: [
    'admin_picker',
    'admin_results',
    'admin_regional',
    'admin_brief',
    'admin_brief_sent',
    'admin_queue',
    'admin_both_approved',
  ],
  signalSequence: ['admin_queue', 'admin_results', 'admin_regional', 'admin_flag'],

  /** Free text that matches nothing says so, rather than repeating a turn. */
  strictMatch: true,

  /**
   * The briefing and the approval queue describe what is still open.
   *
   * Marcus's three items can be settled in any order, and once one is settled
   * the morning is a different morning. Without this, approving both surveys and
   * clicking "Back to briefing" replayed "Two surveys are waiting on your
   * sign-off" over an empty queue.
   */
  resolveFlowKey: (flowKey) => {
    const { done } = getAdminState();
    const settled = (['approvals', 'flag', 'brief'] as const).filter((k) => done[k]);
    if (flowKey === 'admin_greeting') {
      if (settled.length === 3) return 'admin_greeting_clear';
      if (settled.length === 0) return 'admin_greeting';
      // One node per reachable combination. A single generic "some of it is
      // done" greeting still handed back a chip for whichever item had just
      // been finished, which is the complaint these variants exist to answer.
      return `admin_greeting_${settled.join('_')}_done`;
    }
    if (flowKey === '__default__') return settled.length === 3 ? '__default_clear__' : '__default__';
    // Re-entering a queue that has nothing left in it.
    if (flowKey === 'admin_queue' && approvalsOutstanding(APPROVAL_QUEUE.length) === 0) {
      return 'admin_queue_clear';
    }
    // The two turns that close the approval queue both went on to offer the
    // data-quality flag, whether or not it had already been dealt with.
    if ((flowKey === 'admin_both_approved' || flowKey === 'admin_sent_back_2') && done.flag) {
      return `${flowKey}_flag_done`;
    }
    return flowKey;
  },

  /**
   * Progress is recorded when the turn lands.
   *
   * Not in the confirm dialogs: each dialog's confirm label is ALSO a chip on the
   * same turn, so a user who clicked the chip finished the work while the store
   * heard nothing — and the briefing then asked for it again.
   */
  onFlowEnter: (flowKey) => {
    if (flowKey === 'admin_both_approved' || flowKey === 'admin_sent_back_2' || flowKey === 'admin_queue_clear') {
      markAdminDone('approvals');
    }
    if (flowKey === 'admin_flag_kept') {
      setAdminState({ flagDisposition: 'kept' });
      markAdminDone('flag');
    }
    if (flowKey === 'admin_flag_excluded') {
      setAdminState({ flagDisposition: 'excluded' });
      markAdminDone('flag');
    }
    if (flowKey === 'admin_brief_sent') markAdminDone('brief');
    if (flowKey === 'admin_saved') {
      const { briefTopic, briefFinding } = getAdminState();
      saveReport('doit_admin', {
        key: 'leadership-brief',
        subject: briefTopic,
        headline: briefFinding,
        headlineLabel: 'Finding',
        author: 'Marcus Johnson',
        savedAt: 'Today, 9:22 AM',
        sendLabel: 'Send to leadership',
      });
    }
  },
};

const manifest: PersonaManifest = {
  id: 'doit_admin',
  clientId: 'doit',
  marketId: 'sled',

  identity: { name: 'Marcus Johnson', initials: 'MJ', role: 'Survey Administrator', greeting: 'Marcus' },
  capabilities: [
    'Proactive Intelligence',
    'Converged Conversation',
    'Friction Observability',
    'Predictive Intelligence',
    'Anomaly Detection',
    'Automated Action',
  ],

  flows,
  signals: signalsJson as unknown as Signal[],
  dataSources: dataSourcesJson as unknown as DataSource[],

  layout: 'inline',

  pages: { dataSourcesPanel: dataPosturePanel(DOIT_DATA_POSTURE), myReports: myReportsPage({ personaId: 'doit_admin', subtitle: 'Leadership briefs you have saved, ready to edit or send.', emptyHint: 'Draft a brief for leadership from a cross-survey question and choose “Save to reports”. It will wait here until you send it.' }) },

  features: {
    navSlots: ['ask', 'myReports', 'dataSources'],
    wideInlineComponents: true,
    topAlignedInitial: true,
  },

  ui: {
    greetingFlowKey: 'admin_greeting',
    initialChips: [
      'Ask across surveys',
      'Review approvals (2)',
      'Show me the data-quality flag',
      'What are the top complaints about wait times?',
      'Break down by region',
      'Draft brief for leadership',
    ],
    goldenPathChip: {
      admin_greeting: 'Ask across surveys',
      admin_picker: 'What are the top complaints about wait times?',
      admin_results: 'Break down by region',
      admin_by_survey: 'Break down by region instead',
      admin_regional: 'Draft brief for leadership',
      admin_verbatims: 'Draft brief for leadership',
      admin_trend: 'Draft brief for leadership',
      admin_brief: 'Send the brief',
      admin_send_confirm: 'Yes, send it to leadership',
      admin_brief_sent: 'Ask another question',
      admin_queue: 'Review each',
      admin_survey_1: 'Approve Permit Renewal Feedback',
      admin_approve_1_confirm: 'Yes, approve Permit Renewal',
      admin_survey_2: 'Approve Service Center Exit Survey',
      admin_survey_2_after_return: 'Approve Service Center Exit Survey',
      admin_approve_2_confirm: 'Yes, approve Service Center',
      admin_approve_both_confirm: 'Yes, approve both surveys',
      admin_flag: 'Keep and flag in results',
      admin_send_back_1_confirm: 'Yes, return it to Sarah',
      admin_send_back_2_confirm: 'Yes, return it to James',
      admin_greeting_approvals_done: 'What are the top complaints about wait times?',
      admin_greeting_flag_done: 'Review approvals (2)',
      admin_greeting_brief_done: 'Review approvals (2)',
      admin_greeting_approvals_flag_done: 'What are the top complaints about wait times?',
      admin_greeting_approvals_brief_done: 'Show me the data-quality flag',
      admin_greeting_flag_brief_done: 'Review approvals (2)',
      admin_greeting_clear: 'Ask across surveys',
      admin_both_approved_flag_done: 'Ask across surveys',
      admin_queue_clear: 'Ask across surveys',
    },
    flowKeyToCapabilityTrigger: {},
    stats: [
      // Deliberately none of these are clickable. Each one used to dispatch a
      // chip whose destination had little to do with the number on the tile —
      // "1,433 responses" opened a wait-times query — so they read as doorways
      // and behaved as non-sequiturs. Status until there is a destination worth
      // having; `chipText` is the only line that has to change to restore one.
      { id: 'active', label: 'Active Surveys', value: '18', trend: 'across 4 platforms', positive: true, icon: Layers, iconTone: 'info', chipText: null },
      // Deliberately NOT "this week" — this total spans 2024 to 2025.
      { id: 'responses', label: 'Responses (selected)', value: CROSS_SURVEY_TOTAL.toLocaleString(), trend: 'across the 6 selected surveys', positive: true, icon: MessageSquareText, iconTone: 'category3', chipText: null },
      { id: 'satisfaction', label: 'Avg Satisfaction', value: '3.6/5', trend: 'down from 4.0', positive: false, icon: Star, iconTone: 'warning', chipText: null },
      { id: 'approvals', label: 'Awaiting Approval', value: String(APPROVAL_QUEUE.length), trend: 'earliest ships tomorrow', positive: false, icon: ClipboardCheck, iconTone: 'critical', chipText: null },
    ],
    signalToChip: {
      'SIG-DOIT-ADM-001': 'Review approvals (2)',
      'SIG-DOIT-ADM-002': 'What are the top complaints about wait times?',
      'SIG-DOIT-ADM-003': 'Break down by region',
      'SIG-DOIT-ADM-004': 'Show me the data-quality flag',
    },
    capabilityCallouts: [],
    contentMaxWidth: 'max-w-4xl',
    inputPlaceholder: 'Ask across your surveys, or about an approval…',
  },

  // The briefing's card rows read the progress store, so the queue count above
  // the greeting cannot contradict the greeting.
  signalsComponent: AdminSignalsBar,
  statsComponent: AdminStatsBar,

  /**
   * The bell. Marcus's world is other people's drafts arriving and his own
   * decisions landing, which is exactly what a notification is for.
   */
  notifications: [
    {
      id: 'doit-adm-n1',
      title: 'Permit Renewal Feedback submitted for approval',
      detail: 'Sarah Chen · 9 questions · ships tomorrow',
      at: '9:04 AM',
      tone: 'warning',
    },
    {
      id: 'doit-adm-n2',
      title: 'Service Center Exit Survey submitted for approval',
      detail: 'James Okafor · 6 questions · Thursday',
      at: '8:11 AM',
      tone: 'warning',
    },
    {
      id: 'doit-adm-n3',
      title: 'Data-quality flag raised',
      detail: 'Permit Satisfaction Survey — 22 responses from one IP range. Held for your judgment.',
      at: '6:20 AM',
      tone: 'info',
    },
  ],

  answers: (msg) => {
    const key = (msg as { flowKey?: string }).flowKey;
    switch (key) {
      case 'admin_picker':
        return [spec("doit.survey_picker_card")];
      case 'admin_results':
        return [spec("doit.cross_survey_insight_card")];
      case 'admin_by_survey':
        return [spec("doit.survey_breakdown_card")];
      case 'admin_regional':
        return [spec("doit.regional_breakdown_card")];
      case 'admin_verbatims':
        return [spec("doit.resident_quote_card", { variant: "waitTimes" })];
      case 'admin_flag':
        return [spec("doit.data_quality_flag_card")];
      case 'admin_brief':
        return [spec("doit.leadership_brief_card")];
      case 'admin_send_confirm':
        return [spec("doit.send_brief_modal")];
      case 'admin_queue':
      case 'admin_queue_clear':
        return [spec("doit.approval_queue_card")];
      case 'admin_send_back_1_confirm':
        return [spec("doit.send_back_permit_modal")];
      case 'admin_send_back_2_confirm':
        return [spec("doit.send_back_service_center_modal")];
      case 'admin_saved':
        return [spec("reports.saved_report_receipt", { personaId: "doit_admin" })];
      case 'admin_survey_1':
        return [spec("doit.approval_card", { item: APPROVAL_QUEUE[0] })];
      case 'admin_approve_1_confirm':
        return [spec("doit.approve_permit_modal")];
      case 'admin_survey_2':
      case 'admin_survey_2_after_return':
        return [spec("doit.approval_card", { item: APPROVAL_QUEUE[1] })];
      case 'admin_approve_2_confirm':
        return [spec("doit.approve_service_center_modal")];
      case 'admin_approve_both_confirm':
        return [spec("doit.approve_both_modal")];
      case 'admin_both_approved':
        return [spec("doit.approval_queue_card")];
      default:
        return undefined;
    }
  },
  catalog: [
    bespoke({ type: "doit.survey_picker_card", component: SurveyPickerCard }),
    bespoke({ type: "doit.cross_survey_insight_card", component: CrossSurveyInsightCard }),
    bespoke({ type: "doit.survey_breakdown_card", component: SurveyBreakdownCard }),
    bespoke({ type: "doit.regional_breakdown_card", component: RegionalBreakdownCard }),
    bespoke({ type: "doit.resident_quote_card", component: ResidentQuoteCard }),
    bespoke({ type: "doit.data_quality_flag_card", component: DataQualityFlagCard }),
    bespoke({ type: "doit.leadership_brief_card", component: LeadershipBriefCard }),
    bespoke({ type: "doit.send_brief_modal", component: SendBriefModal }),
    bespoke({ type: "doit.approval_queue_card", component: ApprovalQueueCard }),
    bespoke({ type: "doit.send_back_permit_modal", component: SendBackPermitModal }),
    bespoke({ type: "doit.send_back_service_center_modal", component: SendBackServiceCenterModal }),
    bespoke({ type: "reports.saved_report_receipt", component: SavedReportReceiptCard }),
    bespoke({ type: "doit.approval_card", component: ApprovalCard }),
    bespoke({ type: "doit.approve_permit_modal", component: ApprovePermitModal }),
    bespoke({ type: "doit.approve_service_center_modal", component: ApproveServiceCenterModal }),
    bespoke({ type: "doit.approve_both_modal", component: ApproveBothModal }),
  ],
};

export default manifest;
