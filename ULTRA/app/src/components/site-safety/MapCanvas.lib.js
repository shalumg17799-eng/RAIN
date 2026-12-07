/** Declarations split out of MapCanvas.tsx to keep it under 400 lines; behaviour unchanged. */


/** Hazard tints. Kept literal rather than themed: on a safety product these read
 *  as hazard severity, not as brand, and must not drift when a client re-skins. */
export const HAZARD = {
  high: { fill: '#DC2626', line: '#991B1B' },
  medium: { fill: '#D97706', line: '#92400E' },
  low: { fill: '#64748B', line: '#475569' },
};

/** Site boundary red, carried from the deployed RTLS console's Site View. */
export const BOUNDARY = '#EF4444';

/** RTLS estate. Gateways read darker than the beacons they aggregate. */
export const INFRA = { gateway: '#1E293B', beacon: '#475569', degraded: '#D97706' };

/** Frame padding, in pixels. Generous on purpose: HTML markers are anchored to a
 *  point but drawn as pills that extend beyond it, and several carry a vertical
 *  offset to clear the zone labels — a tight fit clipped the southernmost muster
 *  pin against the bottom edge. */
export const FIT_PADDING = 40;

/** Bounds of the authored site, so the initial camera frames it exactly. */
export function boundsOf(geo) {
  let minX = 180, minY = 90, maxX = -180, maxY = -90;
  const visit = (coords) => {
    if (typeof coords[0] === 'number') {
      minX = Math.min(minX, coords[0]); maxX = Math.max(maxX, coords[0]);
      minY = Math.min(minY, coords[1]); maxY = Math.max(maxY, coords[1]);
      return;
    }
    coords.forEach(visit);
  };
  geo.features.forEach((f) => visit(f.geometry.coordinates));
  return [[minX, minY], [maxX, maxY]];
}

export function buildStyle(site, workers, indoor, c) {
  const sources = {
    // `generateId` gives every feature a stable numeric id equal to its index
    // in the collection. Without it `setFeatureState` has nothing to key on and
    // the hover and selection highlights silently do nothing.
    site: { type: 'geojson', data: site, generateId: true },
    workers: { type: 'geojson', data: workers || { type: 'FeatureCollection', features: [] } },
  };
  if (indoor) sources.indoor = { type: 'geojson', data: indoor };

  return {
    version: 8,
    // No `glyphs`, no `sprite` — that is what keeps this offline.
    sources,
    layers: [
      // Interiors get a darker ground so the building slab reads as a lit floor
      // inside a dark surround, which is how a floor plan is normally drawn.
      { id: 'bg', type: 'background', paint: { 'background-color': indoor ? '#CBD5E1' : c.bg } },

      { id: 'perimeter-fill', type: 'fill', source: 'site',
        filter: ['==', ['get', 'kind'], 'perimeter'],
        paint: { 'fill-color': c.surface, 'fill-opacity': 0.9 } },
      // Site boundary in RTLS red with its vertices exposed, the way the
      // deployed console draws a configured boundary. It reads as a surveyed
      // edge someone drew and can re-drag, not as decorative page furniture —
      // which is exactly what it is.
      { id: 'perimeter-line', type: 'line', source: 'site',
        filter: ['==', ['get', 'kind'], 'perimeter'],
        paint: { 'line-color': BOUNDARY, 'line-width': 2.4 } },
      { id: 'perimeter-vertex', type: 'circle', source: 'site',
        filter: ['==', ['get', 'kind'], 'perimeter'],
        paint: {
          'circle-radius': ['interpolate', ['linear'], ['zoom'], 13, 2.4, 17, 4],
          'circle-color': '#FFFFFF',
          'circle-stroke-width': 1.6,
          'circle-stroke-color': BOUNDARY,
        } },

      { id: 'zone-fill', type: 'fill', source: 'site',
        filter: ['==', ['get', 'kind'], 'zone'],
        paint: {
          'fill-color': ['match', ['get', 'hazard'],
            'high', HAZARD.high.fill, 'medium', HAZARD.medium.fill, HAZARD.low.fill],
          'fill-opacity': ['case',
            ['boolean', ['feature-state', 'selected'], false], 0.3,
            ['boolean', ['feature-state', 'hover'], false], 0.22,
            0.1],
        } },
      // Dashed zone borders, again from the console: a zone is a soft
      // geofence rather than a wall, and a dashed edge says so.
      { id: 'zone-line', type: 'line', source: 'site',
        filter: ['==', ['get', 'kind'], 'zone'],
        paint: {
          'line-color': ['match', ['get', 'hazard'],
            'high', HAZARD.high.line, 'medium', HAZARD.medium.line, HAZARD.low.line],
          'line-width': ['case',
            ['boolean', ['feature-state', 'selected'], false], 2.8,
            ['boolean', ['feature-state', 'hover'], false], 2.4,
            1.4],
          'line-dasharray': [3, 2],
        } },

      // Muster catchment rings. Drawn under everything operational so they
      // frame rather than obscure — the ring answers "who is inside it".
      { id: 'muster-radius-fill', type: 'fill', source: 'site',
        filter: ['==', ['get', 'kind'], 'musterRadius'],
        layout: { visibility: 'none' },
        paint: { 'fill-color': '#EAB308', 'fill-opacity': 0.18 } },
      { id: 'muster-radius-line', type: 'line', source: 'site',
        filter: ['==', ['get', 'kind'], 'musterRadius'],
        layout: { visibility: 'none' },
        paint: { 'line-color': '#CA8A04', 'line-width': 1.4, 'line-dasharray': [4, 3] } },

      { id: 'road', type: 'line', source: 'site',
        filter: ['==', ['get', 'kind'], 'road'],
        paint: { 'line-color': c.border, 'line-width': ['interpolate', ['linear'], ['zoom'], 13, 1.5, 18, 9] } },
      { id: 'piperack', type: 'line', source: 'site',
        filter: ['==', ['get', 'kind'], 'piperack'],
        paint: { 'line-color': c.textSubtle, 'line-width': 2.5, 'line-dasharray': [2, 1.5], 'line-opacity': 0.8 } },
      { id: 'jetty', type: 'line', source: 'site',
        filter: ['==', ['get', 'kind'], 'jetty'],
        paint: { 'line-color': c.textSubtle, 'line-width': 5, 'line-opacity': 0.9 } },

      { id: 'tank-fill', type: 'fill', source: 'site',
        filter: ['==', ['get', 'kind'], 'tank'],
        paint: { 'fill-color': c.surface2, 'fill-opacity': 0.95 } },
      { id: 'tank-line', type: 'line', source: 'site',
        filter: ['==', ['get', 'kind'], 'tank'],
        paint: { 'line-color': c.textSubtle, 'line-width': 1 } },

      // Columns and drums inside the units. Kept faint on purpose: they give the
      // units texture so they do not read as empty rectangles, but at any
      // stronger opacity they compete with the worker dots for "is that a person?"
      { id: 'structure', type: 'fill', source: 'site',
        filter: ['==', ['get', 'kind'], 'structure'],
        paint: { 'fill-color': c.textSubtle, 'fill-opacity': 0.18 } },
      { id: 'building', type: 'fill', source: 'site',
        filter: ['in', ['get', 'kind'], ['literal', ['building', 'berth']]],
        paint: { 'fill-color': c.textSubtle, 'fill-opacity': 0.5 } },

      // Worker density. MapLibre's own heatmap handles 2,400 points without
      // deck.gl; it fades out as you zoom in and the individual dots take over,
      // which is the read an RTLS operator expects.
      { id: 'worker-heat', type: 'heatmap', source: 'workers',
        maxzoom: 16,
        paint: {
          // Tuned down hard. 2,412 points inside a 3 km site saturate instantly
          // at default weight, and a solid amber wash hides the hazard tints
          // underneath — which are the thing the map is actually for. Low weight
          // plus a late colour ramp means only genuine concentrations go warm,
          // and the zones stay readable through the wash.
          'heatmap-weight': 0.35,
          'heatmap-intensity': ['interpolate', ['linear'], ['zoom'], 12, 0.4, 16, 1],
          'heatmap-radius': ['interpolate', ['linear'], ['zoom'], 12, 5, 16, 15],
          // Clean handoff, no overlap band. The site fits the viewport around
          // z15, so the default view must be heat-only — 2,412 individual dots
          // across 3 km is noise, not information. Dots take over only once you
          // are close enough for one dot to mean one person.
          'heatmap-opacity': ['interpolate', ['linear'], ['zoom'], 15.6, 0.65, 16.2, 0],
          'heatmap-color': ['interpolate', ['linear'], ['heatmap-density'],
            0, 'rgba(0,0,0,0)',
            0.25, c.heat1, 0.5, c.heat2, 0.78, c.heat3, 1, c.heat4],
        } },
      { id: 'worker-dot', type: 'circle', source: 'workers',
        minzoom: 15.6,
        paint: {
          'circle-radius': ['interpolate', ['linear'], ['zoom'], 15.6, 1.8, 19, 5],
          'circle-color': ['match', ['get', 'role'], 'contractor', c.accent, c.brand],
          'circle-opacity': ['interpolate', ['linear'], ['zoom'], 15.8, 0, 16.4, 0.9],
          'circle-stroke-width': ['interpolate', ['linear'], ['zoom'], 17, 0, 19, 0.7],
          'circle-stroke-color': '#FFFFFF',
        } },

      // The RTLS estate itself — gateways and beacons. Off by default because
      // the GM's question is about people, but one toggle away, because the
      // first challenge any RTLS demo gets is "how do you know that?" and the
      // answer is a map of the hardware that reports it.
      { id: 'infra-dot', type: 'circle', source: 'site',
        filter: ['==', ['get', 'kind'], 'infra'],
        layout: { visibility: 'none' },
        paint: {
          'circle-radius': ['interpolate', ['linear'], ['zoom'], 13, 3,
            17, ['case', ['==', ['get', 'deviceType'], 'Bridgeport'], 7, 5]],
          'circle-color': ['case',
            ['==', ['get', 'status'], 'degraded'], INFRA.degraded,
            ['==', ['get', 'deviceType'], 'Bridgeport'], INFRA.gateway,
            INFRA.beacon],
          'circle-stroke-width': 1.5,
          'circle-stroke-color': '#FFFFFF',
          'circle-opacity': 0.95,
        } },

      // Invisible, generous hit targets for the point features whose visible
      // form is an HTML marker. Markers are pointer-events-none so they never
      // eat a map drag, so the click has to land on the map instead.
      { id: 'point-hit', type: 'circle', source: 'site',
        filter: ['in', ['get', 'kind'], ['literal', ['muster', 'gate', 'flagged']]],
        paint: { 'circle-radius': 14, 'circle-opacity': 0 } },

      // Indoor layers carry their own palette rather than the outdoor surface
      // tokens. Reusing those gave a white floor on a near-white page and a
      // light-grey wall on top of it — everything rendered, nothing was
      // visible. A floor plan needs the building to sit *against* its
      // surroundings, so the slab is bright, the walls are dark, and the
      // restricted volume is unmistakably red.
      ...(indoor ? [
        { id: 'indoor-footprint', type: 'fill', source: 'indoor',
          filter: ['==', ['get', 'kind'], 'footprint'],
          paint: { 'fill-color': '#FFFFFF', 'fill-opacity': 1 } },
        { id: 'indoor-unit-fill', type: 'fill', source: 'indoor',
          filter: ['==', ['get', 'kind'], 'unit'],
          paint: {
            'fill-color': ['case', ['get', 'restricted'], HAZARD.high.fill, '#E2E8F0'],
            'fill-opacity': ['case', ['get', 'restricted'], 0.2, 0.85],
          } },
        { id: 'indoor-unit-line', type: 'line', source: 'indoor',
          filter: ['==', ['get', 'kind'], 'unit'],
          paint: {
            'line-color': ['case', ['get', 'restricted'], HAZARD.high.line, '#64748B'],
            'line-width': ['case', ['get', 'restricted'], 2.5, 1.5],
            'line-dasharray': ['case', ['get', 'restricted'], ['literal', [2, 1.2]], ['literal', [1, 0]]],
          } },
        { id: 'indoor-footprint-line', type: 'line', source: 'indoor',
          filter: ['==', ['get', 'kind'], 'footprint'],
          paint: { 'line-color': '#334155', 'line-width': 3 } },
      ] : []),
    ],
  };
}
