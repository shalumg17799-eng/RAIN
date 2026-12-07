import type { ReactNode } from 'react';
import { ExternalLink, FileText } from 'lucide-react';
import { AUDIENCE_ICON, AUDIENCE_TONE } from './audienceStyle';
import IllustrativeDataChip from '@/components/common/IllustrativeDataChip';
import { SOURCES } from '@/data/md-comptroller/_shared/constants';
import type { SourceRef } from '@/data/md-comptroller/_shared/constants';

/**
 * Small furniture shared by the v2 stage cards.
 */

export interface CanvasProps {
  eyebrow?: ReactNode;
  title?: ReactNode;
  intro?: ReactNode;
  aside?: ReactNode;
  illustrative?: boolean;
  illustrativeNote?: string;
  children?: ReactNode;
  footer?: ReactNode;
  className?: string;
}

/**
 * The v2 card shell — a wider, calmer canvas than v1's CmCard.
 */
export function Canvas({ eyebrow, title, intro, aside, illustrative = false, illustrativeNote, children, footer, className = '' }: CanvasProps) {
  return (
    <div className={`rounded-2xl border border-border bg-surface p-4 shadow-[0_1px_3px_rgba(0,0,0,0.04)] sm:p-5 ${className}`}>
      {(eyebrow || aside || illustrative) && (
        <div className="mb-1.5 flex flex-wrap items-start justify-between gap-2">
          {eyebrow ? <p className="text-[12px] font-bold uppercase tracking-[0.09em] text-brand">{eyebrow}</p> : <span />}
          <div className="flex flex-wrap items-center gap-1.5">
            {aside}
            {illustrative && <IllustrativeDataChip size="sm" note={illustrativeNote} className="text-[11px]!" />}
          </div>
        </div>
      )}
      {title && <h3 className="text-[16px] font-semibold leading-snug text-text">{title}</h3>}
      {intro && <p className="mt-1 text-[13px] leading-relaxed text-text-muted">{intro}</p>}
      <div className={title || intro ? 'mt-3' : ''}>{children}</div>
      {footer && <div className="mt-3 border-t border-border-subtle pt-3">{footer}</div>}
    </div>
  );
}

/**
 * A source chip. Real sources with a public URL link out; real sources without
 * one (budget testimony, the follower capture) are solid but not linked; the
 * illustrative systems are dashed.
 */
export interface SourceProps {
  /** A key of SOURCES; an unknown id draws nothing. */
  id: string;
  className?: string;
}

const SOURCE_BY_ID: Record<string, SourceRef> = SOURCES;

export function Source({ id, className = '' }: SourceProps) {
  const src = SOURCE_BY_ID[id];
  if (!src) return null;
  const base = `inline-flex max-w-full items-center gap-1 rounded-full px-2 py-0.5 text-[11.5px] font-medium ${className}`;
  if (src.real && src.url) {
    return (
      <a href={src.url} target="_blank" rel="noreferrer" title={src.citation} className={`${base} border border-brand/25 bg-brand/[0.06] text-brand hover:bg-brand/[0.12]`}>
        <FileText className="h-3 w-3 flex-shrink-0" aria-hidden="true" />
        <span className="truncate">{src.label}</span>
        <ExternalLink className="h-2.5 w-2.5 flex-shrink-0 opacity-70" aria-hidden="true" />
        <span className="sr-only">(public source, opens in a new tab)</span>
      </a>
    );
  }
  if (src.real) {
    return (
      <span title={src.citation} className={`${base} border border-brand/25 bg-brand/[0.06] text-brand`}>
        <FileText className="h-3 w-3 flex-shrink-0" aria-hidden="true" />
        <span className="truncate">{src.label}</span>
      </span>
    );
  }
  return (
    <span title={`${src.citation}`} className={`${base} border border-dashed border-border bg-surface-2 text-text-muted`}>
      <FileText className="h-3 w-3 flex-shrink-0" aria-hidden="true" />
      <span className="truncate">{src.label}</span>
    </span>
  );
}

export interface AudienceTagProps {
  id: keyof typeof AUDIENCE_TONE;
  label: ReactNode;
  className?: string;
}

export function AudienceTag({ id, label, className = '' }: AudienceTagProps) {
  const Icon = AUDIENCE_ICON[id];
  const t = AUDIENCE_TONE[id];
  return (
    <span className={`inline-flex max-w-full items-center gap-1 rounded-full border px-2 py-0.5 text-[11.5px] font-semibold ${t.border} ${t.bg} ${t.text} ${className}`}>
      <Icon className="h-3 w-3 flex-shrink-0" aria-hidden="true" />
      <span className="truncate">{label}</span>
    </span>
  );
}

/** An illustrative person's name: "(illustrative)" on hover (spec §10). */
export interface PersonProps {
  name: string;
  className?: string;
}

export function Person({ name, className = '' }: PersonProps) {
  return (
    <span title={`${name} (illustrative)`} className={className}>
      {name}
    </span>
  );
}

export interface AvatarProps {
  initials: ReactNode;
  tone?: string;
  size?: string;
}

export function Avatar({ initials, tone = 'bg-brand/10 text-brand', size = 'h-7 w-7 text-[11px]' }: AvatarProps) {
  return <span className={`inline-flex flex-shrink-0 items-center justify-center rounded-full font-bold ${tone} ${size}`}>{initials}</span>;
}
