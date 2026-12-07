import { useState } from 'react';
import type { ReactNode } from 'react';
import type { LucideIcon } from 'lucide-react';
import { CheckCircle2, Clock3, AlertTriangle, Lock, BellRing, UserRoundCog, FileSearch, GitMerge, Zap, ScrollText, Smartphone, Send, CalendarClock, MessageSquare, ChevronRight } from 'lucide-react';
import { PIECES, REVIEWERS, AT_RISK, NUDGE, REVIEWER_BRIEFS, BACKUP_REVIEWER, BLOCKED_DRAFTS_NOTE, AUDIT_LOG, MOBILE_APPROVAL, CHIPS, pieceTimeline, reviewer } from '@/data/md-comptroller/_shared/story';
import type { AssetId, BoardMoment, ReviewerId } from '@/data/md-comptroller/_shared/story';
import { useDemoState, boardMoment, sendNudge } from '@/components/tax-agency/shared/demoState';
import { CmModal, SecondaryButton, PrimaryButton } from '@/components/tax-agency/shared/taxAgencyUi';
import { fireChip } from '@/components/common/fireChip';
import { Canvas, Avatar, Person } from './stageBits';
import { REVIEWER_TONE } from './ApprovalBoard.lib';
import { ApprovalHeader, RoutingMatrix } from './ApprovalBoard.parts';

// ─── Below the table: one status line, expandable details, actions ─────────

/** The one thing to know right now, in a single line under the table. */
interface RiskLineProps {
  moment: BoardMoment;
  nudged?: boolean;
}

function RiskLine({ moment, nudged }: RiskLineProps) {
  if (moment === 'phone') {
    return (
      <p className="flex flex-wrap items-center gap-x-2 gap-y-0.5 rounded-xl border border-success/35 bg-success/[0.07] px-3 py-2 text-[13px]">
        <Smartphone className="h-4 w-4 flex-shrink-0 text-success" aria-hidden="true" />
        <span className="font-semibold text-text">Risk cleared: preparer bulletin.</span>
        <span className="text-text-muted">
          {MOBILE_APPROVAL.text} at {MOBILE_APPROVAL.at}, {MOBILE_APPROVAL.also}. The Tue 9 AM release is safe.
        </span>
      </p>
    );
  }
  return (
    <p className="flex flex-wrap items-center gap-x-2 gap-y-0.5 rounded-xl border border-warning/45 bg-warning/[0.07] px-3 py-2 text-[13px]">
      <AlertTriangle className="h-4 w-4 flex-shrink-0 text-warning" aria-hidden="true" />
      <span className="font-semibold text-text">
        {AT_RISK.headline}. {AT_RISK.deadline}.
      </span>
      <span className="text-text-muted">{AT_RISK.why}</span>
      {nudged && (
        <span className="inline-flex items-center gap-1 font-semibold text-success">
          <BellRing className="h-3.5 w-3.5" aria-hidden="true" />
          Reminder sent {NUDGE.sentAt}
        </span>
      )}
    </p>
  );
}

/** A collapsed section for supporting detail. */
interface MoreProps {
  icon: LucideIcon;
  title: ReactNode;
  hint?: ReactNode;
  children?: ReactNode;
}

function More({ icon: Icon, title, hint, children }: MoreProps) {
  return (
    <details className="group rounded-xl border border-border bg-surface open:bg-surface-2/30">
      <summary className="flex cursor-pointer list-none items-center gap-2 px-3 py-2 text-[13px] [&::-webkit-details-marker]:hidden">
        <ChevronRight className="h-3.5 w-3.5 flex-shrink-0 text-text-subtle transition-transform group-open:rotate-90" aria-hidden="true" />
        <Icon className="h-3.5 w-3.5 flex-shrink-0 text-brand" aria-hidden="true" />
        <span className="font-semibold text-text">{title}</span>
        {hint && <span className="truncate text-[12px] text-text-subtle">{hint}</span>}
      </summary>
      <div className="border-t border-border-subtle px-3 py-2.5">{children}</div>
    </details>
  );
}

interface ReviewerBriefsProps {
  onBrief: (id: ReviewerId) => void;
}

function ReviewerBriefs({ onBrief }: ReviewerBriefsProps) {
  return (
    <div className="space-y-2">
      <p className="text-[12.5px] text-text-muted">Each reviewer gets only what they need: a 3-line summary, the claims in their lane, and what changed.</p>
      <ul className="grid gap-1.5 md:grid-cols-2">
        {REVIEWERS.map((r) => (
          <li key={r.id} className="flex items-start gap-2 rounded-lg border border-border-subtle bg-surface px-2.5 py-2">
            <Avatar initials={r.initials} tone={REVIEWER_TONE[r.id]} size="h-6 w-6 text-[10px]" />
            <span className="min-w-0 flex-1">
              <span className="block text-[12.5px] font-semibold text-text">
                {r.name} <span className="font-normal text-text-subtle">· {r.role}</span>
              </span>
              <span className="block text-[12px] leading-snug text-text-muted">{REVIEWER_BRIEFS[r.id].headline}</span>
            </span>
            <button
              type="button"
              onClick={() => onBrief(r.id)}
              className="flex-shrink-0 rounded-lg border border-border bg-surface px-2 py-1 text-[12px] font-semibold text-brand hover:bg-brand/[0.05]"
            >
              Open brief
            </button>
          </li>
        ))}
      </ul>
      <p className="flex flex-wrap gap-x-4 gap-y-1 text-[12px] text-text-muted">
        <span className="inline-flex items-center gap-1">
          <GitMerge className="h-3.5 w-3.5" aria-hidden="true" />
          Comments merged: 0 conflicts
        </span>
        <span className="inline-flex items-center gap-1">
          <Zap className="h-3.5 w-3.5" aria-hidden="true" />
          Parallel review saved about 2 days
        </span>
      </p>
    </div>
  );
}

interface AuditListProps {
  /** The demo store: one flag per beat. */
  state: Record<string, boolean>;
}

function AuditList({ state }: AuditListProps) {
  const visible = AUDIT_LOG.filter((e) => {
    if (e.what.startsWith('Sent a reminder')) return state.nudged;
    if (e.who === 'Stella R.' && e.what.startsWith('Approved')) return state.stellaApproved;
    if (e.who === 'Lucía Reyes') return state.stellaApproved;
    if (e.who === 'Marcus Bell') return state.phoneApproved;
    return true;
  });
  return (
    <div>
      <ol className="space-y-1">
        {visible.map((e) => (
          <li key={e.at + e.what} className="flex gap-3 rounded-lg border border-border-subtle bg-surface px-2.5 py-1.5 text-[12.5px]">
            <span className="w-16 flex-shrink-0 font-semibold tabular-nums text-text-muted">{e.at}</span>
            <span className="min-w-0">
              <span className="font-semibold text-text">{e.who}</span> <span className="text-text-muted">{e.what}</span>
            </span>
          </li>
        ))}
      </ol>
      <p className="mt-1.5 text-[11.5px] text-text-subtle">People and times are illustrative. Approvals from a phone or Teams carry the same record as approvals in Ultra.</p>
    </div>
  );
}

/** Every action on the board, in one bar at the bottom. */
interface ActionBarProps {
  moment: BoardMoment;
  nudged?: boolean;
}

function ActionBar({ moment, nudged }: ActionBarProps) {
  const [backup, setBackup] = useState(false);
  const atRisk = moment !== 'phone';
  return (
    <div className="mt-3 border-t border-border-subtle pt-3">
      {backup && atRisk && (
        <p className="mb-2 rounded-lg border border-border bg-surface-2/50 px-3 py-2 text-[12.5px] text-text-muted">
          <span className="font-semibold text-text">
            Backup for policy review: <Person name={BACKUP_REVIEWER.name} /> (illustrative).
          </span>{' '}
          {BACKUP_REVIEWER.queue} item in queue, same approval rights. Suggested only if the bulletin is still at risk at 3 PM. Stella decides.
        </p>
      )}
      <div className="flex flex-wrap items-center gap-2">
        {atRisk && !nudged && (
          <PrimaryButton onClick={() => fireChip(CHIPS.nudge)}>
            <BellRing className="h-3.5 w-3.5" aria-hidden="true" />
            Draft a reminder to Marcus
          </PrimaryButton>
        )}
        {atRisk && (
          <SecondaryButton onClick={() => setBackup((b) => !b)}>
            <UserRoundCog className="h-3.5 w-3.5" aria-hidden="true" />
            {backup ? 'Hide backup reviewer' : 'Reassign to backup'}
          </SecondaryButton>
        )}
        <span className="ml-auto flex flex-col items-end gap-0.5 text-right text-[12px]">
          <span className="inline-flex items-center gap-1.5 text-text-muted">
            <Lock className="h-3.5 w-3.5 text-critical" aria-hidden="true" />
            {BLOCKED_DRAFTS_NOTE}
          </span>
          <span className="text-text-subtle">Final sign-off: Stella. A person approves every piece.</span>
        </span>
      </div>
    </div>
  );
}

// ─── Timeline, brief, audit ─────────────────────────────────────────────────

interface TimelineStripProps {
  asset: AssetId;
  moment: BoardMoment;
  nudged: boolean;
}

function TimelineStrip({ asset, moment, nudged }: TimelineStripProps) {
  // PIECES holds one piece per AssetId, so the lookup always finds one.
  const p = PIECES.find((x) => x.id === asset)!;
  const steps = pieceTimeline(asset, moment, nudged);
  return (
    <div className="rounded-xl border border-border bg-surface-2/40 p-2.5">
      <p className="mb-1.5 text-[11.5px] font-semibold uppercase tracking-wider text-text-subtle">
        Timeline · <span className="normal-case tracking-normal text-text">{p.title}</span> <span className="normal-case tracking-normal">(click any row)</span>
      </p>
      <ol className="flex flex-wrap items-center gap-y-1.5 text-[12px]">
        {steps.map((s, i) => (
          <li key={s.label} className="flex items-center">
            <span
              title={s.who ? `${s.who}${s.at ? ` · ${s.at}` : ''}` : undefined}
              className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 font-medium ${s.done ? 'bg-success/[0.1] text-success' : 'bg-surface text-text-subtle ring-1 ring-border'}`}
            >
              {s.done ? <CheckCircle2 className="h-3 w-3" aria-hidden="true" /> : <Clock3 className="h-3 w-3" aria-hidden="true" />}
              {s.label}
              {s.at && <span className="font-normal opacity-80">{s.at}</span>}
            </span>
            {i < steps.length - 1 && <ChevronRight className="mx-0.5 h-3 w-3 text-text-subtle" aria-hidden="true" />}
          </li>
        ))}
      </ol>
    </div>
  );
}

interface BriefModalProps {
  id: ReviewerId;
  onClose: () => void;
}

function BriefModal({ id, onClose }: BriefModalProps) {
  const r = reviewer(id);
  const b = REVIEWER_BRIEFS[id];
  return (
    <CmModal eyebrow={`Reviewer brief · about ${b.minutes} minutes`} title={`${r.name} · ${r.role}`} onClose={onClose} actions={<SecondaryButton onClick={onClose}>Close brief</SecondaryButton>}>
      <p className="mt-1 rounded-lg bg-brand/[0.06] px-2.5 py-2 text-[13px] font-semibold text-text">{b.headline}</p>
      <p className="mt-1 text-[12px] text-text-subtle">{r.name} is illustrative.</p>
      <p className="mt-3 text-[11.5px] font-semibold uppercase tracking-wider text-text-subtle">In 3 lines</p>
      <ul className="mt-1 space-y-0.5 text-[13px] text-text">
        {b.summary.map((l) => (
          <li key={l}>• {l}</li>
        ))}
      </ul>
      <p className="mt-3 text-[11.5px] font-semibold uppercase tracking-wider text-text-subtle">
        {b.claims.length} {b.claims.length === 1 ? 'claim' : 'claims'} to check, with sources
      </p>
      <ul className="mt-1 space-y-1 text-[13px] text-text">
        {b.claims.map((c) => (
          <li key={c} className="flex gap-1.5">
            <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 flex-shrink-0 text-brand" aria-hidden="true" />
            {c}
          </li>
        ))}
      </ul>
      <p className="mt-3 text-[11.5px] font-semibold uppercase tracking-wider text-text-subtle">What changed since the last version</p>
      <p className="mt-1 text-[13px] text-text-muted">{b.changed}</p>
    </CmModal>
  );
}

// ─── The board ──────────────────────────────────────────────────────────────

/** Turn 5 — the approval board (spec §9). Live: it follows the store wherever it is rendered. */
export function ApprovalBoard() {
  const s = useDemoState();
  // demoState.js is untyped: its store is one flag per beat, which is what boardMoment reads.
  const moment = boardMoment(s as Parameters<typeof boardMoment>[0]);
  const [selected, setSelected] = useState<AssetId>(AT_RISK.asset);
  const [brief, setBrief] = useState<ReviewerId | null>(null);
  // PIECES holds one piece per AssetId, so the lookup always finds one.
  const selectedPiece = PIECES.find((p) => p.id === selected)!;
  return (
    <Canvas
      eyebrow="Approve · Approval board · Tax Connect package"
      title="Who approves what, and where each piece stands"
      illustrative
      illustrativeNote="Reviewers, queues, times, and predictions are illustrative. The office's real approval path is confirmed in discovery."
    >
      <ApprovalHeader moment={moment} />
      <div className="mt-3 space-y-2">
        <RoutingMatrix moment={moment} nudged={s.nudged} selected={selected} onSelect={setSelected} />
        <RiskLine moment={moment} nudged={s.nudged} />
        <More icon={FileSearch} title={`Reviewer briefs (${REVIEWERS.length})`} hint="What each reviewer is asked to check">
          <ReviewerBriefs onBrief={setBrief} />
        </More>
        <More icon={CalendarClock} title="Piece timeline" hint={`${selectedPiece.title} · select any row to switch`}>
          <TimelineStrip asset={selected} moment={moment} nudged={s.nudged} />
        </More>
        <More icon={ScrollText} title="Audit trail" hint="Every route, reminder, and approval, with who and when">
          <AuditList state={s} />
        </More>
      </div>
      <ActionBar moment={moment} nudged={s.nudged} />
      {brief && <BriefModal id={brief} onClose={() => setBrief(null)} />}
    </Canvas>
  );
}

/** Turn 5b — the smart nudge (spec §9.4 item 2). */
export function NudgeComposer() {
  const s = useDemoState();
  const [text, setText] = useState(NUDGE.message);
  const m = reviewer('marcus');
  return (
    <Canvas
      eyebrow="Approve · Smart nudge"
      title="A reminder Marcus can approve from"
      aside={
        <span className="inline-flex items-center gap-1 rounded-full border border-border px-2 py-0.5 text-[11.5px] font-semibold text-text-muted">
          <MessageSquare className="h-3 w-3" aria-hidden="true" />
          Drafted by Ultra · edit before sending
        </span>
      }
    >
      <div className="grid gap-3 md:grid-cols-[minmax(0,1fr)_15rem]">
        <div className="min-w-0 space-y-2">
          <div className="flex flex-wrap items-center gap-2 text-[12.5px]">
            <span className="text-text-subtle">To</span>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-border px-2 py-0.5 font-semibold text-text">
              <Avatar initials={m.initials} tone={REVIEWER_TONE.marcus} size="h-5 w-5 text-[9px]" />
              <Person name={m.name} /> · {m.role}
            </span>
            <span className="text-text-subtle">via</span>
            <span className="rounded-full bg-[#4B53BC]/10 px-2 py-0.5 font-semibold text-[#4B53BC]">{NUDGE.channel}</span>
          </div>
          <textarea
            value={text}
            onChange={(e) => setText(e.target.value)}
            disabled={s.nudged}
            aria-label="Reminder message"
            rows={6}
            className="block w-full resize-y rounded-lg border border-border bg-surface p-2.5 text-[13px] leading-relaxed text-text focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/20 disabled:bg-surface-2/60"
          />
          <div className="flex flex-wrap gap-1.5">
            {NUDGE.buttons.map((b) => (
              <span key={b} className="rounded-md border border-[#4B53BC]/30 bg-[#4B53BC]/[0.06] px-2 py-1 text-[12px] font-semibold text-[#4B53BC]">
                {b}
              </span>
            ))}
            <span className="self-center text-[11.5px] text-text-subtle">Buttons inside the message</span>
          </div>
        </div>
        <div className="space-y-2">
          <div className="rounded-xl border border-border bg-surface-2/50 p-2.5 text-[12.5px]">
            <p className="flex items-center gap-1.5 font-semibold text-text">
              <CalendarClock className="h-3.5 w-3.5" aria-hidden="true" />
              Suggested send time
            </p>
            <p className="mt-0.5 text-text-muted">{NUDGE.suggested}</p>
          </div>
          {s.nudged ? (
            <p className="flex items-center gap-1.5 rounded-xl border border-success/35 bg-success/[0.07] p-2.5 text-[12.5px] font-semibold text-success" role="status">
              <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
              Sent {NUDGE.sentAt} in Teams
            </p>
          ) : (
            <div className="flex flex-col gap-1.5">
              <PrimaryButton onClick={() => sendNudge('now')}>
                <Send className="h-3.5 w-3.5" aria-hidden="true" />
                Send now
              </PrimaryButton>
              <SecondaryButton onClick={() => sendNudge('later')}>Send at 2 PM</SecondaryButton>
            </div>
          )}
        </div>
      </div>
    </Canvas>
  );
}
