/**
 * The AT&T platform admin's Agent Observability page: the billing-pipeline
 * agents. Lazy, so only that persona downloads the console.
 */
import { lazy, Suspense } from 'react';

const WorkbenchObservability = lazy(() => import('@/components/billing-operations/WorkbenchObservability'));

export default function WorkbenchObservabilityPage() {
  return (
    <Suspense fallback={<div className="flex-1 bg-bg" />}>
      <WorkbenchObservability />
    </Suspense>
  );
}
