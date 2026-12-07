import type { ComponentType, ReactNode } from 'react';
import { CheckCircle2, AlertTriangle } from 'lucide-react';
import UntypedKpiCarousel from '@/components/kpi/KpiCarousel';
import { tierFor, colorFor } from '@/lib/confidence';
import type { StatTile } from '@core/types';
import { provenanceOf } from './provenance';

/** One KPI's provenance, source and calculation (a persona's kpis.json `kpis` entry). */
export interface KpiMeta {
  provenance: string;
  sourceLabel: string;
  sourceCitation: string;
  target: string;
  calc: string;
  confidence: number;
  /** `pending` reads "reconcile before you cite this"; anything else is validated. */
  state: string;
}

/** The manifest's `statsComponent` slot props. */
interface KpiCarouselSlotProps {
  visible?: boolean;
  onStatClick?: (chip: string) => void;
  stats?: StatTile[];
}

interface KpiCarouselProps extends KpiCarouselSlotProps {
  layout?: 'row' | 'two-up';
  tileTitle?: (stat: StatTile) => string | undefined;
  tileDetail?: (stat: StatTile) => ReactNode;
}

// The shared KpiCarousel requires onStatClick; this ESFCU wrapper treats it as optional (no chip on some tiles).
const KpiCarousel = UntypedKpiCarousel as unknown as ComponentType<KpiCarouselProps>;

export interface ProvenanceKpiCarouselProps extends KpiCarouselSlotProps {
  /** Stat id → its provenance and source. */
  meta?: Record<string, KpiMeta>;
}

// ESFCU's KPI carousel: the shared carousel (components/kpi/KpiCarousel), two-up
// on narrow screens, with the honest-data marker under every tile — whether its
// figure is ESFCU's, the industry's, or illustrative — because spec §7 requires
// each KPI to name its source and the data posture requires the three never to
// be confused. (It began as a fork of the PenFed carousel; the fork is gone and
// only the marker is ESFCU's own.)
//
// The marker comes from a `meta` map keyed by stat id, not from the manifest's
// `ui.stats`, so the shared StatTile type stays untouched. Each persona binds
// its own kpis.json in its manifest's `statsComponent`.

function ProvenanceDetail({ meta }: { meta: KpiMeta }) {
  const prov = provenanceOf(meta.provenance);
  return (
    <div className="mt-1.5 space-y-1 border-t border-border-subtle pt-1.5">
      <div className="flex items-center gap-1">
        <span
          className={`rounded px-1 py-px text-[8px] font-bold uppercase tracking-wide ${prov.className}`}
          title={prov.title}
        >
          {prov.label}
        </span>
        {/* Spec §13: a confidence badge on EVERY business figure, not just
            every exhibit — and the CEO's mental model of what it means
            ("validated" vs "reconcile before you cite this"). */}
        <span
          className="inline-flex items-center gap-0.5 text-[8.5px] font-bold tabular-nums"
          style={{ color: colorFor(tierFor(meta.confidence)) }}
          title={meta.state === 'pending' ? 'Reconcile before you cite this' : 'Current, validated and traceable'}
        >
          {meta.state === 'pending'
            ? <AlertTriangle className="h-2.5 w-2.5" />
            : <CheckCircle2 className="h-2.5 w-2.5" />}
          {meta.confidence}%
        </span>
        <span className="min-w-0 flex-1 truncate text-right text-[8.5px] text-text-subtle">{meta.sourceLabel}</span>
      </div>
      {/* Spec §7 gives every KPI a Target and a calculation. Both used to
          live only in a `title` tooltip, which is invisible on a projector
          and on touch — the two places this demo actually gets shown. */}
      <p className="truncate text-[8.5px] leading-tight text-text-subtle">
        <span className="font-semibold">Target:</span> {meta.target}
      </p>
      <p className="truncate text-[8.5px] leading-tight text-text-subtle">{meta.calc}</p>
    </div>
  );
}

export default function ProvenanceKpiCarousel({ meta = {}, ...props }: ProvenanceKpiCarouselProps) {
  return (
    <KpiCarousel
      {...props}
      layout="two-up"
      tileTitle={(stat) => {
        const m = meta[stat.id];
        return m ? `${m.sourceLabel} · ${m.calc} · ${m.sourceCitation}` : undefined;
      }}
      tileDetail={(stat) => (meta[stat.id] ? <ProvenanceDetail meta={meta[stat.id]} /> : null)}
    />
  );
}
