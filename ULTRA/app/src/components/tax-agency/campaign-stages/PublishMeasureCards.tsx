import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Lock, Clock3, CheckCircle2, PauseCircle, Globe, Share2, Mail, Printer, Landmark, ThumbsUp, MessageCircle, Repeat2, Lightbulb, ArrowRight, Sparkles, ShieldCheck } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import {
  RELEASES,
  SCHEDULE_DAYS,
  RESULTS,
  INSIGHTS,
  NEXT_STORY,
  PAPER_FILERS,
  LINKEDIN_PLAN,
  LEGISLATOR_OPENS,
  releaseStatus,
  socialReach,
  emailAndMailReach,
  audience,
  fmt,
  fmtK,
  assetUrl,
} from '@/data/md-comptroller/_shared/story';
import type { AudienceId, AudienceResult, Release, ReleaseStatus } from '@/data/md-comptroller/_shared/story';
import { useDemoState, boardMoment, reach } from '@/components/tax-agency/shared/demoState';
import { CmModal, SecondaryButton, PrimaryButton } from '@/components/tax-agency/shared/taxAgencyUi';
import { Canvas, AudienceTag, Source } from './stageBits';
import { AUDIENCE_TONE } from './audienceStyle';

const DEST_ICON: Record<string, LucideIcon> = { Website: Globe, 'Social scheduler': Share2, 'Email list': Mail, 'Practitioner email list': Mail, 'Print vendor': Printer, 'Legislative liaison': Landmark };
const STATUS: Record<ReleaseStatus, { icon: LucideIcon; label: string; cls: string }> = {
  scheduled: { icon: CheckCircle2, label: 'Scheduled', cls: 'bg-success text-white' },
  ready: { icon: Clock3, label: 'Ready', cls: 'bg-info/[0.12] text-info' },
  held: { icon: PauseCircle, label: 'Held for approval', cls: 'bg-warning/[0.14] text-warning' },
};
const LANE_ORDER: AudienceId[] = ['preparers', 'business', 'families', 'legislators'];

interface ReleaseBlockProps {
  r: Release;
  status: ReleaseStatus;
  onPreview: (r: Release) => void;
}

function ReleaseBlock({ r, status, onPreview }: ReleaseBlockProps) {
  const t = AUDIENCE_TONE[r.audience];
  const DIcon = DEST_ICON[r.destination] || Globe;
  const st = STATUS[status];
  const SIcon = st.icon;
  const clickable = !!r.feed;
  const Tag = clickable ? 'button' : 'div';
  return (
    <Tag
      type={clickable ? 'button' : undefined}
      onClick={clickable ? () => onPreview(r) : undefined}
      className={`group block w-full rounded-lg border-l-4 bg-surface p-2 text-left shadow-[0_1px_2px_rgba(0,0,0,0.05)] ring-1 ring-border ${clickable ? 'cursor-pointer hover:ring-brand/40' : ''}`}
      style={{ borderLeftColor: t.hex }}
    >
      <span className="block text-[11.5px] font-bold tabular-nums text-text-muted">{r.time}</span>
      <span className="block text-[12.5px] font-semibold leading-snug text-text">{r.title}</span>
      <span className="mt-1 flex items-center gap-1 text-[11px] text-text-subtle">
        <DIcon className="h-3 w-3" aria-hidden="true" />
        {r.destination}
      </span>
      {r.note && <span className="block text-[11px] text-text-subtle">{r.note}</span>}
      <span className={`mt-1.5 inline-flex items-center gap-1 rounded-full px-1.5 py-0.5 text-[10.5px] font-bold ${st.cls}`}>
        <SIcon className="h-3 w-3" aria-hidden="true" />
        {st.label}
      </span>
      {clickable && <span className="mt-1 block text-[11px] font-semibold text-brand underline-offset-2 group-hover:underline">Preview the feed →</span>}
    </Tag>
  );
}

interface FeedPreviewProps {
  release: Release;
  onClose: () => void;
}

function FeedPreview({ release, onClose }: FeedPreviewProps) {
  const linkedin = release.feed === 'linkedin';
  const img = linkedin ? '03_social_linkedin_1200x627.png' : '03_social_facebook_1200x630.png';
  const copy = linkedin
    ? 'Maryland Tax Connect is now open to every individual filer. Your clients and employees can file, make estimated payments, set up a payment plan, and see their balance in real time, all in one free, secure portal. Help them get ready before filing season: MarylandComptroller.gov/IndividualTaxHub'
    : 'Filing your Maryland taxes just got easier. With Maryland Tax Connect you can file, pay, and check your balance in one free, secure place. Create your account before filing season: MarylandComptroller.gov/IndividualTaxHub. Guides in English, Spanish and Chinese.';
  return (
    <CmModal eyebrow={`Feed preview · ${linkedin ? 'LinkedIn' : 'Facebook'} · ${release.day} ${release.time}`} title="How it will look in the feed" onClose={onClose} actions={<SecondaryButton onClick={onClose}>Close preview</SecondaryButton>}>
      <div className="mx-auto mt-2 max-w-md rounded-xl border border-border bg-surface shadow-sm">
        <div className="flex items-center gap-2 p-3">
          <span className="flex h-9 w-9 items-center justify-center rounded-full bg-brand text-[11px] font-bold text-white">CoM</span>
          <span>
            <span className="block text-[13px] font-semibold text-text">Comptroller of Maryland</span>
            <span className="block text-[11.5px] text-text-subtle">Scheduled · {release.day} {release.time} · Illustrative draft</span>
          </span>
        </div>
        <p className="px-3 pb-2 text-[13px] leading-relaxed text-text">{copy}</p>
        <img src={assetUrl(img)} alt="Post image: Maryland Tax Connect, your state taxes all in one place" className="w-full" />
        <div className="flex justify-around border-t border-border-subtle py-2 text-[12px] text-text-subtle">
          <span className="inline-flex items-center gap-1">
            <ThumbsUp className="h-3.5 w-3.5" aria-hidden="true" />
            Like
          </span>
          <span className="inline-flex items-center gap-1">
            <MessageCircle className="h-3.5 w-3.5" aria-hidden="true" />
            Comment
          </span>
          <span className="inline-flex items-center gap-1">
            <Repeat2 className="h-3.5 w-3.5" aria-hidden="true" />
            Share
          </span>
        </div>
      </div>
      <p className="mt-2 text-center text-[11.5px] text-text-subtle">Demo: nothing is posted. A person releases every piece.</p>
    </CmModal>
  );
}

/** Turn 6 — a week in four audience lanes. */
export function ChannelSchedule() {
  const s = useDemoState();
  // demoState.js is untyped: its store is one flag per beat, which is what boardMoment reads.
  const moment = boardMoment(s as Parameters<typeof boardMoment>[0]);
  const [feed, setFeed] = useState<Release | null>(null);
  return (
    <Canvas
      eyebrow="Publish · Channel schedule"
      title="Each audience, on its own schedule"
      intro="Preparers first, then businesses, then families, with the mailer timed to the print cutoff. Each release goes out through your existing tools."
      aside={
        <span className="inline-flex items-center gap-1 rounded-full border border-critical/25 bg-critical/[0.06] px-2 py-0.5 text-[11.5px] font-bold text-critical">
          Demo: nothing is sent
        </span>
      }
      footer={
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="inline-flex items-center gap-2 rounded-lg border border-border bg-surface-2/60 px-2.5 py-1.5 text-[12.5px] font-semibold text-text">
            <span aria-hidden="true" className="relative inline-flex h-5 w-9 items-center rounded-full bg-[#14284B] px-0.5">
              <span className="ml-auto h-4 w-4 rounded-full bg-white" />
            </span>
            <Lock className="h-3.5 w-3.5 text-text-muted" aria-hidden="true" />A person releases every piece
            <span className="sr-only">(locked on)</span>
          </span>
          <span className="flex flex-wrap gap-1.5 text-[11.5px]">
            {Object.values(STATUS).map((st) => {
              const I = st.icon;
              return (
                <span key={st.label} className={`inline-flex items-center gap-1 rounded-full px-1.5 py-0.5 font-bold ${st.cls}`}>
                  <I className="h-3 w-3" aria-hidden="true" />
                  {st.label}
                </span>
              );
            })}
          </span>
        </div>
      }
    >
      <div className="overflow-x-auto">
        <div className="grid min-w-[820px] grid-cols-[9rem_minmax(0,1fr)_minmax(0,1fr)_minmax(0,2fr)_minmax(0,1fr)] gap-1.5">
          <div />
          {SCHEDULE_DAYS.map((d) => (
            <div key={d} className="rounded-md bg-surface-2 px-2 py-1 text-center text-[12px] font-bold uppercase tracking-wider text-text-muted">
              {d}
            </div>
          ))}
          {LANE_ORDER.map((aid) => {
            const a = audience(aid);
            return [
              <div key={`${aid}-label`} className="flex items-start pt-1">
                <AudienceTag id={aid} label={a.short} />
              </div>,
              ...SCHEDULE_DAYS.map((d) => {
                const items = RELEASES.filter((r) => r.audience === aid && r.day === d);
                return (
                  <div key={`${aid}-${d}`} className={`grid min-h-[3.25rem] content-start gap-1.5 rounded-md border border-dashed border-border-subtle p-1 ${items.length > 1 ? 'grid-cols-2' : 'grid-cols-1'}`}>
                    {items.map((r) => (
                      <ReleaseBlock key={r.id} r={r} status={releaseStatus(r, moment)} onPreview={setFeed} />
                    ))}
                  </div>
                );
              }),
            ];
          })}
        </div>
      </div>
      <p className="mt-2 text-[12px] text-text-subtle">Pieces still in review hold their slot until they’re approved. Destinations are labels; no live connection is made in this demo.</p>
      {feed && <FeedPreview release={feed} onClose={() => setFeed(null)} />}
    </Canvas>
  );
}

// ─── Measure ────────────────────────────────────────────────────────────────

interface ResultRowProps {
  r: AudienceResult;
}

function ResultRow({ r }: ResultRowProps) {
  const a = audience(r.audience);
  const t = AUDIENCE_TONE[r.audience];
  const max = Math.max(r.planned, r.reached);
  const over = r.reached >= r.planned;
  return (
    <div className={`rounded-xl border p-3 ${t.border}`}>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <AudienceTag id={r.audience} label={a.label} />
        <span className={`text-[12.5px] font-bold ${over ? 'text-success' : 'text-warning'}`}>
          {over ? '+' : ''}
          {Math.round(((r.reached - r.planned) / r.planned) * 100)}% vs plan
        </span>
      </div>
      <div className="mt-2 space-y-1">
        <div className="flex items-center gap-2 text-[12px]">
          <span className="w-14 text-text-subtle">Planned</span>
          <div className="h-2.5 flex-1 rounded-full bg-surface-2">
            <div className="h-2.5 rounded-full bg-text-subtle/40" style={{ width: `${(r.planned / max) * 100}%` }} />
          </div>
          <span className="w-16 text-right font-semibold tabular-nums text-text-muted">{fmt(r.planned)}</span>
        </div>
        <div className="flex items-center gap-2 text-[12px]">
          <span className="w-14 text-text-subtle">Reached</span>
          <div className="h-2.5 flex-1 rounded-full bg-surface-2">
            <motion.div initial={{ width: 0 }} animate={{ width: `${(r.reached / max) * 100}%` }} transition={{ duration: 0.8, ease: 'easeOut' }} className={`h-2.5 rounded-full ${t.bar}`} />
          </div>
          <span className="w-16 text-right font-bold tabular-nums text-text">{fmt(r.reached)}</span>
        </div>
      </div>
      <p className="mt-2 text-[12.5px] text-text-muted">
        <span className="font-semibold text-text">Top channel: {r.topChannel}.</span> {r.note}
      </p>
      <p className="mt-0.5 text-[11.5px] text-text-subtle">{r.channels.map((c) => `${c.label} ${fmtK(c.reach)}`).join(' · ')}</p>
      {r.audience === 'families' && (
        <p className="mt-1.5 rounded-lg bg-surface-2/70 px-2 py-1 text-[12px] text-text-muted">
          <span className="font-semibold text-text">Paper filers:</span> {fmt(PAPER_FILERS.delivered)} mailers delivered · {fmt(PAPER_FILERS.scans)} QR scans · {fmt(PAPER_FILERS.accounts)} new accounts
        </p>
      )}
      {r.audience === 'business' && (
        <p className="mt-1.5 text-[11.5px] text-text-subtle">
          LinkedIn: {fmt(LINKEDIN_PLAN.reached)} against a plan of {fmt(LINKEDIN_PLAN.planned)}
        </p>
      )}
      {r.audience === 'legislators' && <p className="mt-1.5 text-[11.5px] text-text-subtle">{LEGISLATOR_OPENS} members opened the district view.</p>}
    </div>
  );
}

/** Turn 7 — results by audience, two weeks later, feeding the next plan. */
export function ResultsByAudience() {
  const s = useDemoState();
  return (
    <Canvas
      eyebrow="Measure · Results by audience"
      title="Two weeks later · illustrative"
      intro="Planned and actual reach for each audience, the channel that did the most, and what to change next time."
      illustrative
      illustrativeNote="Every result on this card is illustrative, authored for the prototype."
    >
      <div className="mb-3 flex flex-wrap items-center gap-2 rounded-xl border border-border bg-surface-2/50 px-3 py-2 text-[12.5px]">
        <span className="font-semibold text-text">All 4 audiences reached.</span>
        <span className="text-text-muted">
          Email and mail: <span className="font-bold text-text">~{fmtK(emailAndMailReach())}</span> · Social: <span className="font-bold text-text">~{fmtK(socialReach())}</span>
        </span>
      </div>
      <div className="grid gap-2 lg:grid-cols-2">
        {RESULTS.map((r) => (
          <ResultRow key={r.audience} r={r} />
        ))}
      </div>
      <div className="mt-3 grid gap-2 md:grid-cols-3">
        {INSIGHTS.map((i, idx) => (
          <div key={i.id} className="rounded-xl border border-brand/25 bg-brand/[0.04] p-3">
            <p className="flex items-center gap-1.5 text-[11.5px] font-bold uppercase tracking-wider text-brand">
              <Lightbulb className="h-3.5 w-3.5" aria-hidden="true" />
              Insight {idx + 1}
            </p>
            <p className="mt-1 text-[13px] font-semibold leading-snug text-text">{i.title}</p>
            <p className="mt-1 text-[12px] leading-snug text-text-muted">{i.detail}</p>
          </div>
        ))}
      </div>
      <div className="mt-3">
        {/* No AnimatePresence "wait": the next card must not depend on an exit animation finishing. */}
        <AnimatePresence initial={false}>
          {s.nextApplied ? (
            <motion.div
              key="next"
              initial={{ opacity: 0, x: 24 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.45, ease: 'easeOut' }}
              className="rounded-xl border-2 border-[#14284B] bg-[#14284B] p-3.5 text-white"
              role="status"
            >
              <p className="flex items-center gap-1.5 text-[11.5px] font-bold uppercase tracking-wider text-white/75">
                <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                Next story · Gather
              </p>
              <p className="mt-1 text-[16px] font-semibold">{NEXT_STORY.title}</p>
              <p className="mt-0.5 text-[13px] text-white/85">{NEXT_STORY.detail}</p>
              <p className="mt-1.5 text-[12px] text-white/70">{NEXT_STORY.facts}</p>
            </motion.div>
          ) : (
            <motion.div key="apply" className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-border p-3">
              <p className="text-[13px] text-text-muted">Carry these lessons into the next story’s plan.</p>
              <PrimaryButton onClick={() => reach('nextApplied')}>
                Apply to the next plan
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </PrimaryButton>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
      <p className="mt-2 flex items-center gap-1.5 text-[11.5px] text-text-subtle">
        <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
        eCheck facts are public: <Source id="release2026May" />
      </p>
    </Canvas>
  );
}

