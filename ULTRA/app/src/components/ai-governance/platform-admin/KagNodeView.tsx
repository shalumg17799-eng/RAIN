/**
 * KagNodeView — the KAG subgraph card, behind a lazy boundary.
 *
 * The graph itself (`KagNodeGraph`) renders through the Neo4j Visualization
 * Library, which touches `document` the moment it is imported. Kept behind
 * this boundary it downloads only when the card is drawn, and the persona
 * manifest still loads in Node, where `npm run mock-api` serves this persona's
 * reference responses. Same props as the graph.
 */
import { lazy, Suspense } from 'react';
import type { KagNodeGraphProps } from './KagNodeGraph';

const KagNodeGraph = lazy(() => import('./KagNodeGraph'));

function Skeleton() {
  return (
    <div className="rounded-2xl border border-border-subtle bg-surface p-4 sm:p-5">
      <div className="h-3 w-48 rounded bg-surface-2 animate-pulse" />
      <div className="mt-3 h-[340px] w-full rounded-xl bg-surface-2 animate-pulse" />
    </div>
  );
}

export default function KagNodeView(props: KagNodeGraphProps) {
  return (
    <Suspense fallback={<Skeleton />}>
      <KagNodeGraph {...props} />
    </Suspense>
  );
}
