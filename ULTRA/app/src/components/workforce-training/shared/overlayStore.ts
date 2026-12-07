import { useSyncExternalStore } from 'react';
import { emitEvent, EVENTS } from '@core/contract/events';
import { fireChip } from '@/components/common/fireChip';

/**
 * Which workforce-training overlay is open, and how a card or an overlay talks
 * back to the conversation.
 *
 * ONE OVERLAY SLOT, THREE OVERLAYS. A persona manifest has a single
 * `overlayComponent`, opened by the window event named in
 * `features.overlayOpenEvent` (`EVENTS.corvenOpenOverlay`). There are three
 * overlays (the course player, the Corven Learning mock and the phone stage),
 * so the manifest mounts one `TrainingOverlayHost`, and this store says which
 * to show.
 *
 * Turns that open an overlay do it from the manifest's `onFlowEnter`, which is
 * the pattern the flows skill prescribes: it runs after the message commits,
 * once per turn landing, so it works on a repeated turn and on a cold load.
 */

export type OverlayKind = 'course' | 'lms' | 'phone';

export interface OverlayOptions {
  /** The course player: 'learner' (default) or the read-only 'review'. */
  mode?: 'learner' | 'review';
  /** The LMS: whose view it opens in. */
  view?: 'learner' | 'admin';
  /** The LMS: which page it opens on. */
  page?: string;
}

export interface OverlayState extends OverlayOptions {
  kind: OverlayKind;
}

let overlay: OverlayState | null = null;
const listeners = new Set<() => void>();
const emit = () => listeners.forEach((l) => l());
const subscribe = (l: () => void) => {
  listeners.add(l);
  return () => {
    listeners.delete(l);
  };
};

export function getOverlay(): OverlayState | null {
  return overlay;
}

export function useOverlay(): OverlayState | null {
  return useSyncExternalStore(subscribe, getOverlay, getOverlay);
}

export function openOverlay(kind: OverlayKind, options: OverlayOptions = {}): void {
  overlay = { kind, ...options };
  emit();
  emitEvent(EVENTS.corvenOpenOverlay);
}

export function closeOverlay(): void {
  if (!overlay) return;
  overlay = null;
  emit();
}

// ─── Talking back to the conversation ──────────────────────────────────────

type Sender = (label: string) => void;
let sender: Sender | null = null;

/**
 * The home view registers the workspace's own chip handler here while it is
 * mounted. An overlay can then advance the thread with a routed label whichever
 * chips happen to be on screen, where `fireChip` alone needs the label to be
 * one of the current turn's chips.
 */
export function registerSender(fn: Sender): () => void {
  sender = fn;
  return () => {
    if (sender === fn) sender = null;
  };
}

/**
 * Send a routed chip label into the conversation. Returns whether it was sent.
 * Every label passed here must be in the persona's `chipToFlowKey`.
 */
export function sendToConversation(label: string): boolean {
  if (sender) {
    sender(label);
    return true;
  }
  return fireChip(label);
}

/**
 * Close the overlay, then advance. The wait is rAF with a timeout behind it,
 * for the same reason as `closeThenFireChip`: a hidden tab suspends animation
 * frames, and the thread must still advance.
 */
export function closeThenSend(onClose: (() => void) | undefined, label: string): void {
  onClose?.();
  let sent = false;
  const advance = () => {
    if (sent) return;
    sent = true;
    sendToConversation(label);
  };
  requestAnimationFrame(advance);
  setTimeout(advance, 60);
}
