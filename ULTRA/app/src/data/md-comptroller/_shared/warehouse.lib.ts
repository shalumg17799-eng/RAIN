/** Declarations split out of warehouse.ts to keep it under 400 lines; behaviour unchanged. */
import type { SourceRef } from './constants';

// ─── Personas ───────────────────────────────────────────────────────────────
export const V3_PERSONAS = {
  revops: 'md_comptroller_revops',
  fraud: 'md_comptroller_fraud',
  comms: 'md_comptroller_comms',
} as const;

export type V3PersonaKey = keyof typeof V3_PERSONAS;

// ─── Chips (spec §10) ───────────────────────────────────────────────────────

/** Rhea's act (spec v4). The golden path is R1 → R2 → R3 → publish → R4a → R4b → R5 → hand-off. */
export const R_CHIPS = {
  collections: 'How are collections tracking?',
  whyDifferent: 'Why are the refund counts different?',
  publish: 'Publish the reconciled figure',
  spend: 'Where is spend tracking against budget?',
  readiness: 'Is our financial data ready for the new system?',
  receivables: 'Where will receivables be by June?',
  toFaye: "Switch to Faye's view",
} as const;

/** Rhea's other follow-ups (spec §10), each with its own turn. */
export const R_EXPLORE = {
  reconcile: 'Reconcile the refund numbers',
  failedOvernight: 'What failed overnight?',
  corporate: 'Drill into corporate',
  region: 'Show me by region',
  lineage: 'Show the lineage',
  scenario: 'Model a different scenario',
  exportBrief: 'Export a briefing',
  pairs: 'Show the 23 pairs',
  agenciesAhead: 'Which agencies are ahead of plan?',
  vendorIssues: 'Show the vendor record issues',
  owners: 'Who owns each area?',
} as const;

/** Faye's act. F1 → F2 → hold → F3 → F4 → rerun → F5 → F6 → hand-off. */
export const F_CHIPS = {
  ring: 'Show me the ring',
  hold: 'Hold the cluster',
  triage: 'Triage the queue',
  whyLoad: 'Why did the load fail?',
  rerun: 'Rerun the load',
  lineage: 'Show the lineage',
  referral: 'Build the referral package',
  toStella: "Switch to Stella's view",
} as const;

/** Faye's other follow-ups (spec §10), each with its own turn. */
export const F_EXPLORE = {
  whyFlagged: 'Why was each return flagged?',
  similar: 'Find similar clusters',
  fastLane: 'Open the fast-review lane',
  modelPerformance: 'Show model performance',
  feedOwner: 'Who owns this feed?',
  exportLineage: 'Export lineage',
  qualityRules: 'Show data quality rules',
  openPackage: 'Open the package',
  execSummary: 'Show the executive summary',
} as const;

/** Stella's v3 act. S1 → S2 → send for approval. */
export const S_CHIPS = {
  protection: 'Build a taxpayer protection package',
  sendForApproval: 'Send the protection package for approval',
} as const;

export const S_EXPLORE = {
  whoNeeds: 'Who needs to hear this?',
  publicRelease: 'Show the public release',
  previewBulletin: 'Preview the preparer bulletin',
  toRhea: "Back to Rhea's view",
} as const;

/** Persona hand-offs: chip label → persona id it switches to. */
export const HANDOFFS: Record<string, string> = {
  [R_CHIPS.toFaye]: V3_PERSONAS.fraud,
  [F_CHIPS.toStella]: V3_PERSONAS.comms,
  [S_EXPLORE.toRhea]: V3_PERSONAS.revops,
};

// ─── Public sources (spec §2; agency's own releases and testimony only) ─────
export const V3_SOURCES = {
  testimony: {
    id: 'testimony',
    label: 'FY 2027 budget testimony',
    citation: "Comptroller of Maryland, FY 2027 operating budget testimony (E00A)",
    url: 'https://dbm.maryland.gov/budget/FY2027Testimony/E00A.pdf',
    real: true,
  },
  wmBriefing: {
    id: 'wmBriefing',
    label: 'Agency briefing · Jan 22, 2026',
    citation: 'Comptroller of Maryland briefing to the House Ways and Means Committee, January 22, 2026: FY 2025 revenue by the numbers',
    url: 'https://mgaleg.maryland.gov/meeting_material/2026/w&m%20-%20134135782771914390%20-%20Comptroller%20Briefing.pdf',
    real: true,
  },
  processingRelease: {
    id: 'processingRelease',
    label: 'News release · May 19, 2026',
    citation: 'Comptroller of Maryland news release, May 19, 2026: snapshot of Maryland tax processing data. 90% of e-filed returns processed within two days; $44 million in fraudulent refund attempts stopped this tax season',
    url: 'https://www.marylandcomptroller.gov/content/dam/mdcomp/md/media/2026/05-19-2026-comptroller-releases-snapshot-of-maryland-tax-processing-data.pdf',
    real: true,
  },
  revOpsRelease: {
    id: 'revOpsRelease',
    label: 'News release · Mar 10, 2026',
    citation: 'Comptroller of Maryland news release, March 10, 2026: Revenue Operations supports more than $27 billion in annual state revenue across 6 operational divisions',
    real: true,
  },
  manual: {
    id: 'manual',
    label: 'Maryland Manual',
    citation: 'Maryland Manual: Comptroller of Maryland, Office of Revenue Operations and Accounting',
    url: 'https://msa.maryland.gov/msa/mdmanual/08conoff/html/03comp.html',
    real: true,
  },
  tcRelease: {
    id: 'tcRelease',
    label: 'News release · Jun 15, 2026',
    citation: 'Comptroller of Maryland news release, June 15, 2026: Maryland to replace 30-year-old tax systems with a modern online portal',
    url: 'https://www.marylandcomptroller.gov/content/dam/mdcomp/md/media/2026/06-15-2026-maryland-to-replace-30-year-old-tax-systems-with-modern-online-portal-september-1.pdf',
    real: true,
  },
} as const satisfies Record<string, SourceRef>;
