import type { ReactNode } from 'react';
import { Navigate } from 'react-router-dom';
import { usePersona } from '@/context/PersonaContext';
import { EvidenceDrawer } from '@/components/court-performance/shared/courtUi';
import { DataLegend } from '@/components/court-performance/shared/labels';
import { MeasureDrawer } from '@/components/court-performance/shared/MeasureDrawer';

export interface PageShellProps {
  title: ReactNode;
  subtitle?: ReactNode;
  actions?: ReactNode;
  children?: ReactNode;
}

/**
 * Page frame for the SCLAC pages — the same header and padding as the
 * platform's Data Sources screen — plus the guard. Routes in App.tsx are
 * global, so another tenant could type /scorecard; rather than render the
 * Court's data in someone else's chrome, the page sends anyone else back.
 */
export default function PageShell({ title, subtitle, actions, children }: PageShellProps) {
  const persona = usePersona();
  if (!persona?.id?.startsWith('sclac_')) return <Navigate to="/ask" replace />;
  return (
    <div className="scrollbar-sleek flex-1 overflow-y-auto px-4 pb-8 sm:px-6 lg:px-8">
      {/* The legend that never scrolls away, with the "Court data only" toggle. */}
      <div className="sticky top-0 z-20 -mx-4 mb-4 border-b border-border-subtle bg-bg/95 px-4 py-2 backdrop-blur sm:-mx-6 sm:px-6 lg:-mx-8 lg:px-8">
        <DataLegend />
      </div>
      <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div className="min-w-0">
          <h2 className="mb-1 text-lg font-semibold text-text">{title}</h2>
          {subtitle && <p className="max-w-3xl text-sm text-text-subtle">{subtitle}</p>}
        </div>
        {actions && <div className="flex flex-shrink-0 flex-wrap gap-2">{actions}</div>}
      </div>
      {children}
      <EvidenceDrawer />
      <MeasureDrawer />
    </div>
  );
}
