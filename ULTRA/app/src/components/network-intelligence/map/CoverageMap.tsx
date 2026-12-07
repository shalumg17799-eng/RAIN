import { lazy, Suspense, useMemo } from 'react';
import type { CoverageMapCanvasProps } from './CoverageMapCanvas';
import { mapConfig } from './layers';
import { MapFrame, SvgDrawing } from './CoverageMapFrame';
import { loadCoverageMapCanvas } from './mapShared';

/**
 * The Lyte map behind a lazy boundary, so MapLibre (and its worker) downloads
 * only when a map is drawn, and never in tests that load a manifest. While
 * that chunk loads, the same frame with the static drawing stands in, so the
 * map never appears as an empty placeholder.
 */
const CoverageMapCanvas = lazy(loadCoverageMapCanvas);

export default function CoverageMap(props: CoverageMapCanvasProps) {
  const cfg = useMemo(() => mapConfig(props.layer), [props.layer]);
  const size = props.size ?? 'md';
  return (
    <Suspense
      fallback={
        <MapFrame cfg={cfg} size={size}>
          <SvgDrawing cfg={cfg} />
        </MapFrame>
      }
    >
      <CoverageMapCanvas {...props} />
    </Suspense>
  );
}
