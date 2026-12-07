/**
 * What the static map frame and the live MapLibre layer share. No MapLibre
 * import here, so the frame and its SVG drawing load with the card and paint
 * at once; only the live layer waits on the MapLibre chunk.
 */
import type { LngLat, Ring } from '@/data/lyte-fiber/_shared/geo';
import type { LabelSide, MapTone } from './layers';

export const TONE_VAR: Record<MapTone, string> = {
  critical: 'var(--color-critical)',
  warning: 'var(--color-warning)',
  info: 'var(--color-chart-2)',
  brand: 'var(--color-brand)',
  muted: 'var(--color-text-subtle)',
  land: 'var(--color-surface)',
  good: 'var(--color-success)',
};

export type MapSize = 'sm' | 'md' | 'lg';

/** Fixed heights, as classes, so no size is an inline style. */
export const MAP_HEIGHT: Record<MapSize, string> = { sm: 'h-[230px]', md: 'h-[260px]', lg: 'h-[380px]' };

export const centroid = (ring: Ring): LngLat => {
  const pts = ring.slice(0, -1);
  return [pts.reduce((s, p) => s + p[0], 0) / pts.length, pts.reduce((s, p) => s + p[1], 0) / pts.length];
};

/** Text anchor and offset that put an SVG label on `side` of its point. */
export const SVG_SIDE: Record<LabelSide, { anchor: 'start' | 'end' | 'middle'; dx: number; dy: number }> = {
  right: { anchor: 'start', dx: 9, dy: 4 },
  left: { anchor: 'end', dx: -9, dy: 4 },
  above: { anchor: 'middle', dx: 0, dy: -9 },
  below: { anchor: 'middle', dx: 0, dy: 16 },
};

/**
 * The live map's code (MapLibre and its worker). Shared by the lazy boundary
 * and the preload a Lyte workspace starts, so both fetch the same chunk once.
 */
export const loadCoverageMapCanvas = () => import('./CoverageMapCanvas');
