import TopInsightsBar from '@/components/chat/TopInsightsBar';
import type { InsightSignal } from '@/components/cards/InsightMiniCard';
import { BRANDS } from '@/data/newfold-digital/_shared/constants';

/**
 * Newfold priority-signals strip with brand-context filtering (spec Build
 * Instructions → Branding: "priority signals … can render per brand, defaulting
 * to a cross-brand roll-up"). Wraps the standard TopInsightsBar: when a specific
 * brand is selected, only signals tagged for that brand show; the cross-brand
 * default ('all') shows everything. A signal with no `brands` tag is treated as
 * portfolio-wide and always shown.
 */
// `brand` is the header's brand filter ('all' = every brand), passed in by the
// container (components/contact-center/brand-care/brandFilter).
/** A priority signal, tagged with the brands it concerns (untagged = portfolio-wide). */
export type BrandSignal = InsightSignal & { brands?: string[] };

export interface BrandSignalsProps {
  signals?: BrandSignal[];
  /** The header's brand filter; 'all' = every brand. */
  brand?: string;
  visible?: boolean;
  onInsightClick?: (chipText: string) => void;
  signalToChip?: Record<string, string | undefined>;
  limit?: number;
}

export default function BrandSignals({ signals, brand = 'all', ...rest }: BrandSignalsProps) {
  const filtered = brand === 'all'
    ? signals
    : (signals || []).filter((s) => !s.brands || s.brands.includes(brand));

  // When a brand is chosen, `filtered` is always the filtered array.
  if (rest.visible && brand !== 'all' && filtered!.length === 0) {
    const name = (BRANDS.find((b) => b.id === brand) || ({} as { name?: string })).name || brand;
    return (
      <div className="mb-4 rounded-xl border border-success-200 bg-success-500/[0.05] px-4 py-3">
        <p className="text-xs font-semibold text-success-700">All clear for {name}</p>
        <p className="text-[11px] text-text-muted mt-0.5">No priority signals for this brand right now — it is holding above target. Switch to the cross-brand roll-up to see the full portfolio.</p>
      </div>
    );
  }

  return <TopInsightsBar signals={filtered} {...rest} />;
}
