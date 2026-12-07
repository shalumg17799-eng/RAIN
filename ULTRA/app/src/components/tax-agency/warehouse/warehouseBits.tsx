import type { ReactNode } from 'react';
import { Database, ExternalLink, FileText } from 'lucide-react';
import { V3_SOURCES } from '@/data/md-comptroller/_shared/warehouse';
import type { SourceRef } from '@/data/md-comptroller/_shared/constants';

/**
 * Small furniture the v3 cards share (Rhea, Faye, and Stella's protection
 * act). The card shell itself is v2's `Canvas` (../stages/bits), and pills,
 * buttons and the dialog are v2's (../shared/ui), so all three personas look
 * like one product.
 */

/**
 * A public source chip: solid, linked when the source has a public URL.
 * `id` is a key of V3_SOURCES.
 */
export interface PublicSourceProps {
  /** A key of V3_SOURCES; an unknown id draws nothing. */
  id: string;
  className?: string;
}

const V3_SOURCE_BY_ID: Record<string, SourceRef> = V3_SOURCES;

export function PublicSource({ id, className = '' }: PublicSourceProps) {
  const src = V3_SOURCE_BY_ID[id];
  if (!src) return null;
  const base = `inline-flex max-w-full items-center gap-1 rounded-full border border-brand/25 bg-brand/[0.06] px-2 py-0.5 text-[11.5px] font-medium text-brand ${className}`;
  if ('url' in src && src.url) {
    return (
      <a href={src.url} target="_blank" rel="noreferrer" title={src.citation} className={`${base} hover:bg-brand/[0.12]`}>
        <FileText className="h-3 w-3 flex-shrink-0" aria-hidden="true" />
        <span className="truncate">{src.label}</span>
        <ExternalLink className="h-2.5 w-2.5 flex-shrink-0 opacity-70" aria-hidden="true" />
        <span className="sr-only">(public source, opens in a new tab)</span>
      </a>
    );
  }
  return (
    <span title={src.citation} className={base}>
      <FileText className="h-3 w-3 flex-shrink-0" aria-hidden="true" />
      <span className="truncate">{src.label}</span>
    </span>
  );
}

/**
 * An illustrative system chip (a mart, a feed, the load monitor): dashed, so
 * it never reads as a public citation. `asOf` adds the load time.
 */
export interface SystemChipProps {
  name: string;
  asOf?: string;
  className?: string;
}

export function SystemChip({ name, asOf, className = '' }: SystemChipProps) {
  return (
    <span
      title={asOf ? `${name} · as of ${asOf} (illustrative)` : `${name} (illustrative)`}
      className={`inline-flex max-w-full items-center gap-1 rounded-full border border-dashed border-border bg-surface-2 px-2 py-0.5 text-[11.5px] font-medium text-text-muted ${className}`}
    >
      <Database className="h-3 w-3 flex-shrink-0" aria-hidden="true" />
      <span className="truncate">{name}</span>
      {asOf && <span className="flex-shrink-0 text-text-subtle">· {asOf}</span>}
    </span>
  );
}

/** A synthetic, masked identifier (a return, an account, a device). Never a real value. */
export interface MaskedProps {
  children?: ReactNode;
  className?: string;
}

export function Masked({ children, className = '' }: MaskedProps) {
  return (
    <span title="Synthetic identifier, masked" className={`whitespace-nowrap rounded bg-surface-2 px-1 py-px font-mono text-[11.5px] text-text-muted ${className}`}>
      {children}
    </span>
  );
}

/** A small uppercase label above a group inside a card. */
export interface GroupLabelProps {
  children?: ReactNode;
  className?: string;
}

export function GroupLabel({ children, className = '' }: GroupLabelProps) {
  return <p className={`mb-1.5 text-[11px] font-bold uppercase tracking-[0.08em] text-text-subtle ${className}`}>{children}</p>;
}
