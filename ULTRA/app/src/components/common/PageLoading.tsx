/**
 * What a page shows for the moment its persona's code is still arriving (the
 * first visit to a persona, before the background prefetch has reached it).
 * A quiet outline of a briefing rather than an empty main body, so a switch
 * never looks broken. Tokens only; no data, no context.
 */
export interface PageLoadingProps {
  /** Read by screen readers; defaults to "Loading". */
  label?: string;
}

export default function PageLoading({ label = 'Loading' }: PageLoadingProps) {
  return (
    <div className="flex-1 w-full max-w-3xl mx-auto px-4 sm:px-6 pt-6" role="status" aria-busy="true" aria-live="polite">
      <span className="sr-only">{label}</span>
      <div className="animate-pulse space-y-4" aria-hidden="true">
        <div className="h-6 w-56 rounded-lg bg-surface-2" />
        <div className="h-4 w-80 max-w-full rounded-lg bg-surface-2" />
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2">
          <div className="h-24 rounded-xl bg-surface-2" />
          <div className="h-24 rounded-xl bg-surface-2" />
          <div className="h-24 rounded-xl bg-surface-2" />
        </div>
        <div className="h-16 rounded-xl bg-surface-2" />
      </div>
    </div>
  );
}
