/** Components split out of DraftSurveyPanel.tsx to keep it under 400 lines; behaviour unchanged. */
import { useEffect, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import { SURVEY_2, generateOptions } from '@/data/doit/_shared/constants';
import { Sparkles, Wand2 } from 'lucide-react';

/** The small square controls on a question row. */
export interface IconButtonProps {
  onClick: () => void;
  disabled?: boolean;
  label: string;
  expanded?: boolean;
  danger?: boolean;
  children?: ReactNode;
}

export function IconButton({ onClick, disabled, label, expanded, danger, children }: IconButtonProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-label={label}
      aria-expanded={expanded}
      className={`flex h-7 w-7 flex-shrink-0 items-center justify-center rounded-md text-text-subtle disabled:opacity-30 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand ${
        danger
          ? 'enabled:hover:bg-critical/10 enabled:hover:text-critical'
          : 'enabled:hover:bg-surface-2 enabled:hover:text-text'
      }`}
    >
      {children}
    </button>
  );
}

/** Removing a question is destructive and unlabelled buttons are easy to hit. */
export interface ConfirmDeleteProps {
  num: number;
  onConfirm: () => void;
  onCancel: () => void;
}

export function ConfirmDelete({ num, onConfirm, onCancel }: ConfirmDeleteProps) {
  return (
    <div className="mt-2 flex flex-wrap items-center gap-2 rounded-lg border border-critical/30 bg-critical/[0.06] px-2.5 py-2">
      <p className="min-w-0 flex-1 text-[11.5px] text-text">Remove question {num} from the draft?</p>
      <button
        type="button"
        onClick={onConfirm}
        className="min-h-[28px] rounded-md bg-critical px-2.5 text-[11px] font-semibold text-white hover:opacity-90 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
      >
        Remove
      </button>
      <button
        type="button"
        onClick={onCancel}
        className="min-h-[28px] rounded-md border border-border px-2.5 text-[11px] font-semibold text-text-muted hover:bg-surface-2 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
      >
        Keep it
      </button>
    </div>
  );
}

export interface InlineEditProps {
  value: string;
  onChange: (value: string) => void;
  onCommit: () => void;
  onCancel: () => void;
  label: string;
}

export function InlineEdit({ value, onChange, onCommit, onCancel, label }: InlineEditProps) {
  const inputRef = useRef<HTMLInputElement>(null);

  // Focus follows the click that opened this field. Imperative rather than the
  // autoFocus attribute, which jsx-a11y flags on sight.
  useEffect(() => {
    inputRef.current?.select();
  }, []);

  return (
    <div className="flex min-w-0 flex-1 items-center gap-1.5">
      <input
        ref={inputRef}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === 'Enter') onCommit();
          if (e.key === 'Escape') onCancel();
        }}
        onBlur={onCommit}
        aria-label={label}
        className="min-w-0 flex-1 rounded border border-brand/45 bg-surface px-2 py-1 text-[12px] text-text focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-brand"
      />
    </div>
  );
}

/**
 * Finishing a question that has no options.
 *
 * The author DESCRIBES the kind of options they want and VOCE writes them — it
 * does not ask the author to type the options themselves. That was the previous
 * design and it inverted the product's own claim: a comma-separated text field
 * is a worse text field, not AI assistance.
 *
 * The generated set is shown for review before it is accepted, with the name of
 * the scale VOCE picked, so the author can see what it understood and try again
 * rather than discovering the mismatch in the preview.
 */
export interface OptionsWizardProps {
  questionId: string;
  showSuggested: boolean;
  onUseSuggested: () => void;
  onGenerated: (options: string[]) => void;
}

export function OptionsWizard({ questionId, showSuggested, onUseSuggested, onGenerated }: OptionsWizardProps) {
  const [prompt, setPrompt] = useState('');
  const [result, setResult] = useState<ReturnType<typeof generateOptions> | null>(null);

  const generate = () => {
    if (!prompt.trim()) return;
    setResult(generateOptions(prompt));
  };

  return (
    <div className="mb-2 rounded-lg border border-brand/20 bg-brand/[0.05] p-2.5">
      <p className="mb-1.5 flex items-center gap-1.5 text-[11.5px] font-semibold text-brand">
        <Sparkles className="h-3.5 w-3.5" aria-hidden="true" /> This question has no answer options yet
      </p>

      {showSuggested && (
        <div className="mb-2.5 border-b border-brand/15 pb-2.5">
          <p className="mb-1.5 text-[11px] text-text-muted">
            Matched to your Q1 2025 permit survey, so the scale stays consistent:
          </p>
          <div className="mb-2 flex flex-wrap gap-1.5">
            {SURVEY_2.q7SuggestedOptions.map((option) => (
              <span key={option} className="rounded border border-brand/20 bg-surface px-2 py-0.5 text-[11px] font-medium text-brand">
                {option}
              </span>
            ))}
          </div>
          <button
            type="button"
            onClick={onUseSuggested}
            className="min-h-[32px] rounded-md bg-brand px-2.5 text-[11.5px] font-semibold text-white hover:bg-brand-hover focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
          >
            Use these four
          </button>
        </div>
      )}

      <label className="mb-1 block text-[11px] text-text-muted" htmlFor={`describe-${questionId}`}>
        Or tell me what kind of options you want and I will write them:
      </label>
      <div className="flex flex-wrap items-center gap-1.5">
        <input
          id={`describe-${questionId}`}
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') {
              e.preventDefault();
              generate();
            }
          }}
          placeholder="e.g. a four-point ease scale"
          className="min-w-0 flex-1 rounded-md border border-border bg-surface px-2 py-1.5 text-[11.5px] text-text focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-brand"
        />
        <button
          type="button"
          onClick={generate}
          disabled={!prompt.trim()}
          className="min-h-[32px] rounded-md border border-brand/40 px-2.5 text-[11.5px] font-semibold text-brand enabled:hover:bg-brand/[0.08] disabled:opacity-40 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
        >
          Generate options
        </button>
      </div>

      {result && (
        <div className="mt-2 rounded-md border border-border-subtle bg-surface p-2.5">
          <p className="mb-1.5 text-[11px] text-text-muted">
            I read that as <span className="font-semibold text-text">{result.recipe.label.toLowerCase()}</span>:
          </p>
          <div className="mb-2 flex flex-wrap gap-1.5">
            {result.options.map((option) => (
              <span key={option} className="rounded border border-border bg-surface-2 px-2 py-0.5 text-[11px] text-text">
                {option}
              </span>
            ))}
          </div>
          <div className="flex flex-wrap gap-1.5">
            <button
              type="button"
              onClick={() => onGenerated(result.options)}
              className="min-h-[32px] rounded-md bg-brand px-2.5 text-[11.5px] font-semibold text-white hover:bg-brand-hover focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
            >
              Use these
            </button>
            <button
              type="button"
              onClick={() => setResult(null)}
              className="min-h-[32px] rounded-md border border-border px-2.5 text-[11.5px] font-semibold text-text-muted hover:bg-surface-2 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
            >
              Describe it differently
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

/** VOCE flags a question as hard to read and offers alternatives. */
export interface Q5PlainLanguageProps {
  /** Index of the rewrite already taken, if any. */
  chosen: number | null;
  onChoose: (text: string, idx: number) => void;
  onDismiss: () => void;
}

export function Q5PlainLanguage({ chosen, onChoose, onDismiss }: Q5PlainLanguageProps) {
  return (
    <div className="rounded-lg border border-warning/30 bg-warning/[0.07] p-2.5">
      <p className="mb-1 flex items-center gap-1.5 text-[11.5px] font-semibold text-warning">
        <Wand2 className="h-3.5 w-3.5" aria-hidden="true" /> Plain-language suggestion
      </p>
      <p className="mb-2 text-[11.5px] leading-relaxed text-text-muted">
        This reads at about grade 11. Resident-facing questions should sit at grade 8 or below. Two
        shorter versions that keep the meaning:
      </p>
      <div className="space-y-1.5">
        {SURVEY_2.q5Rewrites.map((rewrite, idx) => (
          <button
            key={rewrite}
            type="button"
            onClick={() => onChoose(rewrite, idx)}
            aria-pressed={chosen === idx}
            className="block w-full rounded-md border border-border bg-surface px-2.5 py-1.5 text-left text-[12px] text-text hover:border-brand/45 hover:bg-brand/[0.04] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-brand"
          >
            {rewrite}
          </button>
        ))}
      </div>
      <button
        type="button"
        onClick={onDismiss}
        className="mt-1.5 rounded px-1.5 py-1 text-[11px] font-semibold text-text-muted hover:text-text focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
      >
        Keep the original
      </button>
    </div>
  );
}
