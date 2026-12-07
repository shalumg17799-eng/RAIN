import { useSyncExternalStore } from 'react';

/**
 * The Ask AI store, shared by the conversation, the side panel and the
 * pages. Module-scoped like the tenant's other store: cards render through
 * `manifest.answers`, re-invoked per message, and the pages render
 * outside the conversation.
 *
 * Two kinds of state live here:
 *  - the view the user is looking at (the scorecard filter, the measure in
 *    "this number", the courthouse comparison's case area). It is NOT reset
 *    on a persona switch: switching between Jeff and Nancy keeps the selected
 *    division or courthouse (acceptance criterion).
 *  - the session's drafts (the note for Mina, the approval log), reset
 *    whenever a persona's conversation starts fresh.
 */

const initialSession = () => ({
  /** persona → 'Draft' | 'Approved' | 'Dismissed' */
  note: {},
  /** persona → true while the note is in edit mode */
  noteEditing: {},
  /** persona → edited text */
  noteEdits: {},
  /** approvals, oldest first */
  log: [],
});

/**
 * The connected story (Oct 30 requirements): the two notes between views, and
 * the CX Director's Court-wide / Family Law and language switches. Unlike the
 * session's drafts these survive a persona switch, because each note is read
 * on the next persona's briefing; Reset demo clears them.
 */
const initialStory = () => ({
  /** note id ('cxToHr' | 'hrToCx') → 'Draft' | 'Approved' */
  handoff: {},
  /** note id → true once its receiver has opened the bell */
  handoffSeen: {},
  /** The CX Director's view: 'family' (the pilot, on open) or 'court'. */
  cxScope: 'family',
  /** The Experience Index language switch: 'all' | 'en' | 'es' | 'other'. */
  cxLang: 'all',
});

let state = {
  /** The scorecard filter: { kind: 'court' } | { kind: 'division', id } | { kind: 'site', id }. */
  scope: { kind: 'court' },
  /** The measure "this number" refers to. */
  currentMeasure: null,
  /** The courthouse comparison's case-area filter (a directory code) or ''. */
  compareCode: '',
  /** The latest view an answer asked to open beside it; `seq` increments per request. */
  view: null,
  viewSeq: 0,
  /** The Ask AI side panel: true or false once the user chooses; null opens it on wide screens only. */
  panelOpen: null,
  ...initialStory(),
  ...initialSession(),
};

const listeners = new Set();
const emit = () => listeners.forEach((l) => l());
const set = (patch) => {
  state = { ...state, ...patch };
  emit();
};

export const getKpiState = () => state;

/** For the header bell: subscribe to the store from outside React. */
export const subscribeKpi = (l) => {
  listeners.add(l);
  return () => listeners.delete(l);
};

export function useKpiState() {
  return useSyncExternalStore(
    (l) => {
      listeners.add(l);
      return () => listeners.delete(l);
    },
    () => state,
    () => state,
  );
}

/** A fresh conversation: drafts and the log clear; the view the user picked stays. */
export function resetKpiSession() {
  set(initialSession());
}

export const setScope = (scope) => set({ scope: scope ?? { kind: 'court' } });
export const setCurrentMeasure = (id) => set({ currentMeasure: id });
export const setCompareCode = (code) => set({ compareCode: code ?? '' });
export const setPanelOpen = (open) => set({ panelOpen: open });

/**
 * An answer asked to open its view. The side panel's follower navigates the
 * main area; on Today's briefing the view renders inline instead, so nothing
 * here navigates on its own.
 */
export function requestView(view) {
  if (!view) return;
  set({ view, viewSeq: state.viewSeq + 1 });
}

/** Where a view opens: its route, plus the scorecard group when it names one. */
export const viewHref = (view) => (view.group ? `${view.path}?group=${encodeURIComponent(view.group)}` : view.path);

/** Reset demo: the notes clear and the CX Director's view opens on Family Law. */
export function resetStory() {
  set({ ...initialStory(), view: null });
}

export const setCxScope = (cxScope) => set({ cxScope: cxScope === 'court' ? 'court' : 'family' });
export const setCxLang = (cxLang) => set({ cxLang: cxLang ?? 'all' });

export const draftHandoff = (id) => {
  if (state.handoff[id]) return;
  set({ handoff: { ...state.handoff, [id]: 'Draft' } });
};
export const approveHandoff = (id) => {
  if (state.handoff[id] === 'Approved') return;
  set({ handoff: { ...state.handoff, [id]: 'Approved' } });
};
export const isApproved = (id) => getKpiState().handoff[id] === 'Approved';
export const markHandoffSeen = (id) => set({ handoffSeen: { ...state.handoffSeen, [id]: true } });

/** Apply a view's filters (called when the view actually opens). */
export function applyView(view) {
  if (!view) return;
  const patch = {};
  if (view.scope) patch.scope = view.scope;
  if (view.code !== undefined) patch.compareCode = view.code;
  if (view.cxScope) patch.cxScope = view.cxScope;
  if (view.cxLang) patch.cxLang = view.cxLang;
  if (Object.keys(patch).length) set(patch);
}

// ─── the note for Mina ─────────────────────────────────────────────

const CLOCK = ['9:04 AM', '9:09 AM', '9:15 AM', '9:22 AM', '9:30 AM'];

export function draftNote(persona) {
  if (state.note[persona]) return;
  set({ note: { ...state.note, [persona]: 'Draft' } });
}
export function approveNote(persona, who) {
  if (state.note[persona] === 'Approved') return;
  const editedText = state.noteEdits[persona];
  set({
    note: { ...state.note, [persona]: 'Approved' },
    noteEditing: { ...state.noteEditing, [persona]: false },
    log: [...state.log, { persona, who, at: CLOCK[state.log.length % CLOCK.length], what: 'Sent the KRI note to Mina in Teams', edited: !!editedText }],
  });
}
export function dismissNote(persona) {
  set({ note: { ...state.note, [persona]: 'Dismissed' }, noteEditing: { ...state.noteEditing, [persona]: false } });
}
export function toggleNoteEdit(persona, on) {
  const next = on ?? !state.noteEditing[persona];
  set({ noteEditing: { ...state.noteEditing, [persona]: next } });
}
export function saveNoteEdit(persona, text) {
  set({ noteEdits: { ...state.noteEdits, [persona]: text }, noteEditing: { ...state.noteEditing, [persona]: false } });
}
