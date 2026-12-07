import { useSyncExternalStore } from 'react';
import { setPanelOpen } from '@/components/court-performance/kpi/store';
import { now } from '@core/clock';

/**
 * The Strategy and Transformation tracker's store: the goal and lead office
 * filter, the open records drawer, a question waiting for the Ask AI
 * panel, and the session's drafted actions. Module-scoped like the Ask AI
 * store, because answers (rendered per message) and the page both read it.
 *
 * Drafts never run on their own: an action moves from Draft to Approved only
 * when the user approves it on its card.
 */

const ALL = { goal: 'all', office: 'all' };

const initialSession = () => ({
  /** actionId → 'Draft' | 'Approved' | 'Dismissed' */
  actions: {},
  /** actionId → edited text */
  edits: {},
  /** actionId → true while editing */
  editing: {},
  /** approvals, oldest first */
  log: [],
});

let state = {
  filter: ALL,
  /** { kind, key, title } or null */
  drawer: null,
  /** A question the tracker's ask strip sent to the side panel. */
  pendingAsk: null,
  /** Below 1024px the panel is a sheet; a question opens it. */
  askSheet: false,
  ...initialSession(),
};

const listeners = new Set();
const set = (patch) => {
  state = { ...state, ...patch };
  listeners.forEach((l) => l());
};

export const getTrackerState = () => state;

export function useTrackerState() {
  return useSyncExternalStore(
    (l) => {
      listeners.add(l);
      return () => listeners.delete(l);
    },
    () => state,
    () => state,
  );
}

export const setTrackerFilter = (filter) => set({ filter: { ...ALL, ...(filter ?? {}) } });
export const openDrawer = (drawer) => set({ drawer });
export const closeDrawer = () => set({ drawer: null });

/** Send a question to the Ask AI panel: it opens if collapsed (a sheet on a phone). */
export function askInPanel(text) {
  if (!text) return;
  setPanelOpen(true);
  set({ pendingAsk: { text, at: now() }, askSheet: true });
}
export const closeAskSheet = () => set({ askSheet: false });
export const consumeAsk = () => {
  const p = state.pendingAsk;
  if (p) set({ pendingAsk: null });
  return p;
};

/** A fresh conversation (Reset demo or a persona switch): drafts and the filter clear. */
export function resetTrackerSession() {
  set({ ...initialSession(), filter: ALL, drawer: null });
}

const CLOCK = ['9:12 AM', '9:18 AM', '9:25 AM', '9:31 AM', '9:40 AM', '9:46 AM', '9:52 AM', '9:58 AM'];

export function draftAction(id) {
  if (state.actions[id]) return;
  set({ actions: { ...state.actions, [id]: 'Draft' } });
}
export function approveAction(id, what) {
  if (state.actions[id] === 'Approved') return;
  set({
    actions: { ...state.actions, [id]: 'Approved' },
    editing: { ...state.editing, [id]: false },
    log: [...state.log, { id, at: CLOCK[state.log.length % CLOCK.length], what, edited: !!state.edits[id] }],
  });
}
export const dismissAction = (id) => set({ actions: { ...state.actions, [id]: 'Dismissed' }, editing: { ...state.editing, [id]: false } });
export const toggleActionEdit = (id) => set({ editing: { ...state.editing, [id]: !state.editing[id] } });
export const saveActionEdit = (id, text) => set({ edits: { ...state.edits, [id]: text }, editing: { ...state.editing, [id]: false } });
