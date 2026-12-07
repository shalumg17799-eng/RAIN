/** Declarations split out of selectors.ts to keep it under 400 lines; behaviour unchanged. */
import { type Courthouse, type DataStatus } from './constants';

// ─── types ──────────────────────────────────────────────────────────
export interface KpiDef {
  kpiId: string;
  name: string;
  cxLayer: string;
  definition: string;
  calculation: string;
  unit: string;
  betterWhen: 'Higher' | 'Lower' | 'Context' | string;
  grain: string;
  frequency: string;
  target: number | null;
  benchmarkSource: string | null;
  sourceFramework: string | null;
  focusArea: string;
  secondaryFocusArea: string | null;
  coreValue: string;
  sourceId: string;
  dataStatus: DataStatus;
  familyLawBaseline: string | null;
  kri: string | null;
  tier: 'MVP' | 'Next' | string;
  /** The KPI's owner role; "to be confirmed" until Mina or CTS names one. */
  ownerRole?: string | null;
  /** True when the target is a provisional benchmark (K05). */
  targetProvisional?: boolean;
  /** Composite KPIs list their components (K03). */
  components?: Array<{ name: string; source: string; status: DataStatus }>;
  /** A concrete Court example (K19). */
  example?: string;
}

export interface Source {
  sourceId: string;
  name: string;
  owner: string;
  system: string;
  holds: string;
  grain: string;
  refresh: string;
  integrationPath: string;
  status: DataStatus;
  feeds: string[];
  feedsNote: string | null;
  /** The department that owns the source; the registry groups by it. */
  department: string;
}

export interface KpiValue {
  kpiId: string;
  period: string;
  courthouse: Courthouse;
  value: number;
  n: number | null;
  flag: string;
}
