/**
 * Persona: VP Compliance & Public Policy (Evelyn Marsh) — USSFCU-only. The
 * Risk & Compliance story at population altitude: the deep compliance query, the
 * regulatory tests, and the member-specific disclosure checklist + calendar.
 * Inline layout (visuals compose into the chat thread), 8 KPIs via the carousel.
 */

import type { PersonaManifest } from '@core/types';

import ussfcuEvelynFlows from '@/data/ussfcu/flows/ussfcu_evelyn';
import signals from '@/data/ussfcu/evelyn/signals.json';
import dataSources from '@/data/ussfcu/evelyn/dataSources.json';
import capabilityCallouts from '@/data/ussfcu/evelyn/capabilityCallouts.json';
import regulatoryTests from '@/data/ussfcu/evelyn/regulatoryTests.json';
import disclosureChecklist from '@/data/ussfcu/evelyn/disclosureChecklist.json';
import disclosureCalendar from '@/data/ussfcu/evelyn/disclosureCalendar.json';

import KpiCarousel from '@/components/kpi/KpiCarousel';
import RankedRiskList from '@/components/compliance/population-review/RankedRiskList';
import AttritionBreakdown from '@/components/compliance/population-review/AttritionBreakdown';
import ExamEvidencePackage from '@/components/compliance/population-review/ExamEvidencePackage';
import BatchDisclosureNotifier from '@/components/compliance/population-review/BatchDisclosureNotifier';
import RegulatoryTestPanel from '@/components/compliance/disclosures/RegulatoryTestPanel';
import DisclosureChecklist from '@/components/compliance/disclosures/DisclosureChecklist';
import DisclosureCalendar from '@/components/compliance/disclosures/DisclosureCalendar';
import { EvelynQueryPage, EvelynDisclosurePage } from '@/components/compliance/disclosures/pages/CompliancePages';
import attritionBreakdownData from '@/data/ussfcu/evelyn/attrition.json';
import batchDisclosureNotifierData from '@/data/ussfcu/evelyn/batchNotifications.json';
import examEvidencePackageData from '@/data/ussfcu/evelyn/evidencePackage.json';
import rankedRiskListData from '@/data/ussfcu/evelyn/rankedRisk.json';
import complianceDeepQueryResultData from '@/data/ussfcu/evelyn/population.json';
import { bespoke, spec } from '@core/catalog/bespoke';
import { complaintTrendCard, deepQueryCard } from './cards';
import { normalizeSignal } from '@core/contract/signal';

const flows = (ussfcuEvelynFlows as unknown as PersonaManifest['flows']);

const manifest: PersonaManifest = {
  id: 'ussfcu_evelyn',
  clientId: 'ussfcu',
  marketId: 'financial-services',

  identity: { name: 'Evelyn Marsh', initials: 'EM', role: 'VP, Compliance & Public Policy', greeting: 'Evelyn' },
  capabilities: [
    'Proactive Intelligence',
    'Converged Conversation',
    'Anomaly Detection',
    'Automated Action',
    'Predictive Intelligence',
    'Friction Observability',
  ],

  flows,
  signals: signals as PersonaManifest['signals'],
  dataSources: dataSources as PersonaManifest['dataSources'],

  layout: 'inline',

  pages: {
    journey: () => <EvelynQueryPage regulatoryTests={regulatoryTests} population={complianceDeepQueryResultData} />,
    risk: () => <EvelynDisclosurePage checklist={disclosureChecklist} calendar={disclosureCalendar} />,
  },
  statsComponent: KpiCarousel as unknown as PersonaManifest['statsComponent'],
  // Reframe the ops nav pages as the compliance story.
  navLabels: { journey: 'Compliance Query', risk: 'Disclosure Calendar' },

  ui: {
    greetingFlowKey: 'ussfcu_evelyn_greeting',
    initialChips: [
      'How many members match a set of characteristics?',
      'Apply the compliance tests to this population',
      'What is on the disclosure clock this week?',
      "Build a member's disclosure checklist and calendar",
      'Show me fair-lending disparities by product',
      'Which interactions may be unlogged complaints?',
      'Did we lose these members to another lender?',
      'Generate the exam evidence package',
    ],
    // Oral Demo Talk Track v3: the highlight ends where the talk track does.
    goldenPathChip: {
      ussfcu_evelyn_greeting: 'Run the deep query',
      ussfcu_evelyn_turn_deepquery: 'Apply the compliance tests',
      ussfcu_evelyn_turn_tests: 'Build the disclosure checklist and calendar',
      ussfcu_evelyn_turn_checklist: 'Which files are highest risk before the exam?',
      ussfcu_evelyn_turn_ranked_risk: 'Did we lose the 33 to another lender, and why?',
      ussfcu_evelyn_turn_attrition: 'Generate the exam evidence package',
      ussfcu_evelyn_signal_1_fairlending: 'Run the deep query',
      ussfcu_evelyn_signal_2_trid: "Build a member's disclosure checklist and calendar",
      ussfcu_evelyn_signal_3_complaints: 'Log the 7 complaints',
    },
    flowKeyToCapabilityTrigger: {
      ussfcu_evelyn_greeting: 'home_load',
      ussfcu_evelyn_signal_1_fairlending: 'ask_turn_2',
      ussfcu_evelyn_signal_2_trid: 'home_load',
      ussfcu_evelyn_signal_3_complaints: 'ask_turn_2',
      ussfcu_evelyn_turn_deepquery: 'ask_turn_1',
      ussfcu_evelyn_turn_tests: 'ask_turn_2',
      ussfcu_evelyn_esign_check: 'ask_turn_2',
      ussfcu_evelyn_turn_checklist: 'ask_turn_3',
      ussfcu_evelyn_generate_population: 'ask_turn_3',
      ussfcu_evelyn_turn_ranked_risk: 'ask_turn_4',
      ussfcu_evelyn_turn_attrition: 'ask_turn_5',
      ussfcu_evelyn_competitor_mentions: 'ask_turn_5',
      ussfcu_evelyn_turn_evidence: 'ask_turn_6',
      ussfcu_evelyn_route_committee: 'ask_turn_6',
    },
    stats: [
      { id: 'findings', label: 'Open Compliance Findings', value: '23', trend: 'Compliance / GRC System', positive: false, icon: 'clipboard-list', iconTone: 'warning', chipText: 'Which files are highest risk before the exam?' },
      { id: 'disparity', label: 'Fair-Lending Disparity Index', value: 'Elevated', trend: '2 products · MeridianLink + Core', positive: false, icon: 'scale', iconTone: 'critical', chipText: 'Show me fair-lending disparities by product' },
      { id: 'trid', label: 'TRID On-Time Disclosure Rate', value: '94.2%', trend: 'MeridianLink', positive: false, icon: 'clock', iconTone: 'warning', chipText: 'What is on the disclosure clock this week?' },
      { id: 'esign', label: 'ESIGN Consent Coverage', value: '88%', trend: 'SharePoint', positive: false, icon: 'shield-check', iconTone: 'warning', chipText: 'Apply the compliance tests to this population' },
      { id: 'complaints', label: 'Complaint Trend, QoQ (normalized)', value: '+6%', trend: '34 unlogged · Medallia + Comms', positive: false, icon: 'trending-up', iconTone: 'critical', chipText: 'Which interactions may be unlogged complaints?' },
      { id: 'days', label: 'Avg Days, Application to Closing', value: '41', trend: 'MeridianLink', positive: false, icon: 'calendar', iconTone: 'category1', chipText: null },
      { id: 'exam', label: 'NCUA Exam Readiness', value: '82 / 100', trend: 'Compliance / GRC System', positive: false, icon: 'target', iconTone: 'warning', chipText: 'Generate the exam evidence package' },
      { id: 'sources', label: 'Data Sources Connected', value: '6', trend: 'Radiant Intelligence Layer', positive: true, icon: 'database', iconTone: 'category2', chipText: null },
    ],
    signalToChip: {
      'SIG-USSFCU-EVELYN-001': 'Show me fair-lending disparities by product',
      'SIG-USSFCU-EVELYN-002': 'What is on the disclosure clock this week?',
      'SIG-USSFCU-EVELYN-003': 'Which interactions may be unlogged complaints?',
    },
    capabilityCallouts: capabilityCallouts as PersonaManifest['ui']['capabilityCallouts'],
  },

  answers: (msg, sigs) => {
    const out = [];
    const k = msg.flowKey;
    const pushSignal = (id: string, _key: string) => {
      const s = sigs.find((x) => x.id === id);
      if (s) out.push(spec("signal_card", { signal: normalizeSignal(s) }));
    };

    if (k === 'ussfcu_evelyn_signal_1_fairlending') pushSignal('SIG-USSFCU-EVELYN-001', 'evsig1');
    if (k === 'ussfcu_evelyn_signal_2_trid') pushSignal('SIG-USSFCU-EVELYN-002', 'evsig2');
    if (k === 'ussfcu_evelyn_signal_3_complaints') { pushSignal('SIG-USSFCU-EVELYN-003', 'evsig3'); out.push(complaintTrendCard); }
    if (k === 'ussfcu_evelyn_complaint_trend') out.push(complaintTrendCard);
    if (k === 'ussfcu_evelyn_turn_deepquery') out.push(deepQueryCard);
    if (k === 'ussfcu_evelyn_turn_tests' || k === 'ussfcu_evelyn_esign_check') out.push(spec("ussfcu.regulatory_test_panel", { data: regulatoryTests }));
    if (k === 'ussfcu_evelyn_turn_checklist') {
      out.push(spec("ussfcu.disclosure_checklist", { data: disclosureChecklist }));
      out.push(spec("ussfcu.disclosure_calendar", { data: disclosureCalendar }));
    }
    if (k === 'ussfcu_evelyn_generate_population') out.push(spec("ussfcu.batch_disclosure_notifier", { data: batchDisclosureNotifierData }));
    if (k === 'ussfcu_evelyn_turn_ranked_risk' || k === 'ussfcu_evelyn_assign_files' || k === 'ussfcu_evelyn_hand_to_nadia') out.push(spec("ussfcu.ranked_risk_list", { data: rankedRiskListData }));
    if (k === 'ussfcu_evelyn_turn_attrition' || k === 'ussfcu_evelyn_competitor_mentions') out.push(spec("ussfcu.attrition_breakdown", { data: attritionBreakdownData }));
    if (k === 'ussfcu_evelyn_turn_evidence' || k === 'ussfcu_evelyn_route_committee' || k === 'ussfcu_evelyn_export_examiner') out.push(spec("ussfcu.exam_evidence_package", { data: examEvidencePackageData }));

    return out.length ? out : undefined;
  },
  catalog: [
    bespoke({ type: "ussfcu.regulatory_test_panel", component: RegulatoryTestPanel }),
    bespoke({ type: "ussfcu.disclosure_checklist", component: DisclosureChecklist }),
    bespoke({ type: "ussfcu.disclosure_calendar", component: DisclosureCalendar }),
    bespoke({ type: "ussfcu.batch_disclosure_notifier", component: BatchDisclosureNotifier }),
    bespoke({ type: "ussfcu.ranked_risk_list", component: RankedRiskList }),
    bespoke({ type: "ussfcu.attrition_breakdown", component: AttritionBreakdown }),
    bespoke({ type: "ussfcu.exam_evidence_package", component: ExamEvidencePackage }),
  ],
};

export default manifest;
