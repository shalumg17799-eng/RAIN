/**
 * Window events the Comptroller's v3 chrome listens for, and the helper card
 * buttons use to act.
 *
 * HANDOFF_EVENT: a hand-off chip ("Switch to Faye's view"). The persona's
 * `interceptFlow` dispatches it; the v3 footer, inside the router, navigates.
 *
 * ASK_EVENT: every Comptroller persona declares it as `features.askEvent`, so
 * a card button can run its turn's chip through the conversation (and through
 * Rhea's publish gate) even when that chip is no longer on screen.
 *
 * RESET_THREADS_EVENT: Stella's in-chat "Start the demo again" resets the
 * stores itself; the footer, which holds the session, drops the other
 * personas' stashed threads.
 */
import { EVENTS } from '@core/contract/events';
export const HANDOFF_EVENT = EVENTS.mdcSwitchPersona;
export const ASK_EVENT = EVENTS.mdcAsk;
export const RESET_THREADS_EVENT = EVENTS.mdcResetThreads;

/** How many Comptroller workspaces are mounted (the v3 footer counts itself). */
let workspaces = 0;

export function markWorkspaceMounted() {
  workspaces += 1;
  return () => {
    workspaces -= 1;
  };
}

/**
 * Run a turn's chip from a card button: through the conversation when it is
 * on screen, otherwise (a v3 page) by `fallback`, which updates the store.
 */
export function askOrDo(label, fallback) {
  if (workspaces > 0 && typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent(ASK_EVENT, { detail: { text: label } }));
    return;
  }
  fallback?.();
}
