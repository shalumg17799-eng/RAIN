import { useSyncExternalStore } from 'react';
import { ACTIONS } from '@/data/sclac/_shared/actions';

/**
 * The SCLAC demo store: what Mina has approved, edited or dismissed, the audit
 * trail those decisions write, and which evidence drawer is open.
 *
 * Module-scoped like every Ultra tenant's store: cards render through
 * `manifest.answers`, which is re-invoked per message, and the pages
 * (/feedback-loop shows the ticket and the trail) render outside the
 * conversation. A decision made in one place has to reach every other.
 *
 * Nothing runs on its own (build spec criterion 7): an action is a Draft until
 * Approve is pressed, and only an approval writes an audit entry.
 */

/** Demo clock times for the audit trail — fixed strings, never the wall clock. */
const CLOCK = ['9:04 AM', '9:07 AM', '9:11 AM', '9:15 AM', '9:18 AM', '9:22 AM', '9:26 AM', '9:31 AM', '9:35 AM', '9:40 AM', '9:44 AM', '9:49 AM'];

/**
 * @typedef {{ title: string, kpiIds?: string[], sourceIds?: string[], signalIds?: number[] }} Evidence
 * @typedef {{ id: string, actionId: string, at: string, who: string, what: string, lands: string, evidence: import('@/data/sclac/_shared/actions').ActionDef['evidence'], edited: boolean }} AuditEntry
 * @typedef {{ actions: Record<string, 'Draft' | 'Approved' | 'Dismissed'>, editing: Record<string, boolean>, edits: Record<string, string>, audit: AuditEntry[], evidence: Evidence | null, actor: string | null, courtOnly: boolean, measure: string | null }} SclacState
 */

/** @returns {SclacState} */
const initial = () => ({
  /** actionId → 'Draft' | 'Approved' | 'Dismissed' (absent = not drafted yet). */
  actions: {},
  /** actionId → true while the draft is in edit mode. */
  editing: {},
  /** actionId → edited body text. */
  edits: {},
  /** Audit trail entries, oldest first. */
  audit: [],
  /** The evidence drawer: { title, kpiIds, sourceIds, signalIds } or null. */
  evidence: null,
  /** Who approves in this session (the active persona). */
  actor: null,
  /** "Court data only": hides every illustrative value, so leaders see the real picture on its own. */
  courtOnly: false,
  /** The index measure whose detail drawer is open, or null. */
  measure: null,
});

let state = initial();
const listeners = new Set();
const emit = () => listeners.forEach((l) => l());
const set = (patch) => {
  state = { ...state, ...patch };
  emit();
};

export const getSclacState = () => state;

/** @param {string | null} [actor] the active persona, written as approver */
export function resetSclacState(actor = null) {
  state = { ...initial(), actor };
  emit();
}

/** The approver shown on drafts and written to the audit trail. */
export const approverFor = (actionId) => state.actor ?? ACTIONS[actionId]?.approver;

export function useSclacState() {
  return useSyncExternalStore(
    (l) => {
      listeners.add(l);
      return () => listeners.delete(l);
    },
    () => state,
    () => state,
  );
}

const nextTime = () => CLOCK[Math.min(state.audit.length, CLOCK.length - 1)];

/** A draft appears when its turn renders. Idempotent: a re-render never resets a decision. */
export function draftAction(actionId) {
  if (state.actions[actionId]) return;
  set({ actions: { ...state.actions, [actionId]: 'Draft' } });
}

export function approveAction(actionId) {
  const a = ACTIONS[actionId];
  if (!a || state.actions[actionId] === 'Approved') return;
  set({
    actions: { ...state.actions, [actionId]: 'Approved' },
    editing: { ...state.editing, [actionId]: false },
    audit: [
      ...state.audit,
      {
        id: `${actionId}-${state.audit.length}`,
        actionId,
        at: nextTime(),
        who: state.actor ?? a.approver,
        what: a.auditLine,
        lands: a.lands,
        evidence: a.evidence,
        edited: Boolean(state.edits[actionId]),
      },
    ],
  });
}

export function dismissAction(actionId) {
  if (state.actions[actionId] === 'Approved') return;
  set({ actions: { ...state.actions, [actionId]: 'Dismissed' }, editing: { ...state.editing, [actionId]: false } });
}

export function restoreAction(actionId) {
  set({ actions: { ...state.actions, [actionId]: 'Draft' } });
}

export function toggleEdit(actionId) {
  set({ editing: { ...state.editing, [actionId]: !state.editing[actionId] } });
}

export function saveEdit(actionId, text) {
  set({ edits: { ...state.edits, [actionId]: text }, editing: { ...state.editing, [actionId]: false } });
}

export function openEvidence(evidence) {
  set({ evidence });
}

export function closeEvidence() {
  set({ evidence: null });
}

export function openMeasure(id) {
  set({ measure: id });
}

export function closeMeasure() {
  set({ measure: null });
}

/** True while "Court data only" is on. */
export const useCourtOnly = () => useSclacState().courtOnly;

export function setCourtOnly(on) {
  set({ courtOnly: Boolean(on) });
}
