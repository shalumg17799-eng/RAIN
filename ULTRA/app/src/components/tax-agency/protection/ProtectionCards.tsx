import { useState } from 'react';
import type { ReactNode } from 'react';
import type { LucideIcon } from 'lucide-react';
import { AlertTriangle, ArrowRight, BadgeCheck, CheckCircle2, Eye, Languages, Lock, ShieldCheck, Sparkles } from 'lucide-react';
import { Canvas } from '@/components/tax-agency/campaign-stages/stageBits';
import { CmModal, Pill, SecondaryButton } from '@/components/tax-agency/shared/taxAgencyUi';
import { PublicSource, SystemChip } from '@/components/tax-agency/warehouse/warehouseBits';
import { SHARED_SUMMARY } from '@/data/md-comptroller/_shared/warehouse';
import {
  PROTECTION_CHECKS,
  PROTECTION_FLAG,
  PROTECTION_PIECES,
  PROTECTION_AUDIENCES,
  draftBody,
} from '@/data/md-comptroller/_shared/protection';
import type { ProtectionPiece, ProtectionPieceId } from '@/data/md-comptroller/_shared/protection';

/** A draft's language. */
type Lang = 'en' | 'es';

/**
 * Stella's v3 act (spec §10 Act 3): the season summary Fraud Detection and BI
 * shared (S1), the taxpayer protection package built from it (S2) and the
 * preparer bulletin read inline, and the audiences side answer. The routed
 * receipt (S2a) and the public-release answer are drawn by shared blocks (md-comptroller/answers.ts). Every figure
 * is SHARED_SUMMARY's, the agency's own public May 2026 number; case details
 * never reach this persona.
 */

/** S1: the shared summary, aggregate only, matched to the public figure. */
export function SharedSummaryCard() {
  return (
    <Canvas
      eyebrow="Shared by Fraud Detection and BI"
      title={`${SHARED_SUMMARY.fraudStopped} in fraudulent refund attempts stopped`}
      intro={`${SHARED_SUMMARY.season[0].toUpperCase()}${SHARED_SUMMARY.season.slice(1)} · in the May 2026 agency release, ${SHARED_SUMMARY.taxpayerStories === 0 ? 'never yet as a taxpayer story' : `${SHARED_SUMMARY.taxpayerStories} taxpayer stories`}.`}
      aside={<Pill tone="success"><BadgeCheck className="h-3 w-3" aria-hidden="true" />{SHARED_SUMMARY.publicMatch}</Pill>}
      footer={
        <div className="flex flex-wrap items-center gap-1.5">
          <SystemChip name="Fraud mart, shared by Fraud Detection and BI" asOf="Monday, 6:30 AM" />
          <PublicSource id={SHARED_SUMMARY.source} />
        </div>
      }
    >
      <div className="grid gap-2 sm:grid-cols-3">
        <Fact icon={ShieldCheck} label="What it is" value="Aggregate season figure" />
        <Fact icon={Lock} label="What it leaves out" value="No case details, no methods" />
        <Fact icon={Sparkles} label="The story" value="Protect yourself, and how your refund is protected" />
      </div>
    </Canvas>
  );
}

interface FactProps {
  icon: LucideIcon;
  label: ReactNode;
  value: ReactNode;
}

function Fact({ icon: Icon, label, value }: FactProps) {
  return (
    <div className="flex items-start gap-2 rounded-xl border border-border-subtle bg-surface-2/60 p-2.5">
      <Icon className="mt-0.5 h-4 w-4 flex-shrink-0 text-brand" aria-hidden="true" />
      <div className="min-w-0">
        <p className="text-[11px] font-bold uppercase tracking-wider text-text-subtle">{label}</p>
        <p className="text-[13px] font-medium leading-snug text-text">{value}</p>
      </div>
    </div>
  );
}

/** The per-tile check summary (spec §10 S2). */
function Checks() {
  return (
    <span title={PROTECTION_CHECKS.join(' · ')} className="inline-flex items-center gap-1 rounded-full border border-success/30 bg-success/[0.08] px-2 py-0.5 text-[11.5px] font-semibold text-success">
      <CheckCircle2 className="h-3 w-3 flex-shrink-0" aria-hidden="true" />
      {PROTECTION_CHECKS.join(' · ')}
    </span>
  );
}

/** Before → after, with the reason. The rewrite is already in the bulletin. */
function FlagDiff() {
  return (
    <div className="grid gap-2">
      <div>
        <p className="mb-0.5 text-[11px] font-bold uppercase tracking-wider text-critical">Caught by the check</p>
        <p className="rounded-md border border-critical/20 bg-critical/[0.05] px-2.5 py-1.5 text-[12.5px] leading-snug text-text-muted line-through decoration-critical/60">{PROTECTION_FLAG.before}</p>
      </div>
      <div>
        <p className="mb-0.5 flex items-center gap-1 text-[11px] font-bold uppercase tracking-wider text-success">
          <Sparkles className="h-3 w-3" aria-hidden="true" />
          Now in the bulletin
        </p>
        <p className="rounded-md border border-success/30 bg-success/[0.08] px-2.5 py-1.5 text-[12.5px] font-medium leading-snug text-text">{PROTECTION_FLAG.after}</p>
      </div>
    </div>
  );
}

/** A draft, read in-app: headline, body, call to action. English or Spanish. */
interface DraftViewProps {
  piece: ProtectionPiece;
  lang: Lang;
}

function DraftView({ piece, lang }: DraftViewProps) {
  const d = piece[lang];
  return (
    <article lang={lang} className="rounded-xl border border-border bg-surface p-4">
      <h4 className="text-[15px] font-semibold leading-snug text-text">{d.headline}</h4>
      <div className="mt-2 space-y-2">
        {draftBody(piece, lang).map((p) => (
          <p
            key={p}
            className={`text-[13px] leading-relaxed ${lang === 'en' && p === PROTECTION_FLAG.after ? 'rounded-md bg-success/[0.08] px-1.5 py-1 text-text ring-1 ring-success/25' : 'text-text-muted'}`}
          >
            {p}
          </p>
        ))}
      </div>
      <p className="mt-3 text-[13px] font-semibold text-brand">{d.cta}</p>
    </article>
  );
}

interface LangToggleProps {
  lang: Lang;
  setLang: (lang: Lang) => void;
}

function LangToggle({ lang, setLang }: LangToggleProps) {
  return (
    <div role="group" aria-label="Language" className="inline-flex rounded-lg border border-border bg-surface-2 p-0.5">
      {(
        [
          ['en', 'English'],
          ['es', 'Español'],
        ] as const
      ).map(([id, label]) => (
        <button
          key={id}
          type="button"
          aria-pressed={lang === id}
          onClick={() => setLang(id)}
          className={`rounded-md px-2.5 py-1 text-[12px] font-semibold ${lang === id ? 'bg-surface text-brand shadow-sm' : 'text-text-muted hover:text-text'}`}
        >
          {label}
        </button>
      ))}
    </div>
  );
}

/** The preview dialog for one piece, with its flag when it has one. */
interface PiecePreviewProps {
  piece: ProtectionPiece;
  onClose: () => void;
}

function PiecePreview({ piece, onClose }: PiecePreviewProps) {
  const [lang, setLang] = useState<Lang>('en');
  const flagged = piece.id === PROTECTION_FLAG.piece;
  return (
    <CmModal
      eyebrow={`Piece ${piece.num} · ${piece.audience} · Illustrative draft`}
      title={piece.title}
      onClose={onClose}
      wide
      actions={<SecondaryButton onClick={onClose}>Close preview</SecondaryButton>}
    >
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <span className="text-[12.5px] text-text-muted">{piece.channel}</span>
        <LangToggle lang={lang} setLang={setLang} />
      </div>
      <div className={flagged ? 'grid gap-3 lg:grid-cols-[minmax(0,1fr)_300px]' : ''}>
        <DraftView piece={piece} lang={lang} />
        {flagged && (
          <div className="rounded-xl border border-warning/40 bg-warning/[0.05] p-3">
            <p className="mb-2 flex items-center gap-1.5 text-[12.5px] font-bold text-warning">
              <AlertTriangle className="h-3.5 w-3.5" aria-hidden="true" />
              Rewritten: {PROTECTION_FLAG.rule}
            </p>
            <p className="mb-2 text-[12.5px] leading-snug text-text">
              <span className="font-semibold">Why this rewrite:</span> {PROTECTION_FLAG.why}
            </p>
            <FlagDiff />
          </div>
        )}
      </div>
      <div className="mt-3">
        <Checks />
      </div>
    </CmModal>
  );
}

/**
 * S2: four pieces, English and Spanish, each with its checks; the bulletin's
 * flag shown inline with its reason and the rewrite already applied.
 */
export function ProtectionPackage() {
  const [open, setOpen] = useState<ProtectionPieceId | null>(null);
  const piece = PROTECTION_PIECES.find((p) => p.id === open);
  return (
    <Canvas
      eyebrow="Taxpayer protection package"
      title="4 pieces, English and Spanish, built from the shared summary"
      illustrative
      illustrativeNote="Drafts written for the prototype; nothing is published."
    >
      <section aria-label="Rewritten by the check" className="mb-3 overflow-hidden rounded-xl border border-warning/45 bg-warning/[0.05]">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-warning/25 bg-warning/[0.08] px-3 py-2">
          <p className="flex items-center gap-1.5 text-[13px] font-bold text-text">
            <AlertTriangle className="h-4 w-4 text-warning" aria-hidden="true" />
            Tax preparer bulletin: 1 sentence rewritten
          </p>
          <span className="text-[12px] font-semibold text-text-muted">Rule: {PROTECTION_FLAG.rule}</span>
        </div>
        <div className="grid gap-3 p-3 lg:grid-cols-[240px_minmax(0,1fr)]">
          <p className="text-[12.5px] leading-snug text-text">
            <span className="font-semibold">Why this rewrite:</span> {PROTECTION_FLAG.why}
          </p>
          <FlagDiff />
        </div>
      </section>

      <div className="grid gap-2.5 md:grid-cols-2">
        {PROTECTION_PIECES.map((p) => (
          <button
            key={p.id}
            type="button"
            onClick={() => setOpen(p.id)}
            className="group flex min-w-0 flex-col gap-1.5 rounded-xl border border-border bg-surface p-3 text-left transition-all hover:border-brand/40 hover:shadow-md focus-visible:outline focus-visible:outline-2 focus-visible:outline-brand"
          >
            <span className="flex items-start justify-between gap-2">
              <span className="text-[14px] font-semibold leading-snug text-text">
                <span className="mr-1.5 rounded bg-text/80 px-1 py-px text-[11px] font-bold text-surface">{p.num}</span>
                {p.title}
              </span>
              <span className="inline-flex flex-shrink-0 items-center gap-1 text-[11.5px] font-semibold text-text-muted">
                <Languages className="h-3 w-3" aria-hidden="true" />
                EN · ES
              </span>
            </span>
            <span className="text-[12.5px] leading-snug text-text-muted">
              {p.audience} · {p.channel}
            </span>
            <span className="line-clamp-2 text-[12.5px] italic leading-snug text-text-subtle">“{p.en.headline}”</span>
            <span className="mt-1 flex flex-wrap items-center gap-2">
              <span aria-hidden="true" className="inline-flex items-center gap-1.5 rounded-lg bg-brand px-2.5 py-1 text-[12.5px] font-semibold text-white shadow-sm group-hover:bg-brand/90">
                <Eye className="h-3.5 w-3.5" />
                Preview
              </span>
              <Checks />
              {p.id === PROTECTION_FLAG.piece && <Pill tone="warning">Rewrite applied</Pill>}
            </span>
          </button>
        ))}
      </div>
      {piece && <PiecePreview piece={piece} onClose={() => setOpen(null)} />}
    </Canvas>
  );
}

/** The preparer bulletin, read inline (side question "Preview the preparer bulletin"). */
export function BulletinPreview() {
  const [lang, setLang] = useState<Lang>('en');
  // The flagged piece is always one of PROTECTION_PIECES (the bulletin).
  const bulletin = PROTECTION_PIECES.find((p) => p.id === PROTECTION_FLAG.piece)!;
  return (
    <Canvas eyebrow="Tax preparer bulletin · Illustrative draft" aside={<LangToggle lang={lang} setLang={setLang} />}>
      <DraftView piece={bulletin} lang={lang} />
      <div className="mt-3 flex flex-wrap items-center gap-2">
        <Checks />
        <Pill tone="warning">1 sentence rewritten: {PROTECTION_FLAG.rule}</Pill>
      </div>
    </Canvas>
  );
}

/** Side question "Who needs to hear this?": four audiences, one reason each. */
export function ProtectionAudiences() {
  return (
    <Canvas eyebrow="Who needs to hear this">
      <ul className="grid gap-2 sm:grid-cols-2">
        {PROTECTION_AUDIENCES.map((a) => (
          <li key={a.id} className="flex items-start gap-2 rounded-xl border border-border-subtle p-2.5">
            <ArrowRight className="mt-0.5 h-3.5 w-3.5 flex-shrink-0 text-brand" aria-hidden="true" />
            <span className="min-w-0">
              <span className="block text-[13px] font-semibold text-text">{a.label}</span>
              <span className="block text-[12.5px] leading-snug text-text-muted">{a.why}</span>
            </span>
          </li>
        ))}
      </ul>
    </Canvas>
  );
}
