/**
 * The integrations behind Lyte Corporate Intelligence, for the Data Sources
 * page (spec §12, §15): Lyte's own systems, named as the RFP names them, and
 * the external sources the Lot 3.1 inventory asks for, with refresh cadence.
 * Generic labels where the RFP names no product ("billing system", "support
 * ticketing"). Connection states are illustrative: nothing here is connected.
 */
import type { DataSource } from '@core/types';
import { REFRESH } from './constants';

const internal = (id: string, name: string, description: string, freshness: string, icon = 'database'): DataSource => ({ id, name, description, freshness, icon, status: 'connected', kind: 'Lyte system' });
const external = (id: string, name: string, description: string, freshness: string): DataSource => ({ id, name, description, freshness, icon: 'file-text', status: 'connected', kind: 'External source' });

export const DATA_SOURCES: DataSource[] = [
  internal('ds-lf-salesforce', 'Salesforce', 'Accounts, buy-flow and gross adds, disconnect orders and reasons, previous provider, retention cases.', REFRESH.salesforce),
  internal('ds-lf-billing', 'Billing system', 'Plans, promotional end dates, stopped accounts, monthly recurring revenue.', REFRESH.billing),
  internal('ds-lf-gocare', 'GoCare', 'SMS, email and survey responses; where save campaigns run.', REFRESH.gocare),
  internal('ds-lf-ticketing', 'Support ticketing', 'Repeat tickets and service issues by account.', REFRESH.salesforce),
  internal('ds-lf-solarwinds', 'SolarWinds', 'Network alarms and outages by cabinet.', REFRESH.solarwinds),
  internal('ds-lf-vetro', 'Vetro', 'GIS and network design: cabinet to address, aerial and underground mix, planned passings.', REFRESH.vetro),
  internal('ds-lf-sitetracker', 'Sitetracker', 'Construction cost and schedule actuals.', REFRESH.sitetracker),
  internal('ds-lf-netsuite', 'NetSuite', 'Capital spend.', REFRESH.netsuite),
  internal('ds-lf-address', 'Address Database', 'Passings, serviceability and the conformed address and household key every record joins on.', REFRESH.addressDb),
  internal('ds-lf-adf', 'Azure Data Factory', 'Ingestion and the reusable onboarding templates per source type.', REFRESH.fabric),
  internal('ds-lf-fabric', 'Microsoft Fabric', 'Warehouse, feature store, semantic model and the churn risk and market models.', REFRESH.fabric),
  internal('ds-lf-powerbi', 'Power BI', 'Executive reporting; every KPI here is also available there.', REFRESH.fabric),
  external('ds-lf-tracker', 'Competitor offer tracker', 'Public pricing pages and mailers captured by field sales, joined to Lyte addresses.', REFRESH.competitor),
  external('ds-lf-fcc', 'FCC National Broadband Map', 'Provider footprints and advertised speeds.', REFRESH.fcc),
  external('ds-lf-census', 'Census ACS', 'Median household income and demographics by block group.', REFRESH.census),
  external('ds-lf-grants', 'Texas BEAD and state broadband grant awards', 'Locations committed to other providers.', REFRESH.grants),
  external('ds-lf-permits', 'Public permit filings', 'Planned builds by other providers.', REFRESH.permits),
];
