import { useState } from 'react';
import { CalendarClock, CheckCircle2, Link2, FileStack, ChevronDown } from 'lucide-react';
import { useDemoState } from '@/components/tax-agency/shared/demoState';
import { AUDIENCES, FIGURE, REACH_COMPARE, SOCIAL_FOLLOWERS, PIECES, fmt } from '@/data/md-comptroller/_shared/story';
import type { AudienceChannel } from '@/data/md-comptroller/_shared/story';
import { Canvas, Source, AudienceTag } from './stageBits';
import { AUDIENCE_ICON, AUDIENCE_TONE } from './audienceStyle';
import IllustrativeDataChip from '@/components/common/IllustrativeDataChip';

/** "Why social alone isn't enough" — deck slide 5, inside the product. */
export function ReachCompare() {
  const pct = Math.max((REACH_COMPARE.social / REACH_COMPARE.filers) * 100, 1.1);
  return (
    <div className="rounded-xl border border-border bg-surface-2/50 p-3">
      <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
        <p className="text-[13px] font-semibold text-text">Why social alone isn’t enough</p>
        <div className="flex flex-wrap gap-1.5">
          <Source id="socialCapture" />
          <Source id="budgetTestimony" />
        </div>
      </div>
      <div className="space-y-2">
        <div>
          <div className="mb-1 flex items-baseline justify-between text-[12.5px]">
            <span className="text-text-muted" title={SOCIAL_FOLLOWERS.map((p) => `${p.platform} ${p.followers}`).join(' · ')}>
              {REACH_COMPARE.socialDetail}
            </span>
            <span className="font-bold tabular-nums text-text">{REACH_COMPARE.socialLabel}</span>
          </div>
          <div className="h-3 w-full rounded-full bg-surface">
            <div className="h-3 rounded-full bg-accent" style={{ width: `${pct}%` }} />
          </div>
        </div>
        <div>
          <div className="mb-1 flex items-baseline justify-between text-[12.5px]">
            <span className="text-text-muted">{REACH_COMPARE.filersDetail}</span>
            <span className="font-bold tabular-nums text-text">{REACH_COMPARE.filersLabel}</span>
          </div>
          <div className="h-3 w-full rounded-full bg-brand" />
        </div>
      </div>
      <p className="mt-2 text-[12.5px] font-medium text-text">Social alone reaches about {REACH_COMPARE.sharePct}% of the people this story is for.</p>
    </div>
  );
}

/** One ranked channel; its reason shows on hover and focus. */
interface ChannelChipProps {
  rank: number;
  channel: AudienceChannel;
}

function ChannelChip({ rank, channel }: ChannelChipProps) {
  return (
    <span className="group relative inline-flex">
      <button
        type="button"
        className="inline-flex cursor-help items-center gap-1 rounded-full border border-border bg-surface px-2 py-0.5 text-[12px] font-medium text-text outline-none focus-visible:ring-2 focus-visible:ring-brand/30"
      >
        <span className="text-[11px] font-bold text-text-subtle">{rank}</span>
        {channel.label}
      </button>
      <span
        role="tooltip"
        className="pointer-events-none absolute bottom-full left-0 z-30 mb-1.5 hidden w-60 rounded-lg bg-[#14284B] px-2.5 py-2 text-[12px] leading-snug text-white shadow-lg group-hover:block group-focus-within:block"
      >
        {channel.reason}
      </span>
    </span>
  );
}

/** Turn 3 — four audiences, what each cares about, where to reach them, and when. */
export interface AudiencePlanProps {
  /** In the conversation the built plan collapses into the brief below it. */
  collapsible?: boolean;
}

export function AudiencePlan({ collapsible = false }: AudiencePlanProps) {
  const { planBuilt } = useDemoState();
  const [expanded, setExpanded] = useState(false);
  const maxPlanned = Math.max(...AUDIENCES.map((a) => a.planned));
  // Spec §8 Turn 3: once the plan is built it collapses into the brief card
  // below it. In the conversation only; the /plan page keeps it open.
  if (collapsible && planBuilt && !expanded) {
    return (
      <button
        type="button"
        onClick={() => setExpanded(true)}
        className="flex w-full items-center justify-between gap-3 rounded-2xl border border-border bg-surface px-4 py-3 text-left hover:bg-surface-2/60"
      >
        <span>
          <span className="block text-[12px] font-bold uppercase tracking-[0.09em] text-brand">Gather → Create · Audience plan</span>
          <span className="block text-[13px] text-text-muted">4 audiences · ranked channels · social alone reaches about 1% · saved below</span>
        </span>
        <span className="inline-flex items-center gap-1 text-[12px] font-semibold text-brand">
          Show the plan
          <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
        </span>
      </button>
    );
  }
  return (
    <Canvas
      eyebrow="Gather → Create · Audience plan"
      title="Who needs to hear about Tax Connect, and where"
      intro="Four audiences, and they don’t share a channel. Hover a channel for why it ranks where it does."
      aside={<span className="text-[11.5px] text-text-subtle">Reach is illustrative unless sourced</span>}
    >
      <ReachCompare />
      <div className="mt-3 space-y-2">
        {AUDIENCES.map((a) => {
          const Icon = AUDIENCE_ICON[a.id];
          const t = AUDIENCE_TONE[a.id];
          // Square-root scale so the 188-member audience still shows a bar.
          const width = Math.max(6, Math.sqrt(a.planned / maxPlanned) * 100);
          return (
            <div key={a.id} className={`grid gap-3 rounded-xl border p-3 md:grid-cols-[minmax(0,1.15fr)_minmax(0,1.6fr)_minmax(0,0.9fr)] ${t.border}`}>
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <span className={`flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-lg ${t.bg} ${t.text}`}>
                    <Icon className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <p className="text-[14px] font-semibold leading-tight text-text">{a.label}</p>
                </div>
                <p className="mt-1.5 text-[12.5px] leading-snug text-text-muted">
                  <span className="font-semibold text-text">Cares about: </span>
                  {a.cares}
                </p>
              </div>
              <div className="min-w-0">
                <p className="mb-1 text-[11px] font-semibold uppercase tracking-wider text-text-subtle">Best channels, ranked</p>
                <div className="flex flex-wrap gap-1.5">
                  {a.channels.map((c, i) => (
                    <ChannelChip key={c.label} rank={i + 1} channel={c} />
                  ))}
                </div>
              </div>
              <div className="min-w-0">
                <p className="mb-1 flex items-center justify-between text-[11px] font-semibold uppercase tracking-wider text-text-subtle">
                  <span>Planned reach</span>
                  <span className="tabular-nums normal-case tracking-normal text-text">{fmt(a.planned)}</span>
                </p>
                <div className="h-2 w-full rounded-full bg-surface-2">
                  <div className={`h-2 rounded-full ${t.bar}`} style={{ width: `${width}%` }} />
                </div>
                <p className="mt-1 text-[11.5px] text-text-subtle">
                  {a.size}
                  {a.sizeReal ? ' (public)' : ' (illustrative)'}
                </p>
                <span className="mt-1.5 inline-flex items-center gap-1 rounded-full bg-surface-2 px-2 py-0.5 text-[11.5px] font-semibold text-text">
                  <CalendarClock className="h-3 w-3" aria-hidden="true" />
                  {a.timing}
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </Canvas>
  );
}

/** Turn 3b — the plan, saved and collapsed into a brief. */
export function PlanBrief() {
  const ordered = [...AUDIENCES].sort((a, b) => a.order - b.order);
  return (
    <Canvas
      eyebrow="Create · Plan saved"
      title="Tax Connect story plan"
      aside={
        <span className="inline-flex items-center gap-1 rounded-full border border-success/30 bg-success/[0.08] px-2 py-0.5 text-[11.5px] font-semibold text-success">
          <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
          Saved
        </span>
      }
    >
      <div className="grid gap-3 sm:grid-cols-3">
        <div>
          <p className="mb-1.5 text-[11px] font-semibold uppercase tracking-wider text-text-subtle">Release order</p>
          <ol className="space-y-1">
            {ordered.map((a) => (
              <li key={a.id} className="flex items-center gap-1.5 text-[12.5px]">
                <span className="w-4 text-[11.5px] font-bold text-text-subtle">{a.order}</span>
                <AudienceTag id={a.id} label={a.short} />
                <span className="truncate text-text-subtle">{a.timing}</span>
              </li>
            ))}
          </ol>
        </div>
        <div>
          <p className="mb-1.5 text-[11px] font-semibold uppercase tracking-wider text-text-subtle">7 pieces</p>
          <ul className="space-y-0.5 text-[12.5px] text-text">
            {PIECES.map((p) => (
              <li key={p.id} className="flex items-center gap-1.5">
                <FileStack className="h-3 w-3 text-text-subtle" aria-hidden="true" />
                {p.short} <span className="text-text-subtle">· {p.languages}</span>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <p className="mb-1.5 text-[11px] font-semibold uppercase tracking-wider text-text-subtle">Source record</p>
          <p className="inline-flex items-center gap-1.5 rounded-lg border border-border px-2 py-1 text-[12.5px] font-semibold text-brand">
            <Link2 className="h-3.5 w-3.5" aria-hidden="true" />
            tax-connect-individuals
          </p>
          <p className="mt-1.5 text-[12px] leading-snug text-text-muted">Business accounts: {FIGURE.currentLabel}, from the record. Every piece is built from this one record.</p>
          <IllustrativeDataChip size="sm" className="mt-1.5 text-[11px]!" />
        </div>
      </div>
    </Canvas>
  );
}
