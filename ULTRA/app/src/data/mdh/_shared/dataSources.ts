/**
 * The connected LTSS and Medicaid systems (spec: Data Sources Configuration).
 * Names, volumes and descriptions are the spec's; every persona of this client
 * reads the same foundation. Sync times are illustrative.
 */
import type { DataSource } from '@core/types';

const SYNC = '2026-11-19T06:00:00';

export const MDH_DATA_SOURCES: DataSource[] = [
  { id: 'mdh-mmis', name: 'MMIS (Claims & Encounters)', status: 'connected', icon: 'database', recordCount: 48000000, lastSync: SYNC, description: 'Mainframe system of record. FFS claims, MCO encounters, adjudication, and reporting. Thirty-plus years of history.' },
  { id: 'mdh-ltssmd', name: 'LTSSMaryland', status: 'connected', icon: 'users', recordCount: 1200000, lastSync: SYNC, description: 'LTSS case management, service plans, level-of-care reviews, waiver tracking, and provider billing across home, community, and nursing care.' },
  { id: 'mdh-ee', name: 'E&E (Eligibility and Enrollment)', status: 'connected', icon: 'file-text', recordCount: 4200000, lastSync: SYNC, description: 'Medicaid and LTSS eligibility determinations, applications, renewals, and the invited-to-enrolled funnel.' },
  { id: 'mdh-mco', name: 'MCO Encounter Data', status: 'connected', icon: 'route', recordCount: 6400000, lastSync: SYNC, description: "Managed-care encounter submissions via EDI across Maryland's MCOs." },
  { id: 'mdh-pharmacy', name: 'Pharmacy', status: 'connected', icon: 'cog', recordCount: 9000000, lastSync: SYNC, description: 'Pharmacy claims and medication history, used for continuity and risk stratification.' },
  { id: 'mdh-crisp', name: 'CRISP (State HIE)', status: 'connected', icon: 'message-circle', recordCount: 8100000, lastSync: SYNC, description: 'Clinical data exchange: ADT notifications, labs, and care summaries. FHIR-based interoperability (CMS-0057-F).' },
  { id: 'mdh-portal', name: 'Constituent Portal', status: 'connected', icon: 'monitor', recordCount: 3400000, lastSync: SYNC, description: 'Applications, status, correspondence, and constituent inquiries across the enrollment journey.' },
  { id: 'mdh-provider', name: 'Provider Portal / Provider Management', status: 'connected', icon: 'headphones', recordCount: 43000, lastSync: SYNC, description: 'Provider enrollment, credentialing, and revalidation (the Provider Enrollment / PEM subsystem).' },
  { id: 'mdh-edw', name: 'Enterprise Data Warehouse (AWS data lake)', status: 'connected', icon: 'database', recordCount: 120000000, lastSync: SYNC, description: 'Consolidated analytics repository on AWS. Decision support, Chapter 175, and federal reporting.' },
  { id: 'mdh-kag', name: 'Semantic Context Engine (KAG)', status: 'connected', icon: 'brain', volumeLabel: '403 rules', lastSync: SYNC, description: "Business rules, SME knowledge, and org context fused into one governed, queryable layer that MDH owns and keeps." },
  { id: 'mdh-factory', name: 'Migration Factory (AWS Transform + 9 agents + CAST)', status: 'connected', icon: 'cpu', volumeLabel: 'PEM pilot', lastSync: SYNC, description: 'Reverse, context, and forward engineering for the legacy estate, with the parity harness proving old equals new.' },
  { id: 'mdh-routing', name: 'Routing & Compliance Logs', status: 'connected', icon: 'shield-check', volumeLabel: 'Per task', lastSync: SYNC, description: 'Model routing decisions, PHI and PII sovereignty, and audit trails under HIPAA, Pub 1075, and MARS-E.' },
];
