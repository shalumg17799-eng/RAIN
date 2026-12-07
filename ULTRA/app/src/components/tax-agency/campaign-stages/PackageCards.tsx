import { useState } from 'react';
import { CheckCircle2, AlertTriangle, Sparkles, ArrowRight } from 'lucide-react';
import type { ReactNode } from 'react';
import { AUDIENCES, PIECES, PIECE_CHECKS, PACKAGE_BADGE, ONEPAGER_FLAG, ONEPAGER_DRAFT_FILE, EMAIL_SEGMENTS, FIGURE, SPANISH_FILE, assetUrl } from '@/data/md-comptroller/_shared/story';
import type { AssetId, Piece } from '@/data/md-comptroller/_shared/story';
import { useDemoState } from '@/components/tax-agency/shared/demoState';
import { CmModal, PrimaryButton, SecondaryButton, Pill } from '@/components/tax-agency/shared/taxAgencyUi';
import { Canvas, AudienceTag } from './stageBits';
import { ReviewBanner, AudienceSection, Frame, MailerPreview, FileLinks, RewriteDiff } from './PackageCards.parts';
import type { PackageItem } from './PackageCards.parts';
import { fitWidth, closeThenAccept, acceptRewrite } from './PackageCards.lib';
export { CheckBadge } from './PackageCards.parts';

/** A preview's language: English, Spanish, or the Chinese toggle. */
type Lang = 'en' | 'es' | 'zh';

/** Turn 4 — seven pieces, grouped by the audience each is for. */
export function PackageByAudience() {
  const { rewriteAccepted } = useDemoState();
  const [open, setOpen] = useState<AssetId | null>(null);
  // Four audience sections (spec §8 Turn 4). Business owners have no piece of
  // their own: they are reached by the business segment of the citizen email
  // and the LinkedIn post, both parts of the seven, so their tiles say so.
  const byId = Object.fromEntries(PIECES.map((p) => [p.id, p]));
  const sections: Record<'families' | 'preparers' | 'business' | 'legislators', PackageItem[]> = {
    families: PIECES.filter((p) => p.audience === 'families').map((p) => ({ piece: p })),
    preparers: [{ piece: byId.bulletin }],
    business: [
      { piece: byId.email, part: { label: 'Business email segment' } },
      { piece: byId.social, part: { label: 'LinkedIn post' } },
    ],
    legislators: [{ piece: byId.onepager }],
  };
  const audienceById = Object.fromEntries(AUDIENCES.map((a) => [a.id, a]));
  const passing = rewriteAccepted ? 7 : 6;
  return (
    <Canvas
      eyebrow="Create · Package by audience"
      title="One story, built for each audience"
      intro="Select Preview on any piece to open the real file. Every piece is checked for sources, taxpayer-first language, plain language, and accessibility."
      aside={
        <span className="inline-flex items-center gap-1 rounded-full bg-[#14284B] px-2.5 py-1 text-[11.5px] font-semibold text-white">
          <Sparkles className="h-3 w-3" aria-hidden="true" />
          {PACKAGE_BADGE}
        </span>
      }
      footer={
        <p className="flex flex-wrap items-center gap-2 text-[12.5px] text-text-muted">
          {rewriteAccepted ? (
            <span className="inline-flex items-center gap-1 font-semibold text-success">
              <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
              All 7 pieces pass every check.
            </span>
          ) : (
            <span>
              <span className="font-semibold text-text">{passing} of 7 pass.</span> 1 needs your eye: the legislator one-pager.
            </span>
          )}
          <span className="text-text-subtle">All files carry an “Illustrative draft” mark.</span>
        </p>
      }
    >
      <div className="space-y-2.5">
        <ReviewBanner rewriteAccepted={rewriteAccepted} onReview={() => setOpen('onepager')} />
        <AudienceSection audience={audienceById.families} items={sections.families} rewriteAccepted={rewriteAccepted} onOpen={setOpen} cols="md:grid-cols-2 xl:grid-cols-3" />
        <div className="grid gap-2.5 lg:grid-cols-3">
          <AudienceSection audience={audienceById.preparers} items={sections.preparers} rewriteAccepted={rewriteAccepted} onOpen={setOpen} />
          <AudienceSection audience={audienceById.business} items={sections.business} rewriteAccepted={rewriteAccepted} onOpen={setOpen} />
          <AudienceSection audience={audienceById.legislators} items={sections.legislators} rewriteAccepted={rewriteAccepted} onOpen={setOpen} />
        </div>
      </div>
      {open && <AssetPreview id={open} onClose={() => setOpen(null)} />}
    </Canvas>
  );
}

interface EmailPreviewProps {
  lang?: Lang;
}

function EmailPreview({ lang = 'en' }: EmailPreviewProps) {
  const [seg, setSeg] = useState<(typeof EMAIL_SEGMENTS)[number]['id']>(EMAIL_SEGMENTS[0].id);
  // `seg` only ever holds an id from EMAIL_SEGMENTS, so the lookup always finds one.
  const s = EMAIL_SEGMENTS.find((e) => e.id === seg)!;
  const file = lang === 'es' ? s.file.replace('_EN.', '_ES.') : s.file;
  return (
    <div>
      <div role="group" aria-label="Email segment" className="mb-2 inline-flex rounded-lg border border-border bg-surface-2 p-0.5">
        {EMAIL_SEGMENTS.map((e) => (
          <button
            key={e.id}
            type="button"
            aria-pressed={seg === e.id}
            onClick={() => setSeg(e.id)}
            className={`rounded-md px-3 py-1 text-[12.5px] font-semibold ${seg === e.id ? 'bg-surface text-brand shadow-sm' : 'text-text-muted hover:text-text'}`}
          >
            {e.label}
          </button>
        ))}
      </div>
      <div className="mb-2 grid gap-1 rounded-lg border border-border bg-surface-2/60 p-2.5 text-[12.5px]">
        <p>
          <span className="font-semibold text-text">Subject A:</span> {s.subjects[0]}
        </p>
        <p>
          <span className="font-semibold text-text">Subject B:</span> {s.subjects[1]}
        </p>
        <p className="text-text-muted">
          <span className="font-semibold text-text">Preheader:</span> {s.preheader}
        </p>
      </div>
      <Frame key={file} src={assetUrl(file)} title={`Citizen email, ${s.label}`} />
    </div>
  );
}

interface StepProps {
  n: number;
  title: ReactNode;
  tone?: 'warning' | 'success' | 'brand' | 'neutral';
  children?: ReactNode;
}

function Step({ n, title, tone = 'neutral', children }: StepProps) {
  const dot = { warning: 'bg-warning text-white', success: 'bg-success text-white', brand: 'bg-brand text-white', neutral: 'bg-surface-2 text-text' }[tone];
  return (
    <li className="flex gap-2.5">
      <span className={`mt-0.5 flex h-5 w-5 flex-shrink-0 items-center justify-center rounded-full text-[11px] font-bold ${dot}`} aria-hidden="true">
        {n}
      </span>
      <div className="min-w-0 flex-1">
        <p className="text-[12.5px] font-bold text-text">{title}</p>
        <div className="mt-1">{children}</div>
      </div>
    </li>
  );
}

interface OnePagerPreviewProps {
  onClose: () => void;
}

function OnePagerPreview({ onClose }: OnePagerPreviewProps) {
  const { rewriteAccepted } = useDemoState();
  if (rewriteAccepted) {
    return (
      <div className="grid gap-4 lg:grid-cols-[340px_minmax(0,1fr)]">
        <div className="space-y-2.5">
          <div className="rounded-xl border border-success/35 bg-success/[0.07] p-3">
            <p className="flex items-center gap-1.5 text-[13px] font-bold text-success">
              <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
              Rewrite applied
            </p>
            <p className="mt-1 text-[12.5px] text-text-muted">This is the approved file. All four checks pass.</p>
            <p className="mt-2 text-[11px] font-bold uppercase tracking-wider text-success">Opening sentence now</p>
            <p className="mt-0.5 rounded-md border border-success/30 bg-surface px-2.5 py-1.5 text-[13px] font-medium leading-snug text-text">{ONEPAGER_FLAG.after}</p>
          </div>
        </div>
        <Frame src={fitWidth('07_legislator-onepager_EN.pdf')} title="Legislator one-pager" className="!h-[74vh]" />
      </div>
    );
  }
  return (
    <div className="grid gap-4 lg:grid-cols-[340px_minmax(0,1fr)]">
      <div className="space-y-2.5 lg:max-h-[74vh] lg:overflow-y-auto lg:pr-1">
        <div className="rounded-xl border-2 border-warning/50 bg-warning/[0.05]">
          <p className="flex items-center gap-1.5 rounded-t-[10px] border-b border-warning/25 bg-warning/[0.1] px-3 py-2 text-[13px] font-bold text-warning">
            <AlertTriangle className="h-4 w-4" aria-hidden="true" />
            Needs a rewrite · {ONEPAGER_FLAG.rule}
          </p>
          <ol className="space-y-3 p-3">
            <Step n={1} title="What's flagged" tone="warning">
              <p className="mb-1 text-[12px] text-text-muted">The opening sentence, marked in the document.</p>
              <p className="rounded-md border border-critical/20 bg-critical/[0.05] px-2.5 py-1.5 text-[13px] leading-snug text-text-muted line-through decoration-critical/60">{ONEPAGER_FLAG.before}</p>
            </Step>
            <Step n={2} title="Suggested rewrite" tone="success">
              <p className="rounded-md border border-success/30 bg-success/[0.08] px-2.5 py-1.5 text-[13px] font-medium leading-snug text-text">{ONEPAGER_FLAG.after}</p>
              <details className="mt-1.5 text-[12px]">
                <summary className="cursor-pointer font-semibold text-text-muted hover:text-text">Why this rewrite</summary>
                <p className="mt-1 leading-relaxed text-text-muted">{ONEPAGER_FLAG.why}</p>
              </details>
            </Step>
            <Step n={3} title="Accept it" tone="brand">
              <PrimaryButton className="w-full" onClick={() => closeThenAccept(onClose)}>
                <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                Use this rewrite
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </PrimaryButton>
              <p className="mt-1.5 text-[11.5px] leading-snug text-text-subtle">Every fact stays. The checks run again, and the piece joins the other 6 for review.</p>
            </Step>
          </ol>
        </div>
        <div className="rounded-xl border border-border p-3 text-[12.5px]">
          <p className="font-semibold text-text">By the numbers, from the record</p>
          <p className="mt-1 flex flex-wrap items-center gap-1.5 text-text-muted">
            <span className="font-bold text-text">{FIGURE.currentLabel}</span> business accounts
            <Pill tone="success">From record</Pill>
            <span className="text-[11.5px] text-text-subtle">Illustrative · {FIGURE.sourceLabel}</span>
          </p>
        </div>
      </div>
      <Frame src={fitWidth(ONEPAGER_DRAFT_FILE)} title="Legislator one-pager, draft with the flag" className="!h-[74vh]" />
    </div>
  );
}

interface PreviewBodyProps {
  piece: Piece;
  onClose: () => void;
  lang: Lang;
}

function PreviewBody({ piece, onClose, lang }: PreviewBodyProps) {
  if (lang === 'zh') {
    return (
      <div className="rounded-xl border border-dashed border-border bg-surface-2/60 p-8 text-center">
        <p className="text-[15px] font-semibold text-text">中文 · Chinese version</p>
        <p className="mx-auto mt-1 max-w-md text-[13px] text-text-muted">
          Available on request. The office already publishes filing guides in Chinese; this draft package is produced in English and Spanish.
        </p>
      </div>
    );
  }
  if (lang === 'es' && piece.id !== 'email' && piece.id !== 'video') {
    const es = SPANISH_FILE[piece.id];
    if (es && !es.endsWith('.docx')) return <Frame src={fitWidth(es)} title={`${piece.title}, Spanish`} tall />;
    if (es) {
      return (
        <div className="rounded-xl border border-border bg-surface-2/60 p-6 text-center text-[13px] text-text-muted">
          The Spanish post copy and alt text are in the copy file.
          <a href={assetUrl(es)} className="mt-2 block font-semibold text-brand hover:underline">
            Open 03_social_copy_EN-ES.docx
          </a>
        </div>
      );
    }
  }
  switch (piece.id) {
    case 'mailer':
      return <MailerPreview />;
    case 'email':
      return <EmailPreview lang={lang} />;
    case 'onepager':
      return <OnePagerPreview onClose={onClose} />;
    case 'video':
      return (
        <video key={lang} controls className="max-h-[62vh] w-full rounded-lg bg-black" src={assetUrl(piece.files[0].file)}>
          <track kind="captions" srcLang={lang} label={lang === 'es' ? 'Español' : 'English'} src={assetUrl(lang === 'es' ? '02_video_60s_ES.vtt' : '02_video_60s_EN.vtt')} default />
        </video>
      );
    case 'social':
      return (
        <div className="grid max-h-[62vh] grid-cols-2 gap-2 overflow-y-auto rounded-lg bg-surface-2 p-2 md:grid-cols-3">
          {piece.files
            .filter((f) => f.file.endsWith('.png'))
            .map((f) => (
              <figure key={f.file} className="rounded-md bg-surface p-1.5">
                <img src={assetUrl(f.file)} alt={`${f.label} post`} className="w-full rounded" loading="lazy" />
                <figcaption className="mt-1 text-[11.5px] text-text-muted">{f.label}</figcaption>
              </figure>
            ))}
        </div>
      );
    default:
      return <Frame src={fitWidth(piece.files[0].file)} title={piece.title} tall />;
  }
}

/** EN / ES / 中文. Chinese is a toggle only (spec §16). */
interface LangToggleProps {
  piece: Piece;
  value: Lang;
  onChange: (lang: Lang) => void;
}

function LangToggle({ piece, value, onChange }: LangToggleProps) {
  const options: { id: Lang; label: string }[] = [{ id: 'en', label: 'EN' }, ...(SPANISH_FILE[piece.id] ? [{ id: 'es' as const, label: 'ES' }] : []), { id: 'zh', label: '中文' }];
  return (
    <div role="group" aria-label="Language" className="inline-flex rounded-lg border border-border bg-surface-2 p-0.5">
      {options.map((o) => (
        <button
          key={o.id}
          type="button"
          aria-pressed={value === o.id}
          onClick={() => onChange(o.id)}
          className={`rounded-md px-2.5 py-1 text-[12px] font-semibold ${value === o.id ? 'bg-surface text-brand shadow-sm' : 'text-text-muted hover:text-text'}`}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}

/** A preview of the real file — the same file the presenter can open on its own. */
export interface AssetPreviewProps {
  id: AssetId;
  onClose: () => void;
}

export function AssetPreview({ id, onClose }: AssetPreviewProps) {
  // PIECES holds one piece per AssetId, and every piece's audience is in AUDIENCES.
  const piece = PIECES.find((p) => p.id === id)!;
  const [lang, setLang] = useState<Lang>('en');
  const audience = AUDIENCES.find((a) => a.id === piece.audience)!;
  return (
    <CmModal
      wide={piece.id === 'onepager' ? 'xl' : true}
      eyebrow={`Piece ${piece.num} of 7 · ${piece.channel}`}
      title={piece.title}
      onClose={onClose}
      actions={<SecondaryButton onClick={onClose}>Close preview</SecondaryButton>}
    >
      <div className="mb-3 flex flex-wrap items-center gap-2">
        <AudienceTag id={audience.id} label={audience.label} />
        <span className="text-[12px] text-text-subtle">{piece.languages}</span>
        <span className="ml-auto">
          <LangToggle piece={piece} value={lang} onChange={setLang} />
        </span>
      </div>
      <PreviewBody piece={piece} onClose={onClose} lang={lang} />
      <div className="mt-3">
        <p className="mb-1.5 text-[11.5px] font-semibold uppercase tracking-wider text-text-subtle">Open the files</p>
        <FileLinks piece={piece} />
      </div>
    </CmModal>
  );
}

/** Turn 4b — every piece, every check: what needs attention first, then what passed. */
export function CheckSummary() {
  const { rewriteAccepted } = useDemoState();
  // The one-pager is always one of PIECES.
  const onepager = PIECES.find((p) => p.id === 'onepager')!;
  const passed = PIECES.filter((p) => rewriteAccepted || p.id !== 'onepager');
  return (
    <Canvas eyebrow="Create · Checks" title={rewriteAccepted ? 'All 7 pieces pass every check' : '6 of 7 pieces pass every check'}>
      <div className="space-y-3">
        {rewriteAccepted ? (
          <div className="rounded-xl border border-success/35 bg-success/[0.07] p-3">
            <p className="flex items-center gap-1.5 text-[12.5px] font-bold text-success">
              <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
              Resolved: rewrite applied to the {onepager.title.toLowerCase()}
            </p>
            <p className="mt-1.5 text-[11px] font-bold uppercase tracking-wider text-text-subtle">Opening sentence now</p>
            <p className="mt-0.5 text-[13px] font-medium leading-snug text-text">{ONEPAGER_FLAG.after}</p>
          </div>
        ) : (
          <div className="rounded-xl border-2 border-warning/50 bg-warning/[0.05] p-3">
            <p className="flex items-center gap-1.5 text-[12.5px] font-bold text-warning">
              <AlertTriangle className="h-4 w-4" aria-hidden="true" />
              Needs attention (1): {onepager.title} · {ONEPAGER_FLAG.rule}
            </p>
            <div className="mt-2">
              <RewriteDiff compact />
            </div>
            <PrimaryButton className="mt-3" onClick={acceptRewrite}>
              <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
              Use this rewrite
            </PrimaryButton>
          </div>
        )}
        <div>
          <p className="mb-1.5 flex items-center gap-1.5 text-[11.5px] font-bold uppercase tracking-wider text-success">
            <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
            Passed every check ({passed.length})
          </p>
          <ul className="grid gap-1.5 sm:grid-cols-2">
            {passed.map((p) => (
              <li key={p.id} className="flex items-center justify-between gap-2 rounded-lg border border-success/20 bg-success/[0.03] px-2.5 py-1.5">
                <span className="min-w-0">
                  <span className="block truncate text-[13px] font-semibold text-text">{p.title}</span>
                  <span className="block text-[11.5px] text-text-subtle">{PIECE_CHECKS.join(' · ')}</span>
                </span>
                <CheckCircle2 className="h-4 w-4 flex-shrink-0 text-success" aria-label="All checks pass" />
              </li>
            ))}
          </ul>
        </div>
      </div>
    </Canvas>
  );
}
