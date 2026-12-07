import { useSyncExternalStore } from 'react';
import { now } from '@core/clock';
import { getSopDiffFallback, type SopDiffResult } from '@/data/corven/_shared/courses/sopRevD';

/**
 * The live rev D comparison, across turns.
 *
 * ONE RUN, TWO CARDS. "Show what rev D changes" starts the comparison and the
 * change card shows it arriving; "Regenerate and re-flag the 142" shows the
 * slides it rewrote. Both read this store, so the second card shows the same
 * answer as the first, even if it was clicked before the answer came back.
 *
 * Same pattern as `approvalState`: the run is started from `onFlowEnter` in
 * the manifest, never from a card, because cards render through
 * `inlineComponents` and are re-invoked per message.
 *
 * NEVER A SILENT SUBSTITUTE. When there is no key, the call fails or the
 * presenter stops waiting, the cards show the prepared (or recorded) answer
 * and say so, with the reason.
 *
 * Status:
 * - `idle`      nothing asked yet
 * - `running`   Claude is comparing
 * - `live`      Claude's answer, from this run, or from the server's run a
 *               few minutes ago (`reusedAfterMs`), which the card says
 * - `fallback`  the committed answer, with `reason`
 */

const CHANGE = 'pc9-sop-114-rev-d';

/** How long the room waits before the prepared answer is shown instead. */
export const SOP_DIFF_TIMEOUT_MS = 60_000;

export type SopDiffStatus = 'idle' | 'running' | 'live' | 'fallback';

/** Where a committed answer came from: 'prepared' by hand or 'recorded' from a run. */
export interface SopDiffProvenance {
  kind: string;
  model: string;
  recordedAt: string;
}

export interface SopDiffState {
  status: SopDiffStatus;
  /** Clock time the run started, for the elapsed counter. */
  startedAt: number;
  /** How long the live run took, as the server reports it. */
  ms: number;
  /** Set when the server reused a run it finished this long ago (it runs at most once every ten minutes). */
  reusedAfterMs: number | null;
  model: string;
  result: SopDiffResult | null;
  reason: string;
  provenance: SopDiffProvenance | null;
}

/** What `/api/sop-diff` answers. Every field is optional: a failure may send none. */
interface SopDiffResponse {
  configured?: boolean;
  model?: string;
  ms?: number;
  reusedAfterMs?: number;
  result?: SopDiffResult;
  error?: string;
}

const initial = (): SopDiffState => ({
  status: 'idle',
  startedAt: 0,
  ms: 0,
  reusedAfterMs: null,
  model: '',
  result: null,
  reason: '',
  provenance: null,
});

let state = initial();
let run = 0;
let controller: AbortController | null = null;
const listeners = new Set<() => void>();

const emit = () => listeners.forEach((l) => l());
const subscribe = (l: () => void) => {
  listeners.add(l);
  return () => {
    listeners.delete(l);
  };
};

/** The response body, or an empty object when it is not JSON. */
async function readBody(res: Response): Promise<SopDiffResponse> {
  try {
    return JSON.parse(await res.text()) as SopDiffResponse;
  } catch {
    return {};
  }
}

export function getSopDiffState(): SopDiffState {
  return state;
}

export function useSopDiffState(): SopDiffState {
  return useSyncExternalStore(subscribe, getSopDiffState, getSopDiffState);
}

export function resetSopDiffState(): void {
  controller?.abort();
  controller = null;
  run++;
  state = initial();
  emit();
}

/** Show the committed answer, labelled, and stop listening for the live one. */
export function showFallback(reason: string): void {
  if (state.status === 'live' || state.status === 'fallback') return;
  controller?.abort();
  controller = null;
  run++;
  const fallback = getSopDiffFallback();
  state = {
    ...state,
    status: 'fallback',
    result: fallback.result,
    reason,
    provenance: {
      kind: fallback.provenance,
      model: fallback.model ?? '',
      recordedAt: fallback.recordedAt ?? '',
    },
  };
  emit();
}

/** Starts the comparison once. Asking again while it runs, or after, does nothing. */
export async function startSopDiff(): Promise<void> {
  if (state.status !== 'idle') return;
  const mine = ++run;
  const ctrl = new AbortController();
  controller = ctrl;
  const timer = setTimeout(() => controller?.abort(), SOP_DIFF_TIMEOUT_MS);
  state = { ...state, status: 'running', startedAt: now() };
  emit();

  let reason: string;
  try {
    const res = await fetch('/api/sop-diff', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ change: CHANGE }),
      signal: ctrl.signal,
    });
    const body = await readBody(res);
    if (mine !== run) return;
    if (res.ok && body.configured && body.result) {
      state = {
        ...state,
        status: 'live',
        ms: body.ms ?? 0,
        reusedAfterMs: body.reusedAfterMs ?? null,
        model: body.model ?? '',
        result: body.result,
      };
      emit();
      return;
    }
    reason = res.ok ? 'Claude is not connected on this copy of the demo' : body.error || `The comparison answered ${res.status}`;
  } catch {
    if (mine !== run) return;
    reason = controller?.signal.aborted
      ? `Claude did not answer within ${SOP_DIFF_TIMEOUT_MS / 1000} seconds`
      : 'The comparison service could not be reached';
  } finally {
    clearTimeout(timer);
  }
  showFallback(reason);
}
