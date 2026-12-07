import { useState } from 'react';
import { ChevronDown, ChevronUp, Pencil, Plus, Trash2 } from 'lucide-react';
import IntelligenceCard from '@/components/surveys/shared/IntelligenceCard';
import { AlertBanner, ConfidenceBadge, StandardsStatusBar, StatusBadge } from '@/components/surveys/shared/TrustBits';
import { setDraftQuestions, useAuthorState } from '@/components/surveys/shared/authorState';
import { DRAFT_QUESTION_TYPES, SURVEY_2, TYPE_DEFAULTS, isQuestionComplete } from '@/data/doit/_shared/constants';
import type { DraftQuestion, DraftQuestionType } from '@/data/doit/_shared/constants';
import { InlineEdit, IconButton, ConfirmDelete, OptionsWizard, Q5PlainLanguage } from './DraftSurveyPanel.parts';

/**
 * The Permit Renewal Feedback draft — the author's real working surface.
 *
 * Everything here is editable because the claim VOCE is making is that AI
 * assistance does not mean AI authorship: it flags Q5 as hard to read and
 * offers two rewrites, it proposes Q7's missing options, and it recomputes
 * readiness live — but the author changes the words.
 *
 * The questions live in `authorState`, not in this component. They used to be
 * local `useState`, which meant every edit died when the conversation moved past
 * this turn, and the resident preview — having nothing to read — showed one
 * hardcoded question regardless of what had just been written.
 *
 * The completion count is derived from the questions themselves rather than
 * stored, so the blocker banner cannot claim "ready" while a question is still
 * empty. Question NUMBERS are derived from position for the same reason: adding
 * or removing a question renumbers everything below it, and a stored number
 * would drift.
 */

let newQuestionSeq = 0;

/** What is being edited in place: a question's text, or one of its options. */
interface EditingState {
  kind: 'text' | 'option';
  id: string;
  /** The option's index; null when editing the question text. */
  idx: number | null;
}

export default function DraftSurveyPanel() {
  const { draftQuestions: questions }: { draftQuestions: DraftQuestion[] } = useAuthorState();
  const [expanded, setExpanded] = useState(() => new Set(['q7']));
  const [q5Dismissed, setQ5Dismissed] = useState(false);
  const [q5Choice, setQ5Choice] = useState<number | null>(null);
  const [editing, setEditing] = useState<EditingState | null>(null); // { kind: 'text'|'option', id, idx }
  const [draft, setDraft] = useState('');
  const [confirmDelete, setConfirmDelete] = useState<string | null>(null);

  const completeCount = questions.filter(isQuestionComplete).length;
  const blockedCount = questions.length - completeCount;
  const ready = blockedCount === 0;
  const allExpanded = expanded.size === questions.length;

  const patch = (id: string, next: Partial<DraftQuestion>) =>
    setDraftQuestions(questions.map((q) => (q.id === id ? { ...q, ...next } : q)));

  const setOptionsFor = (id: string, options: readonly string[]) => {
    patch(id, { options: [...options] });
    setExpanded((s) => new Set([...s, id]));
  };

  const changeType = (id: string, type: DraftQuestionType) => {
    const defaults = TYPE_DEFAULTS[type];
    patch(id, { type, options: defaults === null ? null : [...defaults] });
  };

  /** Append a question, opened and already in edit mode so it is never blank-but-silent. */
  const addQuestion = () => {
    const id = `qn-${++newQuestionSeq}`;
    setDraftQuestions([
      ...questions,
      // Single-select always has default options (TYPE_DEFAULTS is null only for open text).
      { id, text: 'New question', type: 'Single-select', options: [...TYPE_DEFAULTS['Single-select']!] },
    ]);
    setExpanded((s) => new Set([...s, id]));
    setEditing({ kind: 'text', id, idx: null });
    setDraft('New question');
  };

  const removeQuestion = (id: string) => {
    setDraftQuestions(questions.filter((q) => q.id !== id));
    setExpanded((s) => {
      const next = new Set(s);
      next.delete(id);
      return next;
    });
    setConfirmDelete(null);
  };

  /** Move a question one place. Position IS the number, so this renumbers too. */
  const move = (id: string, delta: number) => {
    const idx = questions.findIndex((q) => q.id === id);
    const target = idx + delta;
    if (idx === -1 || target < 0 || target >= questions.length) return;
    const next = [...questions];
    [next[idx], next[target]] = [next[target], next[idx]];
    setDraftQuestions(next);
  };

  const toggle = (id: string) =>
    setExpanded((s) => {
      const next = new Set(s);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });

  const startEdit = (kind: EditingState['kind'], id: string, idx: number | null, value: string) => {
    setEditing({ kind, id, idx });
    setDraft(value);
  };

  const commitEdit = () => {
    if (!editing) return;
    const value = draft.trim();
    if (value) {
      if (editing.kind === 'text') patch(editing.id, { text: value });
      else {
        // An option is only edited on a rendered question that has options, and
        // startEdit('option', …) always passes that option's index.
        const q = questions.find((x) => x.id === editing.id)!;
        const options = [...q.options!];
        options[editing.idx!] = value;
        patch(editing.id, { options });
      }
    }
    setEditing(null);
  };

  const isEditing = (kind: EditingState['kind'], id: string, idx?: number) =>
    editing?.kind === kind && editing.id === id && (kind === 'text' || editing.idx === idx);

  return (
    <IntelligenceCard
      eyebrow="Draft survey"
      title={SURVEY_2.name}
      footer={
        <div className="flex flex-wrap items-center justify-between gap-2">
          <StandardsStatusBar>
            All question types generate accessible markup in every delivery format.
          </StandardsStatusBar>
          <ConfidenceBadge score={91} />
        </div>
      }
    >
      <div className="mb-3">
        {ready ? (
          <AlertBanner variant="success" title="Ready to publish">
            All {questions.length} questions are complete. Nothing is blocking the send.
          </AlertBanner>
        ) : (
          <AlertBanner
            variant="warning"
            title={`${blockedCount} question${blockedCount === 1 ? '' : 's'} still blocking`}
          >
            A question with no answer options cannot be answered. I can suggest a set, or you can
            tell me what kind you want.
          </AlertBanner>
        )}
      </div>

      <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
        <p className="text-[12px] font-semibold text-text">
          <span className="text-brand">{completeCount}</span> of {questions.length} complete
        </p>
        <button
          type="button"
          onClick={() => setExpanded(allExpanded ? new Set() : new Set(questions.map((q) => q.id)))}
          className="rounded-md px-2 py-1 text-[11.5px] font-semibold text-brand hover:bg-brand/[0.06] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
        >
          {allExpanded ? 'Collapse all' : 'Expand all'}
        </button>
      </div>

      <ul className="divide-y divide-border-subtle rounded-lg border border-border-subtle">
        {questions.map((q, index) => {
          const open = expanded.has(q.id);
          const complete = isQuestionComplete(q);
          const num = index + 1;
          return (
            <li key={q.id} className="px-3 py-2.5">
              <div className="flex items-start gap-2.5">
                <span className="mt-0.5 flex h-5 w-5 flex-shrink-0 items-center justify-center rounded bg-surface-2 text-[10.5px] font-bold text-text-muted">
                  {num}
                </span>
                <div className="min-w-0 flex-1">
                  {isEditing('text', q.id) ? (
                    <InlineEdit
                      value={draft}
                      onChange={setDraft}
                      onCommit={commitEdit}
                      onCancel={() => setEditing(null)}
                      label={`Question ${num} text`}
                    />
                  ) : (
                    // The pencil is the point: the text was always click-to-edit,
                    // but with no affordance the panel read as "options only".
                    <button
                      type="button"
                      onClick={() => startEdit('text', q.id, null, q.text)}
                      className="group flex w-full items-start gap-1.5 rounded text-left text-[12.5px] leading-snug text-text hover:text-brand focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
                    >
                      <span className="min-w-0 flex-1 border-b border-dashed border-transparent group-hover:border-brand/40">
                        {q.text}
                      </span>
                      <Pencil
                        className="mt-[3px] h-3 w-3 flex-shrink-0 text-text-subtle opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100"
                        aria-hidden="true"
                      />
                      <span className="sr-only">Edit question {num}</span>
                    </button>
                  )}
                  <div className="mt-1 flex flex-wrap items-center gap-1.5">
                    <span className="text-[10.5px] text-text-subtle">{q.type}</span>
                    {q.aiNote && (
                      <span className="rounded bg-info/10 px-1.5 py-0.5 text-[10px] font-medium text-info">
                        {q.aiNote}
                      </span>
                    )}
                    {!complete && <StatusBadge label="Needs options" variant="blocked" />}
                  </div>
                </div>
                <div className="flex flex-shrink-0 items-center">
                  <IconButton
                    onClick={() => move(q.id, -1)}
                    disabled={index === 0}
                    label={`Move question ${num} up`}
                  >
                    <ChevronUp className="h-3.5 w-3.5" />
                  </IconButton>
                  <IconButton
                    onClick={() => move(q.id, 1)}
                    disabled={index === questions.length - 1}
                    label={`Move question ${num} down`}
                  >
                    <ChevronDown className="h-3.5 w-3.5" />
                  </IconButton>
                  <IconButton
                    onClick={() => setConfirmDelete(q.id)}
                    label={`Remove question ${num}`}
                    danger
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </IconButton>
                  <IconButton
                    onClick={() => toggle(q.id)}
                    expanded={open}
                    label={`${open ? 'Collapse' : 'Expand'} question ${num}`}
                  >
                    <ChevronDown className={`h-4 w-4 transition-transform ${open ? 'rotate-180' : ''}`} />
                  </IconButton>
                </div>
              </div>

              {confirmDelete === q.id && (
                <ConfirmDelete
                  num={num}
                  onConfirm={() => removeQuestion(q.id)}
                  onCancel={() => setConfirmDelete(null)}
                />
              )}

              {open && (
                <div className="mt-2.5 space-y-2.5 border-t border-border-subtle pt-2.5 pl-7">
                  <label className="block">
                    <span className="mb-1 block text-[10px] font-semibold uppercase tracking-[0.08em] text-text-subtle">
                      Question type
                    </span>
                    <select
                      value={q.type}
                      onChange={(e) => changeType(q.id, e.target.value as DraftQuestionType)}
                      className="w-full rounded-md border border-border bg-surface px-2 py-1.5 text-[12px] text-text focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-brand"
                    >
                      {DRAFT_QUESTION_TYPES.map((name) => (
                        <option key={name} value={name}>{name}</option>
                      ))}
                    </select>
                  </label>

                  {q.options === null ? (
                    <p className="text-[12px] italic text-text-muted">
                      Open text — the resident types their answer.
                    </p>
                  ) : (
                    // q.options is non-null in this branch; the `!` in the handlers
                    // below restates that inside their closures.
                    <div>
                      <p className="mb-1 text-[10px] font-semibold uppercase tracking-[0.08em] text-text-subtle">
                        Answer options
                      </p>
                      {q.options.length === 0 && (
                        <OptionsWizard
                          questionId={q.id}
                          showSuggested={q.id === 'q7'}
                          onUseSuggested={() => setOptionsFor(q.id, SURVEY_2.q7SuggestedOptions)}
                          onGenerated={(options) => setOptionsFor(q.id, options)}
                        />
                      )}
                      <ul className="space-y-1">
                        {q.options.map((option, idx) => (
                          <li key={`${q.id}-${idx}`} className="flex items-center gap-1.5">
                            {isEditing('option', q.id, idx) ? (
                              <InlineEdit
                                value={draft}
                                onChange={setDraft}
                                onCommit={commitEdit}
                                onCancel={() => setEditing(null)}
                                label={`Option ${idx + 1}`}
                              />
                            ) : (
                              <>
                                <button
                                  type="button"
                                  onClick={() => startEdit('option', q.id, idx, option)}
                                  className="min-w-0 flex-1 rounded border border-border-subtle bg-surface-2 px-2 py-1 text-left text-[12px] text-text hover:border-brand/40 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-brand"
                                >
                                  {option}
                                </button>
                                <button
                                  type="button"
                                  onClick={() => patch(q.id, { options: q.options!.filter((_, i) => i !== idx) })}
                                  aria-label={`Remove option “${option}”`}
                                  className="flex h-7 w-7 flex-shrink-0 items-center justify-center rounded-md text-text-subtle hover:bg-critical/10 hover:text-critical focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
                                >
                                  <Trash2 className="h-3.5 w-3.5" />
                                </button>
                              </>
                            )}
                          </li>
                        ))}
                      </ul>
                      <button
                        type="button"
                        onClick={() => patch(q.id, { options: [...q.options!, `Option ${q.options!.length + 1}`] })}
                        className="mt-1.5 inline-flex items-center gap-1 rounded-md px-1.5 py-1 text-[11.5px] font-semibold text-brand hover:bg-brand/[0.06] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
                      >
                        <Plus className="h-3.5 w-3.5" /> Add option
                      </button>
                    </div>
                  )}

                  {q.id === 'q5' && !q5Dismissed && (
                    <Q5PlainLanguage
                      chosen={q5Choice}
                      onChoose={(text, idx) => {
                        patch('q5', { text });
                        setQ5Choice(idx);
                        setQ5Dismissed(true);
                      }}
                      onDismiss={() => setQ5Dismissed(true)}
                    />
                  )}
                </div>
              )}
            </li>
          );
        })}
      </ul>

      <button
        type="button"
        onClick={addQuestion}
        className="mt-2 inline-flex min-h-[32px] items-center gap-1.5 rounded-md border border-brand/30 px-2.5 text-[11.5px] font-semibold text-brand hover:bg-brand/[0.06] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
      >
        <Plus className="h-3.5 w-3.5" aria-hidden="true" /> Add question
      </button>
    </IntelligenceCard>
  );
}
