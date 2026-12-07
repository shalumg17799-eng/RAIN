import { useEffect, useRef } from 'react';
import type { ReactNode } from 'react';
import { Check, Info, Volume2, Mic } from 'lucide-react';
import { ReferenceBadge, VerifiedBadge } from '@/components/surveys/shared/TrustBits';
import { NONE_OPTION, toggleMultiSelect } from '@/data/doit/resident/surveyLogic';

/**
 * The resident-facing primitives.
 *
 * Deliberately plain: a resident answering a government survey on a phone is not
 * the audience for the density the internal personas get. Every target clears
 * 44px, every control has a visible focus ring, and nothing depends on colour
 * alone to carry state.
 */

const OPTION_BASE =
  'flex min-h-[44px] w-full items-center gap-3 rounded-xl border-2 px-3.5 py-2.5 text-left text-[14px] transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand';

/** Single-choice options — scale, single-select and yes/no all share this. */
export interface ChoiceOptionsProps {
  options: string[];
  /** The option already chosen, if any. */
  value: string | null;
  onChoose: (option: string) => void;
  /** The group's accessible name. */
  name: string;
}

export function ChoiceOptions({ options, value, onChoose, name }: ChoiceOptionsProps) {
  return (
    <div className="space-y-2" role="radiogroup" aria-label={name}>
      {options.map((option) => {
        const selected = value === option;
        return (
          <button
            key={option}
            type="button"
            role="radio"
            aria-checked={selected}
            onClick={() => onChoose(option)}
            className={`${OPTION_BASE} ${
              selected
                ? 'border-brand bg-brand/[0.06] font-semibold text-text'
                : 'border-border bg-surface text-text hover:border-brand/45 hover:bg-brand/[0.03]'
            }`}
          >
            <span
              aria-hidden="true"
              className={`flex h-[19px] w-[19px] flex-shrink-0 items-center justify-center rounded-full border-2 ${
                selected ? 'border-brand' : 'border-border'
              }`}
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

/**
 * Multi-choice, with "None of these" mutually exclusive against everything else.
 * The exclusion lives in `toggleMultiSelect` so the web form enforces it the
 * same way rather than reimplementing it.
 */
export interface MultiSelectOptionsProps {
  options: string[];
  value?: string[];
  onChange: (value: string[]) => void;
  onSubmit: () => void;
  /** The group's accessible name. */
  name: string;
}

export function MultiSelectOptions({ options, value = [], onChange, onSubmit, name }: MultiSelectOptionsProps) {
  return (
    <div>
      <div className="space-y-2" role="group" aria-label={name}>
        {options.map((option) => {
          const selected = value.includes(option);
          const isNone = option === NONE_OPTION;
          return (
            <button
              key={option}
              type="button"
              aria-pressed={selected}
              onClick={() => onChange(toggleMultiSelect(value, option))}
              className={`${OPTION_BASE} ${
                selected
                  ? 'border-brand bg-brand/[0.06] font-semibold text-text'
                  : 'border-border bg-surface text-text hover:border-brand/45 hover:bg-brand/[0.03]'
              } ${isNone ? 'mt-1' : ''}`}
            >
              <span
                aria-hidden="true"
                className={`flex h-[19px] w-[19px] flex-shrink-0 items-center justify-center rounded border-2 ${
                  selected ? 'border-brand bg-brand text-white' : 'border-border'
                }`}
              >
                {selected && <Check className="h-3 w-3" strokeWidth={3} />}
              </span>
              {option}
            </button>
          );
        })}
      </div>
      <button
        type="button"
        onClick={onSubmit}
        disabled={value.length === 0}
        className="mt-3 min-h-[44px] w-full rounded-xl bg-brand px-4 text-[14px] font-semibold text-white transition-colors enabled:hover:bg-brand-hover disabled:opacity-40 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
      >
        {value.length === 0 ? 'Choose at least one' : 'Continue'}
      </button>
    </div>
  );
}

/** Free text. */
export interface OpenInputProps {
  value: string;
  onChange: (value: string) => void;
  onSubmit: () => void;
  placeholder?: string;
  label: string;
}

export function OpenInput({ value, onChange, onSubmit, placeholder, label }: OpenInputProps) {
  const ref = useRef<HTMLTextAreaElement>(null);
  useEffect(() => {
    ref.current?.focus({ preventScroll: true });
  }, []);

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        if (value.trim()) onSubmit();
      }}
    >
      <label className="sr-only" htmlFor="doit-open-answer">
        {label}
      </label>
      <textarea
        ref={ref}
        id="doit-open-answer"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            if (value.trim()) onSubmit();
          }
        }}
        rows={3}
        placeholder={placeholder}
        className="w-full resize-none rounded-xl border-2 border-border bg-surface px-3.5 py-2.5 text-[14px] leading-relaxed text-text placeholder:text-text-subtle focus-visible:border-brand focus-visible:outline-none"
      />
      <button
        type="submit"
        disabled={!value.trim()}
        className="mt-2 min-h-[44px] w-full rounded-xl bg-brand px-4 text-[14px] font-semibold text-white transition-colors enabled:hover:bg-brand-hover disabled:opacity-40 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
      >
        Continue
      </button>
    </form>
  );
}

/**
 * The per-answer receipt.
 *
 * Confidence appears ONLY when there was something to be confident about.
 *
 * This used to print "◉ AI Confidence: 93%" under every answer, including a
 * radio button the resident had tapped a moment earlier. Nothing had been
 * interpreted there — they picked the option themselves — so the number was
 * asserting doubt about a fact, and inviting them to doubt their own click. It
 * belongs to exactly one case: the resident SPOKE, and VOCE had to work out
 * which of the options they meant. Then the transcript is shown alongside the
 * score, so what is being expressed uncertainty about is visible.
 *
 * `onEdit` is wired through from the runtime rather than being a toast that
 * apologises for not existing.
 */
/** How a spoken answer was matched to one of the options. */
export interface Interpretation {
  /** What the resident said. */
  heard: string;
  /** The option it was recorded as. */
  mappedTo: string;
  /** Match confidence, as a percentage. */
  score: number;
}

export interface InterpretationRowProps {
  answer: string;
  aiNote?: string;
  /** Present only when the answer was spoken and had to be interpreted. */
  interpretation?: Interpretation | null;
  onEdit?: () => void;
}

export function InterpretationRow({ answer, aiNote, interpretation, onEdit }: InterpretationRowProps) {
  return (
    <div className="ml-1 border-l-2 border-border-subtle pl-3">
      {interpretation ? (
        <>
          <p className="text-[12px] italic leading-relaxed text-text-muted">
            You said “{interpretation.heard}”
          </p>
          <p className="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-[12.5px] text-text-muted">
            <span className="font-medium text-success">✓ Recorded as:</span>
            <span className="text-text">{answer}</span>
          </p>
          <p className="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-[12px] text-text-muted">
            <span>◉ AI Confidence: {interpretation.score}%</span>
            {onEdit && <ChangeButton onClick={onEdit} />}
          </p>
        </>
      ) : (
        <p className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[12.5px] text-text-muted">
          <span className="font-medium text-success">✓ Recorded:</span>
          <span className="text-text">{answer}</span>
          {onEdit && <ChangeButton onClick={onEdit} />}
        </p>
      )}
      {aiNote && <p className="mt-0.5 text-[12px] italic leading-relaxed text-text-muted">{aiNote}</p>}
    </div>
  );
}

export interface ChangeButtonProps {
  onClick: () => void;
}

function ChangeButton({ onClick }: ChangeButtonProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="rounded px-1 text-[12px] font-semibold text-brand underline decoration-dotted underline-offset-2 hover:text-brand-hover focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
    >
      Change
    </button>
  );
}

/** A matched clarification with a governed source behind it. */
/** A clarification's definition card (clarifications.json → entries[].card). */
export interface ClarificationCard {
  term: string;
  definition: string;
  example?: string;
}

export interface DefinitionCardProps {
  card: ClarificationCard;
  source?: string;
}

export function DefinitionCard({ card, source }: DefinitionCardProps) {
  return (
    <div className="rounded-xl border border-info/25 bg-info/[0.05] p-3.5">
      <div className="mb-2 flex flex-wrap items-center gap-1.5">
        <VerifiedBadge />
        <ReferenceBadge />
      </div>
      <p className="text-[13.5px] font-semibold text-text">{card.term}</p>
      <p className="mt-1 text-[13px] leading-relaxed text-text">{card.definition}</p>
      {card.example && (
        <p className="mt-2 rounded-lg bg-surface px-3 py-2 text-[12.5px] leading-relaxed text-text-muted">
          <span className="font-semibold text-text">For example:</span> {card.example}
        </p>
      )}
      {source && <p className="mt-2 text-[11px] text-text-subtle">Source: {source}</p>}
    </div>
  );
}

/**
 * A prose clarification. The `verified` flag is the whole point: a matched
 * answer carries badges and a source, and the fallback carries neither. That
 * contrast is what tells a resident which answers are grounded.
 */
export interface ClarificationBubbleProps {
  text?: string | null;
  verified?: boolean;
  source?: string;
}

export function ClarificationBubble({ text, verified, source }: ClarificationBubbleProps) {
  return (
    <div className={`rounded-xl border p-3.5 ${verified ? 'border-info/25 bg-info/[0.05]' : 'border-border bg-surface-2'}`}>
      {verified && (
        <div className="mb-2 flex flex-wrap items-center gap-1.5">
          <VerifiedBadge />
          <ReferenceBadge />
        </div>
      )}
      <p className="text-[13px] leading-relaxed text-text">{text}</p>
      {verified && source && <p className="mt-2 text-[11px] text-text-subtle">Source: {source}</p>}
    </div>
  );
}

/** A real progress ring, driven by position in the path actually taken. */
export interface ProgressRingProps {
  /** 1-based position in the path this resident is taking. */
  position: number;
  total: number;
}

export function ProgressRing({ position, total }: ProgressRingProps) {
  const pct = total ? Math.round((position / total) * 100) : 0;
  const radius = 15;
  const circumference = 2 * Math.PI * radius;

  return (
    <div className="flex items-center gap-2.5">
      <svg
        width="38"
        height="38"
        viewBox="0 0 38 38"
        role="img"
        aria-label={`Question ${position} of ${total}`}
      >
        <circle cx="19" cy="19" r={radius} fill="none" stroke="var(--color-border)" strokeWidth="3.5" />
        <circle
          cx="19"
          cy="19"
          r={radius}
          fill="none"
          stroke="var(--color-brand)"
          strokeWidth="3.5"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={circumference * (1 - pct / 100)}
          transform="rotate(-90 19 19)"
          className="[transition:stroke-dashoffset_400ms_ease]"
        />
      </svg>
      <span className="text-[12.5px] text-text-muted">
        Question <span className="font-semibold text-text">{position}</span> of {total}
      </span>
    </div>
  );
}

/** Read-aloud and voice-input switches. */
export interface ToggleSwitchProps {
  checked: boolean;
  onChange: (checked: boolean) => void;
  label: string;
  icon: 'mic' | 'volume';
}

export function ToggleSwitch({ checked, onChange, label, icon }: ToggleSwitchProps) {
  const Icon = icon === 'mic' ? Mic : Volume2;
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={() => onChange(!checked)}
      className={`flex min-h-[36px] items-center gap-2 rounded-full border px-3 text-[12px] font-medium transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand ${
        checked ? 'border-brand bg-brand/[0.08] text-brand' : 'border-border bg-surface text-text-muted hover:bg-surface-2'
      }`}
    >
      <Icon className="h-3.5 w-3.5 flex-shrink-0" aria-hidden="true" />
      {label}
      <span
        aria-hidden="true"
        className={`ml-0.5 flex h-[16px] w-[28px] flex-shrink-0 items-center rounded-full px-[2px] transition-colors ${
          checked ? 'justify-end bg-brand' : 'justify-start bg-border'
        }`}
      >
        <span className="h-[12px] w-[12px] rounded-full bg-white" />
      </span>
    </button>
  );
}

/** The banner explaining that answers are anonymous. */
export interface PrivacyNoteProps {
  children?: ReactNode;
}

export function PrivacyNote({ children }: PrivacyNoteProps) {
  return (
    <p className="flex items-start gap-2 text-[12px] leading-relaxed text-text-muted">
      <Info className="mt-px h-3.5 w-3.5 flex-shrink-0 text-text-subtle" aria-hidden="true" />
      {children}
    </p>
  );
}
