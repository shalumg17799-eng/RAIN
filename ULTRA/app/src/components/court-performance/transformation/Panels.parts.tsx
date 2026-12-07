/** Components split out of Panels.jsx to keep it under 400 lines; behaviour unchanged. */
import type { ReactNode } from 'react';

export interface SwatchProps {
  color: string;
}

export function Swatch({ color }: SwatchProps) {
  return <span className="inline-block h-2.5 w-2.5 flex-shrink-0 rounded-sm" style={{ background: color }} aria-hidden="true" />;
}

/** A horizontal stacked bar whose segments are buttons. */
/** One segment of a stacked bar. */
export interface StackedBarPart {
  key: string;
  label: string;
  value: number;
  color: string;
  onClick: () => void;
}

export interface StackedBarProps {
  parts: StackedBarPart[];
  label: string;
  height?: string;
}

export function StackedBar({ parts, label, height = 'h-7' }: StackedBarProps) {
  const total = parts.reduce((a, p) => a + p.value, 0) || 1;
  return (
    <div role="group" aria-label={label} className={`flex w-full overflow-hidden rounded-md ${height}`}>
      {parts
        .filter((p) => p.value > 0)
        .map((p) => (
          <button
            key={p.key}
            type="button"
            onClick={p.onClick}
            aria-label={`${p.label}: ${p.value}. Open records.`}
            title={`${p.label}: ${p.value}`}
            className="flex min-w-[6px] items-center justify-center border-r-2 border-surface text-[11px] font-bold text-white last:border-r-0 hover:brightness-110 focus-visible:z-10 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-text"
            style={{ width: `${(p.value / total) * 100}%`, background: p.color }}
          >
            {(p.value / total) * 100 >= 9 ? p.value : ''}
          </button>
        ))}
    </div>
  );
}

/** A labelled bar row, as a button. */
export interface BarRowProps {
  label: string;
  value: number;
  max: number;
  text: string;
  color?: string;
  marker?: number;
  onClick: () => void;
  aside?: ReactNode;
}

export function BarRow({ label, value, max, text, color = 'var(--color-brand)', marker, onClick, aside }: BarRowProps) {
  return (
    <li>
      <button type="button" onClick={onClick} className="group w-full rounded-lg px-1.5 py-1.5 text-left hover:bg-surface-2 focus-visible:outline focus-visible:outline-2 focus-visible:outline-brand">
        <span className="flex items-baseline justify-between gap-2 text-[12px]">
          <span className="min-w-0 truncate font-semibold text-text group-hover:text-brand">{label}</span>
          <span className="flex-shrink-0 tabular-nums text-text">{text}</span>
        </span>
        <span className="relative mt-1 block h-2 rounded-full bg-surface-2">
          <span className="absolute inset-y-0 left-0 rounded-full" style={{ width: `${Math.min(100, (value / max) * 100)}%`, background: color }} />
          {marker != null && <span className="absolute -top-1 h-4 w-0.5 bg-text" style={{ left: `${(marker / max) * 100}%` }} aria-hidden="true" />}
        </span>
        {aside && <span className="mt-1 block text-[11px] text-text-muted">{aside}</span>}
      </button>
    </li>
  );
}
