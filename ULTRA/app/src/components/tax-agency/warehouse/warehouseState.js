import { useSyncExternalStore } from 'react';

/**
 * The v3 demo store — one warehouse, three decision-makers.
 *
 * Module-scoped like the v2 store next door (`shared/demoState`), for the same
 * reason: cards render through `manifest.answers`, the v3 pages render
 * outside the conversation, and what Faye does has to reach Rhea's dashboard
 * and Stella's brief.
 *
 * PROGRESS is one beat list per persona, in demo order. Reaching a beat — by
 * chip, by typing its label, or by a button on a card — marks it and its
 * prerequisites done (`reach`, `PREREQS`), so a presenter who jumps ahead
 * never lands on a screen that contradicts itself. Unlike v2's single track,
 * these acts branch: Faye can open the failed load before the ring, and that
 * must not mark the ring as held.
 *
 * `lastFlow` records the turn each persona is on, and `lit` what that turn
 * reads, for the data foundation strip under the input.
 *
 * Stella's v2 morning keeps its own store; `resetComptrollerDemo` (in
 * ./reset) clears both, and every persona's stashed thread, at once.
 */

/** The beats, in demo order, per persona. */
export const BEATS = {
  revops: [
    'start', // R1 — the morning brief
    'collections', // R2
    'reconciled', // R3
    'published', // R3a — "Publish the reconciled figure", after the confirm
    'spend', // R4a — spend against budget, possible duplicate payments (spec v4)
    'readiness', // R4b — readiness for the new ERP (spec v4)
    'forecast', // R5
  ],
  fraud: [
    'start', // F1 — the queue brief
    'ring', // F2
    'held', // F2a — "Hold the cluster"
    'triaged', // F3
    'loadDiagnosed', // F4
    'loadRerun', // F4a — "Rerun the load"
    'lineage', // F5
    'referred', // F6
  ],
  comms: [
    'start', // S1 — the untold story
    'protectionPackage', // S2
    'protectionRouted', // S2a — sent for approval
  ],
};

/**
 * What each beat needs done first, per persona. A beat not listed needs only
 * `start`. The hand-off order (R → F → S) is NOT a prerequisite: each persona's
 * screens stand on their own.
 */
export const PREREQS = {
  revops: { published: ['reconciled'] },
  // The referral shares "the ring held, the load rerun" with Rhea, so it needs both.
  fraud: { held: ['ring'], loadRerun: ['loadDiagnosed'], lineage: ['loadDiagnosed'], referred: ['held', 'loadRerun'] },
  comms: { protectionRouted: ['protectionPackage'] },
};

/** `beat` plus everything it depends on, transitively. */
function withPrereqs(persona, beat, out = new Set()) {
  if (out.has(beat)) return out;
  out.add(beat);
  (PREREQS[persona]?.[beat] ?? []).forEach((b) => withPrereqs(persona, b, out));
  return out;
}

const initial = () => ({
  revops: Object.fromEntries(BEATS.revops.map((b) => [b, b === 'start'])),
  fraud: Object.fromEntries(BEATS.fraud.map((b) => [b, b === 'start'])),
  comms: Object.fromEntries(BEATS.comms.map((b) => [b, b === 'start'])),
  /** The flow each persona last entered, keyed by persona key. */
  lastFlow: {},
  /** What that flow reads (its `foundation` ids), keyed by persona key; null when not a warehouse turn. */
  lit: {},
});

let state = initial();
const listeners = new Set();
const emit = () => listeners.forEach((l) => l());
const subscribe = (l) => {
  listeners.add(l);
  return () => listeners.delete(l);
};

export function getWarehouseState() {
  return state;
}

export function useWarehouseState() {
  return useSyncExternalStore(subscribe, getWarehouseState, getWarehouseState);
}

export function resetWarehouseState() {
  state = initial();
  emit();
}

/** Mark `beat` and its prerequisites (`PREREQS`) done for `persona`. Idempotent. */
export function reach(persona, beat) {
  if (!BEATS[persona]?.includes(beat)) return;
  const current = state[persona];
  const needed = [...withPrereqs(persona, beat)];
  if (needed.every((b) => current[b])) return;
  const next = { ...current };
  needed.forEach((b) => {
    next[b] = true;
  });
  state = { ...state, [persona]: next };
  emit();
}

/**
 * Record the turn a persona is on and what it reads (for the data foundation strip).
 * @param {string} persona
 * @param {string} flowKey
 * @param {string[] | null} [foundation]
 */
export function noteFlow(persona, flowKey, foundation = null) {
  if (state.lastFlow[persona] === flowKey && state.lit[persona] === foundation) return;
  state = {
    ...state,
    lastFlow: { ...state.lastFlow, [persona]: flowKey },
    lit: { ...state.lit, [persona]: foundation },
  };
  emit();
}

// ─── Derived ────────────────────────────────────────────────────────────────

/** The cross-persona facts the KPI strips and division tiles move on. */
export function warehouseFacts(s = state) {
  return {
    published: s.revops.published,
    held: s.fraud.held,
    triaged: s.fraud.triaged,
    loadRerun: s.fraud.loadRerun,
    referred: s.fraud.referred,
  };
}
