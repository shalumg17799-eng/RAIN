/**
 * The gate in front of "Publish the reconciled figure" (spec §10 R3: a confirm
 * dialog). A person decides before a figure of record changes.
 *
 * The chip, the typed request and the card's button all arrive here: Rhea's
 * `interceptFlow` hands over the turn's `proceed`, this opens the dialog (the
 * manifest's `overlayComponent`, opened by `PUBLISH_CONFIRM_EVENT`), and only
 * Confirm runs the turn. Cancel leaves the thread exactly as it was.
 */
import { EVENTS } from '@core/contract/events';

export const PUBLISH_CONFIRM_EVENT = EVENTS.mdcRevopsPublishConfirm;

let pending = null;

/** Hold `proceed` and open the dialog. */
export function requestPublish(proceed) {
  pending = proceed;
  if (typeof window !== 'undefined') window.dispatchEvent(new CustomEvent(PUBLISH_CONFIRM_EVENT));
}

/** Confirm: run the held turn, once. */
export function confirmPublish() {
  const run = pending;
  pending = null;
  run?.();
}

/** Cancel: drop the held turn. */
export function cancelPublish() {
  pending = null;
}

export function hasPendingPublish() {
  return pending !== null;
}
