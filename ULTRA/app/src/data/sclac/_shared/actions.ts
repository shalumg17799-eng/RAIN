/**
 * The approval-gated actions for all three personas (spec §1.10, build spec criterion 7). Each is a
 * draft with its evidence attached; nothing is sent, saved or opened until she
 * approves, and only an approval writes the audit trail.
 *
 * Evidence is computed from the seed (signal ids, KPIs, sources), so the ticket
 * that carries "the four wait-time signals" carries exactly the four the seed
 * holds (criterion 8).
 */
import { FEEDBACK, MVP_KPIS, gapSources, kpisForKri, signalsSince } from './selectors';

export type ActionType = 'slide' | 'email' | 'meeting' | 'servicenow_ticket' | 'note' | 'field_audit' | 'report' | 'risk_review' | 'roadmap' | 'charter' | 'teams' | 'routing';

export interface ActionDef {
  id: string;
  type: ActionType;
  /** Card heading. */
  title: string;
  /** The system it lands in (the card's system tag). */
  system: string;
  /** Where it lands on approval. */
  lands: string;
  approver: string;
  /** One line for the audit trail. */
  auditLine: string;
  evidence: { signalIds: number[]; kpiIds: string[]; sourceIds: string[] };
  /** The draft itself, rendered by the type's preview. */
  draft: Record<string, unknown>;
  /** Guard text shown on the card, e.g. "cannot publish without an owner-confirmed outcome". */
  guard?: string;
}

const ids = (xs: { signalId: number }[]) => xs.map((s) => s.signalId);

const statusRecent = signalsSince().filter((s) => s.theme === 'Status and next steps');
const waitTimes = FEEDBACK.filter((s) => s.theme === 'Wait times');
const statusClosed = FEEDBACK.filter((s) => s.theme === 'Status and next steps' && s.loopStatus === 'Closed');
const postedMosk = FEEDBACK.filter((s) => s.theme === 'Posted information accuracy' || /room on my notice/i.test(s.text));

const MINA = 'Mina (Enterprise Risk Management)';
const JEFF = 'Jeff Rinard (Chief Strategy Officer)';
const NANCY = 'Nancy Griffin (Chief Human Resources Officer)';
const praise = FEEDBACK.filter((s) => s.sentiment === 'Positive' && s.loopStatus === 'New');

export const ACTIONS: Record<string, ActionDef> = {
  set_slide: {
    id: 'set_slide',
    system: 'PowerPoint · Teams',
    type: 'slide',
    title: 'SET update slide: Strategic Plan KPIs',
    lands: 'Saved as PowerPoint to the KPI project channel in Teams',
    approver: MINA,
    auditLine: 'Approved the SET update slide (readiness and 3 KPIs below target in the preview)',
    evidence: { signalIds: [], kpiIds: ['K03', 'K05', 'K32'], sourceIds: ['S06', 'S05', 'S04'] },
    draft: {
      headline: 'Strategic Plan KPIs: readiness first, then the preview',
      bullets: [
        '4 of 12 scorecard KPIs can be reported today; 2 need a baseline; 6 need a source',
        'FA1 Accessibility and User Experience: access index 3.84 vs target 4.1 (illustrative)',
        'FA1 Accessibility and User Experience: next-step clarity 69.2% vs a provisional 80% (illustrative)',
        'FA2 Public Trust and Confidence: feedback review rate 59.3% vs target 90% (illustrative)',
        'Six other KPIs have preview values and no target yet: set after baseline',
      ],
      footer: 'Values are illustrative previews. Source: KPI dictionary, data source registry',
    },
  },
  family_law_email: {
    id: 'family_law_email',
    system: 'Outlook',
    type: 'email',
    title: 'Email to the Family Law lead',
    lands: 'Sent from Outlook',
    approver: MINA,
    auditLine: 'Approved the email to the Family Law lead (6 signals attached)',
    evidence: { signalIds: ids(statusRecent), kpiIds: ['K05', 'K34'], sourceIds: ['S04', 'S05', 'S16'] },
    draft: {
      to: 'Family Law lead',
      subject: 'Status and next steps is the loudest Family Law theme since Sept 21',
      body:
        'Since September 21, 6 of 16 illustrative Family Law feedback signals are about not knowing case status or what happens next: 4 from the kiosk, 1 from the text survey and 1 from a public review. Wayfinding and signage is second with 4. The signal list and the theme chart are attached; the signals are illustrative until the channels run. Could we find 20 minutes this week to agree an owner for this theme?',
      attachments: ['Signal list (6 signals, redacted)', 'Theme by source chart'],
    },
  },
  mosk_meeting: {
    id: 'mosk_meeting',
    system: 'Outlook calendar',
    type: 'meeting',
    title: 'Meeting with the Stanley Mosk self-help lead',
    lands: 'Outlook invite, 30 minutes',
    approver: MINA,
    auditLine: 'Approved the Mosk self-help meeting invite and agenda',
    evidence: { signalIds: ids(FEEDBACK.filter((s) => s.courthouse === 'Stanley Mosk')), kpiIds: ['K05', 'K11', 'K12'], sourceIds: ['S04', 'S05'] },
    draft: {
      with: 'Stanley Mosk self-help lead',
      duration: '30 minutes, this week',
      agenda: [
        'Next-step clarity preview at Mosk: 66.0% (illustrative; provisional target 80%)',
        'A hypothesis to check: fast service (39 min) may not be turning into clarity',
        'What people say: hearing dates and proof of service',
        'One change to test at the self-help window, and who owns it',
      ],
    },
  },
  wait_ticket: {
    id: 'wait_ticket',
    system: 'ServiceNow',
    type: 'servicenow_ticket',
    title: 'ServiceNow ticket: wait-time feedback',
    lands: 'ServiceNow',
    approver: MINA,
    auditLine: 'Approved ServiceNow ticket for the wait-time theme (4 signals, K32)',
    evidence: { signalIds: ids(waitTimes), kpiIds: ['K32'], sourceIds: ['S04', 'S05', 'S16', 'S11'] },
    draft: {
      number: 'SIM-0001',
      shortDescription: 'Wait-time feedback has no owner: Family Law self-help',
      assignmentGroup: 'Self-Help',
      assignedTo: 'Self-help managing attorney',
      priority: '3 - Moderate',
      kpi: 'K32 Feedback review rate (preview 59.3% vs 90% target, illustrative)',
    },
  },
  you_said_we_did: {
    id: 'you_said_we_did',
    system: 'Public note',
    type: 'note',
    title: '"You said, we did" note: status and next steps',
    lands: 'Saved as a draft for the theme owner; publishing waits for their confirmed outcome',
    approver: MINA,
    auditLine: 'Approved the "you said, we did" draft (held for the owner\'s outcome)',
    evidence: { signalIds: ids(statusClosed), kpiIds: ['K33'], sourceIds: ['S04', 'S05', 'S16'] },
    guard: 'Cannot publish until the theme owner confirms what changed.',
    draft: {
      youSaid: 'You told us you filed your papers and did not know what happens next.',
      weDid: '[Owner to confirm what changed before anything is published.]',
      note: 'Cites the closed signals on this theme. No individual or case is identifiable.',
    },
  },
  mosk_field_audit: {
    id: 'mosk_field_audit',
    system: 'Field audit',
    type: 'field_audit',
    title: 'Field audit task: Stanley Mosk',
    lands: 'Assigned to the CX program field audit team',
    approver: MINA,
    auditLine: 'Approved the Stanley Mosk field audit task',
    evidence: { signalIds: ids(postedMosk), kpiIds: ['K19'], sourceIds: ['S15', 'S04', 'S05', 'S16'] },
    draft: {
      site: 'Stanley Mosk Courthouse',
      due: 'Before the next quarterly audit',
      checklist: [
        'Hours on every public door match the hours online',
        'Every courtroom on a hearing notice appears on the directory screen',
        'Self-help hours and capacity are posted where the line forms',
        'Photograph mismatches; record as accurate or not per item',
      ],
    },
  },
  access_request: {
    id: 'access_request',
    system: 'Outlook',
    type: 'report',
    title: 'Access request to IT: kiosk feedback and the data warehouse',
    lands: 'Sent from Outlook',
    approver: MINA,
    auditLine: 'Requested read access to the kiosk feedback and data warehouse from IT',
    evidence: { signalIds: [], kpiIds: [], sourceIds: ['S04', 'S23'] },
    draft: {
      to: 'IT, data access',
      subject: 'Read access for the KPI program: kiosk feedback and the data warehouse',
      body:
        'The KPI program would like read access to the kiosk feedback export and the data warehouse. Kiosk feedback is a digital measure in the Court Experience Index, and the warehouse holds the case system extracts behind filing and hearing KPIs. I am the accountable owner for the KPI program; system owners are to be confirmed.',
    },
  },
  risk_review: {
    id: 'risk_review',
    system: 'Risk register',
    type: 'risk_review',
    title: 'Risk register review: case delay risk pairing',
    lands: 'Agenda item added to the next risk register review',
    approver: MINA,
    auditLine: 'Added the case delay risk KPI pairing to the risk register review',
    evidence: { signalIds: [], kpiIds: kpisForKri('Case delay risk').map((k) => k.kpiId), sourceIds: ['S18', 'S05', 'S08', 'S10'] },
    draft: {
      item: 'Pair four leading KPIs with case delay risk',
      points: [
        'Next-step clarity (K05): preview value, strongest early signal once a source exists',
        'Filing rejection rate (K11): preview 15.5% (illustrative), from each division\'s case system',
        'Repeat visit rate (K10): in the model, not yet in the data',
        'Trial date certainty (K26): in the model, not yet in the data',
      ],
    },
  },
  data_roadmap: {
    id: 'data_roadmap',
    system: 'KPI project workspace',
    type: 'roadmap',
    title: 'Data roadmap: sources not collected, to be confirmed, or waiting on access',
    lands: 'Saved to the KPI project workspace',
    approver: MINA,
    auditLine: `Added ${gapSources().length} missing sources to the data roadmap`,
    evidence: { signalIds: [], kpiIds: [], sourceIds: gapSources().map((s) => s.sourceId) },
    draft: {
      sources: gapSources().map((s) => ({ sourceId: s.sourceId, name: s.name, status: s.status, owner: s.owner })),
    },
  },
  // ─── Jeff Rinard ───
  charter_teams: {
    id: 'charter_teams',
    type: 'charter',
    system: 'Teams',
    title: 'KPI project charter starter, to Mina',
    lands: 'Sent to Mina in Teams to edit',
    approver: JEFF,
    auditLine: 'Sent the KPI project charter starter to Mina',
    evidence: { signalIds: [], kpiIds: MVP_KPIS.map((k) => k.kpiId), sourceIds: ['S17', 'S18', 'S04', 'S05', 'S15'] },
    draft: {
      sections: [
        ['Scope', 'The 12 first-scorecard KPIs across all five focus areas'],
        ['Owners', 'Mina accountable for the KPI program; each KPI and system owner to be confirmed beneath her'],
        ['Targets', 'Nine KPIs need targets after baseline, set after one or two periods of Court data'],
        ['Data roadmap', 'A post-visit survey, a feedback workflow in ServiceNow, scheduled field audits'],
        ['Collection', 'By connector, not manual entry; Power BI for reporting'],
        ['Risk pairing', 'Each KPI paired with a risk indicator in the enterprise risk register'],
        ['Cadence', 'Monthly delivery review in the portfolio office; quarterly KPI review at SET'],
      ],
    },
  },
  set_packet: {
    id: 'set_packet',
    type: 'slide',
    system: 'PowerPoint · SET packet',
    title: 'SET packet page: Strategic Plan KPIs',
    lands: 'Copied to the SET packet',
    approver: JEFF,
    auditLine: 'Added the Strategic Plan KPI page to the SET packet',
    evidence: { signalIds: [], kpiIds: MVP_KPIS.map((k) => k.kpiId), sourceIds: ['S08', 'S10', 'S02', 'S05', 'S24'] },
    draft: {
      headline: 'What we can report today, and what it takes to report more',
      bullets: [
        'Report today (4 of 12): self-help wait, filing rejections, hearing appearance, engagement index',
        'Need a baseline (2): access index, interpreter requests filled on time',
        'Need a source (6): the five feedback-based KPIs and public information accuracy',
        '3 of 12 have a target; preview values are illustrative',
      ],
      footer: 'Source: KPI dictionary, data source registry',
    },
  },
  brief_mina: {
    id: 'brief_mina',
    type: 'teams',
    system: 'Teams',
    title: 'Ask Mina to look into Stanley Mosk',
    lands: 'Sent to Mina in Teams',
    approver: JEFF,
    auditLine: 'Asked Mina to check the Stanley Mosk hypothesis with the site leadership',
    evidence: { signalIds: FEEDBACK.filter((s) => s.courthouse === 'Stanley Mosk').map((s) => s.signalId), kpiIds: ['K05', 'K11', 'K12', 'K19', 'K32'], sourceIds: ['S05', 'S08', 'S10', 'S15'] },
    draft: {
      to: 'Mina',
      body: 'In the preview, Stanley Mosk serves fastest and rejects the fewest filings, yet reads lower on next-step clarity. Could you check one hypothesis with the site leadership before SET: what people are told after they file? Frame it as courthouses learning from each other; Long Beach, where the public and employee entry lanes move at the same time, has a practice worth sharing. The values are illustrative.',
    },
  },

  // ─── Nancy Griffin ───
  recognition: {
    id: 'recognition',
    type: 'teams',
    system: 'Teams',
    title: 'Recognition for the teams court users praised',
    lands: 'Sent in Teams through the teams’ managers',
    approver: NANCY,
    auditLine: 'Sent staff recognition through the Van Nuys and Compton managers',
    evidence: { signalIds: ids(praise), kpiIds: [], sourceIds: ['S04', 'S05'] },
    guard: 'Routed through managers; no staff member is named.',
    draft: {
      to: 'Van Nuys self-help manager · Compton workshop manager',
      body: 'Court users took the time to say thank you. At Van Nuys: “The self-help attorney checked every page with me. Very patient.” At Compton: “The workshop helped me finish my forms in one day.” Please share this with your team.',
    },
  },
  routing_rule: {
    id: 'routing_rule',
    type: 'routing',
    system: 'ServiceNow',
    title: 'Routing rule: one owner per feedback channel',
    lands: 'ServiceNow assignment rule',
    approver: NANCY,
    auditLine: 'Approved a routing rule naming an owner for each feedback channel',
    evidence: { signalIds: [], kpiIds: ['K32'], sourceIds: ['S04', 'S05', 'S16', 'S11'] },
    draft: {
      rules: [
        ['Kiosk feedback (S04)', 'Owner to name; IT controls the data (access needed)'],
        ['Post-visit text survey (S05)', 'Owner to name when the survey launches'],
        ['Public reviews (S16)', 'CX program'],
        ['Wait-time theme', 'Self-help managing attorney'],
      ],
    },
  },
  steering_export: {
    id: 'steering_export',
    type: 'report',
    system: 'Outlook',
    title: 'Feedback loop summary for the CX Steering Committee',
    lands: 'Sent to the CX steering group',
    approver: NANCY,
    auditLine: 'Sent the feedback loop summary to the CX Steering Committee',
    evidence: { signalIds: [], kpiIds: ['K32', 'K33'], sourceIds: ['S04', 'S05', 'S16', 'S02'] },
    draft: {
      to: 'CX Steering Committee',
      subject: 'Feedback loop: where it stalls and what we will change',
      body: 'Preview values, illustrative until the channels run: review rate 59.3% against 90%. The stall is the first step: 11 of 33 signals have never been read, including every wait-time complaint. Loop closure reads 32.7%. Proposed: named channel owners, a ServiceNow routing rule and a “you said, we did” page.',
    },
  },
};

