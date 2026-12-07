import { useMemo } from 'react';
import { motion } from 'framer-motion';
import { Zap, Clock } from 'lucide-react';
import InsightMiniCard from '../cards/InsightMiniCard';
import KpiChipStrip from './KpiChipStrip';
import type { BriefingBaseline } from './KpiChipStrip';
import type { LucideIcon } from 'lucide-react';
import type { InsightSignal } from '../cards/InsightMiniCard';

import { devWarn } from '@core/log';

// Section heading rail — matches the styling used by TopInsightsBar on the
// other personas (small icon chip + uppercase label + thin divider line).
interface SectionHeadingProps {
  Icon: LucideIcon;
  iconTint: { bg: string; fg: string };
  label: string;
}

function SectionHeading({ Icon, iconTint, label }: SectionHeadingProps) {
  return (
    <div className="flex items-center gap-2 mb-2">
      <div className={`w-5 h-5 rounded-md ${iconTint.bg} flex items-center justify-center`}>
        <Icon className={`w-3 h-3 ${iconTint.fg}`} />
      </div>
      <span className="text-[11px] font-bold text-text-muted uppercase tracking-wider">
        {label}
      </span>
      <div className="flex-1 h-px bg-surface-2 ml-1" />
    </div>
  );
}

interface SignalRowProps {
  signals: InsightSignal[];
  onTileClick?: (signal: InsightSignal) => void;
}

function SignalRow({ signals, onTileClick }: SignalRowProps) {
  return (
    <div className="flex gap-3">
      {signals.map((signal, idx) => (
        <InsightMiniCard
          key={signal.id}
          signal={signal}
          index={idx}
          onClick={() => onTileClick && onTileClick(signal)}
        />
      ))}
    </div>
  );
}

export interface BriefingPanelProps {
  baseline?: BriefingBaseline | null;
  intradayTiers?: string[];
  onSignalClick?: (chipText: string) => void;
  /** Signal id → the chip its tile asks. */
  signalToChip?: Record<string, string | undefined>;
}

export default function BriefingPanel({
  baseline,
  intradayTiers,
  onSignalClick,
  signalToChip = {},
}: BriefingPanelProps) {
  const liveSignals = useMemo(() => (baseline?.priority_signals_inline || []).slice(0, 3), [baseline]);
  const trendSignals = useMemo(() => (baseline?.trend_signals_inline || []).slice(0, 3), [baseline]);

  if (!baseline) return null;

  const handleTileClick = (signal: InsightSignal) => {
    const chipText = signalToChip?.[signal.id];
    if (!chipText) {
      devWarn(`[BriefingPanel] No chip mapped for signal "${signal.id}" — click blocked.`);
      return;
    }
    if (onSignalClick) onSignalClick(chipText);
  };

  return (
    <motion.div
      initial={false}
      animate={{ opacity: 1, height: 'auto' }}
      transition={{ duration: 0.3, ease: 'easeInOut' }}
      className="mb-3 space-y-3"
    >
      {liveSignals.length > 0 ? (
        <section>
          <SectionHeading
            Icon={Zap}
            iconTint={{ bg: 'bg-brand/8', fg: 'text-brand' }}
            label="Intraday / Real-Time Signals"
          />
          <SignalRow signals={liveSignals} onTileClick={handleTileClick} />
        </section>
      ) : null}

      {trendSignals.length > 0 ? (
        <section>
          <SectionHeading
            Icon={Clock}
            iconTint={{ bg: 'bg-bg', fg: 'text-text-muted' }}
            label="Trend / Proactive Insights"
          />
          <SignalRow signals={trendSignals} onTileClick={handleTileClick} />
        </section>
      ) : null}

      {baseline.tiers && intradayTiers?.length ? (
        <section>
          <KpiChipStrip tiers={baseline.tiers} availableTiers={intradayTiers} />
        </section>
      ) : null}
    </motion.div>
  );
}
