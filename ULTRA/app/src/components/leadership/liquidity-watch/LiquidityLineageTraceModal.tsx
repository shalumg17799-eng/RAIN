import SharedLineageTraceModal from '@/components/presentation/LineageTraceModal';
import type { LineageFigure } from '@/components/presentation/LineageFlowCard';

/** The board's gold accent on navy. */
export const BOARD_ACCENT = '#E4CE96';

/**
 * Source-to-screen lineage trace for the board. Opened from any traceable
 * figure (the trust strip's Lineage-on-Demand widget, the reconciliation
 * result, etc.); the left rail traces any headline figure. The shared modal,
 * in the board's gold accent and navy tint.
 */
export interface LiquidityLineageTraceModalProps {
  lineage: { figures: LineageFigure[] };
  open: boolean;
  onClose: () => void;
  /** The figure the trace opens on (the first figure when absent). */
  initialFigureId?: string;
}

export default function LineageTraceModal({ lineage, ...props }: LiquidityLineageTraceModalProps) {
  return <SharedLineageTraceModal figures={lineage.figures} accent={BOARD_ACCENT} scrim="rgba(6,24,43,0.55)" {...props} />;
}
