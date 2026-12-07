import { useSyncExternalStore } from 'react';
import { EVENTS } from '@core/contract/events';

/**
 * The Lyte demo store: what the three leaders have approved, which turn each is
 * on, and what that turn reads (for the data foundation strip).
 *
 * Module-scoped because cards render through `manifest.answers`, the Lyte pages
 * render outside the conversation, and an approval in Cora's thread has to show
 * on the Churn page and in Parker's view of the data. `resetLyteState` returns
 * it to the morning; the footer's Reset and a new sign-in call it.
 */

export const ASK_EVENT = EVENTS.lyteAsk;
export const HANDOFF_EVENT = EVENTS.lyteSwitchPersona;
export const RESET_THREADS_EVENT = EVENTS.lyteResetThreads;

interface LyteState {
  /** Draft action id → approved. */
  approved: Record<string, boolean>;
  /** Persona id → the flow it last entered. */
  lastFlow: Record<string, string>;
  /** Persona id → the data sources that flow read. */
  lit: Record<string, string[]>;
}

const initial = (): LyteState => ({ approved: {}, lastFlow: {}, lit: {} });

let state = initial();
const listeners = new Set<() => void>();
const emit = () => listeners.forEach((l) => l());
const subscribe = (l: () => void) => {
  listeners.add(l);
  return () => {
    listeners.delete(l);
  };
};

export function getLyteState(): LyteState {
  return state;
}

export function useLyteState(): LyteState {
  return useSyncExternalStore(subscribe, getLyteState, getLyteState);
}

export function resetLyteState() {
  state = initial();
  emit();
}

export function approve(id: string) {
  if (state.approved[id]) return;
  state = { ...state, approved: { ...state.approved, [id]: true } };
  emit();
}

export function noteFlow(personaId: string, flowKey: string, sources: string[]) {
  if (state.lastFlow[personaId] === flowKey) return;
  state = { ...state, lastFlow: { ...state.lastFlow, [personaId]: flowKey }, lit: { ...state.lit, [personaId]: sources } };
  emit();
}

/** How many Lyte workspaces are mounted (the footer counts itself). */
let workspaces = 0;

export function markWorkspaceMounted() {
  workspaces += 1;
  return () => {
    workspaces -= 1;
  };
}

/**
 * Ask a question from a card button: through the conversation when one is on
 * screen, otherwise (on a Lyte page) do nothing beyond `fallback`.
 */
export function askOrDo(label: string, fallback?: () => void) {
  if (workspaces > 0 && typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent(ASK_EVENT, { detail: { text: label } }));
    return;
  }
  fallback?.();
}
