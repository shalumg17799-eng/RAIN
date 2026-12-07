import { useState } from 'react';
import { ArrowRight, CheckCircle2, Database, AlertTriangle, Clock } from 'lucide-react';
import { RECENT_WINS, FIGURE } from '@/data/md-comptroller/_shared/story';
import { useDemoState, reach } from '@/components/tax-agency/shared/demoState';
import { CmModal, PrimaryButton, SecondaryButton, Pill } from '@/components/tax-agency/shared/taxAgencyUi';
import { Canvas, Source } from './stageBits';

/** Turn 1 — five recent wins, ranked by how many Marylanders each touches. */
export function WinsCard() {
  return (
    <Canvas eyebrow="Gather · Recent wins" title="Five recent wins, ranked by how many Marylanders each one touches" intro="Every figure here is public and links to its source.">
      <ol className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
        {RECENT_WINS.map((w, i) => (
          <li key={w.id} className={`flex flex-col rounded-xl border p-3 ${i === 0 ? 'border-brand/35 bg-brand/[0.035] sm:col-span-2 lg:col-span-1' : 'border-border bg-surface'}`}>
            <div className="flex items-start justify-between gap-2">
              <span className="text-[12px] font-bold text-text-subtle">#{i + 1}</span>
              {w.untold ? (
                <Pill tone="warning" title="No web, social, or video story in the last 90 days">
                  No story in 90 days
                </Pill>
              ) : (
                <Pill tone="info">Story published</Pill>
              )}
            </div>
            <p className="mt-1 text-[14px] font-semibold text-text">{w.title}</p>
            <p className="mt-1.5 flex items-baseline gap-1.5">
              <span className="text-[24px] font-bold leading-none text-brand tabular-nums">{w.stat}</span>
              <span className="text-[12.5px] font-medium text-text-muted">{w.statLabel}</span>
            </p>
            <p className="mt-1.5 flex-1 text-[12.5px] leading-snug text-text-muted">{w.detail}</p>
            <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
              <Source id={w.source} />
              <span className="inline-flex items-center gap-1 text-[11.5px] text-text-subtle">
                <Clock className="h-3 w-3" aria-hidden="true" />
                As of {w.asOf}
              </span>
            </div>
          </li>
        ))}
      </ol>
    </Canvas>
  );
}

/** Turn 2 — one figure, three sources, three values; fix it once at the record. */
export function FigureCard() {
  const { recordUpdated } = useDemoState();
  const [confirming, setConfirming] = useState(false);
  return (
    <Canvas
      eyebrow="Gather · One trusted figure"
      title="Business accounts on Tax Connect appear 3 ways"
      intro="One figure, three sources, three values. The program dashboard is the system of record."
      illustrative
      illustrativeNote="The deck and dashboard values are illustrative. The launch-day count is public."
    >
      <div className="overflow-hidden rounded-xl border border-border">
        <table className="w-full text-left text-[13px]">
          <thead className="bg-surface-2 text-[11.5px] uppercase tracking-wider text-text-subtle">
            <tr>
              <th className="px-3 py-2 font-semibold">Source</th>
              <th className="px-3 py-2 font-semibold">Value</th>
              <th className="hidden px-3 py-2 font-semibold sm:table-cell">As of</th>
              <th className="px-3 py-2 font-semibold">Status</th>
            </tr>
          </thead>
          <tbody>
            {FIGURE.rows.map((r) => (
              <tr key={r.id} className={`border-t border-border-subtle ${r.systemOfRecord ? 'bg-success/[0.07]' : ''}`}>
                <td className="px-3 py-2.5">
                  <span className="font-semibold text-text">{r.where}</span>
                  <span className="block text-[11.5px] text-text-subtle sm:hidden">As of {r.asOf}</span>
                </td>
                <td className={`px-3 py-2.5 font-bold tabular-nums ${r.systemOfRecord ? 'text-success' : 'text-text'}`}>{r.value}</td>
                <td className="hidden px-3 py-2.5 text-text-muted sm:table-cell">{r.asOf}</td>
                <td className="px-3 py-2.5">
                  {r.systemOfRecord ? (
                    <Pill tone="success">
                      <Database className="h-3 w-3" aria-hidden="true" />
                      System of record
                    </Pill>
                  ) : (
                    <span className="inline-flex items-center gap-1 text-[12px] text-warning">
                      <AlertTriangle className="h-3 w-3" aria-hidden="true" />
                      {r.note}
                    </span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="mt-3">
        {recordUpdated ? (
          <div className="flex items-start gap-2 rounded-xl border border-success/30 bg-success/[0.06] p-3" role="status">
            <CheckCircle2 className="mt-0.5 h-4 w-4 flex-shrink-0 text-success" aria-hidden="true" />
            <p className="text-[13px] leading-snug text-text">
              <span className="font-semibold">Record updated</span> · {FIGURE.currentLabel} business accounts · Source: {FIGURE.sourceLabel} · As of {FIGURE.asOf} · Updated by {FIGURE.updatedBy}
              <span className="mt-0.5 block text-[12px] text-text-muted">Everything built from the Tax Connect record now inherits this figure.</span>
            </p>
          </div>
        ) : (
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-border bg-surface-2/60 p-3">
            <p className="text-[13px] text-text-muted">Update the record once. Every piece built from it inherits the change.</p>
            <PrimaryButton onClick={() => setConfirming(true)}>
              Update the record
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </PrimaryButton>
          </div>
        )}
      </div>

      {confirming && (
        <CmModal
          eyebrow="Tax Connect record"
          title="Update business accounts to the system of record?"
          onClose={() => setConfirming(false)}
          actions={
            <>
              <PrimaryButton
                focusOnMount
                onClick={() => {
                  setConfirming(false);
                  reach('recordUpdated');
                }}
              >
                Confirm update
              </PrimaryButton>
              <SecondaryButton onClick={() => setConfirming(false)}>Cancel</SecondaryButton>
            </>
          }
        >
          <div className="mt-2 rounded-lg border border-border p-3 text-[13px]">
            <p className="mb-2 text-[12px] font-semibold uppercase tracking-wide text-text-subtle">{FIGURE.label}</p>
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-md bg-critical/[0.07] px-2 py-1 text-critical line-through">{FIGURE.rows.find((r) => r.id === 'public')?.value}</span>
              <ArrowRight className="h-4 w-4 text-text-subtle" aria-hidden="true" />
              <span className="rounded-md bg-success/[0.08] px-2 py-1 font-semibold text-success">{FIGURE.currentLabel}</span>
            </div>
            <p className="mt-2 text-text-muted">
              Source: {FIGURE.sourceLabel} · As of {FIGURE.asOf}. The old value stays in the record’s history.
            </p>
          </div>
        </CmModal>
      )}
    </Canvas>
  );
}
