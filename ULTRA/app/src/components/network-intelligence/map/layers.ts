/**
 * The five layer configurations of the one Lyte map (spec §12–13: one shared
 * map component instead of four). Each turns the illustrative geometry in
 * `data/lyte-fiber/_shared/geo.ts` into polygons, lines and points with a tone
 * and a label, which both the MapLibre canvas and its SVG fallback draw.
 */
import type { LngLat, Ring } from '@/data/lyte-fiber/_shared/geo';
import {
  BLOCK_GROUPS,
  C03_COMMITTED,
  CABINET_AREAS,
  CANDIDATE_POINTS,
  CANDIDATE_SHAPES,
  HUBS,
  OFFER_CAPTURE,
  OVERBUILD_SCHEMATIC,
  TEXAS,
} from '@/data/lyte-fiber/_shared/geo';
import { CANDIDATES } from '@/data/lyte-fiber/_shared/datasets';
import { FWA, KGV07, MODEL, num } from '@/data/lyte-fiber/_shared/constants';

export type MapLayer = 'cabinets' | 'offerCapture' | 'blockGroups' | 'overbuild' | 'candidates';

/** Token names the renderer resolves to colours; never a hex in this file. */
export type MapTone = 'critical' | 'warning' | 'info' | 'brand' | 'muted' | 'land' | 'good';

export interface MapPolygon {
  id: string;
  ring: Ring;
  tone: MapTone;
  /** 0–1: how strongly to fill. */
  weight: number;
  label?: string;
  /** Where the label sits; defaults to the ring's centre. */
  labelAt?: LngLat;
  /** Which side of that point the label sits on; defaults to centred on it. */
  side?: LabelSide;
  dashed?: boolean;
}

export type LabelSide = 'left' | 'right' | 'above' | 'below';

export interface MapLine {
  id: string;
  from: LngLat;
  to: LngLat;
}

export interface MapPoint {
  id: string;
  at: LngLat;
  label: string;
  side?: LabelSide;
}

export interface MapConfig {
  title: string;
  caption: string;
  bounds: [LngLat, LngLat];
  base?: Ring;
  polygons: MapPolygon[];
  lines: MapLine[];
  points: MapPoint[];
  legend: Array<{ tone: MapTone; label: string; dashed?: boolean }>;
  /** Plain-language summary for screen readers. */
  summary: string;
}

function boundsOf(rings: Ring[], pad = 0.15): [LngLat, LngLat] {
  const all = rings.flat();
  const lons = all.map((p) => p[0]);
  const lats = all.map((p) => p[1]);
  const [x0, x1, y0, y1] = [Math.min(...lons), Math.max(...lons), Math.min(...lats), Math.max(...lats)];
  const dx = (x1 - x0) * pad;
  const dy = (y1 - y0) * pad;
  return [[x0 - dx, y0 - dy], [x1 + dx, y1 + dy]];
}

function cabinets(): MapConfig {
  const max = Math.max(...CABINET_AREAS.map((c) => c.ratePct));
  return {
    title: `Kingsville, 60-day disconnect rate by cabinet serving area`,
    caption: 'Simplified illustrative areas.',
    bounds: boundsOf(CABINET_AREAS.map((c) => c.ring)),
    polygons: CABINET_AREAS.map((c) => ({
      id: c.id,
      ring: c.ring,
      tone: c.flagged ? 'critical' : 'info',
      weight: c.flagged ? 0.75 : 0.15 + 0.35 * (c.ratePct / max),
      label: `${c.id} · ${c.ratePct}%`,
    })),
    lines: [],
    points: [],
    legend: [
      { tone: 'critical', label: `${KGV07.cabinet}: ${KGV07.ratePct}%, ${KGV07.multiple} times baseline` },
      { tone: 'info', label: `Other cabinets: within the ${KGV07.baselinePct}% baseline range` },
    ],
    summary: `Nine Kingsville cabinet serving areas. ${KGV07.cabinet} is shaded red at a ${KGV07.ratePct}% 60-day disconnect rate; the other eight sit between 1.1% and 1.8%.`,
  };
}

function offerCapture(): MapConfig {
  const max = Math.max(...OFFER_CAPTURE.map((a) => a.captured));
  const total = OFFER_CAPTURE.reduce((s, a) => s + a.captured, 0);
  return {
    title: "Beeville, Lyte-passed addresses where cable's mailer was captured",
    caption: 'Simplified illustrative areas.',
    bounds: boundsOf(OFFER_CAPTURE.map((a) => a.ring)),
    polygons: OFFER_CAPTURE.map((a) => ({ id: a.id, ring: a.ring, tone: 'warning', weight: 0.15 + 0.6 * (a.captured / max), label: num(a.captured) })),
    lines: [],
    points: [],
    legend: [{ tone: 'warning', label: `Darker: more mailers captured (${num(total)} in all)` }],
    summary: `Nine Beeville areas shaded by how many Lyte-passed addresses received cable's retention mailer, ${num(total)} in all.`,
  };
}

function blockGroups(): MapConfig {
  return {
    title: 'Uvalde, fixed wireless losses by block group, with median income',
    caption: 'Simplified illustrative block groups.',
    bounds: boundsOf(BLOCK_GROUPS.map((b) => b.ring)),
    polygons: BLOCK_GROUPS.map((b) => ({
      id: b.id,
      ring: b.ring,
      tone: b.flagged ? 'critical' : 'info',
      weight: b.flagged ? 0.35 + 0.1 * b.fwa : 0.12 + 0.1 * b.fwa,
      label: `${b.fwa} of ${b.disconnects} · $${Math.round(b.medianIncome / 1000)}K`,
      dashed: b.flagged,
    })),
    lines: [],
    points: [],
    legend: [
      { tone: 'critical', label: `Income under $${num(FWA.incomeBelow)}` },
      { tone: 'info', label: 'Label: fixed wireless losses of all losses · median income' },
    ],
    summary: `Nine Uvalde block groups. The three with median income under $${num(FWA.incomeBelow)} hold 11 of Uvalde's 13 disconnects to 5G fixed wireless.`,
  };
}

function overbuild(): MapConfig {
  const s = OVERBUILD_SCHEMATIC;
  return {
    title: 'Planned Lyte passings against the filed build',
    caption: 'Schematic; market and provider withheld.',
    bounds: boundsOf([s.lyte, s.filed], 0.12),
    polygons: [
      { id: 'lyte', ring: s.lyte, tone: 'brand', weight: 0.18, label: `Lyte planned · ${num(s.plannedPassings)} passings`, labelAt: [-0.185, 0] },
      { id: 'filed', ring: s.filed, tone: 'muted', weight: 0.15, label: 'Filed build · area', dashed: true, labelAt: [0.2, 0.02] },
      { id: 'overlap', ring: s.overlapRing, tone: 'critical', weight: 0.45, label: `Overlap · about ${num(s.overlap)}`, labelAt: [0.017, 0.02] },
    ],
    lines: [],
    points: [],
    legend: [
      { tone: 'brand', label: 'Lyte planned passings' },
      { tone: 'muted', label: 'Filed build area (permits, grant award)', dashed: true },
      { tone: 'critical', label: `Overlap, about ${num(s.overlap)} passings` },
    ],
    summary: `A schematic of one under-construction market: a filed build overlaps about ${num(s.overlap)} of Lyte's ${num(s.plannedPassings)} planned passings.`,
  };
}

/** Label sides chosen so neighbouring candidates and hubs never cover each other. */
const CANDIDATE_LABEL_SIDE: Record<string, LabelSide> = { 'E-07': 'left', 'E-02': 'right', 'S-04': 'right', 'C-03': 'left' };
const HUB_LABEL_SIDE: Record<string, LabelSide> = { Marshall: 'below', Uvalde: 'below', Beeville: 'right', Baytown: 'right' };

function candidates(): MapConfig {
  const byId = new Map(CANDIDATES.map((c) => [c.id, c]));
  const polygons: MapPolygon[] = CANDIDATE_SHAPES.map(({ id, ring }) => {
    const c = byId.get(id)!;
    const clears = !c.removed && c.irr >= MODEL.hurdlePct;
    return {
      id,
      ring,
      tone: c.removed ? 'warning' : clears ? 'brand' : 'muted',
      weight: c.removed ? 0.12 : clears ? 0.7 : 0.3,
      // Only the three that clear the hurdle and the removed C-03 carry a label;
      // the rest are in the ranked table, and labelling all fourteen overlaps.
      label: clears ? `${id} · ${c.irr}% IRR` : c.removed ? `${id} · removed` : undefined,
      side: CANDIDATE_LABEL_SIDE[id],
      dashed: Boolean(c.removed),
    };
  });
  polygons.push({ id: 'C-03-bead', ring: C03_COMMITTED, tone: 'warning', weight: 0.55 });
  return {
    title: 'Candidate markets, hub adjacency and BEAD commitments',
    caption: 'Simplified outline; illustrative areas.',
    bounds: [[-101.0, 27.6], [-93.6, 33.5]],
    base: TEXAS,
    polygons,
    lines: CANDIDATES.filter((c) => !c.removed).map((c) => ({ id: `${c.id}-hub`, from: CANDIDATE_POINTS[c.id], to: HUBS[c.hub] })),
    points: Object.entries(HUBS).map(([name, at]) => ({ id: name, at, label: `${name} hub`, side: HUB_LABEL_SIDE[name] ?? 'right' })),
    legend: [
      { tone: 'brand', label: `Clears the ${MODEL.hurdlePct}% IRR hurdle (${MODEL.clearing})` },
      { tone: 'muted', label: 'Below the hurdle' },
      { tone: 'warning', label: 'C-03, BEAD-committed share (removed)', dashed: true },
    ],
    summary: `Fourteen candidate markets across Texas, linked to the Marshall, Beeville, Uvalde and Baytown hubs. Three clear the ${MODEL.hurdlePct}% hurdle, led by E-07 near Marshall; C-03 near Beeville is removed for BEAD commitments.`,
  };
}

export function mapConfig(layer: MapLayer): MapConfig {
  switch (layer) {
    case 'cabinets':
      return cabinets();
    case 'offerCapture':
      return offerCapture();
    case 'blockGroups':
      return blockGroups();
    case 'overbuild':
      return overbuild();
    case 'candidates':
      return candidates();
    default:
      return cabinets();
  }
}
