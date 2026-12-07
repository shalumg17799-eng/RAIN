/** Components split out of AssignmentRuntime.tsx to keep it under 400 lines; behaviour unchanged. */
import { QUESTIONS, SHARE_CHOICES, UPLOAD_COLUMNS } from '@/data/amisa/hr/assignment';
import { Check, Info, Lock } from 'lucide-react';
import { toggleShare } from './hrState';
import { NOTICE_TONES, NOTICE_ICONS } from './AssignmentRuntime.lib';
import type { ReactNode } from 'react';
import type { LucideIcon } from 'lucide-react';
import type { AssignmentQuestion } from '@/data/amisa/hr/assignment';

export interface FieldProps {
  question: AssignmentQuestion;
  value: string;
  onChange: (value: string) => void;
  onSubmit: () => void;
  invalid?: boolean;
}

export interface NoticeProps {
  tone: keyof typeof NOTICE_TONES;
  icon: LucideIcon;
  children?: ReactNode;
}

export interface UploadPanelProps {
  uploaded: boolean;
  onMap: () => void;
  onCancel: () => void;
}

export interface ReviewPanelProps {
  /** Share decisions, by share-choice key. */
  shares: Record<string, boolean>;
  /** Answers so far, by question id. */
  answers: Record<string, string>;
  onBack: () => void;
}

/* ── Parts ─────────────────────────────────────────────────────────── */
export function Field({ question, value, onChange, onSubmit, invalid }: FieldProps) {
  const id = `amisa-q-${question.id}`;
  const base = `w-full rounded-xl border-2 bg-surface px-3.5 py-2.5 text-[14px] text-text transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand ${
    invalid ? 'border-critical' : 'border-border focus:border-brand/60'
  }`;

  if (question.type === 'singleselect') {
    // Every singleselect question in the assignment carries its options.
    return (
      <div className="space-y-2" role="radiogroup" aria-label={question.text}>
        {question.options!.map((option) => {
          const selected = value === option;
          return (
            <button
              key={option}
              type="button"
              role="radio"
              aria-checked={selected}
              onClick={() => onChange(option)}
              className={`flex min-h-[44px] w-full items-center gap-3 rounded-xl border-2 px-3.5 py-2.5 text-left text-[14px] transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand ${
                selected
                  ? 'border-brand bg-brand/[0.06] font-semibold text-text'
                  : 'border-border bg-surface text-text hover:border-brand/45'
              }`}
            >
              <span
                aria-hidden="true"
                className={`flex h-[19px] w-[19px] flex-shrink-0 items-center justify-center rounded-full border-2 ${selected ? 'border-brand' : 'border-border'}`}
              >
                {selected && <span className="h-[9px] w-[9px] rounded-full bg-brand" />}
              </span>
              {option}
            </button>
          );
        })}
      </div>
    );
  }

  if (question.type === 'open') {
    return (
      <textarea
        id={id}
        rows={3}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder="Optional — anything that would help AMISA read your numbers correctly."
        className={base}
      />
    );
  }

  return (
    <div className="relative">
      <input
        id={id}
        type="text"
        inputMode="decimal"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === 'Enter') onSubmit();
        }}
        aria-invalid={invalid || undefined}
        placeholder={question.type === 'currency' ? 'e.g. 34800' : question.type === 'percent' ? 'e.g. 6.5' : 'e.g. 86'}
        className={`${base} ${question.unit ? 'pr-16' : ''}`}
      />
      {question.unit && (
        <span className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-[12px] font-medium text-text-subtle">
          {question.unit}
        </span>
      )}
    </div>
  );
}

export function Notice({ tone, icon: Icon, children }: NoticeProps) {
  return (
    <div className={`mt-2.5 flex items-start gap-2 rounded-lg border px-3 py-2 ${NOTICE_TONES[tone]}`}>
      <Icon className={`mt-px h-4 w-4 flex-shrink-0 ${NOTICE_ICONS[tone]}`} aria-hidden="true" />
      <p className="text-[13px] leading-relaxed">{children}</p>
    </div>
  );
}

/** The spreadsheet path: map three columns once, same validation on every row. */
export function UploadPanel({ uploaded, onMap, onCancel }: UploadPanelProps) {
  return (
    <div className="rounded-xl border border-border bg-surface-2 p-3.5">
      <div className="mb-2 flex items-center justify-between gap-2">
        <p className="text-[12.5px] font-semibold text-text">salary-scale-2026.xlsx · 96 rows</p>
        <button
          type="button"
          onClick={onCancel}
          className="text-[11.5px] font-medium text-text-muted hover:text-text focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
        >
          Cancel
        </button>
      </div>
      <ul className="mb-2.5 space-y-1">
        {UPLOAD_COLUMNS.map((col) => (
          <li key={col.source} className="flex items-start gap-2 text-[12px]">
            {col.status === 'matched' ? (
              <Check className="mt-px h-3.5 w-3.5 flex-shrink-0 text-success" aria-hidden="true" />
            ) : (
              <Info className="mt-px h-3.5 w-3.5 flex-shrink-0 text-warning" aria-hidden="true" />
            )}
            <span className="text-text-muted">
              <span className="font-medium text-text">{col.source}</span> → {col.maps}
            </span>
          </li>
        ))}
      </ul>
      {uploaded ? (
        <p className="text-[13px] leading-relaxed text-text">
          Mapped. The same validation ran on all 96 rows — 94 passed, and 2 were held because the
          column is labelled COP against a field defined in USD. Nothing was converted on a guess.
        </p>
      ) : (
        <button
          type="button"
          onClick={onMap}
          className="rounded-lg bg-brand px-3 py-1.5 text-[12.5px] font-semibold text-white transition-opacity hover:opacity-90 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
        >
          Map these columns
        </button>
      )}
      <p className="mt-2 text-[11px] italic text-text-muted">
        Mapped once, then remembered. Next August she retypes none of it.
      </p>
    </div>
  );
}

/** The review step: what leaves the school, decided by the school. */
export function ReviewPanel({ shares, answers, onBack }: ReviewPanelProps) {
  return (
    <div>
      <p className="mb-1 text-[10.5px] font-semibold uppercase tracking-[0.08em] text-text-muted">
        Before anything leaves this school
      </p>
      <h3 className="mb-1 text-[15px] font-semibold text-text">You choose what is shared</h3>
      <p className="mb-3 text-[13px] leading-relaxed text-text-muted">
        Not shared by default. Shared by decision.
      </p>

      <ul className="mb-3 divide-y divide-border-subtle">
        {SHARE_CHOICES.map((choice) => {
          const on = !!shares[choice.key];
          const id = `amisa-share-${choice.key}`;
          return (
            <li key={choice.key} className="flex items-start gap-3 py-2.5">
              {choice.shareable ? (
                <input
                  type="checkbox"
                  id={id}
                  checked={on}
                  onChange={() => toggleShare(choice.key)}
                  className="mt-0.5 h-4 w-4 flex-shrink-0 cursor-pointer accent-[var(--color-brand)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
                />
              ) : (
                <span
                  className="mt-0.5 flex h-4 w-4 flex-shrink-0 items-center justify-center rounded border border-border bg-surface-2"
                  title="Stays at the school. Not a setting."
                >
                  <Lock className="h-2.5 w-2.5 text-text-subtle" aria-hidden="true" />
                </span>
              )}
              <label htmlFor={choice.shareable ? id : undefined} className={choice.shareable ? 'min-w-0 flex-1 cursor-pointer' : 'min-w-0 flex-1'}>
                <span className="flex flex-wrap items-center gap-2">
                  <span className="text-[13px] font-semibold text-text">{choice.label}</span>
                  {!choice.shareable && (
                    <span className="inline-flex items-center rounded-full border border-border bg-surface-2 px-2 py-0.5 text-[10px] font-semibold text-text-subtle">
                      Stays here
                    </span>
                  )}
                </span>
                <span className="mt-0.5 block text-[13px] leading-relaxed text-text-muted">
                  {choice.detail}
                </span>
              </label>
            </li>
          );
        })}
      </ul>

      <div className="mb-3 rounded-lg border border-brand/20 bg-brand/[0.05] px-3 py-2.5">
        <p className="mb-0.5 text-[10px] font-semibold uppercase tracking-[0.08em] text-brand">
          The school owns the data. The association sees the answer.
        </p>
        <p className="text-[13px] leading-relaxed text-text">
          {QUESTIONS.filter((q) => answers[q.id]).length} answers are ready to send as aggregated
          figures. Individual staff records are not in this submission and cannot be added to it.
        </p>
      </div>

      <button
        type="button"
        onClick={onBack}
        className="text-[12px] font-medium text-text-muted underline-offset-2 hover:text-text hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
      >
        Go back and change an answer
      </button>
    </div>
  );
}
