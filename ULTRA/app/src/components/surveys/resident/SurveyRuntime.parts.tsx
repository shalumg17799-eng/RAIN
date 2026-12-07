/** Components split out of SurveyRuntime.tsx to keep it under 400 lines; behaviour unchanged. */
import { Loader2, Mic } from 'lucide-react';
import { voiceInputSupported, speechSupported } from './useSpeech';
import { ClarificationBubble, DefinitionCard, InterpretationRow, PrivacyNote } from './SurveyParts';
import type { ClarificationCard, Interpretation } from './SurveyParts';
import { StandardsStatusBar } from '@/components/surveys/shared/TrustBits';
import type { useVoiceInput } from './useSpeech';
import type { Answers } from '@/data/doit/resident/surveyLogic';

/** The survey's clarifications and intro copy (data/doit/resident/clarifications.json). */
export type Clarifications = typeof import('@/data/doit/resident/clarifications.json');

/** One recorded answer in the thread. */
export interface AnswerEntry {
  kind: 'answer';
  id: string;
  question: string;
  label: string;
  /** The answer as displayed (a multiselect joined with commas). */
  shown: string;
  aiNote?: string;
  /** Present only when the answer was spoken and had to be interpreted. */
  interpretation: Interpretation | null;
}

/** A question the resident asked about the survey. */
export interface QuestionEntry {
  kind: 'question';
  text: string;
}

/** VOCE's reply to a resident's question. */
export interface ClarificationEntry {
  kind: 'clarification';
  card?: ClarificationCard;
  text?: string | null;
  verified: boolean;
  source?: string;
}

export type SurveyEntry = AnswerEntry | QuestionEntry | ClarificationEntry;

/** SurveyRuntime's props (declared here with the runtime's other types). */
export interface SurveyRuntimeProps {
  onClose?: () => void;
  clarifications: Clarifications;
}

/** The resident's survey progress as residentState holds it. */
export interface ResidentProgress {
  started: boolean;
  webForm: boolean;
  audioOn: boolean;
  voiceOn: boolean;
  /** A question id, or 'review' / 'complete'. */
  stepId: string;
  answers: Answers;
  entries: SurveyEntry[];
  returnTo: 'review' | null;
}

/** A spoken answer VOCE could not place among the options. */
export interface HeardState {
  transcript: string;
  matched: boolean;
}

/**
 * Answering by voice.
 *
 * The transcript is shown back before anything is recorded when VOCE could not
 * place it. Silently doing nothing after someone has spoken is the worst of the
 * three outcomes — worse than a wrong guess, because there is nothing to correct.
 */
export interface VoiceAnswerControlProps {
  voice: ReturnType<typeof useVoiceInput>;
  heard: HeardState | null;
  onDismissHeard: () => void;
}

export function VoiceAnswerControl({ voice, heard, onDismissHeard }: VoiceAnswerControlProps) {
  return (
    <div>
      <button
        type="button"
        onClick={voice.listening ? voice.stop : voice.start}
        aria-pressed={voice.listening}
        className={`inline-flex min-h-[40px] items-center gap-2 rounded-xl border px-3 text-[13px] font-semibold transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand ${
          voice.listening
            ? 'border-brand bg-brand text-white'
            : 'border-border bg-surface text-text-muted hover:border-brand/45 hover:text-brand'
        }`}
      >
        {voice.listening ? (
          <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
        ) : (
          <Mic className="h-4 w-4" aria-hidden="true" />
        )}
        {voice.listening ? 'Listening — say your answer' : 'Answer out loud'}
      </button>

      {voice.error && (
        <p role="status" className="mt-1.5 text-[12px] text-critical">
          {voice.error}
        </p>
      )}

      {heard && !heard.matched && (
        <div role="status" className="mt-1.5 rounded-lg border border-warning/30 bg-warning/[0.07] px-2.5 py-2">
          <p className="text-[12px] leading-relaxed text-text">
            I heard “{heard.transcript}”, but I could not match it to one of the answers above. Try
            again, or choose one yourself.
          </p>
          <button
            type="button"
            onClick={onDismissHeard}
            className="mt-1 rounded px-1 text-[11.5px] font-semibold text-brand hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
          >
            Dismiss
          </button>
        </div>
      )}
    </div>
  );
}

export interface IntroCardProps {
  intro: Clarifications['intro'];
  onStart: () => void;
  onWebForm: () => void;
}

export function IntroCard({ intro, onStart, onWebForm }: IntroCardProps) {
  // The accessibility sentence describes the controls this browser will actually
  // show. It used to promise audio and voice unconditionally, while both toggles
  // are hidden where the API is missing — so on Firefox it named two switches
  // that were not on the screen.
  const canRead = speechSupported();
  const canListen = voiceInputSupported();
  const variant = canRead && canListen ? 'both' : canRead ? 'readAloud' : canListen ? 'voice' : 'none';

  return (
    <div className="rounded-xl border border-border bg-surface p-5">
      <h1 className="text-[19px] font-bold leading-snug text-text">{intro.title}</h1>
      <p className="mt-1.5 text-[12px] font-medium text-text-muted">{intro.meta}</p>
      <p className="mt-3 text-[14px] leading-relaxed text-text">
        {intro.body} {intro.accessibility[variant]}
      </p>

      <div className="mt-4 space-y-2.5">
        <PrivacyNote>{intro.privacy}</PrivacyNote>
        <StandardsStatusBar>{intro.standards}</StandardsStatusBar>
      </div>

      <button
        type="button"
        onClick={onStart}
        className="mt-4 min-h-[44px] w-full rounded-xl bg-brand px-4 text-[14px] font-semibold text-white transition-colors hover:bg-brand-hover focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
      >
        Start →
      </button>
      <button
        type="button"
        onClick={onWebForm}
        className="mt-2 min-h-[40px] w-full rounded-lg px-3 text-[12.5px] text-text-muted hover:text-text focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
      >
        Prefer a standard form?{' '}
        <span className="font-semibold text-brand underline decoration-dotted underline-offset-2">
          Switch to the web form.
        </span>
      </button>
    </div>
  );
}

/** One thing that already happened in the thread. */
export interface EntryProps {
  entry: SurveyEntry;
  onEdit?: () => void;
}

export function Entry({ entry, onEdit }: EntryProps) {
  if (entry.kind === 'answer') {
    return (
      <div className="opacity-[0.55] transition-opacity hover:opacity-100">
        <p className="text-[13px] leading-snug text-text-muted">{entry.question}</p>
        <div className="mt-1.5 flex justify-end">
          <p className="max-w-[85%] rounded-xl rounded-tr-sm bg-brand px-3.5 py-2 text-[13.5px] text-white">
            {entry.shown}
          </p>
        </div>
        <div className="mt-1.5">
          <InterpretationRow
            answer={entry.shown}
            aiNote={entry.aiNote}
            interpretation={entry.interpretation}
            onEdit={onEdit}
          />
        </div>
      </div>
    );
  }

  if (entry.kind === 'question') {
    return (
      <div className="flex justify-end">
        <p className="max-w-[85%] rounded-xl rounded-tr-sm border border-border bg-surface px-3.5 py-2 text-[13.5px] text-text">
          {entry.text}
        </p>
      </div>
    );
  }

  return entry.card ? (
    <DefinitionCard card={entry.card} source={entry.source} />
  ) : (
    <ClarificationBubble text={entry.text} verified={entry.verified} source={entry.source} />
  );
}
