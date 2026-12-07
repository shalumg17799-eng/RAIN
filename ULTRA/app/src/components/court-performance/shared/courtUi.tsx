import { useEffect, useRef, type ReactNode } from 'react';
import { FileSearch, X } from 'lucide-react';
import MaximizablePanel, { MaximizeButton } from '@/components/common/MaximizablePanel';
import {
  FOCUS_AREA_SHORT,
  KPI_VALUES,
  FEEDBACK,
  dayLabel,
  fmt,
  kpi,
  monthLabel,
  source,
  suppressed,
} from '@/data/sclac/_shared/selectors';
import { COURTHOUSES, STATUS_LABEL, VOICE_LABEL, type DataStatus, type Voice } from '@/data/sclac/_shared/constants';
import type { FeedbackSignal, TargetStatus } from '@/data/sclac/_shared/selectors';
import { closeEvidence, openEvidence, useSclacState } from './store';
import { STATUS_DOT, STATUS_STYLE } from './tokens';
import { DataTypeBadge, type DataTypeKind } from './labels';

/**
 * SCLAC building blocks, on the platform's standard card shell
 * (`common/MaximizablePanel`: title block left, controls right, maximize).
 * The only tenant-specific pieces are the data-status pill, the KPI meta line
 * and the evidence drawer — the rows behind a number (build spec criterion 4).
 */

export interface RowsButtonProps {
  title: string;
  kpiIds?: string[];
  sourceIds?: string[];
  signalIds?: number[];
}

export function RowsButton({ title, kpiIds = [], sourceIds = [], signalIds = [] }: RowsButtonProps) {
  return (
    <button
      type="button"
      onClick={() => openEvidence({ title, kpiIds, sourceIds, signalIds })}
      className="inline-flex items-center gap-1 rounded-md px-1.5 py-1 text-[11px] font-semibold text-brand hover:bg-brand/[0.06] focus-visible:outline focus-visible:outline-2 focus-visible:outline-brand"
      title="Open the rows behind this answer"
    >
      <FileSearch className="h-3.5 w-3.5" aria-hidden="true" />
      Rows
    </button>
  );
}

export interface SCardProps {
  title?: string;
  subtitle?: ReactNode;
  right?: ReactNode;
  evidence?: RowsButtonProps;
  children?: ReactNode;
  className?: string;
  label?: string;
  dataType?: DataTypeKind;
}

/**
 * The standard card: title, optional subtitle, a right-hand control cluster
 * (the data label, extra controls, the evidence button, maximize). `dataType`
 * puts the card's Court data / Illustrative badge beside its title, so every
 * card that shows values says what they rest on.
 */
export function SCard({ title, subtitle, right, evidence, children, className = '', label, dataType }: SCardProps) {
  return (
    <MaximizablePanel className={`relative p-4 ${className}`} label={label || title || 'Panel'}>
      {(title || right || evidence) && (
        <div className="mb-3 flex flex-wrap items-start justify-between gap-2">
          <div className="min-w-0">
            {title && <h3 className="text-sm font-semibold text-text">{title}</h3>}
            {subtitle && <p className="mt-0.5 text-[11.5px] leading-relaxed text-text-muted">{subtitle}</p>}
          </div>
          <span className="flex flex-shrink-0 items-center gap-1.5">
            {dataType && <DataTypeBadge type={dataType} />}
            {right}
            {evidence && <RowsButton {...evidence} />}
            <MaximizeButton />
          </span>
        </div>
      )}
      {children}
    </MaximizablePanel>
  );
}

/** The one label kept for a projection (spec §2.15): it is a forecast, not a measurement. */
export function ProjectionTag() {
  return (
    <span className="inline-flex items-center rounded-full border border-border bg-surface-2 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-text-muted">
      Illustrative projection
    </span>
  );
}

const pill = 'inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-semibold leading-tight';

export interface DataStatusPillProps {
  status: DataStatus;
  count?: number | null;
}

/** The data status legend word, used identically on scorecard, registry and answers. */
export function DataStatusPill({ status, count }: DataStatusPillProps) {
  return (
    <span className={`${pill} ${STATUS_STYLE[status] ?? STATUS_STYLE.Unknown}`}>
      <span className={`h-1.5 w-1.5 rounded-full ${STATUS_DOT[status] ?? STATUS_DOT.Unknown}`} aria-hidden="true" />
      {count != null && <span className="tabular-nums">{count}</span>}
      {STATUS_LABEL[status] ?? status}
    </span>
  );
}

export interface TargetStatusChipProps {
  status: TargetStatus;
}

/**
 * Target status on a preview value. Amber, not red: a value below target on
 * illustrative data is not something that changed or crossed a threshold.
 */
export function TargetStatusChip({ status }: TargetStatusChipProps) {
  const style =
    status === 'Below'
      ? 'bg-warning/10 text-warning'
      : status === 'On target'
        ? 'bg-success/10 text-success'
        : 'bg-surface-2 text-text-muted';
  return <span className={`${pill} ${style}`}>{status === 'Below' ? 'Below target' : status}</span>;
}

export interface KpiMetaProps {
  kpiId: string;
  voice: Voice;
}

/** Focus area (code always with its name), voice and core value on one quiet line (criterion 2). */
export function KpiMeta({ kpiId, voice }: KpiMetaProps) {
  const k = kpi(kpiId);
  return (
    <p className="text-[10.5px] leading-snug text-text-subtle">
      <span className="font-semibold text-brand">
        {k.focusArea} {FOCUS_AREA_SHORT[k.focusArea]}
      </span>{' '}
      · {VOICE_LABEL[voice] ?? voice} · {k.coreValue}
    </p>
  );
}

/** Mounted once per screen (Ask footer, each page). Renders whatever evidence the store holds. */
export function EvidenceDrawer() {
  const { evidence } = useSclacState();
  const closeRef = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (!evidence) return undefined;
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && closeEvidence();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [evidence]);
  if (!evidence) return null;

  const kpiRows = KPI_VALUES.filter((v) => evidence.kpiIds?.includes(v.kpiId)).sort(
    (a, b) => a.kpiId.localeCompare(b.kpiId) || b.period.localeCompare(a.period) || COURTHOUSES.indexOf(a.courthouse) - COURTHOUSES.indexOf(b.courthouse),
  );
  const signals = FEEDBACK.filter((s) => evidence.signalIds?.includes(s.signalId));
  const sources = (evidence.sourceIds ?? []).flatMap((id) => {
    try {
      return [source(id)];
    } catch {
      return [];
    }
  });
  const unseeded = (evidence.kpiIds ?? []).filter((id) => !KPI_VALUES.some((v) => v.kpiId === id));

  return (
    <div className="fixed inset-0 z-[70] flex justify-end">
      <div className="absolute inset-0 bg-black/30" onClick={closeEvidence} aria-hidden="true" />
      <aside
        role="dialog"
        aria-modal="true"
        aria-label={`Evidence: ${evidence.title}`}
        className="relative flex h-full w-full max-w-xl flex-col bg-surface shadow-2xl"
      >
        <div className="flex items-start justify-between gap-3 border-b border-border-subtle px-5 py-4">
          <div className="min-w-0">
            <p className="text-[10.5px] font-bold uppercase tracking-wider text-text-subtle">The rows behind the answer</p>
            <h3 className="mt-0.5 text-sm font-semibold text-text">{evidence.title}</h3>
          </div>
          <button
            ref={closeRef}
            type="button"
            onClick={closeEvidence}
            className="rounded-lg p-1.5 text-text-subtle hover:bg-surface-2 hover:text-text focus-visible:outline focus-visible:outline-2 focus-visible:outline-brand"
            aria-label="Close evidence"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="scrollbar-sleek flex-1 space-y-5 overflow-y-auto px-5 py-4">
          {sources.length > 0 && (
            <div>
              <h4 className="mb-2 text-[10.5px] font-bold uppercase tracking-wider text-text-subtle">Source registry</h4>
              <ul className="space-y-2">
                {sources.map((s) => (
                  <li key={s.sourceId} className="rounded-xl border border-border-subtle p-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <p className="text-[12.5px] font-semibold text-text">
                        {s.sourceId} {s.name}
                      </p>
                      <DataStatusPill status={s.status} />
                    </div>
                    <p className="mt-1 text-xs text-text-muted">{s.holds}</p>
                    <p className="mt-1 text-[11px] text-text-subtle">
                      {s.department} · {s.owner} · {s.system} · {s.refresh}
                    </p>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {kpiRows.length > 0 && (
            <div>
              <h4 className="mb-2 flex items-center gap-2 text-[10.5px] font-bold uppercase tracking-wider text-text-subtle">
                KPI values · {kpiRows.length} rows <DataTypeBadge type="illustrative" />
              </h4>
              <div className="overflow-x-auto rounded-xl border border-border-subtle">
                <table className="w-full text-left text-xs">
                  <caption className="sr-only">Monthly KPI values by courthouse</caption>
                  <thead className="bg-surface-2 text-text-muted">
                    <tr>
                      <th scope="col" className="px-2.5 py-1.5 font-semibold">KPI</th>
                      <th scope="col" className="px-2.5 py-1.5 font-semibold">Month</th>
                      <th scope="col" className="px-2.5 py-1.5 font-semibold">Courthouse</th>
                      <th scope="col" className="px-2.5 py-1.5 text-right font-semibold">Value</th>
                      <th scope="col" className="px-2.5 py-1.5 text-right font-semibold">Responses</th>
                    </tr>
                  </thead>
                  <tbody>
                    {kpiRows.map((r) => (
                      <tr key={`${r.kpiId}-${r.period}-${r.courthouse}`} className="border-t border-border-subtle">
                        <td className="px-2.5 py-1 font-medium text-text">{r.kpiId}</td>
                        <td className="px-2.5 py-1 text-text-muted">{monthLabel(r.period)}</td>
                        <td className="px-2.5 py-1 text-text-muted">{r.courthouse}</td>
                        <td className="px-2.5 py-1 text-right tabular-nums text-text">{suppressed(r.n) ? 'Suppressed' : fmt(r.kpiId, r.value)}</td>
                        <td className="px-2.5 py-1 text-right tabular-nums text-text-subtle">{r.n ?? '—'}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {unseeded.length > 0 && (
            <div className="rounded-xl border border-dashed border-border p-3 text-xs text-text-muted">
              {unseeded.map((id) => `${id} ${kpi(id).name}`).join(', ')}: in the KPI dictionary, with no values in today's data.
            </div>
          )}

          {signals.length > 0 && (
            <div>
              <h4 className="mb-2 text-[10.5px] font-bold uppercase tracking-wider text-text-subtle">Feedback signals · {signals.length}</h4>
              <ul className="space-y-2">
                {signals.map((s) => (
                  <li key={s.signalId} className="rounded-xl border border-border-subtle p-3">
                    <p className="text-[12.5px] text-text">“{s.text}”</p>
                    <p className="mt-1 text-[11px] text-text-subtle">
                      #{s.signalId} · {s.sourceId} {s.channel} · {s.courthouse} · {dayLabel(s.receivedAt)} · {s.language} · {s.theme} · {s.sentiment} ·{' '}
                      <span className="font-semibold text-text-muted">{s.loopStatus}</span>
                    </p>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </aside>
    </div>
  );
}

export interface SparklineProps {
  values: Array<number | null | undefined>;
  width?: number;
  height?: number;
  className?: string;
  dashed?: boolean;
}

/**
 * A 12-month sparkline. Decorative: the tile states the values in text.
 * Illustrative series draw dashed and grey; Court data draws solid.
 */
export function Sparkline({ values, width = 120, height = 28, className = 'text-brand', dashed = false }: SparklineProps) {
  const pts = values.filter((v): v is number => v != null);
  if (pts.length < 2) return null;
  const min = Math.min(...pts);
  const max = Math.max(...pts);
  const span = max - min || 1;
  const step = width / (pts.length - 1);
  const y = (v: number) => height - 3 - ((v - min) / span) * (height - 6);
  const d = pts.map((v, i) => `${i === 0 ? 'M' : 'L'}${(i * step).toFixed(1)},${y(v).toFixed(1)}`).join(' ');
  return (
    <svg viewBox={`0 0 ${width} ${height}`} width={width} height={height} className={className} aria-hidden="true">
      <path d={d} fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" strokeDasharray={dashed ? '4 3' : undefined} />
      <circle cx={width} cy={y(pts[pts.length - 1])} r="2.4" fill="currentColor" />
    </svg>
  );
}

export interface SrTableProps {
  caption: ReactNode;
  columns: string[];
  rows: ReactNode[][];
}

/** A visually hidden data table: the text alternative every chart carries (criterion 12). */
export function SrTable({ caption, columns, rows }: SrTableProps) {
  // The wrapper is the positioning context, and the sr-only box is a div, not
  // the table: a table ignores width:1px and grows to its content, which made
  // the chat column scroll sideways.
  return (
    <div className="relative">
      <div className="sr-only">
      <table>
        <caption>{caption}</caption>
        <thead>
          <tr>
            {columns.map((c) => (
              <th key={c} scope="col">
                {c}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((r, i) => (
            <tr key={i}>
              {r.map((cell, j) => (
                <td key={j}>{cell}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
      </div>
    </div>
  );
}

export interface QuoteProps {
  signal: FeedbackSignal;
}

/** Quote card for a redacted feedback comment. */
export function Quote({ signal }: QuoteProps) {
  return (
    <figure className="rounded-lg border border-border-subtle bg-surface-2/60 p-2.5">
      <blockquote className="text-xs leading-relaxed text-text">“{signal.text}”</blockquote>
      <figcaption className="mt-1 text-[10.5px] text-text-subtle">
        {signal.channel} · {signal.courthouse} · {dayLabel(signal.receivedAt)} · {signal.loopStatus} · illustrative
      </figcaption>
    </figure>
  );
}

/** A small uppercase section label inside a card. */
export interface LabelProps {
  children?: ReactNode;
}

/** Opens the evidence drawer for a card. */
export function Label({ children }: LabelProps) {
  return <p className="mb-1.5 text-[10px] font-bold uppercase tracking-wider text-text-subtle">{children}</p>;
}
