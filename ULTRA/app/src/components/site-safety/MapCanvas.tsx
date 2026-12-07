/**
 * MapCanvas — the site GIS engine.
 *
 * MapLibre GL rendering a *locally authored* style: a `background` layer plus
 * inline GeoJSON sources. There is no tile server, no sprite, no glyph URL and
 * no API key, so the map makes **zero network requests**. That is deliberate and
 * load-bearing — the rest of this app fetches nothing from third parties, and a
 * keyed tile provider would have been the first thing to break that.
 *
 * Two consequences of going glyph-free, both intentional:
 *   • No `symbol` layers. MapLibre's text rendering needs font PBFs fetched from
 *     a `glyphs` URL. Labels are HTML `Marker`s instead, which also means they
 *     inherit Tailwind and the theme rather than needing their own colour pipe.
 *   • No icons. Markers are styled divs.
 *
 * Colours come from the theme's CSS custom properties, resolved to literals via
 * `resolveColor` — WebGL cannot read `var()`. The style is rebuilt when the
 * active client changes, because a long-lived GL context otherwise keeps the
 * previous tenant's palette.
 */
import { useEffect, useRef, useState, useMemo } from 'react';
import type {
  LngLatBoundsLike, LngLatLike, Map as MapLibreMap, MapGeoJSONFeature, Marker, PointLike, StyleSpecification,
} from 'maplibre-gl';
import maplibregl from '@/lib/maplibre';
import 'maplibre-gl/dist/maplibre-gl.css';
import { resolveColors } from '@/lib/resolveColor';
import { devWarn } from '@core/log';
import { buildStyle, boundsOf, FIT_PADDING } from './MapCanvas.lib';

declare global {
  interface Window {
    /** Dev-only handle on the most recent map (see the effect below). */
    __tlMap?: MapLibreMap;
  }
}

/**
 * A GeoJSON FeatureCollection, as far as this component reads one itself; the
 * collection goes to MapLibre (and MapCanvas.lib) whole.
 */
export interface GeoCollection {
  type: string;
  features: Array<{ properties: { kind?: string; id?: string } }>;
}

/** An HTML overlay marker. */
export interface MapMarker {
  /** `[lon, lat]`. */
  lngLat: number[];
  element: HTMLElement;
  /** Pixel nudge off the anchor, `[x, y]`. */
  offset?: number[];
}

/** A clicked feature: the layer it was drawn in, its GeoJSON properties and where it is. */
export interface MapHit {
  layer: string;
  properties: MapGeoJSONFeature['properties'];
  /** `[lon, lat]`. */
  coordinates: number[];
}

/** The cursor, in lon/lat and in pixels within the frame. */
export interface CursorPos {
  lng: number;
  lat: number;
  x: number;
  y: number;
}

export interface MapCanvasProps {
  /** GeoJSON FeatureCollection — the facility. */
  site: GeoCollection;
  /** GeoJSON FeatureCollection — live positions. */
  workers?: GeoCollection | null;
  /** GeoJSON FeatureCollection — an interior level. */
  indoor?: GeoCollection;
  /** HTML overlay markers. */
  markers?: MapMarker[];
  /** GeoJSON to frame instead of the whole site. */
  fitTo?: GeoCollection;
  pitch?: number;
  showWorkers?: boolean;
  interactive?: boolean;
  height?: string;
  onZoneHover?: (id: string | null) => void;
  /** Clicked feature. */
  onSelect?: (hit: MapHit | null) => void;
  /** Cursor lat/lng readout. */
  onCursor?: (pos: CursorPos | null) => void;
  /** Render the RTLS gateway/beacon estate. */
  showInfra?: boolean;
  /** Render muster catchment rings. */
  showMusterRadius?: boolean;
  selectedZoneId?: string | null;
  /** Freeze and release the GL context. */
  paused?: boolean;
}

export default function MapCanvas({
  site,
  workers,
  indoor,
  markers = [],
  fitTo,
  pitch = 0,
  showWorkers = true,
  interactive = true,
  height = '420px',
  onZoneHover,
  onSelect,
  onCursor,
  showInfra = false,
  showMusterRadius = false,
  selectedZoneId = null,
  paused = false,
}: MapCanvasProps) {
  const holder = useRef<HTMLDivElement>(null);
  const map = useRef<MapLibreMap | null>(null);
  const markerRefs = useRef<Marker[]>([]);
  const hovered = useRef<string | number | null | undefined>(null);
  const [ready, setReady] = useState(false);

  // WebGL cannot read CSS custom properties, so the palette is resolved to
  // literals once per mount. `resolveColors` shares one probe element.
  const colors = useMemo(() => resolveColors({
    bg: 'var(--color-bg)',
    surface: 'var(--color-surface)',
    surface2: 'var(--color-surface-2)',
    border: 'var(--color-border)',
    textSubtle: 'var(--color-text-subtle)',
    brand: 'var(--color-brand)',
    accent: 'var(--color-accent)',
    // The density ramp is deliberately NOT themed, and deliberately single-hue.
    //
    // Two earlier attempts failed for the same reason: any cool colour at the
    // low end gives every cluster a blue halo, and a blue rim around a warm
    // centre reads as an island with a beach. On a site plan that is actively
    // misleading. A pale-to-deep amber thermal ramp reads as one thing only —
    // concentration of people — which is what it is.
    heat1: 'rgba(253, 230, 138, 0.45)',
    heat2: 'rgba(251, 191, 36, 0.75)',
    heat3: 'rgba(217, 119, 6, 0.9)',
    heat4: 'rgba(154, 52, 18, 0.95)',
  }), []);

  useEffect(() => {
    const node = holder.current;
    if (!node || !site || paused) return undefined;

    // MapCanvas.lib is plain JS: `buildStyle` builds a MapLibre style and
    // `boundsOf` a `[[west, south], [east, north]]` pair.
    const m = new maplibregl.Map({
      container: node,
      style: buildStyle(site, showWorkers ? workers : null, indoor, colors) as StyleSpecification,
      bounds: boundsOf(fitTo || site) as LngLatBoundsLike,
      fitBoundsOptions: { padding: FIT_PADDING },
      pitch,
      attributionControl: false, // nothing to attribute: all geometry is ours
      interactive,
      // The style has no remote resources; this makes an accidental one fail
      // loudly in development rather than silently reaching the network.
      transformRequest: (url) => {
        devWarn('[MapCanvas] unexpected network request', url);
        return { url };
      },
    });
    map.current = m;

    if (interactive) {
      // Bottom-right, matching the deployed console. It also keeps the top-right
      // corner clear, which is where markers near the site's north-east edge
      // were colliding with the zoom buttons.
      m.addControl(new maplibregl.NavigationControl({ visualizePitch: true }), 'bottom-right');
      m.addControl(new maplibregl.ScaleControl({ maxWidth: 110, unit: 'metric' }), 'bottom-left');
    }
    m.dragRotate.enable();

    m.on('load', () => setReady(true));

    // Dev-only handle. The zoom at which the heat/dot crossfade happens is
    // tuned by eye, and without this there is no way to check what zoom the
    // default fit actually lands on.
    if (import.meta.env.DEV) window.__tlMap = m;

    if (onZoneHover) {
      m.on('mousemove', 'zone-fill', (e) => {
        const f = e.features?.[0];
        if (!f) return;
        if (hovered.current !== null) m.setFeatureState({ source: 'site', id: hovered.current }, { hover: false });
        hovered.current = f.id;
        m.setFeatureState({ source: 'site', id: f.id }, { hover: true });
        m.getCanvas().style.cursor = 'pointer';
        onZoneHover(f.properties.id);
      });
      m.on('mouseleave', 'zone-fill', () => {
        if (hovered.current !== null) m.setFeatureState({ source: 'site', id: hovered.current }, { hover: false });
        hovered.current = null;
        m.getCanvas().style.cursor = '';
        onZoneHover(null);
      });
    }

    // Click-to-inspect, the console's core map interaction. Order matters:
    // the smallest, most specific things are queried first so a worker dot
    // standing on a zone returns the person, not the polygon underneath.
    if (onSelect) {
      const HIT_ORDER = ['worker-dot', 'infra-dot', 'point-hit', 'zone-fill'];
      m.on('click', (e) => {
        const layers = HIT_ORDER.filter((id) => m.getLayer(id));
        const hits = m.queryRenderedFeatures(e.point, { layers });
        if (!hits.length) return onSelect(null);
        const first = HIT_ORDER.map((id) => hits.find((h) => h.layer.id === id)).find(Boolean);
        if (!first) return onSelect(null);
        return onSelect({
          layer: first.layer.id,
          properties: first.properties,
          coordinates: first.geometry?.type === 'Point'
            ? first.geometry.coordinates
            : [e.lngLat.lng, e.lngLat.lat],
        });
      });
      ['infra-dot', 'point-hit', 'worker-dot'].forEach((id) => {
        m.on('mouseenter', id, () => { m.getCanvas().style.cursor = 'pointer'; });
      });
    }

    // The cursor coordinate readout the console shows along the bottom of its
    // map. It looks like chrome and is not: on a location product it is the
    // standing reminder that everything on screen is a real position in a real
    // frame, not a picture. Cheap to render, and the first thing an RTLS
    // operator reaches for when asked "where exactly".
    if (onCursor) {
      m.on('mousemove', (e) => onCursor({
        lng: e.lngLat.lng,
        lat: e.lngLat.lat,
        x: Math.round(e.point.x),
        y: Math.round(e.point.y),
      }));
      m.on('mouseout', () => onCursor(null));
    }

    // MapLibre sizes its canvas once at construction and afterwards only listens
    // for *window* resize. Our containers change width without the window
    // moving — the page's entry animation settles after mount, the chat column
    // reflows as turns arrive, the sidebar collapses. Without this the canvas
    // keeps its first-measured width and the map renders into part of its own
    // frame. Re-fit as well as resize, so the site stays framed rather than
    // cropped to whatever the initial aspect ratio implied.
    const fitGeo = fitTo || site;
    let raf = 0;
    const refit = () => {
      m.resize();
      m.fitBounds(boundsOf(fitGeo) as LngLatBoundsLike, { padding: FIT_PADDING, duration: 0 });
    };
    const ro = new ResizeObserver(() => {
      const w = node.clientWidth;
      const h = node.clientHeight;
      if (!w || !h) return;
      // Compare against the canvas rather than against the previous report.
      // The container is routinely narrower at construction than it ends up —
      // the page's entry animation is still settling — so the *first* report is
      // usually the one that matters, and a "skip the first" guard leaves the
      // canvas stuck at its initial width. Comparing to the canvas makes this
      // idempotent: it fires exactly when the two disagree.
      if (Math.abs(w - m.getCanvas().clientWidth) < 1) return;
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        refit();
        // And again once the map settles. A fit applied while the style is
        // still loading gets overwritten by the constructor's own initial fit,
        // which left the site framed off-centre. `once('load')` is not a safe
        // hook for this — it never fires if load already happened — but `idle`
        // is raised every time the map comes to rest, so it always arrives.
        m.once('idle', refit);
      });
    });
    ro.observe(node);

    return () => {
      ro.disconnect();
      cancelAnimationFrame(raf);
      markerRefs.current.forEach((mk) => mk.remove());
      markerRefs.current = [];
      setReady(false);
      // remove() releases the WebGL context. Browsers cap concurrent contexts,
      // and a scrolling conversation can mount several maps, so this matters.
      m.remove();
      map.current = null;
    };
    // Rebuilt only on identity of the data/config, never on marker churn.
  }, [site, workers, indoor, showWorkers, interactive, pitch, colors, fitTo,
    onZoneHover, onSelect, onCursor, paused]);

  // Layer visibility toggles, applied without rebuilding the style — a style
  // rebuild drops the camera back to the initial fit, which is jarring when the
  // user has panned somewhere and just wants the beacons shown.
  useEffect(() => {
    const m = map.current;
    if (!m || !ready) return;
    const set = (id: string, on: boolean) => {
      if (m.getLayer(id)) m.setLayoutProperty(id, 'visibility', on ? 'visible' : 'none');
    };
    set('infra-dot', showInfra);
    set('muster-radius-fill', showMusterRadius);
    set('muster-radius-line', showMusterRadius);
  }, [ready, showInfra, showMusterRadius]);

  // Selected-zone highlight. Tracked as feature-state rather than a paint
  // rebuild so the fill and the border can both react to one flag.
  const selectedRef = useRef<number | null>(null);
  useEffect(() => {
    const m = map.current;
    if (!m || !ready) return;
    if (selectedRef.current !== null) {
      m.setFeatureState({ source: 'site', id: selectedRef.current }, { selected: false });
      selectedRef.current = null;
    }
    if (!selectedZoneId) return;
    const idx = site.features.findIndex(
      (f) => f.properties.kind === 'zone' && f.properties.id === selectedZoneId,
    );
    if (idx < 0) return;
    selectedRef.current = idx;
    m.setFeatureState({ source: 'site', id: idx }, { selected: true });
  }, [ready, selectedZoneId, site]);

  // HTML markers, re-synced without touching the style. These carry the labels
  // that `symbol` layers would otherwise need remote glyphs for.
  useEffect(() => {
    const m = map.current;
    if (!m || !ready) return;
    markerRefs.current.forEach((mk) => mk.remove());
    markerRefs.current = markers.map(({ lngLat, element, offset }) => {
      // `offset` lets a caller nudge a label off its anchor. Without it, the
      // fixtures in a 34 m room all land within a few pixels of each other and
      // their labels overlap into nonsense.
      // Both are `[x, y]` pairs: a marker's `[lon, lat]` and its pixel offset.
      const mk = new maplibregl.Marker({ element, anchor: 'center', offset: (offset || [0, 0]) as PointLike })
        .setLngLat(lngLat as LngLatLike)
        .addTo(m);
      return mk;
    });
  }, [markers, ready]);

  if (paused) {
    return (
      <div
        style={{ height }}
        className="w-full rounded-xl border border-border-subtle bg-surface-2 flex items-center justify-center"
      >
        <p className="text-[11px] text-text-subtle">Map paused — scroll back to resume</p>
      </div>
    );
  }

  // The bottom controls are lifted clear of the coordinate readout strip the
  // panel draws across the foot of the frame.
  return (
    <div
      ref={holder}
      style={{ height }}
      className="w-full rounded-xl border border-border-subtle overflow-hidden [&_.maplibregl-ctrl-group]:shadow-none [&_.maplibregl-ctrl-group]:border [&_.maplibregl-ctrl-group]:border-border-subtle [&_.maplibregl-ctrl-bottom-right]:mb-7 [&_.maplibregl-ctrl-bottom-left]:mb-7"
    />
  );
}
