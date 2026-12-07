/**
 * Persona: Survey Author (Sarah Chen) — Maryland DoIT.
 *
 * Designs and publishes standards-compliant surveys with AI assistance, reviews
 * results after a data-quality sweep, and drafts a report for leadership.
 *
 * Two things about this manifest are worth knowing before editing it.
 *
 * FLOWS live in a colocated chatFlows.json imported directly, so DoIT's
 * dialogue ships only in this persona's chunk (every persona now works this
 * way; see src/data/<tenant>/flows/). The three maps stay here in TypeScript, where a
 * duplicate chip key is TS1117 at typecheck rather than a silent mis-route.
 *
 * CARDS are wired through `answers`. The flow JSON's legacy flat
 * `ui_components_to_render` entries are not drawn; only contract-form
 * `{ type, props }` entries are, by the catalog renderer (see
 * docs/standard/README.md §4).
 */

import { ClipboardList, MessageSquareText, CheckCircle2, FileEdit } from 'lucide-react';
import type { ChatFlowConfig, DataSource, PersonaManifest, Signal } from '@core/types';
import { myReportsPage } from '@/components/reports/MyReportsPage';
import { getAuthorState, markDone } from '@/components/surveys/shared/authorState';
import { saveReport } from '@/components/reports/reportsState';
import { methodologyLine } from '@/data/doit/_shared/constants';
import chatFlows from '@/data/doit/author/chatFlows.json';
import signalsJson from '@/data/doit/author/signals.json';
import dataSourcesJson from '@/data/doit/_shared/dataSources.json';

import DataCleaningCard from '@/components/surveys/author/DataCleaningCard';
import CleaningResultCard from '@/components/surveys/author/CleaningResultCard';
import InsightSummaryCard from '@/components/surveys/author/InsightSummaryCard';
import WaitTimesInsightCard from '@/components/surveys/author/WaitTimesInsightCard';
import ResidentQuoteCard from '@/components/surveys/author/ResidentQuoteCard';
import ReportEditorCard from '@/components/surveys/author/ReportEditorCard';
import DraftSurveyPanel from '@/components/surveys/author/DraftSurveyPanel';
import SuggestedOptionsCard from '@/components/surveys/author/SuggestedOptionsCard';
import DeliverySelector from '@/components/surveys/author/DeliverySelector';
import SubmittedForApprovalCard from '@/components/surveys/author/SubmittedForApprovalCard';
import SurveyStatusCard from '@/components/surveys/author/SurveyStatusCard';
import SavedReportReceiptCard from '@/components/reports/SavedReportReceiptCard';
import { AuthorSignalsBar, AuthorStatsBar } from '@/components/surveys/shared/SurveyBriefingBars';
import {
  PublishConfirmModal,
  SendConfirmModal,
  SurveyPreviewModal,
} from '@/components/surveys/author/AuthorModals';
import { dataPosturePanel } from '@/components/common/bindDataPosture';
import { DOIT_DATA_POSTURE } from '@/data/doit/_shared/dataPosture';
import { bespoke, spec } from '@core/catalog/bespoke';

const flows: ChatFlowConfig = {
  chatFlows: chatFlows as unknown as ChatFlowConfig['chatFlows'],
  /**
   * ONE FLAT NAMESPACE. `resolveFlowKey` never sees the current step, so a label
   * reused with a DIFFERENT destination is unrepresentable and mis-routes
   * silently. A label reused with the SAME destination is fine — that is one
   * entry serving several turns, and several below do exactly that.
   *
   * Note what is deliberately NOT here: a bare "Publish", "Send" or "Approve".
   * The substring rung matches with no word boundary and no length floor, so a
   * four-character chip would swallow any free text containing it.
   */
  chipToFlowKey: {
    // Entry points
    'Review Maryland results': 'author_cleaning',
    'Finish the draft survey': 'author_draft_status',
    'Back to my briefing': 'author_greeting',

    // Cleaning
    'Apply cleaning': 'author_results',
    'Got it, apply cleaning': 'author_results',
    'Tell me more about the speeders': 'author_speeders',
    'Keep everything': 'author_results_all',

    // Findings
    'Show me what residents wrote': 'author_quotes',
    'Show more comments': 'author_more_quotes',
    'Drill into wait times': 'author_drill',
    'Export results': 'author_export',

    // Report — the chip that OPENS the gate and the one that CONFIRMS it must
    // differ, because both dispatch through this same map.
    'Draft manager report': 'author_report',
    'Draft the report': 'author_report',
    'Draft manager report instead': 'author_report',
    'Send to manager': 'author_send_confirm',
    'Yes, send it to my manager': 'author_report_sent',
    'Go back': 'author_report',
    'Save to my reports': 'author_saved',
    'Yes, finish the draft': 'author_draft_status',
    'Not yet': 'author_later',

    // Draft survey
    'Q7 looks good': 'author_q7_set',
    'Suggest Q7 options': 'author_suggest',
    'Use these options': 'author_q7_set',
    'Let me describe what I want': 'author_manual',
    'Done, set distribution': 'author_distribution',

    // Distribution
    'Use last list': 'author_distribution',
    'Choose a different list': 'author_choose_list',
    'Permit Renewers 2025': 'author_distribution',
    'All Residents': 'author_distribution',
    'Service Center Visitors Q1': 'author_distribution',

    // Delivery and publish
    'Set up delivery': 'author_delivery',
    'Preview as a resident': 'author_preview',
    // The author SUBMITS; their manager publishes. Every label on this path had
    // to change with it, or the buttons keep promising something the receipt
    // then contradicts.
    'Looks good — send for approval': 'author_publish_confirm',
    'Keep editing': 'author_delivery',
    'Send for approval': 'author_publish_confirm',
    'Yes, send for approval': 'author_published',

    // Post-publish
    'View survey status': 'author_survey_status',
    'Start a new survey': 'author_new_survey',
    'Go to my surveys': 'author_my_surveys',
  },
  askTurnSequence: [
    'author_cleaning',
    'author_results',
    'author_drill',
    'author_report',
    'author_report_sent',
    'author_draft_status',
    'author_delivery',
    'author_published',
  ],
  signalSequence: ['author_cleaning', 'author_draft_status'],

  /**
   * Free text that matches nothing should say so.
   *
   * Without this the engine's substring and keyword rungs find a home for almost
   * any input — usually the node the author is already on, which reads as VOCE
   * repeating itself rather than admitting it did not understand.
   */
  strictMatch: true,

  /**
   * The briefing, and the turns that hand off to it, describe the day the author
   * is actually having.
   *
   * Sarah has two jobs and can do them in either order. Every flow that names
   * "what is left" therefore has variants, and this picks between them from the
   * progress store. Without it, finishing both tasks and clicking "Back to
   * briefing" replayed the 6 a.m. message asking her to do them.
   */
  resolveFlowKey: (flowKey) => {
    const { results, draft } = getAuthorState().done;
    if (flowKey === 'author_greeting') {
      if (results && draft) return 'author_greeting_clear';
      if (results) return 'author_greeting_results_done';
      if (draft) return 'author_greeting_draft_done';
      return 'author_greeting';
    }
    if (flowKey === '__default__') {
      if (results && draft) return '__default_clear__';
      if (results) return '__default_results_done__';
      if (draft) return '__default_draft_done__';
      return '__default__';
    }
    // The exit of each track: does anything else still need her?
    if (flowKey === 'author_report_sent') return draft ? 'author_report_sent_clear' : 'author_report_sent';
    // Saving a report went on to offer the draft even once it was submitted.
    if (flowKey === 'author_saved' && draft) return 'author_saved_draft_done';
    if (flowKey === 'author_published') return results ? 'author_published_clear' : 'author_published';
    return flowKey;
  },

  /**
   * Record progress when the turn lands, not when a dialog is confirmed.
   *
   * Every modal's confirm label is also offered as a chip on the same turn, so a
   * click on the chip would otherwise finish the work without the store hearing
   * about it — and the briefing would then ask for it again.
   *
   * Note the ordering trap this avoids: `resolveFlowKey` runs BEFORE the message
   * is built and `onFlowEnter` after, so marking `results` done on
   * `author_report_sent` cannot rewrite the very turn that is announcing it.
   */
  onFlowEnter: (flowKey) => {
    if (flowKey === 'author_report_sent' || flowKey === 'author_report_sent_clear') markDone('results');
    if (flowKey === 'author_published' || flowKey === 'author_published_clear') markDone('draft');
    if (flowKey === 'author_saved') {
      const { reportSubject, reportHeadline, cleaning } = getAuthorState();
      saveReport('doit_author', {
        key: 'maryland-findings',
        subject: reportSubject,
        headline: reportHeadline,
        headlineLabel: 'Headline',
        methodology: methodologyLine(cleaning),
        author: 'Sarah Chen',
        savedAt: 'Today, 9:06 AM',
        sendLabel: 'Send to manager',
      });
    }
  },
};

const manifest: PersonaManifest = {
  id: 'doit_author',
  clientId: 'doit',
  marketId: 'sled',

  identity: { name: 'Sarah Chen', initials: 'SC', role: 'Survey Author', greeting: 'Sarah' },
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

  pages: { dataSourcesPanel: dataPosturePanel(DOIT_DATA_POSTURE), myReports: myReportsPage({ personaId: 'doit_author', subtitle: 'Findings reports you have saved, ready to edit or send to your manager.', emptyHint: 'Draft a findings report from your survey results and choose “Save to my reports”. It will wait here until you send it.' }) },

  features: {
    navSlots: ['ask', 'myReports', 'dataSources'],
    wideInlineComponents: true,
    topAlignedInitial: true,
  },

  /**
   * The bell in the header. Everything here is about the approval loop, because
   * that is the one thing that happens to Sarah's work while she is not looking
   * at it — a survey she submitted is either live or back with edits.
   */
  notifications: [
    {
      id: 'doit-auth-n1',
      title: 'Service Center Exit Survey approved',
      detail: 'Dana Whitfield signed it off. It goes out Thursday.',
      at: '8:42 AM',
      tone: 'success',
    },
    {
      id: 'doit-auth-n2',
      title: 'Maryland Resident Experience Survey closed',
      detail: '212 responses are in and ready to review.',
      at: '6:15 AM',
      tone: 'info',
    },
    {
      id: 'doit-auth-n3',
      title: 'Permit Renewal Feedback ships tomorrow',
      detail: 'The draft is still unfinished. Approval takes about a business day.',
      at: 'Yesterday, 4:30 PM',
      tone: 'warning',
    },
  ],

  ui: {
    greetingFlowKey: 'author_greeting',
    // The ChatInput typeahead corpus. Note these are NOT rendered as buttons —
    // the chip row is gated on !isTyping, which is false from t=0, so their only
    // surface is the input's suggestion list.
    initialChips: [
      'Review Maryland results',
      'Finish the draft survey',
      'Show me what residents wrote',
      'Draft manager report',
      'Export results',
      'Set up delivery',
    ],
    // Only ever RESTYLES a chip the turn already offers — it never injects one.
    // manifests.test.ts asserts every value appears verbatim in that turn's
    // suggested_chips, and the drift allowlist is closed.
    goldenPathChip: {
      author_greeting: 'Review Maryland results',
      author_cleaning: 'Apply cleaning',
      author_results: 'Draft manager report',
      author_results_all: 'Draft manager report',
      author_drill: 'Draft manager report',
      author_quotes: 'Draft the report',
      author_report: 'Send to manager',
      author_send_confirm: 'Yes, send it to my manager',
      author_report_sent: 'Yes, finish the draft',
      author_draft_status: 'Q7 looks good',
      author_suggest: 'Use these options',
      author_q7_set: 'Use last list',
      author_distribution: 'Set up delivery',
      author_delivery: 'Send for approval',
      author_publish_confirm: 'Yes, send for approval',
      author_published: 'Review Maryland results',
      author_published_clear: 'View survey status',
      author_report_sent_clear: 'View survey status',
      author_greeting_results_done: 'Finish the draft survey',
      author_greeting_draft_done: 'Review Maryland results',
      author_greeting_clear: 'View survey status',
    },
    flowKeyToCapabilityTrigger: {},
    stats: [
      { id: 'open-surveys', label: 'Open Surveys', value: '18', trend: 'across 6 agencies', positive: true, icon: ClipboardList, iconTone: 'info', chipText: null },
      { id: 'responses-week', label: 'Responses This Week', value: '212', trend: 'Maryland Resident Experience', positive: true, icon: MessageSquareText, iconTone: 'category3', chipText: 'Review Maryland results' },
      { id: 'completion', label: 'Avg Completion', value: '88%', trend: '+3 pts vs last wave', positive: true, icon: CheckCircle2, iconTone: 'good', chipText: null },
      { id: 'drafts', label: 'Drafts Pending', value: '1', trend: 'ships tomorrow', positive: false, icon: FileEdit, iconTone: 'warning', chipText: 'Finish the draft survey' },
    ],
    signalToChip: {
      'SIG-DOIT-AUTH-001': 'Review Maryland results',
      'SIG-DOIT-AUTH-002': 'Finish the draft survey',
    },
    capabilityCallouts: [],
    contentMaxWidth: 'max-w-4xl',
    inputPlaceholder: 'Ask about your surveys, responses, or drafts…',
  },

  // The briefing's two card rows read the progress store, so they cannot show
  // two open items above a greeting that says the day is clear.
  signalsComponent: AuthorSignalsBar,
  statsComponent: AuthorStatsBar,

  /**
   * The card switchboard. Keyed on the message's flowKey — this is the slot that
   * actually reaches ChatMessage, unlike the flow JSON's ui_components_to_render.
   */
  answers: (msg) => {
    const key = (msg as { flowKey?: string }).flowKey;
    switch (key) {
      case 'author_cleaning':
        return [spec("doit.data_cleaning_card")];
      case 'author_results':
        return [spec("doit.cleaning_result_card"), spec("doit.insight_summary_card")];
      case 'author_results_all':
        return [spec("doit.insight_summary_card")];
      case 'author_drill':
        return [spec("doit.wait_times_insight_card")];
      case 'author_quotes':
        return [spec("doit.resident_quote_card", { variant: "waitTimes" })];
      case 'author_more_quotes':
        return [spec("doit.resident_quote_card", { variant: "portal" })];
      case 'author_report':
        return [spec("doit.report_editor_card")];
      case 'author_send_confirm':
        return [spec("doit.send_confirm_modal")];
      case 'author_draft_status':
        return [spec("doit.draft_survey_panel")];
      case 'author_suggest':
        return [spec("doit.suggested_options_card")];
      case 'author_delivery':
        return [spec("doit.delivery_selector")];
      case 'author_preview':
        return [spec("doit.survey_preview_modal")];
      case 'author_publish_confirm':
        return [spec("doit.publish_confirm_modal")];
      case 'author_published':
      case 'author_published_clear':
        return [spec("doit.submitted_for_approval_card")];
      case 'author_saved':
      case 'author_saved_draft_done':
        return [spec("reports.saved_report_receipt", { personaId: "doit_author" })];
      case 'author_survey_status':
        return [spec("doit.survey_status_card")];
      default:
        return undefined;
    }
  },
  catalog: [
    bespoke({ type: "doit.data_cleaning_card", component: DataCleaningCard }),
    bespoke({ type: "doit.cleaning_result_card", component: CleaningResultCard }),
    bespoke({ type: "doit.insight_summary_card", component: InsightSummaryCard }),
    bespoke({ type: "doit.wait_times_insight_card", component: WaitTimesInsightCard }),
    bespoke({ type: "doit.resident_quote_card", component: ResidentQuoteCard }),
    bespoke({ type: "doit.report_editor_card", component: ReportEditorCard }),
    bespoke({ type: "doit.send_confirm_modal", component: SendConfirmModal }),
    bespoke({ type: "doit.draft_survey_panel", component: DraftSurveyPanel }),
    bespoke({ type: "doit.suggested_options_card", component: SuggestedOptionsCard }),
    bespoke({ type: "doit.delivery_selector", component: DeliverySelector }),
    bespoke({ type: "doit.survey_preview_modal", component: SurveyPreviewModal }),
    bespoke({ type: "doit.publish_confirm_modal", component: PublishConfirmModal }),
    bespoke({ type: "doit.submitted_for_approval_card", component: SubmittedForApprovalCard }),
    bespoke({ type: "reports.saved_report_receipt", component: SavedReportReceiptCard }),
    bespoke({ type: "doit.survey_status_card", component: SurveyStatusCard }),
  ],
};

export default manifest;
