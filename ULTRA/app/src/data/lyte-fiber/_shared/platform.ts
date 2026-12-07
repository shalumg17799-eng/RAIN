/**
 * The target-state architecture (spec §12): how Corporate Intelligence maps
 * onto Lyte's own Azure data platform, layer by layer, and the four artifacts
 * Lyte keeps (the Lot 3.1 portability requirement). Also the subscriber data
 * contract the Step 10 side turn shows. Systems are named as the RFP names them.
 */
import { CONTRACT } from './constants';

export interface ArchitectureLayer {
  id: string;
  layer: string;
  today: string;
  addition: string;
  demo: string;
  /** The capability whose deep-dive points at this layer. */
  capabilities: string[];
}

export const ARCHITECTURE: ArchitectureLayer[] = [
  {
    id: 'sources',
    layer: 'Sources',
    today: 'Salesforce, billing, GoCare, Vetro, Sitetracker, NetSuite, SolarWinds, Eero Insight, Nokia OLT, ticketing',
    addition: 'Acquired-company sources on the same pattern, plus external data: FCC map, Census ACS, grants, permits, offer tracker',
    demo: 'Source chips that light up per turn',
    capabilities: ['Converged Conversation'],
  },
  {
    id: 'ingestion',
    layer: 'Ingestion',
    today: 'Azure Data Factory',
    addition: 'Reusable onboarding templates per source type, on the Lot 2.2 data contract',
    demo: 'Step 10 pipeline status',
    capabilities: ['Friction Observability'],
  },
  {
    id: 'storage',
    layer: 'Storage and model',
    today: 'Azure SQL Database, Microsoft Fabric warehouse',
    addition: 'Address Database as the household key; a Fabric feature store for churn drivers, take-rate actuals and competitor offers',
    demo: 'Lineage trail in Step 4',
    capabilities: ['Friction Observability', 'Anomaly Detection'],
  },
  {
    id: 'semantic',
    layer: 'Semantic layer',
    today: 'Power BI datasets',
    addition: 'One versioned semantic model and data contract, shared by Power BI and the AI layer',
    demo: `Contract ${CONTRACT.version} in the lineage trail`,
    capabilities: ['Converged Conversation'],
  },
  {
    id: 'intelligence',
    layer: 'Intelligence',
    today: 'Static Power BI reporting',
    addition: 'Churn, take-rate and market models; orchestration over Azure-hosted language models with a versioned prompt library',
    demo: 'Capability tags and scripted answers',
    capabilities: ['Predictive Intelligence', 'Anomaly Detection', 'Proactive Intelligence'],
  },
  {
    id: 'experience',
    layer: 'Experience',
    today: 'Power BI executive dashboards',
    addition: 'Briefings and drafted actions, with the same KPIs in Power BI',
    demo: 'Leader views, and "Open in Power BI" on each KPI',
    capabilities: ['Proactive Intelligence', 'Automated Action'],
  },
];

/** The four artifacts Lot 3.1 requires Lyte to keep, and where each lives. */
export const PORTABILITY = [
  { artifact: 'Engineered feature data', lives: "Fabric feature store, in Lyte's tenant" },
  { artifact: 'Prompt libraries', lives: 'Prompt library repository, versioned' },
  { artifact: 'Integration pipeline code', lives: 'Pipeline repository (Data Factory templates)' },
  { artifact: 'Logic documentation', lives: 'Documentation site: models, KPIs, contract, lineage' },
];

/** The subscriber data contract (Step 10's "Show the data contract for subscribers"). */
export const SUBSCRIBER_CONTRACT = [
  { field: 'subscriber_id', type: 'string', source: 'Salesforce account, or acquired CRM id', owner: 'Customer Experience' },
  { field: 'address_id', type: 'string', source: 'Address Database match', owner: 'Data stewardship' },
  { field: 'market', type: 'string', source: 'Address Database', owner: 'Network Planning' },
  { field: 'cabinet_id', type: 'string', source: 'Vetro', owner: 'Network Engineering' },
  { field: 'install_date', type: 'date', source: 'Salesforce work order', owner: 'Field Operations' },
  { field: 'channel', type: 'enum', source: 'Salesforce buy-flow', owner: 'Marketing and Sales' },
  { field: 'plan', type: 'string', source: 'Billing system', owner: 'Product and Pricing' },
  { field: 'promo_end_date', type: 'date', source: 'Billing system', owner: 'Product and Pricing' },
  { field: 'mrr', type: 'decimal', source: 'Billing system', owner: 'Finance' },
  { field: 'source_system', type: 'enum', source: 'Pipeline (Lyte or Acquired Operator A)', owner: 'Data platform' },
];
