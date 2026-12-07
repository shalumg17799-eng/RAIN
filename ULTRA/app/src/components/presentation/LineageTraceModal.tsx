import { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Database, TrendingUp, Route, ShieldCheck, FileText, ChevronDown, GitMerge, AlertTriangle, Radar } from 'lucide-react';
import type { ComponentType } from 'react';
import { tierFor, colorFor } from '@/lib/confidence';
import type { LineageFigure, LineageNode } from './LineageFlowCard';

/** A lineage step; `state: 'critical'` marks where the chain breaks. */
export interface LineageTraceNode extends LineageNode {
  state?: string;
}

/** A traceable figure; `warning` says the chain is not yet safe to cite. */
export interface LineageTraceFigure extends LineageFigure {
  warning?: string;
  chain: LineageTraceNode[];
}

export interface LineageTraceModalProps {
  open: boolean;
  onClose?: () => void;
  /** The figure the trace opens on (the first figure when absent). */
  initialFigureId?: string;
  figures: LineageTraceFigure[];
  /** The header glyph's colour. */
  accent?: string;
  /** The backdrop tint. */
  scrim?: string;
}

const STAGE_ICON: Record<string, ComponentType<{ className?: string }>> = {
  Core: Database,
  Source: Database,
  Sources: Database,
  Mapping: GitMerge,
  'General Ledger': TrendingUp,
  Warehouse: Route,
  'Trust Layer': ShieldCheck,
  Brief: FileText,
  // The CRO's chains start at a signal rather than at the core, and end at a
  // filing or a governance check rather than at the board brief.
  Signal: Radar,
  Report: FileText,
  Case: FileText,
  Disposition: GitMerge,
  Derived: TrendingUp,
  Model: Radar,
  Scope: AlertTriangle,
  Filing: ShieldCheck,
  Governance: ShieldCheck,
};

/**
 * Source-to-screen lineage trace, forked from the USSFCU CEO build and now
 * shared by both ESFCU personas. Opened from the trust strip and from the
 * "trace this to source" affordances.
 *
 * The left rail lets the reader trace any headline figure — including the ones
 * that are NOT yet safe to cite, which is the point: the break shows up in the
 * chain rather than being hidden behind a clean-looking number.
 */
/**
 * Source-to-screen lineage trace, shared by both CEO decks and their chat
 * answers. A tenant supplies its figures and, optionally, its accent (the
 * header glyph) and the backdrop tint.
 */
export default function LineageTraceModal({ open, onClose, initialFigureId, figures, accent = 'var(--color-accent)', scrim = 'var(--color-overlay)' }: LineageTraceModalProps) {
  const [activeId, setActiveId] = useState(initialFigureId || figures[0].id);

  // Each time it opens on a figure, show that figure.
  const openedOn = open ? initialFigureId : null;
  const [shownFor, setShownFor] = useState(openedOn);
  if (openedOn !== shownFor) {
    setShownFor(openedOn);
    if (openedOn) setActiveId(openedOn);
  }

  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose?.(); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  const fig = figures.find((f) => f.id === activeId) || figures[0];
  const confColor = colorFor(tierFor(fig.confidence));

  return createPortal(
    <AnimatePresence>
      <motion.div
        className="fixed inset-0 z-[1000] flex items-center justify-center p-4"
        initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
        style={{ background: scrim }}
        onClick={onClose}
      >
        <motion.div
          className="w-full max-w-3xl overflow-hidden rounded-2xl bg-surface shadow-2xl"
          initial={{ opacity: 0, y: 12, scale: 0.98 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 12, scale: 0.98 }}
          transition={{ duration: 0.2 }}
          onClick={(e) => e.stopPropagation()}
        >
          <div className="flex items-center justify-between bg-brand px-5 py-3 text-white">
            <div className="flex items-center gap-2">
              <Route className="h-4 w-4" style={{ color: accent }} />
              <span className="text-[12px] font-semibold uppercase tracking-wide">Lineage on Demand — source to screen</span>
            </div>
            <button type="button" onClick={onClose} aria-label="Close lineage trace" className="rounded-md p-1 text-white/70 hover:bg-white/10 hover:text-white">
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="flex max-h-[70vh] flex-col sm:flex-row">
            {/* Figure picker */}
            <div className="w-full flex-shrink-0 overflow-y-auto border-b border-border-subtle bg-surface-2/60 p-2 sm:w-52 sm:border-b-0 sm:border-r">
              <p className="px-2 pb-1 pt-1 text-[9.5px] font-semibold uppercase tracking-wide text-text-subtle">Trace a figure</p>
              {figures.map((f) => (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => setActiveId(f.id)}
                  className={`mb-0.5 flex w-full items-center justify-between gap-2 rounded-lg px-2.5 py-2 text-left transition-colors ${
                    f.id === activeId ? 'bg-brand/[0.08]' : 'hover:bg-surface-2'
                  }`}
                >
                  <span className="min-w-0">
                    <span className="block truncate text-[11px] font-semibold text-text-muted">{f.label}</span>
                    <span className="block text-[10px] tabular-nums text-text-subtle">{f.value}</span>
                  </span>
                  {f.id === activeId ? <span className="h-1.5 w-1.5 flex-shrink-0 rounded-full bg-brand" /> : null}
                </button>
              ))}
            </div>

            {/* Trace */}
            <div className="min-w-0 flex-1 overflow-y-auto p-5">
              <div className="mb-4 flex items-end justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-[11px] font-medium text-text-subtle">{fig.label}</p>
                  <p className="text-[26px] font-bold leading-none text-text tabular-nums">{fig.value}</p>
                </div>
                <span className="flex-shrink-0 rounded-md px-2 py-1 text-[10px] font-semibold tabular-nums" style={{ color: confColor, background: `color-mix(in srgb, ${confColor} 8%, transparent)` }}>
                  {fig.confidence}% confidence
                </span>
              </div>

              {fig.warning ? (
                <div className="mb-4 flex items-start gap-2 rounded-lg border border-warning-200 bg-warning-50 px-3 py-2">
                  <AlertTriangle className="mt-0.5 h-3.5 w-3.5 flex-shrink-0 text-warning-600" />
                  <span className="text-[11px] font-semibold text-warning-900">{fig.warning}</span>
                </div>
              ) : null}

              <div className="relative">
                {fig.chain.map((node, i) => {
                  const Icon = STAGE_ICON[node.stage] || Database;
                  const last = i === fig.chain.length - 1;
                  const broken = node.state === 'critical';
                  return (
                    <div key={`${node.system}-${i}`} className="relative flex gap-3 pb-3 last:pb-0">
                      <div className="flex flex-col items-center">
                        <div
                          className={`flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-lg ${
                            broken ? 'bg-critical-50 text-critical-800' : last ? 'bg-brand text-white' : 'bg-brand/[0.07] text-brand'
                          }`}
                        >
                          <Icon className="h-4 w-4" />
                        </div>
                        {!last ? <ChevronDown className={`my-0.5 h-3.5 w-3.5 ${broken ? 'text-critical-400' : 'text-text-subtle'}`} /> : null}
                      </div>
                      <div className="min-w-0 pt-0.5">
                        <p className="text-[9px] font-semibold uppercase tracking-wide text-text-subtle">{node.stage}</p>
                        <p className={`text-[13px] font-semibold leading-tight ${broken ? 'text-critical-700' : 'text-text'}`}>{node.system}</p>
                        <p className="text-[11px] leading-snug text-text-muted">{node.note}</p>
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-border-subtle pt-3">
                <span className="text-[10.5px] text-text-subtle">Source: {fig.source} · as of {fig.asOf}</span>
                {fig.warning ? (
                  <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-warning-700">
                    <AlertTriangle className="h-3 w-3" />
                    Chain incomplete — reconcile first
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-verified">
                    <ShieldCheck className="h-3 w-3" />
                    Traceable — board &amp; NCUA ready
                  </span>
                )}
              </div>
            </div>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>,
    document.body,
  );
}
