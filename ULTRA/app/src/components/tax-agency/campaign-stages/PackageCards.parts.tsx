/** Components split out of PackageCards.jsx to keep it under 400 lines; behaviour unchanged. */
import { CheckCircle2, AlertTriangle, ExternalLink, FileText, RotateCw, Sparkles, Eye } from 'lucide-react';
import { PIECE_CHECKS, ONEPAGER_FLAG, MAILER_PREVIEW, assetUrl } from '@/data/md-comptroller/_shared/story';
import type { AssetId, Audience, Piece } from '@/data/md-comptroller/_shared/story';
import { PrimaryButton, SecondaryButton } from '@/components/tax-agency/shared/taxAgencyUi';
import { useState } from 'react';
import { AUDIENCE_TONE, AUDIENCE_ICON } from './audienceStyle';
import { AudienceTag } from './stageBits';
import { acceptRewrite } from './PackageCards.lib';

export interface CheckBadgeProps {
  flagged?: boolean;
  fixed?: boolean;
}

export function CheckBadge({ flagged, fixed = false }: CheckBadgeProps) {
  if (flagged) {
    return (
      <span className="inline-flex items-center gap-1 rounded-full border border-warning/40 bg-warning/[0.12] px-2 py-0.5 text-[11.5px] font-bold text-warning">
        <AlertTriangle className="h-3 w-3" aria-hidden="true" />
        Needs a rewrite
      </span>
    );
  }
  return (
    <span title={PIECE_CHECKS.join(' · ')} className="inline-flex items-center gap-1 rounded-full border border-success/30 bg-success/[0.08] px-2 py-0.5 text-[11.5px] font-semibold text-success">
      <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
      {fixed ? 'Rewrite applied · all checks pass' : 'All checks pass'}
    </span>
  );
}

/** Before → after, the one shape every rewrite is shown in. */
export interface RewriteDiffProps {
  compact?: boolean;
}

export function RewriteDiff({ compact = false }: RewriteDiffProps) {
  const text = compact ? 'text-[12.5px]' : 'text-[13px]';
  return (
    <div className="grid gap-2">
      <div>
        <p className="mb-0.5 flex items-center gap-1 text-[11px] font-bold uppercase tracking-wider text-critical">
          <span className="inline-block h-1.5 w-1.5 rounded-full bg-critical" aria-hidden="true" />
          Flagged: opening sentence now
        </p>
        <p className={`rounded-md border border-critical/20 bg-critical/[0.05] px-2.5 py-1.5 leading-snug text-text-muted line-through decoration-critical/60 ${text}`}>{ONEPAGER_FLAG.before}</p>
      </div>
      <div>
        <p className="mb-0.5 flex items-center gap-1 text-[11px] font-bold uppercase tracking-wider text-success">
          <Sparkles className="h-3 w-3" aria-hidden="true" />
          Suggested rewrite
        </p>
        <p className={`rounded-md border border-success/30 bg-success/[0.08] px-2.5 py-1.5 font-medium leading-snug text-text ${text}`}>{ONEPAGER_FLAG.after}</p>
      </div>
    </div>
  );
}

/**
 * The top of the package: passed and needs-attention, side by side, and the
 * one flagged item with its rewrite and the way to accept it, in one place.
 */
export interface ReviewBannerProps {
  rewriteAccepted?: boolean;
  onReview: () => void;
}

export function ReviewBanner({ rewriteAccepted, onReview }: ReviewBannerProps) {
  if (rewriteAccepted) {
    return (
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 rounded-xl border border-success/35 bg-success/[0.07] px-3 py-2.5">
        <CheckCircle2 className="h-4 w-4 flex-shrink-0 text-success" aria-hidden="true" />
        <p className="text-[13px] text-text">
          <span className="font-semibold">Rewrite applied to the legislator one-pager.</span> All 7 pieces pass every check and are ready for review.
        </p>
      </div>
    );
  }
  return (
    <section aria-label="Needs your attention" className="overflow-hidden rounded-xl border-2 border-warning/50 bg-warning/[0.05]">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-warning/25 bg-warning/[0.08] px-3 py-2">
        <p className="flex items-center gap-1.5 text-[13px] font-bold text-warning">
          <AlertTriangle className="h-4 w-4" aria-hidden="true" />
          Needs your attention: 1 piece needs a rewrite
        </p>
        <span className="flex flex-wrap items-center gap-1.5 text-[12px] font-semibold">
          <span className="inline-flex items-center gap-1 rounded-full border border-success/30 bg-surface px-2 py-0.5 text-success">
            <CheckCircle2 className="h-3 w-3" aria-hidden="true" />6 passed
          </span>
          <span className="inline-flex items-center gap-1 rounded-full border border-warning/40 bg-surface px-2 py-0.5 text-warning">
            <AlertTriangle className="h-3 w-3" aria-hidden="true" />1 needs a rewrite
          </span>
        </span>
      </div>
      <div className="grid gap-3 p-3 lg:grid-cols-[220px_minmax(0,1fr)]">
        <div className="text-[12.5px] leading-snug">
          <p className="text-[11px] font-bold uppercase tracking-wider text-text-subtle">Piece</p>
          <p className="mt-0.5 flex items-center gap-1.5 text-[14px] font-semibold text-text">
            <span className="rounded bg-black/70 px-1 py-px text-[10.5px] font-bold text-white">7</span>
            Legislator one-pager
          </p>
          <p className="mt-2 text-[11px] font-bold uppercase tracking-wider text-text-subtle">Rule</p>
          <p className="mt-0.5 font-medium text-text">{ONEPAGER_FLAG.rule}</p>
          <p className="mt-0.5 text-text-muted">Lead with what people can now do, not with the office.</p>
        </div>
        <div>
          <RewriteDiff compact />
          <div className="mt-3 flex flex-wrap items-center gap-2">
            <PrimaryButton onClick={acceptRewrite}>
              <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
              Use this rewrite
            </PrimaryButton>
            <SecondaryButton onClick={onReview}>
              <Eye className="h-3.5 w-3.5" aria-hidden="true" />
              See it in the document
            </SecondaryButton>
            <span className="text-[12px] text-text-subtle">Every fact stays. The checks run again on accept.</span>
          </div>
        </div>
      </div>
    </section>
  );
}

export interface ThumbProps {
  piece: Piece;
}

export function Thumb({ piece }: ThumbProps) {
  const [failed, setFailed] = useState(false);
  const Icon = AUDIENCE_ICON[piece.audience];
  return (
    <div className="relative aspect-[4/3] w-[84px] flex-shrink-0 overflow-hidden rounded-md border border-border-subtle bg-surface-2">
      {!failed ? (
        <img src={assetUrl(piece.thumb)} alt="" loading="lazy" onError={() => setFailed(true)} className="h-full w-full object-cover object-top" />
      ) : (
        <div className="flex h-full w-full items-center justify-center text-text-subtle">
          <Icon className="h-5 w-5" aria-hidden="true" />
        </div>
      )}
      <span className="absolute left-1 top-1 rounded bg-black/65 px-1 py-px text-[10.5px] font-bold text-white">{piece.num}</span>
    </div>
  );
}

/**
 * One piece: a small thumbnail beside its details, and a labeled Preview
 * button so the way in is obvious. The whole tile opens the preview too.
 */
/** A tile that stands for part of a piece (a segment of the email, one social post). */
export interface PiecePart {
  label: string;
}

/** One tile in an audience section: a piece, or a part of one. */
export interface PackageItem {
  piece: Piece;
  part?: PiecePart;
}

export interface AssetTileProps {
  piece: Piece;
  flagged?: boolean;
  fixed?: boolean;
  onOpen: (id: AssetId) => void;
  part?: PiecePart;
}

export function AssetTile({ piece, flagged, fixed, onOpen, part }: AssetTileProps) {
  const title = part ? part.label : piece.title;
  const channel = part ? (part.label === 'LinkedIn post' ? 'LinkedIn' : 'Email list, business segment') : piece.channel;
  return (
    <button
      type="button"
      onClick={() => onOpen(piece.id)}
      aria-label={`Preview ${title}${flagged ? ', needs a rewrite' : ''}`}
      className={`group relative flex w-full min-w-0 items-start gap-3 rounded-xl p-2.5 text-left transition-all hover:shadow-md focus-visible:outline focus-visible:outline-2 focus-visible:outline-brand ${
        flagged ? 'border-2 border-warning/60 bg-warning/[0.06] pt-8 hover:border-warning' : 'border border-border bg-surface hover:border-brand/40'
      }`}
    >
      {flagged && (
        <span className="absolute inset-x-0 top-0 flex items-center gap-1 rounded-t-[10px] bg-warning/[0.16] px-2.5 py-1 text-[11.5px] font-bold text-warning">
          <AlertTriangle className="h-3 w-3" aria-hidden="true" />
          Needs a rewrite · opening sentence
        </span>
      )}
      <Thumb piece={piece} />
      <span className="flex min-w-0 flex-1 flex-col gap-1">
        <span className="text-[14px] font-semibold leading-snug text-text">{title}</span>
        <span className="text-[12.5px] leading-snug text-text-muted">
          {channel} · {piece.languages}
        </span>
        {part ? (
          <span className="text-[12px] leading-snug text-text-subtle">Part of piece {piece.num}, {piece.short.toLowerCase()}</span>
        ) : (
          piece.alsoReaches && <span className="text-[12px] leading-snug text-text-subtle">Also reaches: {piece.alsoReaches}</span>
        )}
        <span className="mt-1 flex flex-wrap items-center gap-2">
          <span
            aria-hidden="true"
            className="inline-flex items-center gap-1.5 rounded-lg bg-brand px-2.5 py-1 text-[12.5px] font-semibold text-white shadow-sm transition-colors group-hover:bg-brand/90"
          >
            <Eye className="h-3.5 w-3.5" />
            {flagged ? 'Review the rewrite' : 'Preview'}
          </span>
          <CheckBadge flagged={flagged} fixed={fixed} />
        </span>
      </span>
    </button>
  );
}

export interface AudienceSectionProps {
  audience: Audience;
  items: PackageItem[];
  rewriteAccepted?: boolean;
  onOpen: (id: AssetId) => void;
  cols?: string;
  className?: string;
}

export function AudienceSection({ audience, items, rewriteAccepted, onOpen, cols = '', className = '' }: AudienceSectionProps) {
  const t = AUDIENCE_TONE[audience.id];
  const own = items.filter((i) => !i.part).length;
  return (
    <div className={`min-w-0 rounded-xl border p-2.5 ${t.border} ${className}`}>
      <div className="mb-2 flex flex-wrap items-center gap-x-2 gap-y-1">
        <AudienceTag id={audience.id} label={audience.label} />
        <span className="text-[12px] text-text-subtle">
          {own ? `${own} ${own === 1 ? 'piece' : 'pieces'}` : 'Reached through 2 of the pieces'} · {audience.timing}
        </span>
      </div>
      <div className={`grid grid-cols-1 gap-2 ${cols}`}>
        {items.map(({ piece, part }) => (
          <AssetTile
            key={piece.id + (part?.label || '')}
            piece={piece}
            part={part}
            flagged={piece.id === 'onepager' && !rewriteAccepted}
            fixed={piece.id === 'onepager' && rewriteAccepted}
            onOpen={onOpen}
          />
        ))}
      </div>
    </div>
  );
}

export interface FileLinksProps {
  piece: Piece;
}

export function FileLinks({ piece }: FileLinksProps) {
  return (
    <div className="flex flex-wrap gap-1.5">
      {piece.files.map((f) => (
        <a
          key={f.file}
          href={assetUrl(f.file)}
          target="_blank"
          rel="noreferrer"
          className="inline-flex items-center gap-1 rounded-lg border border-border bg-surface px-2 py-1 text-[12px] font-medium text-brand hover:bg-brand/[0.05]"
        >
          <FileText className="h-3 w-3" aria-hidden="true" />
          {f.label}
          <ExternalLink className="h-2.5 w-2.5 opacity-70" aria-hidden="true" />
        </a>
      ))}
    </div>
  );
}

export interface FrameProps {
  src: string;
  title: string;
  tall?: boolean;
  className?: string;
}

export function Frame({ src, title, tall = false, className = '' }: FrameProps) {
  return (
    <iframe
      src={src}
      title={title}
      className={`w-full rounded-lg border border-border bg-white ${tall ? 'h-[68vh]' : 'h-[58vh]'} ${className}`}
    />
  );
}

export function MailerPreview() {
  const [side, setSide] = useState<'front' | 'back'>('front');
  return (
    <div>
      <div className="mb-2 flex items-center gap-2">
        <SecondaryButton onClick={() => setSide(side === 'front' ? 'back' : 'front')}>
          <RotateCw className="h-3.5 w-3.5" aria-hidden="true" />
          Flip to {side === 'front' ? 'back' : 'front'}
        </SecondaryButton>
        <span className="text-[12px] text-text-subtle">6 × 11 in · 0.125 in bleed · showing the {side}</span>
      </div>
      <div className="flex justify-center rounded-lg bg-surface-2 p-3 [perspective:1400px]">
        <div
          className="relative w-full max-w-[880px] transition-transform duration-700"
          style={{ transformStyle: 'preserve-3d', transform: side === 'back' ? 'rotateY(180deg)' : 'none', aspectRatio: '11 / 6' }}
        >
          <img
            src={assetUrl(MAILER_PREVIEW.front)}
            alt="Postal mailer, front: Your Maryland taxes are going online"
            className="absolute inset-0 h-full w-full rounded-md object-cover shadow-lg [backface-visibility:hidden]"
          />
          <img
            src={assetUrl(MAILER_PREVIEW.back)}
            alt="Postal mailer, back: Get started in 3 steps, with a QR code"
            className="absolute inset-0 h-full w-full rounded-md object-cover shadow-lg [backface-visibility:hidden] [transform:rotateY(180deg)]"
          />
        </div>
      </div>
    </div>
  );
}
