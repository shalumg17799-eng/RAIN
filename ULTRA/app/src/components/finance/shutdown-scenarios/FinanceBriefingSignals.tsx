import { AnimatePresence, motion } from 'framer-motion';
import { AlertTriangle, TrendingDown, Zap, ChevronRight, Info, type LucideIcon } from 'lucide-react';
import type { Signal } from '@core/types';
import { ILLUSTRATIVE_NOTICE } from '@/data/ussfcu/finance/constants';
import { tierFor, colorFor } from '@/lib/confidence';
import { devWarn } from '@core/log';

/**
 * Fiona's opening briefing: the three priority signal cards the overnight
 * scan surfaced (spec §6), with the illustrative-data statement the spec
 * requires "on screen at the start".
 *
 * The card matches the shared Priority Signals card (InsightMiniCard): icon,
 * bucket, severity badge, title, then the sources and one key figure with a
 * confidence score. The spec's full description is on hover over the title;
 * the description and action stay in the data for the answers and pages.
 * Each card opens the turn that answers it (via signalToChip).
 */
interface SeverityConfig {
  label: string;
  accent: string;
  iconBg: string;
  icon: LucideIcon;
  iconColor: string;
  badge: string;
}

const severityConfig: Record<string, SeverityConfig> = {
  critical: {
    label: 'Critical',
    accent: 'bg-critical-500',
    iconBg: 'bg-critical-50',
    icon: AlertTriangle,
    iconColor: 'text-critical-500',
    badge: 'text-critical-800 bg-critical-50',
  },
  warning: {
    label: 'Warning',
    accent: 'bg-warning-500',
    iconBg: 'bg-warning-50',
    icon: TrendingDown,
    iconColor: 'text-warning-500',
    badge: 'text-warning-800 bg-warning-50',
  },
};

/** A briefing signal: the shared signal plus the fields Fiona's card draws. */
export type FinanceBriefingSignal = Signal & {
  bucket: string;
  source?: string;
  metric_text?: string;
};

interface SignalTileProps {
  signal: FinanceBriefingSignal;
  onClick: () => void;
  index: number;
}

function SignalTile({ signal, onClick, index }: SignalTileProps) {
  const config = severityConfig[String(signal.severity).toLowerCase()] || severityConfig.warning;
  const Icon = config.icon;

  return (
    <motion.button
      type="button"
      initial={{ y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, delay: index * 0.08, ease: 'easeOut' }}
      onClick={onClick}
      className="flex-1 min-w-0 relative overflow-hidden rounded-xl bg-surface border border-border-subtle/80 text-left cursor-pointer group hover:shadow-[0_4px_16px_rgba(0,48,135,0.07)] hover:border-brand/15 transition-all duration-200"
      style={{ boxShadow: '0 1px 3px rgba(0,0,0,0.04)' }}
    >
      {/* Top accent line */}
      <div className={`absolute top-0 left-0 right-0 h-[2px] ${config.accent}`} />

      <div className="px-3.5 py-2.5 h-full flex flex-col">
        {/* Header row: icon, bucket, severity */}
        <div className="flex items-center justify-between gap-2 mb-1.5">
          <div className="flex min-w-0 items-center gap-1.5">
            <div className={`w-6 h-6 flex-shrink-0 rounded-md flex items-center justify-center ${config.iconBg}`}>
              <Icon className={`w-3 h-3 ${config.iconColor}`} />
            </div>
            <span className="truncate text-[9.5px] font-semibold uppercase tracking-wide text-text-subtle" title={signal.bucket}>{signal.bucket}</span>
          </div>
          <span className={`flex-shrink-0 text-[9px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded-full ${config.badge}`}>
            {config.label}
          </span>
        </div>

        {/* Title */}
        <p className="text-[12px] font-semibold text-text leading-snug line-clamp-2 mb-1 group-hover:text-brand transition-colors" title={signal.description}>
          {signal.title}
        </p>

        {/* Sources */}
        <p className="text-[9.5px] text-text-subtle leading-snug truncate mb-1" title={signal.source}>
          <span className="font-semibold">Sources:</span> {(signal.sources ?? [signal.source]).join(' · ')}
        </p>

        {/* Key figure and confidence, as on every other persona's card */}
        <div className="mt-auto flex items-center justify-between gap-2">
          <p className="text-[10px] text-text-subtle font-medium truncate">{signal.metric_text}</p>
          <div className="flex items-center gap-1.5 flex-shrink-0">
            {signal.confidence && (
              <span className="text-[10px] font-semibold tabular-nums" style={{ color: colorFor(tierFor(signal.confidence.score)) }}>
                {signal.confidence.score}%
              </span>
            )}
            <ChevronRight className="w-3 h-3 text-text-subtle group-hover:text-brand group-hover:translate-x-0.5 transition-all" />
          </div>
        </div>
      </div>
    </motion.button>
  );
}

export interface FinanceBriefingSignalsProps {
  signals?: FinanceBriefingSignal[] | null;
  visible?: boolean;
  onSignalClick?: (chip: string) => void;
  signalToChip?: Record<string, string>;
}

export default function FinanceBriefingSignals({ signals, visible, onSignalClick, signalToChip }: FinanceBriefingSignalsProps) {
  if (!signals || signals.length === 0) return null;

  const open = (signal: FinanceBriefingSignal) => {
    const chip = signalToChip?.[signal.id];
    if (!chip) {
      devWarn(`[ConversationGuard] No chip mapped for signal "${signal.id}" — click blocked.`);
      return;
    }
    onSignalClick?.(chip);
  };

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          initial={false}
          animate={{ opacity: 1, height: 'auto' }}
          exit={{ opacity: 0, height: 0, marginBottom: 0, overflow: 'hidden' }}
          transition={{ duration: 0.3, ease: 'easeInOut' }}
          className="mb-3"
        >
          {/* Spec §1: the demo states the data posture on screen at the start. */}
          <p className="mb-2.5 flex items-start gap-1.5 rounded-lg border border-border-subtle bg-surface-2 px-3 py-2 text-[10.5px] leading-snug text-text-muted">
            <Info className="mt-[1px] h-3.5 w-3.5 flex-shrink-0 text-brand" />
            <span>{ILLUSTRATIVE_NOTICE}</span>
          </p>

          {/* Section label */}
          <div className="flex items-center gap-2 mb-2">
            <div className="w-5 h-5 rounded-md bg-brand/8 flex items-center justify-center">
              <Zap className="w-3 h-3 text-brand" />
            </div>
            <span className="text-[11px] font-bold text-text-muted uppercase tracking-wider">Priority Signals</span>
            <div className="flex-1 h-px bg-surface-2 ml-1" />
          </div>

          {/* Three across, as on every other persona; stacked on a phone so
              the descriptions stay readable. */}
          <div className="flex flex-col sm:flex-row gap-3">
            {signals.slice(0, 3).map((signal, idx) => (
              <SignalTile key={signal.id} signal={signal} index={idx} onClick={() => open(signal)} />
            ))}
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
