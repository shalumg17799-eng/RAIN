import { useState, type ComponentType } from 'react';
import { motion } from 'framer-motion';
import { Database, Cpu, TrendingUp, Route, ShieldCheck, FileText, GitMerge, ArrowRight } from 'lucide-react';
import { tierFor, colorFor } from '@/lib/confidence';
import LineageTraceModal from './LineageTraceModal';


/** Stage → icon, the same mapping the drill-in modal uses. */
const STAGE_ICON: Record<string, ComponentType<{ className?: string }>> = {
  Core: Database,
  Source: Database,
  Sources: Database,
  Ledger: Cpu,
  Mapping: GitMerge,
  'General Ledger': TrendingUp,
  Warehouse: Route,
  'Trust Layer': ShieldCheck,
  Brief: FileText,
};

export interface LineageNode { stage: string; system: string; note?: string }
export interface LineageFigure { id: string; label: string; value: string; confidence: number; source: string; asOf: string; chain: LineageNode[] }

export interface LineageFlowCardProps {
  /** Every traceable figure; the modal lets the viewer switch between them. */
  figures: LineageFigure[];
  /** The figure the card draws (the first figure when absent). */
  figureId: string;
  /** The footer button's words and tooltip. */
  traceLabel: string;
  traceTitle: string;
  /** Class for the "Traceable" note's colour. */
  traceableClassName: string;
  /** Modal accent and scrim, in the client's own palette. */
  accent?: string;
  scrim?: string;
  /** Let the footer actions wrap on narrow cards. */
  wrapActions?: boolean;
}

/**
 * A horizontal source-to-report lineage flow for one board figure, with a
 * button that opens the full lineage trace on the same figure. Shared by the
 * credit-union CEO briefings; each client supplies its figure, words and palette.
 */
export default function LineageFlowCard({ figures, figureId, traceLabel, traceTitle, traceableClassName, accent, scrim, wrapActions = false }: LineageFlowCardProps) {
  const [traceOpen, setTraceOpen] = useState(false);
  const fig = figures.find((f) => f.id === figureId) || figures[0];
  const confColor = colorFor(tierFor(fig.confidence));

  return (
    <motion.div
      initial={{ y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className="rounded-xl border border-border-subtle bg-surface-2 p-4"
    >
      <div className="mb-3.5 flex items-end justify-between gap-3">
        <div className="min-w-0">
          <p className="text-[11px] font-medium text-text-subtle">{fig.label} · source to report</p>
          <p className="text-[22px] font-bold leading-none tabular-nums text-text">{fig.value}</p>
        </div>
        <span
          className="flex-shrink-0 rounded-md px-2 py-1 text-[10px] font-semibold tabular-nums"
          style={{ color: confColor, background: `color-mix(in srgb, ${confColor} 8%, transparent)` }}
        >
          {fig.confidence}% confidence
        </span>
      </div>

      <div className="-mx-1 overflow-x-auto px-1 pb-1">
        <div className="flex items-stretch">
          {fig.chain.map((node, i) => {
            const Icon = STAGE_ICON[node.stage] || Database;
            const isLast = i === fig.chain.length - 1;
            return (
              <div key={`${node.system}-${i}`} className="flex items-stretch">
                <div className="w-[150px] flex-shrink-0 rounded-xl border border-border-subtle bg-surface p-3">
                  <span className={`mb-2.5 flex h-9 w-9 items-center justify-center rounded-lg ${isLast ? 'bg-brand text-white' : 'bg-brand/[0.07] text-brand'}`}>
                    <Icon className="h-[18px] w-[18px]" />
                  </span>
                  <p className="text-[9px] font-semibold uppercase tracking-wide text-text-subtle">{node.stage}</p>
                  <p className="text-[12.5px] font-bold leading-tight text-text">{node.system}</p>
                  <p className="mt-1 text-[10.5px] leading-snug text-text-muted">{node.note}</p>
                </div>
                {!isLast ? (
                  <div className="flex w-9 flex-shrink-0 items-center justify-center">
                    <ArrowRight className="h-4 w-4 text-text-subtle" />
                  </div>
                ) : null}
              </div>
            );
          })}
        </div>
      </div>

      <div className="mt-3.5 flex flex-wrap items-center justify-between gap-2 border-t border-border-subtle pt-3">
        <span className="text-[10.5px] text-text-subtle">Source: {fig.source} · as of {fig.asOf}</span>
        <div className={`flex ${wrapActions ? 'flex-wrap ' : ''}items-center gap-3`}>
          <span className={`inline-flex items-center gap-1 text-[10px] font-semibold ${traceableClassName}`}>
            <ShieldCheck className="h-3 w-3" /> Traceable — board &amp; NCUA ready
          </span>
          <button
            type="button"
            onClick={() => setTraceOpen(true)}
            title={traceTitle}
            className="inline-flex items-center gap-1 text-[10px] font-semibold text-brand hover:underline"
          >
            <Route className="h-3 w-3" /> {traceLabel} →
          </button>
        </div>
      </div>

      <LineageTraceModal open={traceOpen} onClose={() => setTraceOpen(false)} initialFigureId={fig.id} figures={figures} accent={accent} scrim={scrim} />
    </motion.div>
  );
}
