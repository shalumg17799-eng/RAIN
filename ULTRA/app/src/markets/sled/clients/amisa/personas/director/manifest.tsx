/**
 * Persona: Executive Director (Dr. Dereck Rhoads) — AMISA.
 *
 * The association side of the demo. He reads a brief rather than a dashboard,
 * chases the schools that have not submitted, approves a survey a member school
 * asked to send, reviews the AI's data-quality sweep and decides it, asks the
 * benchmarking question in his own words, and publishes a summary to the
 * schools that took part — all before October 1.
 *
 * THREE CONVENTIONS, inherited from the DoIT tenant next door because they were
 * learned the hard way there:
 *
 * FLOWS live in a colocated chatFlows.json imported directly, so AMISA's
 * dialogue ships only in this persona's chunk (every persona now works this
 * way; see src/data/<tenant>/flows/).
 *
 * CARDS are wired through `answers`. The flow JSON's legacy flat
 * `ui_components_to_render` entries are not drawn; only contract-form
 * `{ type, props }` entries are, by the catalog renderer.
 *
 * NO NEW ROUTES. `navSlots` is Ask · My Reports · Data Sources, and every
 * artefact renders inline in the conversation. The RFP asks AMISA to avoid the
 * complexity and long-term maintenance of a persistent dashboard, so a standing
 * dashboard would argue against the pitch on the screen while the presenter
 * argues for it out loud.
 */

import { Building2, ClipboardCheck, FileCheck2, AlertTriangle } from 'lucide-react';
import type { DataSource, PersonaManifest, Signal } from '@core/types';
import { myReportsPage } from '@/components/reports/MyReportsPage';
import signalsJson from '@/data/amisa/director/signals.json';
import dataSourcesJson from '@/data/amisa/_shared/dataSources.json';
import { HR_SURVEY, MEMBER_SCHOOLS } from '@/data/amisa/_shared/constants';
import { businessOfficeMissing, participatingSchools } from '@/data/amisa/_shared/schools';
import { DirectorSignalsBar, DirectorStatsBar } from '@/components/school-benchmarks/shared/DirectorBriefingBars';
import BoundaryCard from '@/components/school-benchmarks/director/BoundaryCard';
import ParticipationCard from '@/components/school-benchmarks/director/ParticipationCard';
import DataQualitySweepCard from '@/components/school-benchmarks/director/DataQualitySweepCard';
import SweepResultCard from '@/components/school-benchmarks/director/SweepResultCard';
import BenchmarkAnswerCard from '@/components/school-benchmarks/director/BenchmarkAnswerCard';
import PeerComparisonCard from '@/components/school-benchmarks/director/PeerComparisonCard';
import SchoolSummaryCard from '@/components/school-benchmarks/director/SchoolSummaryCard';
import ApprovalRequestCard from '@/components/school-benchmarks/director/ApprovalRequestCard';
import SavedReportReceiptCard from '@/components/reports/SavedReportReceiptCard';
import { dataPosturePanel } from '@/components/common/bindDataPosture';
import { AMISA_DATA_POSTURE } from '@/data/amisa/_shared/dataPosture';
import { bespoke, spec } from '@core/catalog/bespoke';
import { flows } from './manifest.lib';
import { missingSchools } from '@/markets/sled/clients/amisa/answers';

const manifest: PersonaManifest = {
  id: 'amisa_director',
  clientId: 'amisa',
  marketId: 'sled',

  identity: {
    name: 'Dr. Dereck Rhoads',
    initials: 'DR',
    role: 'Executive Director',
    greeting: 'Dereck',
  },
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

  pages: { dataSourcesPanel: dataPosturePanel(AMISA_DATA_POSTURE), myReports: myReportsPage({ personaId: 'amisa_director', subtitle: 'Association summaries you have saved, ready to edit or publish to participating schools.', emptyHint: 'Draft the association summary from a benchmark answer and choose "Save to my reports". It will wait here until you publish it.' }) },

  features: {
    // No dashboard route. See the header note — this is a product decision the
    // RFP asked for, not an unfinished nav.
    navSlots: ['ask', 'myReports', 'dataSources'],
    wideInlineComponents: true,
    topAlignedInitial: true,
  },

  /**
   * The bell. Everything here is about what happened to the survey window while
   * he was not looking at it — which is the only thing that moves overnight in
   * a once-a-year collection cycle.
   */
  notifications: [
    {
      id: 'amisa-dir-n1',
      title: 'Human Resources survey closed',
      detail: `${HR_SURVEY.totalResponses} responses from ${HR_SURVEY.schoolsSubmitted} schools. Swept and ready for review.`,
      at: '6:00 AM',
      tone: 'info',
    },
    {
      id: 'amisa-dir-n2',
      title: `${businessOfficeMissing().length} schools never opened the Business Office section`,
      detail: 'The window closes tonight. They will not receive that benchmark on October 1.',
      at: '6:00 AM',
      tone: 'warning',
    },
    {
      id: 'amisa-dir-n3',
      title: 'Cordillera International School requested a survey',
      detail: 'Four questions on kindergarten demand and tuition planning. Waiting on your approval.',
      at: 'Yesterday, 3:20 PM',
      tone: 'info',
    },
  ],

  ui: {
    greetingFlowKey: 'director_greeting',
    // The ChatInput typeahead corpus. These are NOT rendered as buttons — the
    // chip row is gated on !isTyping, which is false from t=0, so the input's
    // suggestion list is their only surface.
    initialChips: [
      'Show me who is missing',
      'Review data quality',
      'Approvals (1 pending)',
      "What is the average teacher salary for a master's degree with 3 years of experience?",
      'How many schools have finished the Human Resources section?',
      'What can the association actually see?',
      'Draft the school summary',
    ],
    // Only ever RESTYLES a chip the turn already offers — it never injects one.
    goldenPathChip: {
      director_greeting: 'Show me who is missing',
      director_greeting_quality_done: 'Approvals (1 pending)',
      director_greeting_clear: "What is the average teacher salary for a master's degree with 3 years of experience?",
      director_boundary: "What is the average teacher salary for a master's degree with 3 years of experience?",
      director_participation: 'Approvals (1 pending)',
      director_completion: 'Show me who is missing',
      director_approvals: 'Approve and schedule',
      director_approved: 'Review data quality',
      director_sent_back: 'Review data quality',
      director_quality: 'Apply cleaning',
      director_narrative_detail: 'Apply cleaning',
      director_quality_applied: "What is the average teacher salary for a master's degree with 3 years of experience?",
      director_quality_kept: "What is the average teacher salary for a master's degree with 3 years of experience?",
      director_benchmark: 'Compare to peers',
      director_peers: 'Show a school with too few peers',
      director_suppressed: 'Draft the school summary',
      director_summary: 'Publish to participating schools',
      director_publish_confirm: 'Yes, publish it',
      director_published: 'Save to my reports',
      director_saved: 'Back to my briefing',
    },
    flowKeyToCapabilityTrigger: {},
    stats: [
      {
        id: 'schools-submitted',
        label: 'Schools Submitted',
        value: `${HR_SURVEY.schoolsSubmitted}`,
        trend: `of ${participatingSchools().length} participating · ${MEMBER_SCHOOLS} members`,
        positive: true,
        icon: Building2,
        iconTone: 'brand',
        chipText: 'How many schools have finished the Human Resources section?',
      },
      {
        id: 'valid-records',
        label: 'Records to Review',
        value: `${HR_SURVEY.totalResponses}`,
        trend: 'swept overnight, awaiting your call',
        positive: false,
        icon: ClipboardCheck,
        iconTone: 'warning',
        chipText: 'Review data quality',
      },
      {
        id: 'missing-office',
        label: 'Business Office Missing',
        value: `${businessOfficeMissing().length}`,
        trend: 'window closes tonight',
        positive: false,
        icon: AlertTriangle,
        iconTone: 'warning',
        chipText: 'Show me who is missing',
      },
      {
        id: 'approvals',
        label: 'Approvals Pending',
        value: '1',
        trend: 'requested by a member school',
        positive: false,
        icon: FileCheck2,
        iconTone: 'category3',
        chipText: 'Approvals (1 pending)',
      },
    ],
    signalToChip: {
      'SIG-AMISA-DIR-001': 'Show me who is missing',
      'SIG-AMISA-DIR-002': 'Review data quality',
      'SIG-AMISA-DIR-003': 'Approvals (1 pending)',
    },
    capabilityCallouts: [],
    contentMaxWidth: 'max-w-4xl',
    inputPlaceholder: 'Ask about participation, data quality, or a benchmark…',
    // The whole demo is pinned to the morning of September 30, and the scripted
    // brief opens "Good morning". Without this the header reads the presenter's
    // wall clock and can contradict the message directly beneath it.
    greetingLabel: 'Good morning',
  },

  // Both rows read the progress store, so they cannot show three open items
  // above a greeting that says the day is clear.
  signalsComponent: DirectorSignalsBar,
  statsComponent: DirectorStatsBar,

  /** The card switchboard, keyed on the message's flowKey. */
  answers: (msg) => {
    const key = (msg as { flowKey?: string }).flowKey;
    switch (key) {
      case 'director_greeting':
      case 'director_greeting_quality_done':
      case 'director_completion':
        return [spec("amisa.participation_card")];
      case 'director_boundary':
        return [spec("amisa.boundary_card")];
      case 'director_participation':
        return [missingSchools()];
      case 'director_approvals':
        return [spec("amisa.approval_request_card")];
      case 'director_approved':
        return [spec("amisa.approval_request_card", { variant: "approved" })];
      case 'director_quality':
      case 'director_narrative_detail':
        return [spec("amisa.data_quality_sweep_card")];
      case 'director_quality_applied':
      case 'director_quality_kept':
        return [spec("amisa.sweep_result_card")];
      case 'director_benchmark':
        return [spec("amisa.benchmark_answer_card")];
      case 'director_peers':
        return [spec("amisa.peer_comparison_card")];
      case 'director_suppressed':
        return [spec("amisa.peer_comparison_card", { variant: "suppressed" })];
      case 'director_summary':
      case 'director_publish_confirm':
        return [spec("amisa.school_summary_card")];
      case 'director_published':
        return [spec("amisa.school_summary_card", { variant: "published" })];
      case 'director_saved':
        return [spec("reports.saved_report_receipt", { personaId: "amisa_director" })];
      default:
        return undefined;
    }
  },
  catalog: [
    bespoke({ type: "amisa.participation_card", component: ParticipationCard }),
    bespoke({ type: "amisa.boundary_card", component: BoundaryCard }),
    bespoke({ type: "amisa.data_quality_sweep_card", component: DataQualitySweepCard }),
    bespoke({ type: "amisa.sweep_result_card", component: SweepResultCard }),
    bespoke({ type: "amisa.benchmark_answer_card", component: BenchmarkAnswerCard }),
    bespoke({ type: "amisa.peer_comparison_card", component: PeerComparisonCard }),
    bespoke({ type: "amisa.school_summary_card", component: SchoolSummaryCard }),
    bespoke({ type: "amisa.approval_request_card", component: ApprovalRequestCard }),
    bespoke({ type: "reports.saved_report_receipt", component: SavedReportReceiptCard }),
  ],
};

export default manifest;
