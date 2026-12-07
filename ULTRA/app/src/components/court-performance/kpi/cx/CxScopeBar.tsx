import { useEffect } from 'react';
import { setCxScope } from '@/components/court-performance/kpi/store';
import { useStory } from '@/components/court-performance/kpi/story';
import type { CxScope } from '@/data/sclac/kpi/experience';

const OPTIONS: Array<[CxScope, string]> = [
  ['family', 'Family Law'],
  ['court', 'Court-wide'],
];

/**
 * The CX Director's Court-wide / Family Law switch (Oct 30 requirements): a
 * one-line strip under the header on every CX Director screen, set to Family
 * Law when the view opens. Every card, the Experience Index and the answers
 * read the same selection from the store.
 */
export default function CxScopeBar() {
  const { cxScope } = useStory();
  // The view opens on the Family Law pilot.
  useEffect(() => setCxScope('family'), []);
  return (
    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 border-b border-border-subtle bg-surface px-4 py-1.5 sm:px-6 lg:px-8">
      <span id="cx-scope-label" className="text-[11px] font-bold uppercase tracking-wider text-text-muted">
        Showing
      </span>
      <div role="radiogroup" aria-labelledby="cx-scope-label" className="inline-flex rounded-lg border border-border bg-surface-2 p-0.5">
        {OPTIONS.map(([id, label]) => {
          const on = cxScope === id;
          return (
            <button
              key={id}
              type="button"
              role="radio"
              aria-checked={on}
              onClick={() => setCxScope(id)}
              className={`rounded-md px-3 py-1 text-[12px] font-semibold transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-brand ${on ? 'bg-brand text-white shadow-sm' : 'text-text-muted hover:text-text'}`}
            >
              {label}
            </button>
          );
        })}
      </div>
      <span className="text-[11.5px] text-text-muted">{cxScope === 'family' ? 'The CX pilot: Family Law court users.' : 'Every court user, every courthouse.'}</span>
    </div>
  );
}
