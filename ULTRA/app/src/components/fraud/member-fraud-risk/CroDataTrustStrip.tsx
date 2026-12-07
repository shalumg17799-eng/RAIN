import DataTrustStrip from '@/components/leadership/briefing-shared/DataTrustStrip';
import type { LineageTraceFigure } from '@/components/presentation/LineageTraceModal';
import croWidgets, { type CroTrust } from './fraudTrustStripWidgets';

export interface CroDataTrustStripProps {
  trust: CroTrust;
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
 * The CRO's trust strip: the shared strip bound to her four widgets, drawing
 * the `trust` and `lineage` data it is given. Card, compact, expanded and the
 * deck's navy ribbon all render from this one dataset.
 *
 * The trace opens on fraud-model coverage — the figure she cannot yet put in
 * front of the supervisory committee, which is the whole reason the tile exists.
 */
export default function CroDataTrustStrip({ trust, lineage, ...props }: CroDataTrustStripProps) {
  return (
    <DataTrustStrip
      {...props}
      trust={trust}
      widgets={croWidgets}
      lineageFigureId="model_coverage"
      lineageFigures={lineage.figures}
    />
  );
}
