import { ShieldCheck } from 'lucide-react';
import type { ReactNode } from 'react';

export interface BackdropFactsProps {
  /** Label/value pairs: each entry is `[label, value]`. */
  facts: string[][];
  sources: ReactNode;
}

/**
 * "Real public backdrop" — the sourced facts a demo stands on, as label/value
 * pairs, with the sources underneath. Shown on a tenant's Data Sources page.
 *
 * Props: { facts: Array<[label, value]>, sources: string }
 */
export default function BackdropFacts({ facts, sources }: BackdropFactsProps) {
  return (
    <div className="mb-6 rounded-2xl border border-border-subtle bg-surface p-5">
      <p className="mb-3 flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.12em] text-brand">
        <ShieldCheck className="h-3.5 w-3.5" />
        Real public backdrop — verified and safe to show
      </p>
      <dl className="grid grid-cols-1 gap-x-6 gap-y-2 lg:grid-cols-2">
        {facts.map(([label, value]) => (
          <div key={label} className="flex flex-col gap-0.5 border-b border-border-subtle pb-2 last:border-0">
            <dt className="text-[10px] font-semibold uppercase tracking-wide text-text-subtle">{label}</dt>
            <dd className="text-[12.5px] leading-relaxed text-text-muted">{value}</dd>
          </div>
        ))}
      </dl>
      <p className="mt-3 text-[11px] text-text-subtle">{sources}</p>
    </div>
  );
}
