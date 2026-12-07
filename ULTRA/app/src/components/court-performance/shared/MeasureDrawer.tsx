import { useEffect, useRef, type ReactNode } from 'react';
import { X } from 'lucide-react';
import { VOICE_LABEL } from '@/data/sclac/_shared/constants';
import { AVAILABILITY_LABEL, dataTypeOf, fmtIndex, fmtMeasure, measure, measureIndex, previewOf } from '@/data/sclac/_shared/cxIndex';
import { closeMeasure, openMeasure, useSclacState } from './store';
import { DataTypeBadge, Gated } from './labels';

/**
 * "Every point traces to its source" (index rule 6): any measure, wherever it
 * appears, opens this drawer with its source, owner, status and last data load.
 * Mounted once per screen (the SCLAC page shell and the chat footer).
 */
const ILLUSTRATIVE_LOAD = 'Oct 1, 2026 (illustrative)';

export interface MeasureLinkProps {
  id: string;
  children?: ReactNode;
  className?: string;
}

/** A measure name that opens its detail. */
export function MeasureLink({ id, children, className = '' }: MeasureLinkProps) {
  return (
    <button
      type="button"
      onClick={() => openMeasure(id)}
      className={`text-left underline decoration-border decoration-dotted underline-offset-2 hover:text-brand hover:decoration-brand focus-visible:outline focus-visible:outline-2 focus-visible:outline-brand ${className}`}
    >
      {children ?? measure(id).name}
    </button>
  );
}

export function MeasureDrawer() {
  const { measure: id } = useSclacState();
  const closeRef = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (!id) return undefined;
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && closeMeasure();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [id]);
  if (!id) return null;
  const m = measure(id);
  const type = dataTypeOf(m);
  const preview = previewOf(id);
  const rows: string[][] = [
    ['Voice', VOICE_LABEL[m.voice]],
    ['Source', m.source],
    ['Owner group', m.ownerGroup],
    ['At the Court today', `${m.statusToday} (${AVAILABILITY_LABEL[m.availability].toLowerCase()})`],
    ['Last data load', m.availability === 'data' ? (type === 'court' ? 'As reported by the Court' : ILLUSTRATIVE_LOAD) : 'No load yet'],
    ['Better when', m.betterWhen === 'Lower' ? 'Lower (a shorter wait counts as better)' : 'Higher'],
    ...(m.note ? [['Note', m.note]] : []),
  ];
  return (
    <div className="fixed inset-0 z-[70] flex justify-end">
      <div className="absolute inset-0 bg-black/30" onClick={closeMeasure} aria-hidden="true" />
      <aside role="dialog" aria-modal="true" aria-label={`Measure: ${m.name}`} className="scrollbar-sleek relative flex h-full w-full max-w-md flex-col overflow-y-auto bg-surface p-5 shadow-2xl">
        <div className="mb-4 flex items-start justify-between gap-3">
          <div className="min-w-0">
            <p className="text-[10.5px] font-bold uppercase tracking-wider text-text-subtle">Court Experience Index measure</p>
            <h3 className="mt-0.5 text-sm font-semibold text-text">{m.name}</h3>
          </div>
          <button
            ref={closeRef}
            type="button"
            onClick={closeMeasure}
            aria-label="Close measure"
            className="rounded-lg p-1.5 text-text-subtle hover:bg-surface-2 hover:text-text focus-visible:outline focus-visible:outline-2 focus-visible:outline-brand"
          >
            <X className="h-5 w-5" />
          </button>
        </div>
        <div className="mb-4 flex flex-wrap items-end gap-3 rounded-xl bg-surface-2 p-3">
          {type === 'none' ? (
            <p className="text-sm font-semibold text-text-subtle">{preview ? `Preview ${preview}, not scored` : 'No data yet'}</p>
          ) : (
            <Gated type={type}>
              <span>
                <span className="block text-[10px] font-semibold uppercase tracking-wide text-text-subtle">Latest quarter</span>
                <span className="text-xl font-bold tabular-nums text-text">{fmtMeasure(id)}</span>
              </span>
              <span className="ml-3">
                <span className="block text-[10px] font-semibold uppercase tracking-wide text-text-subtle">Index</span>
                <span className="text-xl font-bold tabular-nums text-text-muted">{fmtIndex(measureIndex(id))}</span>
              </span>
            </Gated>
          )}
          <DataTypeBadge type={preview && type === 'none' ? 'illustrative' : type} className="ml-auto" />
        </div>
        <dl className="divide-y divide-border-subtle rounded-lg border border-border-subtle">
          {rows.map(([k, v]) => (
            <div key={k} className="grid grid-cols-[120px_1fr] gap-3 px-3 py-2">
              <dt className="text-[10.5px] font-semibold uppercase tracking-wide text-text-subtle">{k}</dt>
              <dd className="text-xs leading-relaxed text-text">{v}</dd>
            </div>
          ))}
        </dl>
      </aside>
    </div>
  );
}
