import { useEffect, useState } from 'react';
import { GitCompareArrows, RefreshCw, CheckCircle2, BellRing, Timer, Loader2, Link2, Sparkles } from 'lucide-react';
import TrainingCard from '@/components/workforce-training/shared/TrainingCard';
import { Meta, Pill, AppliedByRow, type PillTone } from '@/components/workforce-training/shared/TrainingBits';
import {
  SOP,
  SOP_CHANGE,
  COMPANY,
  DEMO_TODAY_DATE,
  pc9Totals,
  untouchedByRevD,
  MODULE_LESSONS,
  INSTRUCTIONAL_DESIGNER,
} from '@/data/corven/_shared/constants';
import {
  getSopDiffInput,
  type SopDiffQuestion,
  type SopDiffResult,
  type SopDiffSlide,
} from '@/data/corven/_shared/courses/sopRevD';
import { now } from '@core/clock';
import { useSopDiffState, showFallback, type SopDiffState } from './sopDiffState';

/**
 * The update loop, rev C to rev D, as Claude actually works it out.
 *
 * Neither card knows the answer in advance. They render what the comparison
 * in `sopDiffState` returned: the changed step, who it applies to, and every
 * slide it rewrote, against the course as it stood before. When the run could
 * not happen they render the committed answer and say so in the status row,
 * so the room is never shown a prepared answer as if it were live.
 *
 * Who it touches (the four buckets) is not the model's: it comes from the LMS
 * and the equipment register, and appears once the comparison has said which
 * units the step applies to.
 */

const input = getSopDiffInput();

const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const recordedOn = (iso: string): string => {
  const d = new Date(iso);
  return Number.isNaN(d.getTime()) ? '' : `${MONTHS[d.getMonth()]} ${d.getDate()}, ${d.getFullYear()}`;
};

/** Where the answer came from, said plainly, with the way out while it runs. */
function RunStatus({ diff }: { diff: SopDiffState }) {
  const [tick, setTick] = useState(() => now());
  const running = diff.status === 'running';
  useEffect(() => {
    if (!running) return undefined;
    const t = setInterval(() => setTick(now()), 1000);
    return () => clearInterval(t);
  }, [running]);

  if (diff.status === 'idle') return null;
  if (running) {
    const secs = Math.max(0, Math.round((tick - diff.startedAt) / 1000));
    return (
      <div className="mb-3 flex flex-wrap items-center gap-x-3 gap-y-2 rounded-lg border border-brand/25 bg-brand/[0.05] px-3 py-2" role="status">
        <Loader2 className="h-4 w-4 flex-shrink-0 animate-spin text-brand motion-reduce:animate-none" aria-hidden="true" />
        <p className="min-w-0 flex-1 text-[12.5px] text-text">
          Claude is reading both revisions and all {input.course.slides.length} slides of the course
          <span className="ml-1.5 tabular-nums text-text-muted">{secs} s</span>
        </p>
        <button
          type="button"
          onClick={() => showFallback('The presenter chose not to wait')}
          className="cursor-pointer text-[12px] font-medium text-text-muted underline decoration-border underline-offset-2 hover:text-brand"
        >
          Use the prepared result
        </button>
      </div>
    );
  }
  if (diff.status === 'live') {
    const reused = diff.reusedAfterMs;
    const mins = reused === null ? 0 : Math.max(1, Math.round(reused / 60_000));
    return (
      <div className="mb-3 flex flex-wrap items-center gap-2 text-[12px] text-text-muted">
        <Pill tone={reused === null ? 'good' : 'muted'}>{reused === null ? 'Live' : 'Recent run'}</Pill>
        <span>
          {reused === null ? 'Compared just now' : `Compared ${mins} ${mins === 1 ? 'minute' : 'minutes'} ago`} by {diff.model}, in{' '}
          {Math.round(diff.ms / 1000)} seconds
          {reused !== null && '. The comparison runs at most once every ten minutes'}
        </span>
      </div>
    );
  }
  const p = diff.provenance;
  return (
    <div className="mb-3 flex flex-wrap items-center gap-2 text-[12px] text-text-muted">
      <Pill tone="muted">{p?.kind === 'recorded' ? 'Recorded run' : 'Prepared result'}</Pill>
      <span>
        {p?.kind === 'recorded' ? `${p.model}, ${recordedOn(p.recordedAt)}. ` : 'Not a live run. '}
        {diff.reason}.
      </span>
    </div>
  );
}

/**
 * The SOP revision and who it touches. The diff is what the comparison found;
 * the impact is four buckets that sum to the whole company, and showing the
 * 15,388 who are NOT touched is the point.
 */
export function SopChangeCard() {
  const diff = useSopDiffState();
  const r = diff.result;
  const { gap } = pc9Totals();
  const buckets: Array<{ n: number; label: string; detail: string; tone: PillTone }> = [
    { n: SOP_CHANGE.reflagged, label: 'Re-flagged', detail: `Completed rev ${SOP.currentRev} on units with the accumulator package · ${SOP_CHANGE.deltaMinutes}-minute update`, tone: 'warn' },
    { n: gap, label: 'Auto-updated', detail: `Assigned, not started · they simply get rev ${SOP.nextRev}`, tone: 'info' },
    { n: SOP_CHANGE.noAction, label: 'No action', detail: `Completed rev ${SOP.currentRev} on units without the package`, tone: 'muted' },
    { n: untouchedByRevD(), label: 'Untouched', detail: 'Everyone not on a PC-9 fleet', tone: 'muted' },
  ];

  return (
    <TrainingCard
      eyebrow={`Change feed · ${SOP_CHANGE.issued} · ${SOP_CHANGE.issuedBy}`}
      title={`${SOP.id}: rev ${SOP.currentRev} → rev ${SOP.nextRev}`}
      intro={SOP_CHANGE.reason}
      source="Change Feed · SOP and Equipment Document Library · Learning Management System"
      freshness={SOP_CHANGE.issued}
    >
      <RunStatus diff={diff} />

      {r && (
        <>
          <p className="mb-3 text-[13px] leading-relaxed text-text">{r.summary}</p>
          <div className="space-y-2">
            {r.changed_steps.map((c) => (
              <div key={c.step} className="rounded-lg border border-border-subtle">
                <div className="flex items-center gap-2 border-b border-border-subtle px-3 py-2">
                  <GitCompareArrows className="h-4 w-4 text-text-subtle" aria-hidden="true" />
                  <p className="text-[12px] font-semibold text-text">Step {c.step}</p>
                </div>
                <div className="space-y-1.5 px-3 py-2.5 text-[12.5px] leading-relaxed">
                  <p className="rounded-md bg-critical/[0.06] px-2 py-1 text-text-muted line-through decoration-critical/60">
                    {c.before}
                  </p>
                  <p className="rounded-md bg-success/[0.08] px-2 py-1 text-text">{c.after}</p>
                  <p className="px-2 text-[12px] text-text-muted">{c.what_changed}</p>
                </div>
              </div>
            ))}
          </div>
          {r.applies_to && (
            <p className="mt-2 text-[12px] text-text-muted">
              <span className="font-semibold text-text">Applies to:</span> {r.applies_to}
            </p>
          )}

          <p className="mb-2 mt-3 text-[10.5px] font-semibold uppercase tracking-[0.06em] text-text-muted">
            Who it touches · {COMPANY.employees.toLocaleString()} employees · from the LMS and the equipment register
          </p>
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            {buckets.map((b) => (
              <div key={b.label} className="rounded-lg border border-border-subtle bg-surface-2 px-3 py-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[18px] font-semibold tabular-nums text-text">{b.n.toLocaleString()}</span>
                  <Pill tone={b.tone}>{b.label}</Pill>
                </div>
                <p className="mt-0.5 text-[11.5px] leading-snug text-text-muted">{b.detail}</p>
              </div>
            ))}
          </div>
        </>
      )}
    </TrainingCard>
  );
}

const slideAt = (id: string) => input.course.slides.find((s) => s.id === id);
const slideNumber = (id: string) => input.course.slides.findIndex((s) => s.id === id) + 1;

interface VersionProps {
  label: string;
  tone?: 'before' | 'after';
  heading?: string;
  lines: string[];
  callout?: string;
}

/** One column of a before/after pair. */
function Version({ label, tone, heading, lines, callout }: VersionProps) {
  return (
    <div className={`rounded-md px-2.5 py-2 ${tone === 'after' ? 'bg-success/[0.08]' : 'bg-surface-2'}`}>
      <p className="mb-1 text-[10px] font-semibold uppercase tracking-[0.06em] text-text-muted">{label}</p>
      {heading && <p className="text-[12.5px] font-semibold leading-snug text-text">{heading}</p>}
      {lines.length > 0 && (
        <ul className="mt-1 space-y-0.5 text-[12px] leading-snug text-text-muted">
          {lines.map((l, i) => (
            <li key={`${i}-${l}`}>{l}</li>
          ))}
        </ul>
      )}
      {callout && <p className="mt-1 text-[12px] font-medium leading-snug text-text">{callout}</p>}
    </div>
  );
}

/** A rewritten slide: why, then the text before and after. */
function RewrittenSlide({ s }: { s: SopDiffSlide }) {
  const before = slideAt(s.slide_id);
  const points = s.points ?? [];
  const hotspots = before?.hotspots ?? [];
  const changedPoints = new Set(points.map((p) => p.n));
  const beforePoints = hotspots.filter((h) => changedPoints.has(h.n)).map((h) => `${h.n}. ${h.label}: ${h.detail}`);
  const afterPoints = points.map((p) => `${p.n}. ${hotspots.find((h) => h.n === p.n)?.label}: ${p.detail}`);
  return (
    <details className="group rounded-lg border border-border-subtle">
      <summary className="flex cursor-pointer list-none items-start gap-2 px-3 py-2 text-[12.5px]">
        <RefreshCw className="mt-0.5 h-3.5 w-3.5 flex-shrink-0 text-warning" aria-hidden="true" />
        <span className="min-w-0 flex-1">
          <span className="font-semibold text-text">Slide {slideNumber(s.slide_id)}</span>
          <span className="text-text-muted"> · {s.reason}</span>
        </span>
        <span className="flex-shrink-0 text-[11px] text-brand group-open:hidden">Compare</span>
      </summary>
      <div className="grid grid-cols-1 gap-2 border-t border-border-subtle px-3 py-2.5 sm:grid-cols-2">
        <Version label={`Version 1.0, rev ${SOP.currentRev}`} heading={before?.heading} lines={[...(before?.body ?? []), ...beforePoints]} callout={before?.callout} />
        <Version label={`Draft 1.1, rev ${SOP.nextRev}`} tone="after" heading={s.heading} lines={[...(s.body ?? []), ...afterPoints]} callout={s.callout} />
      </div>
      {s.narration && (
        <p className="border-t border-border-subtle px-3 py-2 text-[11.5px] italic leading-relaxed text-text-muted">Narration: {s.narration}</p>
      )}
    </details>
  );
}

/** A replaced knowledge-check question, before and after. */
function ReplacedQuestion({ q }: { q: SopDiffQuestion }) {
  const before = input.course.knowledgeCheck.find((k) => k.question === q.question);
  const mark = (options: ReadonlyArray<string>, answer: number) => options.map((o, i) => (i === answer ? `${o} (correct)` : o));
  return (
    <details className="group rounded-lg border border-border-subtle">
      <summary className="flex cursor-pointer list-none items-start gap-2 px-3 py-2 text-[12.5px]">
        <RefreshCw className="mt-0.5 h-3.5 w-3.5 flex-shrink-0 text-warning" aria-hidden="true" />
        <span className="min-w-0 flex-1">
          <span className="font-semibold text-text">Question {q.question}</span>
          <span className="text-text-muted"> · {q.reason}</span>
        </span>
        <span className="flex-shrink-0 text-[11px] text-brand group-open:hidden">Compare</span>
      </summary>
      <div className="grid grid-cols-1 gap-2 border-t border-border-subtle px-3 py-2.5 sm:grid-cols-2">
        <Version label={`Version 1.0, rev ${SOP.currentRev}`} heading={before?.q} lines={before ? mark(before.options, before.answer) : []} />
        <Version label={`Draft 1.1, rev ${SOP.nextRev}`} tone="after" heading={q.q} lines={mark(q.options, q.answer)} callout={q.why} />
      </div>
    </details>
  );
}

interface LessonRow {
  lesson: number;
  title: string;
  changed: boolean;
  follows: boolean;
  label: string;
}

/** What each lesson of the course is doing in this amendment. */
function lessonRows(r: SopDiffResult): LessonRow[] {
  const rows = [{ lesson: 0, title: 'Cover and objectives' }, ...MODULE_LESSONS.map((l, i) => ({ lesson: i + 1, title: l.title }))];
  const last = MODULE_LESSONS.length;
  return rows
    .map((row) => {
      const here = r.slides.filter((s) => s.lesson === row.lesson);
      const rewritten = here.filter((s) => s.action === 'rewrite').length;
      const questions = row.lesson === last ? r.questions.length : 0;
      const parts = [
        rewritten && `${rewritten} slide${rewritten > 1 ? 's' : ''} rewritten`,
        questions && `question ${r.questions.map((q) => q.question).join(', ')} replaced`,
        here.length > rewritten && 'step text follows the procedure',
      ].filter(Boolean);
      return { ...row, changed: rewritten + questions > 0, follows: here.length > rewritten, label: parts.join(' · ') };
    })
    .filter((row) => row.lesson > 0 || row.changed || row.follows);
}

/** The regeneration receipt: what changed, slide by slide, and what kept its completions. */
export function RegeneratedCard() {
  const diff = useSopDiffState();
  const r = diff.result;
  const rows = r ? lessonRows(r) : [];
  const changedLessons = rows.filter((row) => row.lesson > 0 && row.changed).length;
  const rewrites = r ? r.slides.filter((s) => s.action === 'rewrite') : [];

  return (
    <TrainingCard
      eyebrow={`Regenerated · rev ${SOP.nextRev} · draft 1.1 for review`}
      title={r ? `${changedLessons} of ${MODULE_LESSONS.length} lessons changed, the rest kept as they were` : 'Regenerating from the comparison'}
      source="SOP and Equipment Document Library · Learning Management System"
      freshness={`Today, ${SOP_CHANGE.regeneratedAt}`}
      footer={
        <AppliedByRow
          who={INSTRUCTIONAL_DESIGNER.name}
          action="Sent back to review as an amendment"
          at={`${DEMO_TODAY_DATE} at ${SOP_CHANGE.regeneratedAt}`}
        />
      }
    >
      <RunStatus diff={diff} />

      {r && (
        <>
          <ol className="space-y-1">
            {rows.map((row) => (
              <li
                key={row.lesson}
                className={`flex items-center justify-between gap-2 rounded-md px-2.5 py-1.5 text-[12.5px] ${
                  row.changed ? 'border border-warning/35 bg-warning/[0.07]' : ''
                }`}
              >
                <span className="flex min-w-0 items-center gap-2">
                  {row.changed ? (
                    <Sparkles className="h-3.5 w-3.5 flex-shrink-0 text-warning" aria-hidden="true" />
                  ) : row.follows ? (
                    <Link2 className="h-3.5 w-3.5 flex-shrink-0 text-brand" aria-hidden="true" />
                  ) : (
                    <CheckCircle2 className="h-3.5 w-3.5 flex-shrink-0 text-success" aria-hidden="true" />
                  )}
                  <span className={`truncate ${row.changed ? 'font-semibold text-text' : 'text-text-muted'}`}>
                    {row.lesson ? `${row.lesson}. ` : ''}
                    {row.title}
                  </span>
                </span>
                <span className="flex-shrink-0 text-right text-[11px] text-text-muted">{row.label || 'Unchanged · completions kept'}</span>
              </li>
            ))}
          </ol>

          {(rewrites.length > 0 || r.questions.length > 0) && (
            <>
              <p className="mb-2 mt-3 text-[10.5px] font-semibold uppercase tracking-[0.06em] text-text-muted">
                What changed, for review
              </p>
              <div className="space-y-1.5">
                {rewrites.map((s) => (
                  <RewrittenSlide key={s.slide_id} s={s} />
                ))}
                {r.questions.map((q) => (
                  <ReplacedQuestion key={q.question} q={q} />
                ))}
              </div>
            </>
          )}

          <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-3">
            <Meta icon={RefreshCw} label="Re-flagged" value={`${SOP_CHANGE.reflagged} · due ${SOP_CHANGE.reflagDue}`} />
            <Meta icon={Timer} label="Update length" value={`${SOP_CHANGE.deltaMinutes} minutes`} />
            <Meta icon={BellRing} label="Supervisors told" value={`${SOP_CHANGE.supervisorsNotified}, with names`} />
          </div>
        </>
      )}
    </TrainingCard>
  );
}
