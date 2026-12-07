/**
 * What `ProtectedShell` shows while a client's `ClientManifest.boot` is
 * running, and instead of the app when it rejects. For a client whose UI
 * reads all its data from its own backend rather than from its manifests
 * (RAIN: `data/rain/_shared/backendData.ts`), this is the only thing on
 * screen until that fetch answers — no tenant name here, since any client
 * could declare a `boot`.
 */

import type { ReactNode } from 'react';

function Centered({ children }: { children: ReactNode }) {
  return (
    <main className="flex min-h-screen items-center justify-center bg-surface-page p-6 text-text">
      <div className="max-w-xl rounded-lg border border-border bg-surface p-6 shadow-sm">{children}</div>
    </main>
  );
}

export function LoadingBackendData() {
  return (
    <Centered>
      <p className="text-sm text-text-secondary">Loading data from the backend…</p>
    </Centered>
  );
}

export function BackendUnavailable({ error, onRetry }: { error: unknown; onRetry: () => void }) {
  const e = error as { url?: string; message?: string } | undefined;
  return (
    <Centered>
      <h1 className="text-lg font-semibold">This client's data could not be loaded</h1>
      <p className="mt-2 text-sm text-text-secondary">Every value here is served live by the backend, and nothing is shown without it.</p>
      {e?.url && (
        <p className="mt-3 break-all rounded bg-surface-subtle p-2 font-mono text-xs">
          GET {e.url}: {e?.message ?? String(error)}
        </p>
      )}
      <button type="button" className="mt-4 rounded bg-brand px-3 py-1.5 text-sm font-medium text-white" onClick={onRetry}>
        Try again
      </button>
    </Centered>
  );
}
