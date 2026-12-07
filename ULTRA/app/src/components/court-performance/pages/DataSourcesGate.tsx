/**
 * SCLAC's Data Sources page. The Ask AI demo answers "where does this
 * number come from" on its own registry (Scorecard, "All measures and
 * owners"), so the page belongs to the CX build and redirects while that build
 * is hidden. SCLAC's registry is mostly not connected yet, and saying so is
 * its point — hence its own heading.
 */
import { lazy, Suspense } from 'react';
import { Navigate } from 'react-router-dom';
import DataSourcesPage, { type DataSourcesPageSource } from '@/components/layout/DataSourcesPage';
import { SHOW_CX_BUILD } from '@/data/sclac/_shared/constants';

const DataPanels = lazy(() => import('@/components/court-performance/pages/DataPanels'));

/** `sources`: the KPI data model registry, bound in the persona's manifest. */
/** A registry row as the JSON holds it: a source not connected yet has a null record count. */
export interface DataSourcesGateSource {
  id: string;
  name: string;
  recordCount?: number | null;
  [key: string]: unknown;
}

export interface DataSourcesGateProps {
  sources: DataSourcesGateSource[];
}

export default function DataSourcesGate({ sources }: DataSourcesGateProps) {
  if (!SHOW_CX_BUILD) return <Navigate to="/scorecard" replace />;
  return (
    <DataSourcesPage
      // DataSourcesPage draws a null record count as "—".
      sources={sources as DataSourcesPageSource[]}
      heading="Data Sources"
      subtitle={`${sources.length} sources in the KPI data model registry, and what each one feeds`}
      panel={(
        <Suspense fallback={null}>
          <DataPanels />
        </Suspense>
      )}
    />
  );
}
