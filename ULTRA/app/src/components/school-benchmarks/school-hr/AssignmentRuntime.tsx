import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { AlertTriangle, BookOpen, CheckCircle2, ChevronLeft, Upload, X } from 'lucide-react';
import IllustrativeDataChip from '@/components/common/IllustrativeDataChip';
import { closeThenFireChip } from '@/components/common/fireChip';
import { ASSIGNMENT, QUESTIONS, QUESTIONS_TOTAL, formatValue, validateAnswer } from '@/data/amisa/hr/assignment';
import { answeredCount, markSubmitted, markUploaded, setAnswer, setHrState, useHrState } from './hrState';
import { ReviewPanel, Field, Notice, UploadPanel } from './AssignmentRuntime.parts';

export interface AssignmentRuntimeProps {
  onClose: () => void;
}

/**
 * Ana Lucía's assignment — a questionnaire, not a chat.
 *
 * WHY AN OVERLAY, the same reasoning the DoIT Resident's survey records: this
 * collects answers, validates them, summarises them for review and submits.
 * Expressing that through the chat engine would force every answer option to
 * become a globally-unique chip label in one flat per-persona namespace, and a
 * numeric field with live validation does not fit a one-click-one-transition
 * model at all. The overlay costs zero shared edits.
 *
 * It portals to document.body: PersonaWorkspace renders `overlayComponent` as
 * an ordinary in-flow sibling inside an overflow-hidden flex column, so a
 * merely position:fixed child can still be clipped. Same precedent as the ESFCU
 * deck and the VOCE survey.
 *
 * THREE BEATS THIS SCREEN EXISTS FOR:
 *   1. The definition is beside the question, not in a handbook.
 *   2. Narrative text in a numeric field is refused before it can be submitted.
 *   3. The school decides what leaves the school, on a review step it cannot
 *      skip past.
 */
export default function AssignmentRuntime({ onClose }: AssignmentRuntimeProps) {
  const hr = useHrState();
  const { step, submitted, uploaded } = hr;
  // The store is plain JS and seeds these as `{}`; they are keyed by question id and share key.
  const answers = hr.answers as Record<string, string>;
  const shares = hr.shares as Record<string, boolean>;
  const [draft, setDraft] = useState('');
  const [touched, setTouched] = useState(false);
  const [showUpload, setShowUpload] = useState(false);
  const panelRef = useRef<HTMLDivElement>(null);
  const restoreTo = useRef<Element | null>(null);

  // `step` runs 0..QUESTIONS.length, where the last index is the review step.
  const onReview = step >= QUESTIONS.length;
  const question = onReview ? null : QUESTIONS[step];

  useEffect(() => {
    setDraft(question ? (answers[question.id] ?? '') : '');
    setTouched(false);
    setShowUpload(false);
    // Only when the step changes — re-syncing on every answers change would
    // fight the user's own typing.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [step]);

  useEffect(() => {
    restoreTo.current = document.activeElement;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        onClose?.();
      }
    };
    window.addEventListener('keydown', onKey);
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    panelRef.current?.focus({ preventScroll: true });
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = previousOverflow;
      if (restoreTo.current instanceof HTMLElement) restoreTo.current.focus({ preventScroll: true });
    };
  }, [onClose]);

  const result = useMemo(
    () => (question ? validateAnswer(question, draft) : null),
    [question, draft],
  );

  const commit = useCallback(() => {
    if (!question) return;
    setTouched(true);
    if (!result?.valid) return;
    setAnswer(question.id, result.normalised ?? draft);
    setHrState({ step: step + 1 });
  }, [question, result, draft, step]);

  const answered = answeredCount();
  const progress = Math.round((answered / QUESTIONS_TOTAL) * 100);

  return createPortal(
    <div
      role="presentation"
      className="fixed inset-0 z-[2147483100] flex items-start justify-center overflow-y-auto bg-[rgba(10,11,9,0.62)] p-4 sm:p-6"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose?.();
      }}
    >
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-label={`${ASSIGNMENT.office} assignment`}
        tabIndex={-1}
        className="my-auto w-full max-w-2xl rounded-2xl border border-border bg-surface shadow-2xl outline-none"
      >
        {/* ── Header: what she owns, and only what she owns ── */}
        <div className="border-b border-border-subtle px-5 py-4">
          <div className="mb-2 flex items-start justify-between gap-3">
            <div className="min-w-0">
              <p className="text-[10.5px] font-semibold uppercase tracking-[0.08em] text-brand">
                Your assignment · {ASSIGNMENT.office}
              </p>
              <h2 className="mt-0.5 text-[16px] font-semibold leading-snug text-text">
                {ASSIGNMENT.section}
              </h2>
              <p className="mt-0.5 text-[11.5px] text-text-muted">
                {ASSIGNMENT.school} · {QUESTIONS_TOTAL} questions · due {ASSIGNMENT.dueDate}
              </p>
            </div>
            <div className="flex flex-shrink-0 items-center gap-2">
              <IllustrativeDataChip size="sm" note="A fictional assignment at a fictional school." />
              <button
                type="button"
                onClick={onClose}
                aria-label="Close the assignment"
                className="flex h-8 w-8 items-center justify-center rounded-lg border border-border text-text-muted transition-colors hover:bg-surface-2 hover:text-text focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <div className="h-2 flex-1 overflow-hidden rounded-full bg-surface-2">
              <div
                className="h-full rounded-full bg-brand transition-[width] duration-300"
                style={{ width: `${progress}%` }}
                role="progressbar"
                aria-valuenow={progress}
                aria-valuemin={0}
                aria-valuemax={100}
                aria-label="Assignment progress"
              />
            </div>
            <span className="flex-shrink-0 text-[11.5px] font-medium text-text-muted">
              {answered} of {QUESTIONS_TOTAL}
            </span>
          </div>
          <p className="mt-1.5 text-[11px] text-text-muted">
            You can stop here and come back. Nothing is lost, and nothing is sent until you review
            it.
          </p>
        </div>

        {/* ── Body ── */}
        <div className="px-5 py-4">
          {submitted ? (
            <SubmittedPanel onClose={onClose} />
          ) : onReview ? (
            <ReviewPanel shares={shares} answers={answers} onBack={() => setHrState({ step: QUESTIONS.length - 1 })} />
          ) : (
            <>
              {/* Not on the review step, so `step` indexes a question and `question` is set. */}
              <p className="mb-1 text-[10.5px] font-semibold uppercase tracking-[0.08em] text-text-muted">
                Question {question!.label} of {QUESTIONS_TOTAL}
              </p>
              <p className="mb-3 text-[15px] font-medium leading-snug text-text">{question!.text}</p>

              {question!.definition && (
                <div className="mb-3 rounded-lg border border-info/25 bg-info/[0.06] px-3 py-2">
                  <div className="mb-0.5 flex items-center gap-1.5">
                    <BookOpen className="h-3.5 w-3.5 flex-shrink-0 text-info" aria-hidden="true" />
                    <span className="text-[10px] font-semibold uppercase tracking-[0.08em] text-info">
                      What counts here
                    </span>
                  </div>
                  <p className="text-[13px] leading-relaxed text-text">{question!.definition}</p>
                </div>
              )}

              {/*
                A real <form>, so Enter submits NATIVELY rather than through a
                keydown handler. Typing a salary and pressing Enter is the most
                natural interaction in this whole flow, and a keydown listener
                is the fragile way to catch it — ChatInput uses a form for the
                same reason. `noValidate` because the validation that matters is
                ours: the browser's would reject "1,100" that we standardise.
              */}
              <form
                noValidate
                onSubmit={(e) => {
                  e.preventDefault();
                  commit();
                }}
              >
                <Field
                  question={question!}
                  value={draft}
                  onChange={setDraft}
                  onSubmit={commit}
                  invalid={touched && !result?.valid}
                />
                {/* Submits the form on Enter; the visible control is in the footer. */}
                <button type="submit" className="sr-only" tabIndex={-1} aria-hidden="true">
                  Save this answer
                </button>
              </form>

              {touched && !result?.valid && result?.message && (
                <Notice tone="error" icon={AlertTriangle}>
                  {result.message}
                </Notice>
              )}
              {result?.valid && result?.questioned && draft.trim() !== '' && (
                <Notice tone="warn" icon={AlertTriangle}>
                  {result.message}
                </Notice>
              )}
              {result?.valid && !result?.questioned && result?.message && (
                <Notice tone="ok" icon={CheckCircle2}>
                  {result.message}
                </Notice>
              )}

              {/* The spreadsheet path — offered on the salary questions only. */}
              {question!.type === 'currency' && (
                <div className="mt-3">
                  {showUpload ? (
                    <UploadPanel
                      uploaded={uploaded}
                      onMap={() => {
                        markUploaded();
                        setDraft('34600');
                      }}
                      onCancel={() => setShowUpload(false)}
                    />
                  ) : (
                    <button
                      type="button"
                      onClick={() => setShowUpload(true)}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-border px-3 py-1.5 text-[12px] font-medium text-text transition-colors hover:bg-surface-2 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
                    >
                      <Upload className="h-3.5 w-3.5" aria-hidden="true" />
                      Upload instead — it is already in a spreadsheet
                    </button>
                  )}
                </div>
              )}
            </>
          )}
        </div>

        {/* ── Footer ── */}
        {!submitted && (
          <div className="flex items-center justify-between gap-3 border-t border-border-subtle px-5 py-3">
            <button
              type="button"
              disabled={step === 0}
              onClick={() => setHrState({ step: Math.max(0, step - 1) })}
              className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-[12.5px] font-medium text-text-muted transition-colors hover:bg-surface-2 hover:text-text disabled:cursor-not-allowed disabled:opacity-40 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
            >
              <ChevronLeft className="h-3.5 w-3.5" aria-hidden="true" />
              Back
            </button>

            {onReview ? (
              <button
                type="button"
                onClick={markSubmitted}
                className="rounded-lg bg-brand px-4 py-2 text-[13px] font-semibold text-white transition-opacity hover:opacity-90 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
              >
                Submit to AMISA
              </button>
            ) : (
              <button
                type="button"
                onClick={commit}
                className="rounded-lg bg-brand px-4 py-2 text-[13px] font-semibold text-white transition-opacity hover:opacity-90 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
              >
                {step === QUESTIONS.length - 1 ? 'Review and submit' : 'Next'}
              </button>
            )}
          </div>
        )}
      </div>
    </div>,
    document.body,
  );
}

function SubmittedPanel({ onClose }: AssignmentRuntimeProps) {
  const answers = useHrState().answers as Record<string, string>;
  const salary = answers.q5;
  return (
    <div className="py-2 text-center">
      <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-success/10">
        <CheckCircle2 className="h-6 w-6 text-success" aria-hidden="true" />
      </div>
      <h3 className="text-[16px] font-semibold text-text">Submitted</h3>
      <p className="mx-auto mt-1 max-w-sm text-[12.5px] leading-relaxed text-text-muted">
        Timestamped and logged. AMISA has your aggregated figures
        {salary ? ` — including ${formatValue(QUESTIONS[4], salary)} at a master's degree with three years` : ''}. Your
        individual staff records never left the school.
      </p>
      {/*
        Closes the overlay AND advances the thread, rather than dropping her
        back on the turn she left. The label must stay identical to the chip on
        `hr_reopen` — amisaFlows.test asserts every offered chip is routed, and
        fireChip matches on exact text.
      */}
      <button
        type="button"
        onClick={() => closeThenFireChip(onClose, "See my school's data")}
        className="mt-4 rounded-lg bg-brand px-4 py-2 text-[13px] font-semibold text-white transition-opacity hover:opacity-90 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
      >
        See my school's data
      </button>
    </div>
  );
}
