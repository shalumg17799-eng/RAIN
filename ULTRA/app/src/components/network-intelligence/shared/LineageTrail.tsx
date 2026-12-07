import { CircleAlert, FileCheck2 } from 'lucide-react';
import { Governed } from './kit';

/**
 * The trust strip (spec §13): under every KPI and answer that carries a figure
 * leadership will repeat. Sources with their last refresh, the data contract
 * version, and any open reconciliation items, in that order.
 */
export interface LineageTrailProps {
  sources: Array<{ name: string; refreshed: string }>;
  contractVersion: string;
  openItems?: string[];
  title?: string;
}

export default function LineageTrail({ sources, contractVersion, openItems = [], title = 'Lineage' }: LineageTrailProps) {
  return (
    <div className="rounded-xl border border-border-subtle bg-surface-2/60 px-3 py-2.5">
      <div className="mb-1.5 flex flex-wrap items-center justify-between gap-2">
        <p className="text-[11px] font-bold uppercase tracking-[0.08em] text-text-subtle">{title}</p>
        <Governed />
      </div>
      <ol className="flex flex-wrap items-center gap-x-1.5 gap-y-1 text-[12px] text-text">
        {sources.map((s, i) => (
          <li key={s.name} className="flex items-center gap-1.5">
            <span className="rounded-md border border-border-subtle bg-surface px-2 py-0.5">
              <span className="font-medium">{s.name}</span>
              <span className="text-text-subtle"> · {s.refreshed}</span>
            </span>
            {i < sources.length - 1 && <span aria-hidden="true" className="text-text-subtle">→</span>}
          </li>
        ))}
      </ol>
      <p className="mt-1.5 inline-flex items-center gap-1 text-[11.5px] text-text-muted">
        <FileCheck2 className="h-3 w-3" aria-hidden="true" />
        {contractVersion}
      </p>
      {openItems.length > 0 && (
        <ul className="mt-1 space-y-0.5">
          {openItems.map((item) => (
            <li key={item} className="flex items-center gap-1 text-[11.5px] text-warning-700">
              <CircleAlert className="h-3 w-3 flex-shrink-0" aria-hidden="true" />
              Open: {item}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
