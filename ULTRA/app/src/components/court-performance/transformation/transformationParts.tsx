import { useEffect, useId, useRef, useState, type ReactNode } from 'react';
import { Info, LineChart, Table2 } from 'lucide-react';
import { BandBadge, DataTable } from '@/components/court-performance/kpi/kpiParts';
import type { Band } from '@/data/sclac/kpi/bands';
import type { TileStatus } from '@/data/sclac/transformation/selectors';
import type { Status } from '@/data/sclac/transformation/tables';

/**
 * Building blocks of the Strategy and Transformation tracker. Status always
 * carries its word and an icon as well as a colour; every chart has a
 * one-line text summary and a "View as table" toggle; every number explains
 * its target and source on hover and on keyboard focus.
 */

const BAND: Record<TileStatus | Status, Band> = { 'On track': 'green', Watch: 'yellow', 'Off track': 'red', 'At risk': 'yellow' };

/** The spec's status words (On track / Watch / Off track; projects also At risk). */
export interface StatusBadgeProps {
  status?: TileStatus | Status | null;
  size?: 'sm' | 'lg';
}

export function StatusBadge({ status, size = 'sm' }: StatusBadgeProps) {
  if (!status) return <BandBadge band="none" word="No data" size={size} />;
  return <BandBadge band={BAND[status]} word={status} size={size} />;
}


/**
 * Hover or focus explains a number: its definition, target and source. The
 * trigger is a real button, so keyboard users get the same text (WCAG 1.4.13:
 * dismissable with Escape, hoverable, persistent while hovered).
 */
export interface InfoTipProps {
  label: string;
  children: ReactNode;
  align?: 'left' | 'right';
}

export function InfoTip({ label, children, align = 'left' }: InfoTipProps) {
  const [open, setOpen] = useState(false);
  const id = useId();
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);
  const show = () => {
    clearTimeout(timer.current ?? undefined);
    setOpen(true);
  };
  const hide = () => {
    timer.current = setTimeout(() => setOpen(false), 120);
  };
  return (
    <span className="relative inline-flex" onMouseEnter={show} onMouseLeave={hide}>
      <button
        type="button"
        aria-label={label}
        aria-describedby={open ? id : undefined}
        aria-expanded={open}
        onFocus={show}
        onBlur={hide}
        onClick={(e) => {
          e.stopPropagation();
          setOpen((v) => !v);
        }}
        className="rounded-full p-0.5 text-text-muted hover:text-brand focus-visible:outline focus-visible:outline-2 focus-visible:outline-brand"
      >
        <Info className="h-3.5 w-3.5" aria-hidden="true" />
      </button>
      {open && (
        <span
          id={id}
          role="tooltip"
          className={`absolute top-6 z-30 w-64 rounded-lg border border-border bg-surface p-2.5 text-left text-[11.5px] font-normal leading-relaxed text-text shadow-lg ${align === 'right' ? 'right-0' : 'left-0'}`}
        >
          {children}
        </span>
      )}
    </span>
  );
}

/** A chart with its one-line summary and a "View as table" toggle. */
/** The table a chart switches to. */
export interface ChartTable {
  caption: string;
  columns: string[];
  rows: (string | number)[][];
}

export interface ChartFrameProps {
  summary: ReactNode;
  table: ChartTable;
  children: ReactNode;
}

export function ChartFrame({ summary, table, children }: ChartFrameProps) {
  const [asTable, setAsTable] = useState(false);
  const id = useId();
  return (
    <div>
      <div className="mb-2 flex flex-wrap items-start justify-between gap-2">
        <p id={id} className="min-w-0 flex-1 text-[12px] leading-relaxed text-text-muted">
          {summary}
        </p>
        <button
          type="button"
          onClick={() => setAsTable((v) => !v)}
          aria-pressed={asTable}
          className="inline-flex flex-shrink-0 items-center gap-1 rounded-lg border border-border px-2 py-1 text-[11px] font-semibold text-text-muted hover:border-brand/40 hover:text-brand focus-visible:outline focus-visible:outline-2 focus-visible:outline-brand"
        >
          {asTable ? <LineChart className="h-3.5 w-3.5" aria-hidden="true" /> : <Table2 className="h-3.5 w-3.5" aria-hidden="true" />}
          {asTable ? 'View as chart' : 'View as table'}
        </button>
      </div>
      {asTable ? <DataTable caption={table.caption} columns={table.columns} rows={table.rows} dense /> : <div aria-describedby={id}>{children}</div>}
    </div>
  );
}

/** A panel on the tracker. Focusable, so a tile can move focus to it. */
export interface PanelProps {
  id: string;
  title: ReactNode;
  kpiN?: number;
  right?: ReactNode;
  children: ReactNode;
  footer?: ReactNode;
}

export function Panel({ id, title, kpiN, right, children, footer }: PanelProps) {
  return (
    <section id={id} tabIndex={-1} aria-labelledby={`${id}-h`} className="@container min-w-0 scroll-mt-4 rounded-xl border border-border bg-surface p-4 outline-none focus-visible:ring-2 focus-visible:ring-brand/40 data-[flash=true]:ring-2 data-[flash=true]:ring-brand/40">
      <div className="mb-3 flex flex-wrap items-start justify-between gap-2">
        <h3 id={`${id}-h`} className="text-[14px] font-bold text-text">
          {kpiN ? <span className="mr-1.5 text-text-muted">KPI {kpiN}</span> : null}
          {title}
        </h3>
        {right}
      </div>
      {children}
      {footer && <div className="mt-3 border-t border-border-subtle pt-2.5">{footer}</div>}
    </section>
  );
}

/** A small text button that opens records. */
export interface LinkButtonProps {
  children: ReactNode;
  onClick: () => void;
  className?: string;
}

export function LinkButton({ children, onClick, className = '' }: LinkButtonProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`inline-flex items-center gap-1 rounded-md text-[12px] font-semibold text-brand underline-offset-2 hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-brand ${className}`}
    >
      {children}
    </button>
  );
}
