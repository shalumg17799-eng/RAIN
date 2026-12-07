/**
 * RoutingDiagram — the sovereignty routing flowchart, behind a lazy boundary.
 *
 * The chart (`RoutingDiagramChart`) renders with mermaid, a large library that
 * expects a browser. Kept behind this boundary it downloads only when the card
 * is drawn, and the persona manifest still loads in Node for `npm run mock-api`.
 * Same props as the chart.
 */
import { lazy, Suspense } from 'react';
import type { RoutingDiagramChartProps } from './RoutingDiagramChart';

const RoutingDiagramChart = lazy(() => import('./RoutingDiagramChart'));

function Skeleton() {
  return (
    <div className="rounded-2xl border border-border-subtle bg-surface p-4 sm:p-5">
      <div className="h-3 w-44 rounded bg-surface-2 animate-pulse" />
      <div className="mt-3 h-[360px] w-full rounded-xl bg-surface-2 animate-pulse" />
    </div>
  );
}

export default function RoutingDiagram(props: RoutingDiagramChartProps) {
  return (
    <Suspense fallback={<Skeleton />}>
      <RoutingDiagramChart {...props} />
    </Suspense>
  );
}
