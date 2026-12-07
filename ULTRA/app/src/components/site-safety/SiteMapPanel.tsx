/**
 * SiteMapPanel — the Live Site Picture, and the inline map for chat turns.
 *
 * Wraps MapCanvas with the chrome that makes a map readable at investor
 * distance: legend, layer toggles, a hovered-zone strip, and the provenance
 * line every figure in this demo carries.
 *
 * Two behaviours worth knowing about:
 *
 *  • **Freeze on scroll.** Lam wants the map inline in chat turns, and a long
 *    conversation can stack several. Browsers cap concurrent WebGL contexts
 *    (commonly 8–16) and silently drop the oldest, which would blank a map
 *    mid-presentation. An IntersectionObserver unmounts the canvas when the
 *    panel scrolls out of view and remounts it on return, so only visible maps
 *    hold a context.
 *
 *  • **Labels are HTML.** MapLibre `symbol` layers need font glyphs fetched from
 *    a remote URL. Rendering labels as Markers keeps the map at zero network
 *    requests and lets them inherit Tailwind and the theme.
 *
 * The interaction model — click anything, get a card; hover a zone, get its
 * load; a live cursor coordinate readout under the frame; layer toggles for
 * people, breaches, labels and the RTLS estate — is taken from the deployed
 * TrackLynk (Synapse) console's Site View rather than invented here.
 */
import { lazy, Suspense, useCallback, useEffect, useMemo, useState } from 'react';
import { Layers, Users, AlertTriangle, MapPin, Radio, Box, Map as MapIcon } from 'lucide-react';
import useAsyncData from '@/hooks/useAsyncData';
import { getSiteGeo, getWorkerPositions } from '@/data/aramco/hse-gm';
import { entityFromTag } from '@/lib/rtlsIdentity';
import IllustrativeDataChip, { ProvenanceLine } from '@/components/common/IllustrativeDataChip';
import MaximizablePanel, { MaximizeButton } from '@/components/common/MaximizablePanel';
import MapCanvas from './MapCanvas';
import type { CursorPos, MapHit, MapMarker } from './MapCanvas';
import MapFeatureCard from './MapFeatureCard';
import type { MapFeature } from './MapFeatureCard';
import { zoneLabel, flaggedMarker, pinMarker } from './SiteMapPanel.lib';
import type { LayerToggleProps, SiteGeo, SiteKinds, SiteMapPanelProps, WorkersGeo, ZoneFeature } from './SiteMapPanel.lib';
import { MapLegend, ScenePlaceholder } from './SiteMapLegend';

export type { SiteMapPanelProps };

// Same discipline as the interior view: three.js is downloaded only if someone
// presses 3D, which most of the time nobody does.
const SiteScene3D = lazy(() => import('./SiteScene3D'));

export default function SiteMapPanel({
  variant = 'site',
  lastKnown = [],
  height = '440px',
  title = 'Live Site Picture',
  compact = false,
  siteGetter = getSiteGeo,
  workerGetter = getWorkerPositions,
}: SiteMapPanelProps) {
  const site = useAsyncData(siteGetter) as SiteGeo | null;
  const workers = useAsyncData(workerGetter) as WorkersGeo | null;
  const [showWorkers, setShowWorkers] = useState(variant !== 'flagged');
  const [showFlagged, setShowFlagged] = useState(true);
  const [showLabels, setShowLabels] = useState(true);
  const [showInfra, setShowInfra] = useState(false);
  const [hoverZone, setHoverZone] = useState<string | null>(null);
  const [selected, setSelected] = useState<MapFeature | null>(null);
  const [cursor, setCursor] = useState<CursorPos | null>(null);
  const [mode, setMode] = useState('2d');

  // Freeze when off-screen: releases the GL context so a scrolling conversation
  // with several maps never exhausts the browser's context pool.
  //
  // Held as a callback ref rather than a `useRef`, because maximizing moves this
  // subtree into a portal and remounts it. A ref set once at mount would leave
  // the observer watching a node that is no longer in the document, which
  // reports as "not intersecting" — the map would go to its paused placeholder
  // the moment it filled the screen.
  const [wrapNode, setWrapNode] = useState<HTMLDivElement | null>(null);
  const [visible, setVisible] = useState(true);
  useEffect(() => {
    if (!wrapNode || typeof IntersectionObserver === 'undefined') return undefined;
    const io = new IntersectionObserver(
      ([entry]) => setVisible(entry.isIntersecting),
      { rootMargin: '200px' },
    );
    io.observe(wrapNode);
    return () => io.disconnect();
  }, [wrapNode]);

  // Zone lookup by id, so a clicked worker can name the zone it stands in — the
  // console's entity card always answers "inside which zone", and a position
  // without that line is a dot rather than a fact.
  const zonesById = useMemo(() => {
    const out: Record<string, ZoneFeature['properties']> = {};
    // A `zone` feature carries the zone shape, id included: the kind check is the type check.
    site?.features.forEach((f) => {
      if (f.properties.kind === 'zone') out[f.properties.id as string] = f.properties as ZoneFeature['properties'];
    });
    return out;
  }, [site]);

  const handleSelect = useCallback((hit: MapHit | null) => {
    if (!hit) return setSelected(null);
    // The hit's layer says which fixture kind `p` is, and so which card it fills.
    const p = hit.properties;
    if (hit.layer === 'worker-dot') {
      const zone = zonesById[p.zoneId];
      return setSelected({
        type: 'entity',
        role: p.role,
        ...entityFromTag(p.t, p.role, zone?.name, hit.coordinates),
      });
    }
    if (hit.layer === 'infra-dot') {
      return setSelected({ type: 'infra', ...p, coordinates: hit.coordinates } as MapFeature);
    }
    if (hit.layer === 'zone-fill') {
      return setSelected({ type: 'zone', ...p } as MapFeature);
    }
    // point-hit covers the three kinds that render as HTML markers.
    if (p.kind === 'muster') return setSelected({ type: 'muster', ...p, coordinates: hit.coordinates } as MapFeature);
    if (p.kind === 'gate') return setSelected({ type: 'gate', ...p, coordinates: hit.coordinates } as MapFeature);
    if (p.kind === 'flagged') {
      return setSelected({
        type: 'zone',
        name: `${p.zoneName} — job ${p.id}`,
        zoneType: 'Permit breach',
        icon: 'hazard',
        hazard: 'high',
        people: zonesById[p.zoneId]?.people ?? 0,
        occupancy: zonesById[p.zoneId]?.occupancy ?? 0,
        permits: zonesById[p.zoneId]?.permits ?? 0,
        highRiskPermits: zonesById[p.zoneId]?.highRiskPermits ?? 0,
      });
    }
    return setSelected(null);
  }, [zonesById]);

  const markers = useMemo(() => {
    if (!site || typeof document === 'undefined') return [];
    const out: MapMarker[] = [];
    const byKind = <K extends keyof SiteKinds>(k: K) => site.features.filter((f): f is SiteKinds[K] => f.properties.kind === k);

    if (showLabels) {
      byKind('zone').forEach((f) => {
        const ring = f.geometry.coordinates[0];
        const cx = (ring[0][0] + ring[2][0]) / 2;
        const cy = (ring[0][1] + ring[2][1]) / 2;
        out.push({ lngLat: [cx, cy], element: zoneLabel(f.properties.short, f.properties.people) });
      });
    }

    if (showFlagged && variant !== 'muster') {
      byKind('flagged').forEach((f) => {
        out.push({ lngLat: f.geometry.coordinates, element: flaggedMarker(f.properties.rank) });
      });
    }

    // Gates carry the console's in/out glyph pair. A gate is the one place on
    // an RTLS site where direction is the whole point — it is what turns a
    // presence reading into a headcount — so the marker says so.
    byKind('gate').forEach((f) => {
      out.push({
        lngLat: f.geometry.coordinates,
        element: pinMarker(
          `<span class="opacity-70 mr-0.5">⇥⇤</span>${f.properties.name}`,
          'bg-text text-white',
        ),
      });
    });

    // Muster points and last-known pins are authored at zone centres, which is
    // exactly where the zone labels sit — one group landed dead on top of the
    // "Muster" label and hid it entirely. Pushing the two sets in opposite
    // directions separates all three tiers without moving the underlying data.
    if (variant === 'muster') {
      byKind('muster').forEach((f) => {
        out.push({
          lngLat: f.geometry.coordinates,
          offset: [0, 24],
          element: pinMarker(f.properties.id, 'bg-success-600 text-white'),
        });
      });
      lastKnown.forEach((g) => {
        if (!g.lastKnownPoint) return;
        const tone = g.priority === 'high' ? 'bg-critical-700 text-white' : g.priority === 'medium' ? 'bg-warning-500 text-white' : 'bg-text-muted text-white';
        out.push({
          lngLat: g.lastKnownPoint,
          // Up and to the right. Vertical alone was not enough: the zone labels
          // and the muster pins already occupy the column above and below every
          // anchor, so the only free space is diagonal.
          offset: [44, -34],
          element: pinMarker(`${g.count} · last known`, tone),
        });
      });
    }

    return out;
  }, [site, showFlagged, showLabels, variant, lastKnown]);

  // Frame the flagged jobs *with their units*, not the three points alone.
  // Fitting the bare points put them at the very edge of the frame — one of them
  // under the zoom control — on a uniform hazard wash with no surrounding
  // geometry, so the map answered "where" with no "where relative to what".
  // Including the parent zone polygons keeps Unit 2 and Unit 3 both in view.
  const fitTo = useMemo(() => {
    if (!site || variant !== 'flagged') return undefined;
    const flagged = site.features.filter((f) => f.properties.kind === 'flagged');
    if (!flagged.length) return undefined;
    const zoneIds = new Set(flagged.map((f) => f.properties.zoneId));
    const zones = site.features.filter(
      (f) => f.properties.kind === 'zone' && zoneIds.has(f.properties.id),
    );
    return { type: 'FeatureCollection', features: [...flagged, ...zones] };
  }, [site, variant]);

  if (!site) return null;

  const zone = hoverZone && site.features.find((f): f is ZoneFeature => f.properties.kind === 'zone' && f.properties.id === hoverZone)?.properties;
  const totals = site.features
    .filter((f): f is ZoneFeature => f.properties.kind === 'zone')
    .reduce((a, f) => ({
      people: a.people + f.properties.people,
      permits: a.permits + f.properties.permits,
      high: a.high + f.properties.highRiskPermits,
    }), { people: 0, permits: 0, high: 0 });

  const Toggle = ({ on, set, icon: Icon, label }: LayerToggleProps) => (
    <button
      type="button"
      onClick={() => set((v) => !v)}
      className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-[11px] font-semibold transition-colors cursor-pointer ${
        on ? 'border-brand/35 bg-brand/8 text-brand' : 'border-border bg-surface-2 text-text-subtle hover:text-text-muted'
      }`}
    >
      <Icon className="w-3.5 h-3.5" /> {label}
    </button>
  );

  return (
    <MaximizablePanel className="p-4 sm:p-5" label={title}>
      {({ maximized }: { maximized: boolean }) => {
      // Full-screen is worth having here for one reason: this map carries eleven
      // zones, 2,412 positions and three flagged jobs, and inside a chat column
      // it renders about 340 pixels tall. Given the screen, it can be read.
      const frameHeight = maximized ? 'min(74vh, 900px)' : height;
      return (
        <div ref={setWrapNode}>
      <div className="flex flex-wrap items-start justify-between gap-3 mb-3">
        <div className="min-w-0">
          <h3 className="text-[13px] font-bold text-text tracking-tight">{title}</h3>
          <p className="text-[11px] text-text-subtle mt-0.5">
            {totals.people.toLocaleString()} people · {totals.permits} active permits ·{' '}
            {totals.high} high-risk · 11 zones
          </p>
        </div>
        <div className="flex items-center gap-2">
          <div className="inline-flex rounded-lg border border-border overflow-hidden">
            {[
              { id: '2d', label: 'Plan', icon: MapIcon },
              { id: '3d', label: '3D', icon: Box },
            ].map(({ id, label, icon: Icon }) => (
              <button
                key={id}
                type="button"
                onClick={() => setMode(id)}
                className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 text-[11px] font-semibold transition-colors cursor-pointer ${
                  mode === id ? 'bg-brand text-white' : 'bg-surface-2 text-text-muted hover:text-text'
                }`}
              >
                <Icon className="w-3.5 h-3.5" /> {label}
              </button>
            ))}
          </div>
          <IllustrativeDataChip note="Invented facility layout. Not a real Aramco site." />
          <MaximizeButton />
        </div>
      </div>

      {!compact && (
        <div className="flex flex-wrap items-center gap-2 mb-3">
          <Toggle on={showWorkers} set={setShowWorkers} icon={Users} label="People" />
          <Toggle on={showFlagged} set={setShowFlagged} icon={AlertTriangle} label="Permit breaches" />
          <Toggle on={showLabels} set={setShowLabels} icon={MapPin} label="Labels" />
          <Toggle on={showInfra} set={setShowInfra} icon={Radio} label="RTLS estate" />
          <MapLegend showWorkers={showWorkers} showInfra={showInfra} />
        </div>
      )}

      <div className="relative">
        {mode === '2d' ? (
          <MapCanvas
            site={site}
            workers={workers}
            markers={markers}
            fitTo={fitTo}
            showWorkers={showWorkers}
            showInfra={showInfra}
            showMusterRadius={variant === 'muster'}
            selectedZoneId={selected?.type === 'zone' ? selected.id : null}
            height={frameHeight}
            paused={!visible}
            onZoneHover={setHoverZone}
            onSelect={handleSelect}
            onCursor={setCursor}
          />
        ) : !visible ? (
          // The same freeze the 2D map takes when it scrolls away, and for the
          // same reason: a WebGL context released is a context the next map in
          // the conversation gets to keep.
          <ScenePlaceholder height={frameHeight} />
        ) : (
          <Suspense
            fallback={<ScenePlaceholder height={frameHeight} loading />}
          >
            <SiteScene3D
              site={site}
              workers={workers}
              variant={variant}
              lastKnown={lastKnown}
              fitTo={fitTo}
              showWorkers={showWorkers}
              showFlagged={showFlagged}
              showLabels={showLabels}
              showInfra={showInfra}
              selectedZoneId={selected?.type === 'zone' ? selected.id : null}
              height={frameHeight}
              onZoneHover={setHoverZone}
              onSelect={handleSelect}
              onCursor={setCursor}
            />
          </Suspense>
        )}

        {/* The clicked-feature card. Pinned to the frame's top-left rather than
            tethered to the point: a tethered popup on a 3 km site spends half
            its life half off-screen, and the card's job is to be read, not to
            point. */}
        {selected && (
          <div className="absolute top-3 left-3 z-10">
            <MapFeatureCard feature={selected} onClose={() => setSelected(null)} />
          </div>
        )}

        {/* Cursor coordinate readout, carried from the console's map footer. */}
        <div className="absolute bottom-0 inset-x-0 h-7 flex items-center justify-end gap-3 sm:gap-4 pl-3 pr-14 bg-text/80 text-white/85 text-[9.5px] sm:text-[10px] font-mono pointer-events-none rounded-b-xl overflow-hidden whitespace-nowrap">
          {cursor ? (
            <>
              <span className="hidden md:inline">Cell: ({cursor.x}, {cursor.y})</span>
              <span>Lat: {cursor.lat.toFixed(5)}</span>
              <span>Lng: {cursor.lng.toFixed(5)}</span>
            </>
          ) : (
            <span className="opacity-60 truncate">Move the cursor over the map for a position readout</span>
          )}
        </div>
      </div>

      <div className="mt-3 min-h-[34px]">
        {zone ? (
          <p className="text-[11.5px] text-text-muted leading-snug">
            <span className="font-semibold text-text">{zone.name}</span> ·{' '}
            <span className="capitalize">{zone.hazard} hazard</span> · {zone.people.toLocaleString()} people ·{' '}
            {zone.permits} permits{zone.highRiskPermits > 0 ? `, ${zone.highRiskPermits} high-risk` : ''}
          </p>
        ) : (
          <p className="text-[11px] text-text-subtle leading-snug">
            <Layers className="inline w-3 h-3 mr-1 -mt-0.5" />
            Click a zone, a person or a device for its record.{' '}
            {mode === '3d'
              ? 'Drag to orbit, scroll to zoom, right-drag to pan. Heights are authored in the site fixture.'
              : 'Drag to pan, scroll to zoom, right-drag to rotate and tilt.'}
            {showWorkers
              ? mode === '3d'
                ? ' Zoom in past the headcount columns to resolve individual positions.'
                : ' Zoom past the density heat to resolve individual positions.'
              : ''}
          </p>
        )}
      </div>

      <ProvenanceLine
        className="mt-2"
        source="Permit-to-work system, gate access-control, location and tag data (vendor-agnostic)"
        freshness="under 1 minute ago"
      />
        </div>
      );
      }}
    </MaximizablePanel>
  );
}
