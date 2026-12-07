/**
 * Map geometry for Lyte Corporate Intelligence (spec §13): simplified,
 * illustrative polygons near the real Lyte markets. Nothing here is a real
 * cabinet site, block-group boundary or competitor footprint, and every map
 * says so. The overbuild map is schematic, with no geography at all, because
 * the spec keeps the market and the competitor unnamed.
 *
 * Coordinates are [longitude, latitude].
 */
import { KGV07, OVERBUILD } from './constants';
import { CANDIDATES, KINGSVILLE_CABINETS } from './datasets';

export type LngLat = [number, number];
export type Ring = LngLat[];

const box = ([lon, lat]: LngLat, dLon: number, dLat: number): Ring => [
  [lon - dLon, lat - dLat],
  [lon + dLon, lat - dLat],
  [lon + dLon, lat + dLat],
  [lon - dLon, lat + dLat],
  [lon - dLon, lat - dLat],
];

/** A 3 × 3 grid of cells around a centre, row by row from the north-west. */
function grid(center: LngLat, cellLon: number, cellLat: number): Ring[] {
  const out: Ring[] = [];
  for (let r = 0; r < 3; r += 1)
    for (let c = 0; c < 3; c += 1) out.push(box([center[0] + (c - 1) * cellLon * 2, center[1] - (r - 1) * cellLat * 2], cellLon * 0.96, cellLat * 0.96));
  return out;
}

// ─── Texas (simplified outline, for the candidate map) ──────────────────────

export const TEXAS: Ring = [
  [-106.63, 31.98], [-103.06, 32.0], [-103.04, 36.5], [-100.0, 36.5], [-100.0, 34.56], [-99.0, 34.2],
  [-97.95, 33.88], [-96.8, 33.75], [-95.6, 33.92], [-94.48, 33.64], [-94.04, 33.55], [-94.04, 31.99],
  [-93.6, 31.2], [-93.7, 30.3], [-93.84, 29.69], [-94.7, 29.33], [-95.2, 28.95], [-96.3, 28.4],
  [-97.2, 27.6], [-97.4, 26.6], [-97.15, 25.95], [-97.5, 25.88], [-98.3, 26.1], [-99.1, 26.45],
  [-99.5, 27.5], [-100.3, 28.3], [-100.7, 29.1], [-101.4, 29.77], [-102.4, 29.88], [-102.9, 29.3],
  [-103.3, 29.0], [-104.5, 29.6], [-104.9, 30.6], [-106.0, 31.4], [-106.63, 31.98],
];

export const HUBS: Record<'Marshall' | 'Beeville' | 'Uvalde' | 'Baytown', LngLat> = {
  Marshall: [-94.367, 32.545],
  Beeville: [-97.748, 28.401],
  Uvalde: [-99.786, 29.21],
  Baytown: [-94.977, 29.735],
};

/** Candidate centroids, placed at their stated distance from their hub. */
export const CANDIDATE_POINTS: Record<string, LngLat> = {
  'E-07': [-94.72, 32.93],
  'E-02': [-94.12, 32.78],
  'E-04': [-94.9, 32.05],
  'E-09': [-95.2, 33.1],
  'C-05': [-97.37, 28.64],
  'C-01': [-98.15, 28.15],
  'C-08': [-97.3, 28.0],
  'C-03': [-97.7, 28.77],
  'S-04': [-99.3, 29.62],
  'S-02': [-100.45, 28.62],
  'S-06': [-98.75, 28.7],
  'G-03': [-94.95, 30.0],
  'G-01': [-95.3, 29.98],
  'G-05': [-94.66, 30.06],
};

/** Great-circle miles between two points (for the hub-distance check in the tests). */
export function miles(a: LngLat, b: LngLat): number {
  const toRad = (d: number) => (d * Math.PI) / 180;
  const dLat = toRad(b[1] - a[1]);
  const dLon = toRad(b[0] - a[0]);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(toRad(a[1])) * Math.cos(toRad(b[1])) * Math.sin(dLon / 2) ** 2;
  return 3958.8 * 2 * Math.asin(Math.sqrt(h));
}

const HALF_LON = 0.14;
const HALF_LAT = 0.12;

export const CANDIDATE_SHAPES = CANDIDATES.map((c) => ({ id: c.id, ring: box(CANDIDATE_POINTS[c.id], HALF_LON, HALF_LAT) }));

/** The BEAD-committed share of C-03 (1,900 of 4,600 locations), drawn as its western slice. */
export const C03_COMMITTED: Ring = (() => {
  const [lon, lat] = CANDIDATE_POINTS['C-03'];
  const west = lon - HALF_LON;
  const cut = west + 2 * HALF_LON * (1900 / 4600);
  return [[west, lat - HALF_LAT], [cut, lat - HALF_LAT], [cut, lat + HALF_LAT], [west, lat + HALF_LAT], [west, lat - HALF_LAT]];
})();

// ─── Kingsville cabinets (Step 3) ───────────────────────────────────────────

const KINGSVILLE: LngLat = [-97.856, 27.516];
const KINGSVILLE_CELLS = grid(KINGSVILLE, 0.017, 0.008);

export const CABINET_AREAS = KINGSVILLE_CABINETS.map((c, i) => ({ ...c, ring: KINGSVILLE_CELLS[i], flagged: c.id === KGV07.cabinet }));

// ─── Uvalde block groups (Step 7) ───────────────────────────────────────────

const UVALDE: LngLat = [-99.786, 29.21];
const UVALDE_CELLS = grid(UVALDE, 0.019, 0.009);

/** 50 disconnects; 13 name 5G home internet (26%), 11 of them in the three flagged block groups. */
export const BLOCK_GROUPS = [
  { id: 'BG-1', disconnects: 6, fwa: 0, medianIncome: 61000 },
  { id: 'BG-2', disconnects: 5, fwa: 1, medianIncome: 58000 },
  { id: 'BG-3', disconnects: 7, fwa: 0, medianIncome: 72000 },
  { id: 'BG-4', disconnects: 6, fwa: 1, medianIncome: 54000 },
  { id: 'BG-5', disconnects: 5, fwa: 0, medianIncome: 49000 },
  { id: 'BG-6', disconnects: 4, fwa: 0, medianIncome: 66000 },
  { id: 'BG-7', disconnects: 6, fwa: 4, medianIncome: 36000 },
  { id: 'BG-8', disconnects: 6, fwa: 4, medianIncome: 33000 },
  { id: 'BG-9', disconnects: 5, fwa: 3, medianIncome: 38000 },
].map((b, i) => ({ ...b, ring: UVALDE_CELLS[i], flagged: b.medianIncome < 40000 }));

// ─── Beeville offer capture (Step 6) ────────────────────────────────────────

const BEEVILLE: LngLat = [-97.748, 28.401];
const BEEVILLE_CELLS = grid(BEEVILLE, 0.02, 0.01);

/** Lyte-passed addresses per area where field sales captured cable's mailer. */
export const OFFER_CAPTURE = [96, 141, 58, 122, 168, 77, 41, 104, 63].map((captured, i) => ({ id: `BEE-${i + 1}`, captured, ring: BEEVILLE_CELLS[i] }));

// ─── Overbuild (Step 7), schematic ──────────────────────────────────────────

/**
 * A local frame with no real geography: the spec names neither the market nor
 * the provider. Lyte's planned passings on the left, the filed build on the
 * right, about 2,100 passings where they overlap.
 */
export const OVERBUILD_SCHEMATIC = {
  plannedPassings: 5600,
  overlap: OVERBUILD.passings,
  lyte: [[-0.3, -0.2], [0.1, -0.2], [0.1, 0.2], [-0.3, 0.2], [-0.3, -0.2]] as Ring,
  // The overlap is 37.5% of the planned area: 2,100 of 5,600 passings.
  filed: [[-0.0667, -0.16], [0.3, -0.16], [0.3, 0.2], [-0.0667, 0.2], [-0.0667, -0.16]] as Ring,
  overlapRing: [[-0.0667, -0.16], [0.1, -0.16], [0.1, 0.2], [-0.0667, 0.2], [-0.0667, -0.16]] as Ring,
};
