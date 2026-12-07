import { useEffect, useRef, useState } from 'react';
import type { Map as MapLibreMap, Marker } from 'maplibre-gl';
import maplibregl from '@/lib/maplibre';
import 'maplibre-gl/dist/maplibre-gl.css';
import { COURTHOUSES, COURTHOUSE_COORDS, type Courthouse } from '@/data/sclac/_shared/constants';
import { fmt, rankCourthouses, valueAt } from '@/data/sclac/_shared/selectors';
import { resolveColors } from '@/lib/resolveColor';
import { devWarn } from '@core/log';

/**
 * The county map, in its own module so MapLibre (and its worker) loads only
 * when scene 3 renders — CourthouseMap.tsx imports it through lazy(), the
 * Aramco LazySiteMap pattern. Also keeps MapLibre out of every test that loads
 * the manifest.
 *
 * A locally authored style: no tiles, no glyphs, no sprite, so the map makes
 * zero network requests and runs offline (criterion 13). Labels are HTML
 * markers. If WebGL is unavailable the same picture is drawn in SVG.
 */

/** Simplified Los Angeles County outline (mainland), lon/lat. Illustrative, not a legal boundary. */
const COUNTY: [number, number][] = [
  [-118.882, 34.818], [-118.40, 34.822], [-117.65, 34.822], [-117.65, 34.30], [-117.72, 34.03],
  [-117.78, 33.95], [-117.97, 33.92], [-118.08, 33.82], [-118.12, 33.75], [-118.19, 33.74],
  [-118.29, 33.71], [-118.41, 33.74], [-118.43, 33.79], [-118.40, 33.86], [-118.46, 33.96],
  [-118.52, 34.03], [-118.68, 34.04], [-118.80, 34.00], [-118.94, 34.04], [-118.80, 34.12],
  [-118.67, 34.17], [-118.63, 34.24], [-118.73, 34.33], [-118.80, 34.43], [-118.88, 34.64],
  [-118.882, 34.818],
];

const VIEW_BOUNDS: [[number, number], [number, number]] = [[-118.75, 33.66], [-117.98, 34.36]];

const K05 = 'K05';

/**
 * Illustrative values, so every pin is the same neutral grey, outlined dashed;
 * the rank among the four sample courthouses is written on the pin, so the map
 * never relies on colour (WCAG 1.4.1) and never paints a courthouse red.
 * Tokens work here: the pins are DOM markers and SVG, not WebGL paint.
 */
const rankOf = (courthouse: Courthouse) => {
  const ranked = rankCourthouses(K05); // lowest first
  return ranked.length - ranked.findIndex((r) => r.courthouse === courthouse);
};
const tone = () => ({ bg: 'var(--color-bg)', fg: 'var(--color-text)', border: 'var(--color-text-subtle)' });

function pinElement(courthouse: Courthouse) {
  const v = valueAt(K05, courthouse)?.value;
  const t = tone();
  const el = document.createElement('div');
  el.setAttribute('aria-hidden', 'true');
  el.style.cssText = `display:flex;align-items:center;gap:6px;padding:4px 8px;border-radius:999px;background:${t.bg};color:${t.fg};border:1.5px dashed ${t.border};font:600 11.5px/1.2 system-ui,sans-serif;box-shadow:0 2px 6px rgba(0,0,0,.18);white-space:nowrap;pointer-events:none;`;
  el.textContent = `#${rankOf(courthouse)} ${courthouse} · ${fmt(K05, v)}`;
  return el;
}

function hasWebGL() {
  try {
    const c = document.createElement('canvas');
    return Boolean(c.getContext('webgl2') || c.getContext('webgl'));
  } catch {
    return false;
  }
}

function SvgFallback() {
  const [[x0, y0], [x1, y1]] = VIEW_BOUNDS;
  const W = 520;
  const H = 360;
  const px = ([lon, lat]: [number, number]) => [((lon - x0) / (x1 - x0)) * W, H - ((lat - y0) / (y1 - y0)) * H];
  const d = COUNTY.map((p, i) => `${i ? 'L' : 'M'}${px(p).map((n) => n.toFixed(1)).join(',')}`).join(' ');
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="h-full w-full" aria-hidden="true">
      <rect width={W} height={H} fill="var(--color-surface-2)" />
      <path d={d} fill="var(--color-surface)" stroke="var(--color-border)" strokeWidth="1.5" />
      {COURTHOUSES.map((c) => {
        const [x, y] = px(COURTHOUSE_COORDS[c]);
        const t = tone();
        return (
          <g key={c}>
            <circle cx={x} cy={y} r="6" fill={t.bg} stroke={t.border} strokeDasharray="2 2" strokeWidth="1.5" />
            <text x={x + 10} y={y + 4} fontSize="12" fontWeight="600" fill="var(--color-text)">
              #{rankOf(c)} {c} {fmt(K05, valueAt(K05, c)?.value)}
            </text>
          </g>
        );
      })}
    </svg>
  );
}

export interface CountyMapProps {
  height?: number;
}

export default function CountyMap({ height = 300 }: CountyMapProps) {
  const holder = useRef<HTMLDivElement>(null);
  // Decided up front: a browser without WebGL gets the SVG drawing directly.
  const [failed, setFailed] = useState(() => !hasWebGL());

  useEffect(() => {
    const node = holder.current;
    if (!node || failed) return undefined;
    let m: MapLibreMap | undefined;
    const markers: Marker[] = [];
    try {
      const c = resolveColors({ bg: 'var(--color-surface-2)', land: 'var(--color-surface)', line: 'var(--color-border)' }) as Record<string, string>;
      m = new maplibregl.Map({
        container: node,
        style: {
          version: 8,
          sources: {
            county: {
              type: 'geojson',
              data: { type: 'Feature', properties: {}, geometry: { type: 'Polygon', coordinates: [COUNTY] } },
            },
          },
          layers: [
            { id: 'bg', type: 'background', paint: { 'background-color': c.bg } },
            { id: 'county-fill', type: 'fill', source: 'county', paint: { 'fill-color': c.land } },
            { id: 'county-line', type: 'line', source: 'county', paint: { 'line-color': c.line, 'line-width': 1.6 } },
          ],
        },
        bounds: VIEW_BOUNDS,
        fitBoundsOptions: { padding: 24 },
        attributionControl: false,
        cooperativeGestures: true,
        transformRequest: (url) => {
          devWarn('[CountyMap] unexpected network request', url);
          return { url };
        },
      });
      m.addControl(new maplibregl.NavigationControl({ showCompass: false }), 'bottom-right');
      m.on('error', () => setFailed(true));
      for (const ch of COURTHOUSES) {
        markers.push(new maplibregl.Marker({ element: pinElement(ch), anchor: 'left', offset: [-6, 0] }).setLngLat(COURTHOUSE_COORDS[ch]).addTo(m));
      }
    } catch {
      // Deferred: never set state synchronously inside the effect body.
      setTimeout(() => setFailed(true), 0);
    }
    return () => {
      markers.forEach((mk) => mk.remove());
      m?.remove();
    };
  }, [failed]);

  return (
    <figure className="relative overflow-hidden rounded-xl border border-border-subtle" style={{ height }} aria-label="Map of Los Angeles County with the four sample courthouses shaded by next-step clarity">
      {failed ? <SvgFallback /> : <div ref={holder} className="h-full w-full" />}
      <figcaption className="pointer-events-none absolute left-2 top-2 rounded-md bg-surface/90 px-2 py-1 text-[10.5px] font-medium text-text-muted shadow-sm">
        Next-step clarity, September
      </figcaption>
    </figure>
  );
}

