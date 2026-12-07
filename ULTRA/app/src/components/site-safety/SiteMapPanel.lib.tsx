/** Declarations split out of SiteMapPanel.tsx to keep it under 400 lines; behaviour unchanged. */
import type { Dispatch, SetStateAction } from 'react';
import type { LucideIcon } from 'lucide-react';
import type { getSiteGeo, getWorkerPositions } from '@/data/aramco/hse-gm';

/** The site plan (site.geo.json) and the worker positions (workers.geo.json), as their accessors return them. */
export type SiteGeo = Awaited<ReturnType<typeof getSiteGeo>>;
export type WorkersGeo = Awaited<ReturnType<typeof getWorkerPositions>>;
export type SiteFeature = SiteGeo['features'][number];

/** Picks the fixture's feature shapes that carry these properties and this geometry. */
type FeatureWith<P, C = unknown> = Extract<SiteFeature, { properties: P; geometry: { coordinates: C } }>;

/**
 * Site features by `kind`. Each kind has one fixed shape in the fixture
 * (scripts/generate-aramco-geo.mjs), so the properties a kind carries pick its
 * member out of the fixture's inferred union. Kinds that share a shape share a
 * member: what is read from each is common to all of them.
 */
export interface SiteKinds {
  perimeter: FeatureWith<{ name: string; heightM: number }, number[][][]>;
  zone: FeatureWith<{ zoneType: string }>;
  road: FeatureWith<{ name: string }, number[][]>;
  piperack: FeatureWith<{ heightM: number }, number[][]>;
  jetty: FeatureWith<{ heightM: number }, number[][]>;
  tank: FeatureWith<{ radiusM: number; heightM: number }>;
  structure: FeatureWith<{ radiusM: number; heightM: number }>;
  building: FeatureWith<{ heightM: number }, number[][][]>;
  berth: FeatureWith<{ heightM: number }, number[][][]>;
  flare: FeatureWith<{ heightM: number }, number[]>;
  gate: FeatureWith<{ name: string }, number[]>;
  muster: FeatureWith<{ capacity: number }>;
  musterRadius: FeatureWith<{ musterId: string }>;
  infra: FeatureWith<{ deviceType: string }>;
  flagged: FeatureWith<{ rank: number }>;
}
export type ZoneFeature = SiteKinds['zone'];

/** A muster group's last known position (muster.json → `unaccountedGroups`). */
export interface LastKnownGroup {
  count: number;
  priority: string;
  lastKnownPoint?: number[] | null;
}

export interface SiteMapPanelProps {
  /** Which overlay set to emphasise. */
  variant?: 'site' | 'flagged' | 'muster';
  lastKnown?: LastKnownGroup[];
  height?: string;
  title?: string;
  /** Hide the legend and toggles (inline chat use). */
  compact?: boolean;
  siteGetter?: typeof getSiteGeo;
  workerGetter?: typeof getWorkerPositions;
}

/** A layer toggle in the panel's toolbar. */
export interface LayerToggleProps {
  on: boolean;
  set: Dispatch<SetStateAction<boolean>>;
  icon: LucideIcon;
  label: string;
}

export const HAZARD_SWATCH = { high: 'bg-critical-500', medium: 'bg-warning-500', low: 'bg-text-subtle' };

/** Build a detached DOM node for a MapLibre Marker. */
export function el(html: string, className: string): HTMLDivElement {
  const node = document.createElement('div');
  node.className = className;
  node.innerHTML = html;
  return node;
}

export function zoneLabel(name: string, people: number): HTMLDivElement {
  return el(
    `<span class="block text-[10px] font-bold leading-none">${name}</span>
     <span class="block text-[9px] opacity-70 leading-none mt-0.5">${people.toLocaleString()} people</span>`,
    'pointer-events-none select-none text-center text-text bg-surface/85 backdrop-blur-[1px] rounded px-1.5 py-1 border border-border-subtle whitespace-nowrap',
  );
}

export function flaggedMarker(rank: number): HTMLDivElement {
  return el(
    `<span class="relative flex items-center justify-center w-6 h-6 rounded-full bg-critical-700 text-white text-[11px] font-extrabold border-2 border-white shadow">
       ${rank}
       <span class="absolute inset-0 rounded-full bg-critical-600 opacity-40 animate-ping"></span>
     </span>`,
    'pointer-events-none select-none',
  );
}

export function pinMarker(label: string, tone: string): HTMLDivElement {
  return el(
    `<span class="flex items-center gap-1 rounded-full ${tone} px-2 py-0.5 text-[9.5px] font-semibold border border-white/60 shadow-sm whitespace-nowrap">${label}</span>`,
    'pointer-events-none select-none',
  );
}
