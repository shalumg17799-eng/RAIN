import { useId } from 'react';
import type { ReactNode } from 'react';
import type { LngLat, Ring } from '@/data/lyte-fiber/_shared/geo';
import { Swatch } from '@/components/network-intelligence/shared/kit';
import type { MapConfig } from './layers';
import { MAP_HEIGHT, SVG_SIDE, TONE_VAR, centroid } from './mapShared';
import type { MapSize } from './mapShared';

/**
 * The map's frame (title, legend, caption) and a static SVG drawing of the
 * same layer. Both render with the card, with no MapLibre in the bundle, so a
 * map is never an empty grey box: the drawing shows at once and the live map
 * fades in over it when it has painted. Where WebGL is unavailable (and in
 * tests) the drawing is the map.
 */

export function SvgDrawing({ cfg }: { cfg: MapConfig }) {
  // One clip path per drawing: a shared id would clip every map on the page
  // to the first one's box.
  const clipId = `lyte-map-clip-${useId().replace(/:/g, '')}`;
  const [[x0, y0], [x1, y1]] = cfg.bounds;
  const W = 560;
  const H = Math.round((W * (y1 - y0)) / ((x1 - x0) * Math.cos((((y0 + y1) / 2) * Math.PI) / 180)));
  const px = ([lon, lat]: LngLat) => [((lon - x0) / (x1 - x0)) * W, H - ((lat - y0) / (y1 - y0)) * H];
  const path = (ring: Ring) => ring.map((p, i) => `${i ? 'L' : 'M'}${px(p).map((n) => n.toFixed(1)).join(',')}`).join(' ') + 'Z';
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="h-full w-full" aria-hidden="true" preserveAspectRatio="xMidYMid meet">
      <defs>
        <clipPath id={clipId}>
          <rect width={W} height={H} />
        </clipPath>
      </defs>
      <g clipPath={`url(#${clipId})`}>
        {cfg.base && <path d={path(cfg.base)} fill="var(--color-surface)" stroke="var(--color-border)" strokeWidth="1.2" />}
        {cfg.polygons.map((p) => (
          <path key={p.id} d={path(p.ring)} fill={TONE_VAR[p.tone]} fillOpacity={p.weight} stroke={TONE_VAR[p.tone]} strokeWidth="1.2" strokeDasharray={p.dashed ? '4 3' : undefined} />
        ))}
        {cfg.lines.map((l) => {
          const [ax, ay] = px(l.from);
          const [bx, by] = px(l.to);
          return <line key={l.id} x1={ax} y1={ay} x2={bx} y2={by} stroke="var(--color-text-subtle)" strokeWidth="1" strokeDasharray="3 3" />;
        })}
        {cfg.points.map((p) => {
          const [x, y] = px(p.at);
          const t = SVG_SIDE[p.side ?? 'right'];
          return (
            <g key={p.id}>
              <circle cx={x} cy={y} r="5" fill="var(--color-brand)" stroke="var(--color-surface)" strokeWidth="1.5" />
              <text x={x + t.dx} y={y + t.dy} textAnchor={t.anchor} fontSize="11" fontWeight="700" fill="var(--color-text)">{p.label}</text>
            </g>
          );
        })}
        {cfg.polygons.filter((p) => p.label).map((p) => {
          const [x, y] = px(p.labelAt ?? centroid(p.ring));
          const t = p.side ? SVG_SIDE[p.side] : { anchor: 'middle' as const, dx: 0, dy: 4 };
          return (
            <text key={`${p.id}-l`} x={x + t.dx} y={y + t.dy} textAnchor={t.anchor} fontSize="10.5" fontWeight="600" fill="var(--color-text)">
              {p.label}
            </text>
          );
        })}
      </g>
    </svg>
  );
}

/** The figure around a map: title, the drawing area (`children`), legend and caption. */
export function MapFrame({ cfg, size, children }: { cfg: MapConfig; size: MapSize; children: ReactNode }) {
  return (
    <figure className="overflow-hidden rounded-xl border border-border-subtle">
      <figcaption className="border-b border-border-subtle bg-surface px-3 py-1.5 text-[12px] font-semibold text-text">{cfg.title}</figcaption>
      <div className={`relative bg-surface-2 ${MAP_HEIGHT[size]}`} role="img" aria-label={cfg.summary}>
        {children}
      </div>
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 border-t border-border-subtle bg-surface px-3 py-1.5">
        {cfg.legend.map((l) => (
          <span key={l.label} className="inline-flex items-center gap-1.5 text-[11px] text-text-muted">
            <Swatch color={TONE_VAR[l.tone]} dashed={l.dashed} opacity={0.6} />
            {l.label}
          </span>
        ))}
        <span className="ml-auto text-[10.5px] italic text-text-subtle">{cfg.caption}</span>
      </div>
    </figure>
  );
}
