/**
 * Persona: Compliance Analyst (Nadia Hassan) — USSFCU-only. The operator version
 * of the compliance story at file altitude: open a member file, build its
 * timeline, compare to procedure, generate the checklist + calendar, log the
 * complaint. Inline layout, 6 KPIs via the carousel.
 */

import type { PersonaManifest } from '@core/types';

import ussfcuNadiaFlows from '@/data/ussfcu/flows/ussfcu_nadia';
import signals from '@/data/ussfcu/nadia/signals.json';
import dataSources from '@/data/ussfcu/nadia/dataSources.json';
import capabilityCallouts from '@/data/ussfcu/nadia/capabilityCallouts.json';
import fileTests from '@/data/ussfcu/nadia/fileTests.json';
import fileChecklist from '@/data/ussfcu/nadia/fileChecklist.json';
import fileCalendar from '@/data/ussfcu/nadia/fileCalendar.json';
import fileExceptions from '@/data/ussfcu/nadia/fileExceptions.json';

import KpiCarousel from '@/components/kpi/KpiCarousel';
import FileTimeline from '@/components/compliance/file-review/FileTimeline';
import ProcedureAdherenceView from '@/components/compliance/file-review/ProcedureAdherenceView';
import ComplaintRecord from '@/components/compliance/file-review/ComplaintRecord';
import RegulatoryTestPanel from '@/components/compliance/disclosures/RegulatoryTestPanel';
import DisclosureChecklist from '@/components/compliance/disclosures/DisclosureChecklist';
import DisclosureCalendar from '@/components/compliance/disclosures/DisclosureCalendar';
import { NadiaQueryPage, NadiaDisclosurePage } from '@/components/compliance/disclosures/pages/CompliancePages';
import complaintRecordData from '@/data/ussfcu/nadia/complaintRecord.json';
import procedureAdherenceViewData from '@/data/ussfcu/nadia/procedureAdherence.json';
import fileTimelineData from '@/data/ussfcu/nadia/fileTimeline.json';
import { bespoke, spec } from '@core/catalog/bespoke';
import { normalizeSignal } from '@core/contract/signal';

const flows = (ussfcuNadiaFlows as unknown as PersonaManifest['flows']);

const manifest: PersonaManifest = {
  id: 'ussfcu_nadia',
  clientId: 'ussfcu',
  marketId: 'financial-services',

  identity: { name: 'Nadia Hassan', initials: 'NH', role: 'Compliance Analyst', greeting: 'Nadia' },
  capabilities: [
    'Proactive Intelligence',
    'Converged Conversation',
    'Anomaly Detection',
    'Friction Observability',
    'Automated Action',
  ],

  flows,
  signals: signals as PersonaManifest['signals'],
  dataSources: dataSources as PersonaManifest['dataSources'],

  layout: 'inline',

  pages: {
    journey: () => <NadiaQueryPage fileExceptions={fileExceptions} fileTimeline={fileTimelineData} />,
    risk: () => <NadiaDisclosurePage checklist={fileChecklist} calendar={fileCalendar} />,
  },
  statsComponent: KpiCarousel as unknown as PersonaManifest['statsComponent'],
  navLabels: { journey: 'Compliance Query', risk: 'Disclosure Calendar' },

  ui: {
    greetingFlowKey: 'ussfcu_nadia_greeting',
    initialChips: [
      "Show me today's file exceptions",
      'Open a member file and build its timeline',
      'Run the compliance tests on this file',
      'Compare this file to procedure',
      'Build the disclosure checklist and calendar',
      'Log this interaction as a complaint',
      'Generate the daily exception report',
    ],
    // Oral Demo Talk Track v3: the highlight ends where the talk track does.
    goldenPathChip: {
      ussfcu_nadia_greeting: 'Open file 20-4471',
      ussfcu_nadia_turn_openfile: 'Compare to procedure',
      ussfcu_nadia_turn_procedure: 'Build the disclosure checklist and calendar',
      ussfcu_nadia_turn_checklist: 'Log the fee complaint',
      ussfcu_nadia_signal_1_lateloan: 'Open file 20-4471',
      ussfcu_nadia_signal_2_esign: 'Show me the ESIGN gap',
      ussfcu_nadia_signal_3_dissatisfaction: 'Log the fee complaint',
      ussfcu_nadia_today_exceptions: 'Open file 20-4471',
    },
    flowKeyToCapabilityTrigger: {
      ussfcu_nadia_greeting: 'home_load',
      ussfcu_nadia_today_exceptions: 'home_load',
      ussfcu_nadia_signal_1_lateloan: 'home_load',
      ussfcu_nadia_signal_2_esign: 'home_load',
      ussfcu_nadia_signal_3_dissatisfaction: 'home_load',
      ussfcu_nadia_turn_openfile: 'ask_turn_1',
      ussfcu_nadia_turn_procedure: 'ask_turn_2',
      ussfcu_nadia_turn_checklist: 'ask_turn_3',
      ussfcu_nadia_turn_complaint: 'ask_turn_4',
    },
    stats: [
      { id: 'reviewed', label: 'Files Reviewed (MTD)', value: '312', trend: 'MeridianLink', positive: true, icon: 'file-text', iconTone: 'category2', chipText: null },
      { id: 'exceptions', label: 'Open Exceptions', value: '19', trend: 'Compliance / GRC System', positive: false, icon: 'alert-triangle', iconTone: 'warning', chipText: "Show me today's file exceptions" },
      { id: 'checklists', label: 'Disclosure Checklists Complete', value: '87%', trend: 'Regulatory Rules Engine', positive: false, icon: 'list-checks', iconTone: 'category1', chipText: 'Build the disclosure checklist and calendar' },
      { id: 'review_time', label: 'Avg File Review Time', value: '26 → 4 min', trend: 'Time Logs + Radiant', positive: true, icon: 'clock', iconTone: 'good', chipText: null },
      { id: 'complaints', label: 'Complaints Logged (MTD)', value: '41', trend: 'Compliance / GRC System', positive: true, icon: 'message-square', iconTone: 'info', chipText: 'Log the fee complaint' },
      { id: 'esign_gaps', label: 'ESIGN Consent Gaps', value: '11', trend: 'SharePoint', positive: false, icon: 'file-warning', iconTone: 'critical', chipText: 'Show me the ESIGN gap' },
    ],
    signalToChip: {
      'SIG-USSFCU-NADIA-001': 'Open file 20-4471',
      'SIG-USSFCU-NADIA-002': 'Show me the ESIGN gap',
      'SIG-USSFCU-NADIA-003': 'Log the fee complaint',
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

    if (k === 'ussfcu_nadia_signal_1_lateloan') pushSignal('SIG-USSFCU-NADIA-001', 'nasig1');
    if (k === 'ussfcu_nadia_signal_2_esign') pushSignal('SIG-USSFCU-NADIA-002', 'nasig2');
    if (k === 'ussfcu_nadia_signal_3_dissatisfaction') pushSignal('SIG-USSFCU-NADIA-003', 'nasig3');
    if (k === 'ussfcu_nadia_turn_openfile') out.push(spec("ussfcu.file_timeline", { data: fileTimelineData }));
    if (k === 'ussfcu_nadia_turn_procedure' || k === 'ussfcu_nadia_flag_branch') out.push(spec("ussfcu.procedure_adherence_view", { data: procedureAdherenceViewData }));
    if (k === 'ussfcu_nadia_run_tests') out.push(spec("ussfcu.regulatory_test_panel", { data: fileTests }));
    if (k === 'ussfcu_nadia_turn_checklist' || k === 'ussfcu_nadia_document_cure') {
      out.push(spec("ussfcu.disclosure_checklist", { data: fileChecklist }));
      out.push(spec("ussfcu.disclosure_calendar", { data: fileCalendar }));
    }
    if (k === 'ussfcu_nadia_turn_complaint') out.push(spec("ussfcu.complaint_record", { data: complaintRecordData }));

    return out.length ? out : undefined;
  },
  catalog: [
    bespoke({ type: "ussfcu.file_timeline", component: FileTimeline }),
    bespoke({ type: "ussfcu.procedure_adherence_view", component: ProcedureAdherenceView }),
    bespoke({ type: "ussfcu.regulatory_test_panel", component: RegulatoryTestPanel }),
    bespoke({ type: "ussfcu.disclosure_checklist", component: DisclosureChecklist }),
    bespoke({ type: "ussfcu.disclosure_calendar", component: DisclosureCalendar }),
    bespoke({ type: "ussfcu.complaint_record", component: ComplaintRecord }),
  ],
};

export default manifest;
