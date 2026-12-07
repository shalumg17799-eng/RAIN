import DataTrustStrip from '@/components/leadership/briefing-shared/DataTrustStrip';
import type { LineageTraceFigure } from '@/components/presentation/LineageTraceModal';
import ceoWidgets, { type CeoTrust } from './mergerTrustStripWidgets';

export interface CeoDataTrustStripProps {
  trust: CeoTrust;
  lineage: { figures: LineageTraceFigure[] };
  title?: string;
  expanded?: boolean;
  compact?: boolean;
  /** `card` (default) or the deck's `ribbon`. */
  variant?: string;
  onTrace?: () => void;
  highlight?: boolean;
}

/**
 * The CEO's trust strip: the shared strip bound to his four widgets, drawing
 * the `trust` and `lineage` data it is given. Every variant — card, compact,
 * expanded and the deck's navy ribbon — comes from this one dataset, so
 * Conversation Mode and Presentation Mode can never disagree.
 *
 * The consolidated deposit figure is the one Girado cannot cite yet, so it is
 * the one the lineage trace opens on.
 */
export default function CeoDataTrustStrip({ trust, lineage, ...props }: CeoDataTrustStripProps) {
  return (
    <DataTrustStrip
      {...props}
      trust={trust}
      widgets={ceoWidgets}
      lineageFigureId="consolidated_deposits"
      lineageFigures={lineage.figures}
    />
  );
}
