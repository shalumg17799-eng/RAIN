/**
 * Runs a client's `ClientManifest.boot` once, the first time that client is
 * entered — see `ClientManifest.boot`. `ProtectedShell` blocks on this so a
 * client whose UI reads its data from its own backend never renders before
 * that data has arrived.
 */
import { useEffect, useState } from 'react';

export type ClientBootState =
  | { status: 'ready' }
  | { status: 'loading' }
  | { status: 'error'; error: unknown };

export function useClientBoot(clientId: string | null, boot: (() => Promise<void>) | undefined): ClientBootState & { retry: () => void } {
  const [attempt, setAttempt] = useState(0);
  // Keyed by clientId + attempt, so a client switch or a retry is simply a new
  // key neither `done` nor `failed` has yet — no state to reset on the way in,
  // the effect below only ever records a terminal outcome for a key.
  const key = `${clientId ?? ''}:${attempt}`;
  const [done, setDone] = useState<{ key: string } | null>(null);
  const [failed, setFailed] = useState<{ key: string; error: unknown } | null>(null);
  const retry = () => setAttempt((n) => n + 1);

  useEffect(() => {
    // No `boot` to run: nothing to synchronize, so this effect has no business
    // touching state at all — `useClientBoot` returns 'ready' straight from
    // this render instead, below.
    if (!boot) return undefined;
    let live = true;
    boot().then(
      () => { if (live) setDone({ key }); },
      (error: unknown) => { if (live) setFailed({ key, error }); },
    );
    return () => {
      live = false;
    };
  }, [key, boot]);

  if (!boot) return { status: 'ready', retry };
  if (done?.key === key) return { status: 'ready', retry };
  if (failed?.key === key) return { status: 'error', error: failed.error, retry };
  return { status: 'loading', retry };
}
