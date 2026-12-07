import { useEffect, useMemo, useRef, useState } from 'react';
import maplibregl from '@/lib/maplibre';
import 'maplibre-gl/dist/maplibre-gl.css';
import { resolveColors } from '@/lib/resolveColor';
import { devWarn } from '@core/log';
import { mapConfig } from './layers';
import type { LabelSide, MapLayer } from './layers';
import { MapFrame, SvgDrawing } from './CoverageMapFrame';
import { TONE_VAR, centroid } from './mapShared';
import type { MapSize } from './mapShared';

/**
 * The live Lyte map (spec §13), in its own chunk so MapLibre and its worker
 * load only when a map is drawn (CoverageMap.tsx imports it through lazy(), and a
 * Lyte workspace preloads it).
 *
 * A locally authored style: no tiles, no glyphs, no sprite, so the map makes
 * zero network requests and works offline in the bid room. Labels are HTML
 * markers.
 *
 * The static SVG drawing of the same layer sits underneath and is what shows
 * first. The live map stays transparent until MapLibre reports it has painted
 * (`idle`), then fades in over it, so the frame is never an empty grey box
 * while the worker starts. Where WebGL is unavailable the drawing is the map.
 */

function hasWebGL() {
  // jsdom (the render tests) has no canvas and reports every probe as an
  // error; it gets the SVG drawing without asking.
  if (typeof navigator !== 'undefined' && /jsdom/i.test(navigator.userAgent)) return false;
  try {
    const c = document.createElement('canvas');
    return Boolean(c.getContext('webgl2') || c.getContext('webgl'));
  } catch {
    return false;
  }
}

/** A label marker. A " · " in the text breaks onto a second line, so labels stay inside small areas. */
function labelElement(text: string, strong = false) {
  const el = document.createElement('div');
  el.setAttribute('aria-hidden', 'true');
  el.style.cssText = `padding:1px 4px;border-radius:5px;background:color-mix(in srgb,var(--color-surface) 88%,transparent);color:var(--color-text);border:1px solid var(--color-border);font:${strong ? 700 : 600} 10px/1.25 system-ui,sans-serif;white-space:pre;text-align:center;pointer-events:none;box-shadow:0 1px 2px rgba(0,0,0,.1);`;
  el.textContent = strong ? text : text.replace(' · ', '\n');
  return el;
}

/** Marker anchor and offset that put a label on `side` of its point. */
const MARKER_SIDE: Record<LabelSide, { anchor: 'left' | 'right' | 'top' | 'bottom'; offset: [number, number] }> = {
  right: { anchor: 'left', offset: [10, 0] },
  left: { anchor: 'right', offset: [-10, 0] },
  above: { anchor: 'bottom', offset: [0, -8] },
  below: { anchor: 'top', offset: [0, 8] },
};

export interface CoverageMapCanvasProps {
  layer: MapLayer;
  size?: MapSize;
}

export default function CoverageMapCanvas({ layer, size = 'md' }: CoverageMapCanvasProps) {
  const cfg = useMemo(() => mapConfig(layer), [layer]);
  const holder = useRef<HTMLDivElement | null>(null);
  const [failed, setFailed] = useState(() => !hasWebGL());
  // True once the live map has painted; until then the SVG drawing shows.
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const node = holder.current;
    if (!node || failed) return undefined;
    let m: maplibregl.Map | undefined;
    const markers: maplibregl.Marker[] = [];
    let observer: ResizeObserver | undefined;
    try {
      const c = resolveColors({ ...TONE_VAR, bg: 'var(--color-surface-2)', line: 'var(--color-border)', link: 'var(--color-text-subtle)' }) as Record<string, string>;
      const features = cfg.polygons.map((p) => ({
        type: 'Feature' as const,
        properties: { color: c[p.tone], opacity: p.weight, dashed: Boolean(p.dashed) },
        geometry: { type: 'Polygon' as const, coordinates: [p.ring] },
      }));
      m = new maplibregl.Map({
        container: node,
        style: {
          version: 8,
          sources: {
            base: { type: 'geojson', data: { type: 'FeatureCollection', features: cfg.base ? [{ type: 'Feature', properties: {}, geometry: { type: 'Polygon', coordinates: [cfg.base] } }] : [] } },
            areas: { type: 'geojson', data: { type: 'FeatureCollection', features } },
            links: {
              type: 'geojson',
              data: { type: 'FeatureCollection', features: cfg.lines.map((l) => ({ type: 'Feature', properties: {}, geometry: { type: 'LineString', coordinates: [l.from, l.to] } })) },
            },
            hubs: {
              type: 'geojson',
              data: { type: 'FeatureCollection', features: cfg.points.map((p) => ({ type: 'Feature', properties: {}, geometry: { type: 'Point', coordinates: p.at } })) },
            },
          },
          layers: [
            { id: 'bg', type: 'background', paint: { 'background-color': c.bg } },
            { id: 'base-fill', type: 'fill', source: 'base', paint: { 'fill-color': c.land } },
            { id: 'base-line', type: 'line', source: 'base', paint: { 'line-color': c.line, 'line-width': 1.2 } },
            { id: 'area-fill', type: 'fill', source: 'areas', paint: { 'fill-color': ['get', 'color'], 'fill-opacity': ['get', 'opacity'] } },
            { id: 'area-line', type: 'line', source: 'areas', filter: ['!', ['get', 'dashed']], paint: { 'line-color': ['get', 'color'], 'line-width': 1.4 } },
            { id: 'area-dash', type: 'line', source: 'areas', filter: ['get', 'dashed'], paint: { 'line-color': ['get', 'color'], 'line-width': 1.6, 'line-dasharray': [3, 2] } },
            { id: 'links', type: 'line', source: 'links', paint: { 'line-color': c.link, 'line-width': 1, 'line-dasharray': [2, 2] } },
            { id: 'hubs', type: 'circle', source: 'hubs', paint: { 'circle-radius': 5, 'circle-color': c.brand, 'circle-stroke-color': c.land, 'circle-stroke-width': 1.5 } },
          ],
        },
        bounds: cfg.bounds,
        fitBoundsOptions: { padding: 16 },
        attributionControl: false,
        cooperativeGestures: true,
        transformRequest: (url) => {
          devWarn('[CoverageMap] unexpected network request', url);
          return { url };
        },
      });
      m.addControl(new maplibregl.NavigationControl({ showCompass: false }), 'bottom-right');
      m.on('error', () => setFailed(true));
      // The card animates in, so the container can still be settling when the
      // map first fits its bounds. Refit whenever the container's size changes.
      const map = m;
      const refit = () => {
        map.resize();
        map.fitBounds(cfg.bounds, { padding: 16, animate: false });
      };
      map.on('load', () => {
        refit();
        map.once('idle', () => setReady(true));
      });
      observer = new ResizeObserver(refit);
      observer.observe(node);
      for (const p of cfg.polygons)
        if (p.label) markers.push(new maplibregl.Marker({ element: labelElement(p.label), ...(p.side ? MARKER_SIDE[p.side] : {}) }).setLngLat(p.labelAt ?? centroid(p.ring)).addTo(m));
      for (const p of cfg.points) markers.push(new maplibregl.Marker({ element: labelElement(p.label, true), ...MARKER_SIDE[p.side ?? 'right'] }).setLngLat(p.at).addTo(m));
    } catch {
      // Deferred: never set state synchronously inside the effect body.
      setTimeout(() => setFailed(true), 0);
    }
    return () => {
      observer?.disconnect();
      markers.forEach((mk) => mk.remove());
      m?.remove();
    };
  }, [cfg, failed]);

  return (
    <MapFrame cfg={cfg} size={size}>
      <div className="absolute inset-0">
        <SvgDrawing cfg={cfg} />
      </div>
      {!failed && <div ref={holder} className={`absolute inset-0 transition-opacity duration-300 ${ready ? 'opacity-100' : 'opacity-0'}`} />}
    </MapFrame>
  );
}
