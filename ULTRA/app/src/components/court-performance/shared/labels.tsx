import type { ReactNode } from 'react';
import { CircleCheck, CircleDashed, CircleDot, CircleOff } from 'lucide-react';
import { setCourtOnly, useCourtOnly } from './store';

/**
 * Court data, mixed and illustrative (CX program feedback, "Showing real, mixed
 * and synthetic data"). Every value on an SCLAC screen carries one of these
 * three labels, as a word and an icon, never colour alone:
 *
 *  - Court data: every input comes from a real Court source. Full colour.
 *  - Mixed: some inputs real, some illustrative. Grey, solid outline, with the
 *    real share ("Mixed: 8% Court data").
 *  - Illustrative: every input is illustrative. Grey, dashed outline, hatched.
 *
 * A finding takes the label of its least real input, and direction words
 * ("improving", "declining") appear only on Court data.
 */


const BADGE = {
  court: { Icon: CircleCheck, cls: 'border-brand/40 bg-brand/[0.08] text-brand', word: 'Court data' },
  mixed: { Icon: CircleDot, cls: 'border-text-subtle/60 bg-surface-2 text-text-muted', word: 'Mixed' },
  illustrative: { Icon: CircleDashed, cls: 'border-dashed border-text-subtle/70 bg-surface text-text-muted', word: 'Illustrative' },
  none: { Icon: CircleOff, cls: 'border-dashed border-border bg-surface text-text-subtle', word: 'No data yet' },
};

export type DataTypeKind = 'court' | 'mixed' | 'illustrative' | 'none';

export interface DataTypeBadgeProps {
  type: DataTypeKind;
  courtShare?: number;
  className?: string;
  title?: string;
  legend?: boolean;
}

export function DataTypeBadge({ type, courtShare = 0, className = '', title, legend = false }: DataTypeBadgeProps) {
  const b = BADGE[type] ?? BADGE.illustrative;
  const word = type === 'mixed' ? (legend ? 'Mixed: share of Court data' : `Mixed: ${Math.round(courtShare * 100)}% Court data`) : b.word;
  return (
    <span
      className={`inline-flex flex-shrink-0 items-center gap-1 whitespace-nowrap rounded-full border px-1.5 py-0.5 text-[10px] font-semibold leading-none ${b.cls} ${className}`}
      title={title}
    >
      <b.Icon className="h-3 w-3" aria-hidden="true" />
      {word}
    </span>
  );
}

export interface GatedProps {
  type: DataTypeKind;
  children?: ReactNode;
  placeholder?: string;
}

/**
 * A value that respects the "Court data only" toggle: an illustrative value is
 * replaced by a quiet placeholder rather than disappearing, so the layout and
 * the honesty both hold.
 */
export function Gated({ type, children, placeholder = 'Hidden: illustrative' }: GatedProps) {
  const courtOnly = useCourtOnly();
  if (courtOnly && type !== 'court') return <span className="text-[11px] italic text-text-subtle">{placeholder}</span>;
  return children;
}

export interface DataLegendProps {
  compact?: boolean;
}

/** The legend that never scrolls away, with the "Court data only" toggle. */
export function DataLegend({ compact = false }: DataLegendProps) {
  const courtOnly = useCourtOnly();
  return (
    <div className={`flex flex-wrap items-center gap-x-2.5 gap-y-1.5 ${compact ? '' : 'rounded-xl border border-border-subtle bg-surface px-3 py-1.5 sm:py-2'}`} role="group" aria-label="Data labels">
      {!compact && <span className="hidden text-[10px] font-bold uppercase tracking-wider text-text-subtle sm:inline">Data labels</span>}
      <DataTypeBadge type="court" title="Every input comes from a real Court source" />
      <DataTypeBadge type="mixed" legend title="Some inputs are real, some illustrative; the badge gives the real share" />
      <DataTypeBadge type="illustrative" title="Every input is illustrative" />
      <label className="ml-auto inline-flex cursor-pointer items-center gap-1.5 text-[11px] font-semibold text-text-muted">
        <input
          type="checkbox"
          checked={courtOnly}
          onChange={(e) => setCourtOnly(e.target.checked)}
          className="h-3.5 w-3.5 rounded border-border accent-[var(--color-brand)]"
        />
        Court data only
      </label>
    </div>
  );
}

export interface AnswerDataLineProps {
  court?: number;
  illustrative?: number;
}

/**
 * One line under every Ask the Data answer: what its values rest on.
 * `illustrative` counts the measured values the answer quotes; `court` counts
 * the ones that are Court data.
 */
export function AnswerDataLine({ court = 0, illustrative = 0 }: AnswerDataLineProps) {
  let text: string;
  if (!court && !illustrative) text = 'This answer quotes no measured values: it describes sources, owners and status.';
  else {
    const parts: string[] = [];
    if (court) parts.push(`${court} Court data value${court === 1 ? '' : 's'}`);
    if (illustrative) parts.push(`${illustrative} illustrative value${illustrative === 1 ? '' : 's'}`);
    text = `This answer uses ${parts.join(' and ')}.`;
  }
  const type = court && !illustrative ? 'court' : court ? 'mixed' : illustrative ? 'illustrative' : 'none';
  return (
    <p className="mt-2 flex flex-wrap items-center gap-1.5 text-[11px] text-text-muted">
      {type !== 'none' && <DataTypeBadge type={type} courtShare={court / Math.max(1, court + illustrative)} />}
      {text}
    </p>
  );
}
