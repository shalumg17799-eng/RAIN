import { useSyncExternalStore } from 'react';
import { MOBILE_APPROVAL } from '@/data/md-comptroller/_shared/story';

/**
 * The v2 demo store — one morning, five stages, eleven beats.
 *
 * Module-scoped for the same reason every Ultra tenant's store is: cards
 * render through `manifest.answers`, which is re-invoked per message,
 * and the stage pages render outside the conversation altogether. A decision
 * made in one place has to reach every other place.
 *
 * PROGRESS is a single ordered list of beats. Reaching a beat — by chip, by
 * typing its label, or by a button on a card — marks every earlier beat done
 * too (`reach`), so any chip works from anywhere (spec §14.2) and a presenter
 * who jumps ahead never lands on a screen that contradicts itself.
 *
 * One timed effect lives here: about three seconds after Stella approves her
 * pieces, Marcus approves the bulletin from his phone (spec §9.6). A reset
 * cancels it, so a restarted demo never receives a stale live update.
 */

/** The beats, in demo order. The index is the beat's step number. */
export const BEATS = [
  'start', // 0 — the morning brief
  'wins', // 1 — CHIP 1
  'figure', // 2 — CHIP 2
  'recordUpdated', // 2b — the "Confirm update" dialog
  'audiences', // 3 — CHIP 3
  'planBuilt', // 4 — CHIP 4
  'packaged', // 5 — CHIP 5
  'rewriteAccepted', // 6 — CHIP 6
  'routed', // 7 — CHIP 7
  'nudged', // 8 — CHIP 8 (+ "Send now")
  'stellaApproved', // 9 — CHIP 9
  'phoneApproved', // 9b — the live update, ~3 s later
  'scheduled', // 10 — CHIP 10
  'measured', // 11 — CHIP 11
  'nextApplied', // 11b — "Apply to the next plan"
];

const initial = () => ({
  ...Object.fromEntries(BEATS.map((b) => [b, b === 'start'])),
  /** The nudge composer was opened (CHIP 8) but "Send now" not yet pressed. */
  nudgeDraftOpen: false,
  /** A transient toast, e.g. "Reminder sent to Marcus in Teams". */
  toast: null,
});

let state = initial();
const listeners = new Set();
const emit = () => listeners.forEach((l) => l());
const subscribe = (l) => {
  listeners.add(l);
  return () => listeners.delete(l);
};

let phoneTimer = null;
let toastTimer = null;

/** @returns {Record<string, any>} One boolean per beat, plus `nudgeDraftOpen` and `toast`. */
export function getDemoState() {
  return state;
}

export function useDemoState() {
  return useSyncExternalStore(subscribe, getDemoState, getDemoState);
}

function set(patch) {
  state = { ...state, ...patch };
  emit();
}

export function resetDemoState() {
  clearTimeout(phoneTimer);
  clearTimeout(toastTimer);
  phoneTimer = null;
  state = initial();
  emit();
}

/**
 * Mark `beat` and every beat before it as done. Idempotent. The phone approval
 * is the one beat that arrives on its own: reaching `stellaApproved` arms it,
 * reaching anything after it settles it at once.
 */
export function reach(beat) {
  const idx = BEATS.indexOf(beat);
  if (idx < 0) return;
  if (state[beat] && BEATS.slice(0, idx).every((b) => state[b])) return;
  const patch = {};
  BEATS.slice(0, idx + 1).forEach((b) => {
    if (!state[b]) patch[b] = true;
  });
  // Arriving at Stella's approval leaves Marcus's phone approval to land live.
  if (beat === 'stellaApproved') delete patch.phoneApproved;
  if (patch.nudged) patch.nudgeDraftOpen = false;
  set(patch);
  if (beat === 'stellaApproved' && !state.phoneApproved) armPhoneApproval();
  if (state.phoneApproved) {
    clearTimeout(phoneTimer);
    phoneTimer = null;
  }
}

function armPhoneApproval() {
  clearTimeout(phoneTimer);
  phoneTimer = setTimeout(() => {
    phoneTimer = null;
    if (!state.stellaApproved || state.phoneApproved) return;
    set({ phoneApproved: true });
    showToast({ kind: 'phone', text: `${MOBILE_APPROVAL.text} · ${MOBILE_APPROVAL.at}` }, 6500);
  }, MOBILE_APPROVAL.delaySeconds * 1000);
}

/** CHIP 8 opens the composer; "Send now" or "Send at 2 PM" sends it. */
export function openNudge() {
  if (!state.nudged) set({ nudgeDraftOpen: true });
}

export function sendNudge(when = 'now') {
  reach('nudged');
  showToast({ kind: 'sent', text: when === 'now' ? 'Reminder sent to Marcus in Teams' : 'Reminder scheduled for 2:00 PM in Teams' });
}

export function showToast(toast, ms = 4000) {
  clearTimeout(toastTimer);
  set({ toast });
  toastTimer = setTimeout(() => set({ toast: null }), ms);
}

export function dismissToast() {
  clearTimeout(toastTimer);
  set({ toast: null });
}

// ─── Derived ────────────────────────────────────────────────────────────────

/** Where the stage rail stands. Turn 3 is Gather until the plan is built. */
export function currentStage(s = state) {
  if (s.measured) return 'measure';
  if (s.scheduled) return 'publish';
  if (s.routed) return 'approve';
  if (s.planBuilt) return 'create';
  return 'gather';
}

/** The approval board's moment (spec §9.6). */
export function boardMoment(s = state) {
  if (s.phoneApproved) return 'phone';
  if (s.stellaApproved) return 'stella';
  return 'routed';
}
