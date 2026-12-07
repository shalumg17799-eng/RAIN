/**
 * SCLAC's journey page — "Meet Dana" — belongs to the CX build, which is hidden
 * while SCLAC runs as the Ask AI demo. Lazy, so only SCLAC downloads it.
 */
import { lazy, Suspense } from 'react';
import { Navigate } from 'react-router-dom';
import { SHOW_CX_BUILD } from '@/data/sclac/_shared/constants';

const JourneyPage = lazy(() => import('@/components/court-performance/pages/JourneyPage'));

export default function JourneyGate() {
  if (!SHOW_CX_BUILD) return <Navigate to="/ask" replace />;
  return (
    <Suspense fallback={<div className="flex-1" />}>
      <JourneyPage />
    </Suspense>
  );
}
