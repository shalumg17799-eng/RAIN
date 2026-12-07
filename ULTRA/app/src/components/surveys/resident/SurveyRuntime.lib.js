/** Declarations split out of SurveyRuntime.jsx to keep it under 400 lines; behaviour unchanged. */


/**
 * The Resident's survey — a questionnaire, not a chat.
 *
 * Why this is an overlay rather than chat flows: it collects answers, branches
 * on them, summarises them for review and submits. Expressing that through the
 * chat engine would force every answer option to become a globally-unique chip
 * label in one flat per-persona namespace — "Yes" and "No" on q5 could not be
 * reused anywhere — and multi-select does not fit a one-click-one-transition
 * model at all.
 *
 * It portals to document.body. PersonaWorkspace renders `overlayComponent` as an
 * ordinary in-flow sibling inside an overflow-hidden flex column, so a merely
 * position:fixed child can still be clipped. The ESFCU deck sets the precedent
 * (createPortal + a very high z-index); this matches it.
 *
 * It receives only `onClose` — the slot's type is
 * ComponentType<{ onClose: () => void }> — so it imports its own data.
 */

/**
 * A question as it is read aloud.
 *
 * The question's own terminator is dropped before the options are appended —
 * a synthesiser reads "Assistance?. Your options are" with an audible stumble
 * where the two stops collide.
 */
export const spokenFor = (step) =>
  step.options?.length
    ? `${step.text.replace(/[.?!]+$/, '')}. Your options are: ${step.options.join(', ')}.`
    : step.text;

export const findClarification = (clarifications, text) => {
  const lower = text.toLowerCase();
  return clarifications.entries.find((entry) => entry.triggers.some((t) => lower.includes(t)));
};
