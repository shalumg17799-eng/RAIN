/**
 * The site map's legend and its frame placeholders. Split out of
 * SiteMapPanel.tsx to keep it under 400 lines; markup unchanged.
 */
import { Loader2 } from 'lucide-react';
import { HAZARD_SWATCH } from './SiteMapPanel.lib';

export interface MapLegendProps {
  showWorkers?: boolean;
  showInfra?: boolean;
}

/** Hazard swatches, and the worker and RTLS keys when those layers are on. */
export function MapLegend({ showWorkers, showInfra }: MapLegendProps) {
  return (
    <span className="ml-auto inline-flex flex-wrap items-center gap-x-3 gap-y-1">
      {Object.entries(HAZARD_SWATCH).map(([k, cls]) => (
        <span key={k} className="inline-flex items-center gap-1.5 text-[10px] text-text-muted capitalize">
          <span className={`w-2.5 h-2.5 rounded-sm ${cls} opacity-60`} /> {k} hazard
        </span>
      ))}
      {/* The dot colours are a category, not a status — worth saying, since
          green on a safety map otherwise reads as "fine". */}
      {showWorkers && (
        <>
          <span className="inline-flex items-center gap-1.5 text-[10px] text-text-muted">
            <span className="w-2 h-2 rounded-full bg-accent" /> Contractor
          </span>
          <span className="inline-flex items-center gap-1.5 text-[10px] text-text-muted">
            <span className="w-2 h-2 rounded-full bg-brand" /> Staff
          </span>
        </>
      )}
      {showInfra && (
        <>
          <span className="inline-flex items-center gap-1.5 text-[10px] text-text-muted">
            <span className="w-2.5 h-2.5 rounded-full bg-text border border-white" /> Bridgeport gateway
          </span>
          <span className="inline-flex items-center gap-1.5 text-[10px] text-text-muted">
            <span className="w-2 h-2 rounded-full bg-text-muted border border-white" /> Beacon
          </span>
        </>
      )}
    </span>
  );
}

export interface ScenePlaceholderProps {
  height: string;
  loading?: boolean;
}

/** The 3D frame while it loads, or paused when scrolled out of view. */
export function ScenePlaceholder({ height, loading = false }: ScenePlaceholderProps) {
  return loading ? (
    <div
      style={{ height }}
      className="w-full rounded-xl border border-border-subtle bg-surface-2 flex items-center justify-center gap-2"
    >
      <Loader2 className="w-4 h-4 animate-spin text-text-subtle" />
      <span className="text-[11px] text-text-subtle">Loading the 3D view…</span>
    </div>
  ) : (
    <div
      style={{ height }}
      className="w-full rounded-xl border border-border-subtle bg-surface-2 flex items-center justify-center"
    >
      <p className="text-[11px] text-text-subtle">Scene paused — scroll back to resume</p>
    </div>
  );
}
