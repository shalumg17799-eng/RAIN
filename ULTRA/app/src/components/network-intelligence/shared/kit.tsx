import type { ReactNode } from 'react';
import { Database, ShieldCheck } from 'lucide-react';
import IllustrativeDataChip from '@/components/common/IllustrativeDataChip';
import { ILLUSTRATIVE } from '@/data/lyte-fiber/_shared/constants';

/**
 * The furniture every Lyte card shares, so the three leaders' answers, the
 * pages and the data foundation read as one system (spec §13): one card
 * shell, the key points under an answer, source chips, and the
 * "address-level read" (metric, baseline, deviation, subscribers, source).
 */

import { Pill, GroupLabel, KeyPoints, type Tone } from '@/components/common/CardBits';

export { Pill, GroupLabel, KeyPoints, type Tone };

/** One of Lyte's systems (or an external source), with when it last refreshed. Dashed: illustrative. */
export function SourceChip({ name, asOf }: { name: string; asOf?: string }) {
  return (
    <span
      title={asOf ? `${name}, refreshed ${asOf} (illustrative)` : `${name} (illustrative)`}
      className="inline-flex max-w-full items-center gap-1 rounded-full border border-dashed border-border bg-surface-2 px-2 py-0.5 text-[11px] font-medium text-text-muted"
    >
      <Database className="h-3 w-3 flex-shrink-0" aria-hidden="true" />
      <span className="truncate">{name}</span>
      {asOf && <span className="flex-shrink-0 text-text-subtle">· {asOf}</span>}
    </span>
  );
}

export function SourceRow({ sources }: { sources: Array<{ name: string; asOf?: string }> }) {
  return (
    <div className="mt-2 flex flex-wrap gap-1.5">
      {sources.map((s) => (
        <SourceChip key={s.name} name={s.name} asOf={s.asOf} />
      ))}
    </div>
  );
}

/** The card shell. `illustrative` adds the illustrative-data chip beside the title. */
export function CardShell({
  eyebrow,
  title,
  points,
  aside,
  children,
  footer,
  illustrative = true,
  className = '',
}: {
  eyebrow?: string;
  title?: ReactNode;
  points?: string[];
  aside?: ReactNode;
  children?: ReactNode;
  footer?: ReactNode;
  illustrative?: boolean;
  className?: string;
}) {
  return (
    <div className={`rounded-2xl border border-border bg-surface p-4 shadow-[0_1px_3px_rgba(0,0,0,0.04)] sm:p-5 ${className}`}>
      <div className="mb-2 flex flex-wrap items-start justify-between gap-2">
        <div className="min-w-0">
          {eyebrow && <p className="text-[11.5px] font-bold uppercase tracking-[0.09em] text-brand">{eyebrow}</p>}
          {title && <h3 className="mt-0.5 text-[15.5px] font-semibold leading-snug text-text">{title}</h3>}
        </div>
        <div className="flex flex-wrap items-center gap-1.5">
          {aside}
          {illustrative && <IllustrativeDataChip size="sm" note={ILLUSTRATIVE} />}
        </div>
      </div>
      <KeyPoints points={points} />
      {children}
      {footer && <div className="mt-3 border-t border-border-subtle pt-3">{footer}</div>}
    </div>
  );
}

/**
 * The address-level read (spec §13): every map and table states the metric,
 * its baseline or plan, the deviation, the subscribers behind it, and its
 * source and freshness, in the same five slots.
 */
export function AddressRead({
  metric,
  baseline,
  deviation,
  subscribers,
  source,
  tone = 'warning',
  compact = false,
}: {
  metric: string;
  baseline: string;
  deviation: string;
  subscribers: string;
  source: string;
  tone?: Tone;
  /** Two columns at every width, for a half-width slot beside a map. */
  compact?: boolean;
}) {
  const cell = (label: string, value: string, strong = false) => (
    <div className="min-w-0">
      <dt className="text-[10.5px] font-semibold uppercase tracking-[0.06em] text-text-subtle">{label}</dt>
      <dd className={`text-[13px] ${strong ? 'font-semibold text-text' : 'text-text-muted'}`}>{value}</dd>
    </div>
  );
  return (
    <dl className={`grid grid-cols-2 gap-x-4 gap-y-2 rounded-xl border px-3 py-2.5 ${compact ? '' : 'sm:grid-cols-5'} ${tone === 'critical' ? 'border-critical/25 bg-critical-subtle/40' : 'border-border-subtle bg-surface-2/60'}`}>
      {cell('Metric', metric, true)}
      {cell('Baseline or plan', baseline)}
      {cell('Deviation', deviation, true)}
      {cell('Subscribers', subscribers)}
      {cell('Source', source)}
    </dl>
  );
}

/** The governed mark used in the trust strip and footer. */
export function Governed() {
  return (
    <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-success-700">
      <ShieldCheck className="h-3 w-3" aria-hidden="true" />
      Governed
    </span>
  );
}

/**
 * A horizontal bar, 0–100% of its track, drawn in SVG so the width is an
 * attribute. No viewBox: widths are percentages and the corner radius stays in
 * pixels, so the rounded ends never stretch into points.
 */
export function Meter({ pct, color = 'var(--color-brand)', label }: { pct: number; color?: string; label?: string }) {
  const w = Math.max(0, Math.min(100, pct));
  return (
    <svg className="h-2.5 min-w-0 flex-1" role={label ? 'img' : undefined} aria-label={label} aria-hidden={label ? undefined : true}>
      <rect width="100%" height="100%" rx="5" fill="var(--color-border)" />
      {w > 0 && <rect width={`${w}%`} height="100%" rx="5" fill={color} />}
    </svg>
  );
}

/** A small colour key for a legend. */
export function Swatch({ color, dashed = false, opacity = 1 }: { color: string; dashed?: boolean; opacity?: number }) {
  return (
    <svg viewBox="0 0 14 10" className="h-2.5 w-3.5 flex-shrink-0" aria-hidden="true">
      <rect x="0.75" y="0.75" width="12.5" height="8.5" rx="2" fill={color} fillOpacity={opacity} stroke={color} strokeWidth="1.5" strokeDasharray={dashed ? '3 2' : undefined} />
    </svg>
  );
}

/** A responsive scroll wrapper for wide tables. */
export function TableScroll({ children }: { children: ReactNode }) {
  return <div className="-mx-1 overflow-x-auto px-1">{children}</div>;
}

export const th = 'py-1.5 pr-3 text-left text-[10.5px] font-semibold uppercase tracking-[0.06em] text-text-subtle';
export const td = 'py-1.5 pr-3 align-top text-[12.5px] text-text-muted';
