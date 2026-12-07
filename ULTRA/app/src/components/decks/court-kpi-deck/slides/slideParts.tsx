import type { ReactNode, SVGProps } from 'react';
import { useDeck } from '@/components/decks/court-kpi-deck/deckContext';
import type { Figure, Finding } from '@/data/sclac/kpi/briefing';
import type { Trend } from '@/data/sclac/kpi/trend';

/**
 * The building blocks of the SCLAC briefing slides, in the approved SET deck's
 * grammar: a headline, an italic sub-headline, the body, and a footer naming
 * the deck and the page. Sizes are for the fixed 1280x720 stage.
 */

const BAND_CLS: Record<string, string> = { red: 'bd-red', yellow: 'bd-amber', green: 'bd-green' };
const TONE_CLS: Record<Trend['tone'], string> = { improving: 'tn-good', worsening: 'tn-bad', steady: 'tn-flat', neutral: 'tn-flat' };
const ARROW: Record<Trend['dir'], string> = { up: '↗', down: '↘', flat: '→' };

/** A content slide: white, headline and italic sub-headline, footer with the page. */
/** Every slide takes whether it is the one on screen. */
export interface SlideProps {
  active: boolean;
}

export interface SlideFrameProps {
  active: boolean;
  /** The page number in the footer. */
  n: number;
  headline: string;
  sub?: ReactNode;
  dark?: boolean;
  children: ReactNode;
  className?: string;
}

export function SlideFrame({ active, n, headline, sub, dark = false, children, className = '' }: SlideFrameProps) {
  const { briefing } = useDeck();
  return (
    <section className={`slide ${dark ? 'dark' : 'light'} ${active ? 'active' : ''} ${className}`} aria-hidden={!active} aria-label={headline}>
      {headline ? (
        <header className="shd">
          <h2>{headline}</h2>
          {sub ? <p className="sub">{sub}</p> : null}
        </header>
      ) : null}
      <div className="sbody">{children}</div>
      <footer className="sfoot">
        <span>{briefing.meta.footer}</span>
        <span>{n}</span>
      </footer>
    </section>
  );
}

/** A band in its word and colour (never colour alone). */
export interface BandWordProps {
  band: Figure['band'];
  word: string;
  className?: string;
}

export function BandWord({ band, word, className = '' }: BandWordProps) {
  // A null band (monitoring) reads as the key 'null', which has no class.
  return <span className={`bandw ${BAND_CLS[String(band)] ?? 'bd-none'} ${className}`}>{word}</span>;
}

/** A trend in its arrow, change and word, coloured by what it means for the Court. */
export interface TrendMarkProps {
  trend?: Trend | null;
  showVs?: boolean;
  className?: string;
}

export function TrendMark({ trend, showVs = false, className = '' }: TrendMarkProps) {
  if (!trend) return null;
  return (
    <span className={`trendm ${TONE_CLS[trend.tone]} ${className}`}>
      <span aria-hidden="true">{ARROW[trend.dir]}</span> {trend.delta ? `${trend.delta} · ` : ''}
      {trend.word}
      {showVs && trend.vs ? <span className="vs"> {trend.vs}</span> : null}
    </span>
  );
}

/** A line chart drawn for the stage: points, an optional target line, end value labelled. */
export interface LineChartProps {
  points: Array<{ label: string; value: number }>;
  target?: number | null;
  targetLabel?: string;
  unit?: string;
  width?: number;
  height?: number;
  tone?: 'good' | 'bad' | 'neutral';
}

export function LineChart({ points, target = null, targetLabel = '', unit = '', width = 560, height = 300, tone = 'bad' }: LineChartProps) {
  const pad = { l: 40, r: 56, t: 24, b: 30 };
  const vals = points.map((p) => p.value);
  const all = target != null ? [...vals, target] : vals;
  const min = Math.min(...all);
  const max = Math.max(...all);
  const span = max - min || 1;
  const lo = min - span * 0.15;
  const hi = max + span * 0.15;
  const x = (i: number) => pad.l + (i * (width - pad.l - pad.r)) / Math.max(1, points.length - 1);
  const y = (v: number) => pad.t + (1 - (v - lo) / (hi - lo)) * (height - pad.t - pad.b);
  const d = points.map((p, i) => `${i ? 'L' : 'M'}${x(i).toFixed(1)},${y(p.value).toFixed(1)}`).join(' ');
  const area = `${d} L${x(points.length - 1).toFixed(1)},${height - pad.b} L${x(0).toFixed(1)},${height - pad.b} Z`;
  const ticks = points.length > 6 ? [0, Math.floor((points.length - 1) / 2), points.length - 1] : points.map((_, i) => i);
  const fmt = (v: number) => `${Number.isInteger(v) ? v : v.toFixed(1)}${unit === '%' ? '%' : ''}`;
  const last = points[points.length - 1];
  const color = tone === 'good' ? 'var(--green)' : tone === 'bad' ? 'var(--red)' : 'var(--teal)';
  return (
    <svg viewBox={`0 0 ${width} ${height}`} width={width} height={height} role="img" aria-label={`${points[0].label} ${fmt(points[0].value)} to ${last.label} ${fmt(last.value)}${unit && unit !== '%' ? ` ${unit}` : ''}`}>
      {[0.25, 0.5, 0.75].map((f) => (
        <line key={f} x1={pad.l} x2={width - pad.r} y1={pad.t + f * (height - pad.t - pad.b)} y2={pad.t + f * (height - pad.t - pad.b)} stroke="var(--color-border)" strokeWidth="1" />
      ))}
      {target != null && (
        <g>
          <line x1={pad.l} x2={width - pad.r} y1={y(target)} y2={y(target)} stroke="var(--color-text-muted)" strokeDasharray="5 4" strokeWidth="1.3" />
          <text x={pad.l + 4} y={y(target) - 6} fontSize="12" fill="var(--color-text-muted)">
            {targetLabel}
          </text>
        </g>
      )}
      <path d={area} fill={color} opacity="0.08" />
      <path d={d} fill="none" stroke={color} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx={x(points.length - 1)} cy={y(last.value)} r="5" fill={color} />
      <text x={x(points.length - 1) + 9} y={y(last.value) + 4} fontSize="15" fontWeight="700" fill="#231F20">
        {fmt(last.value)}
      </text>
      {ticks.map((i) => (
        <text key={i} x={x(i)} y={height - 8} textAnchor={i === 0 ? 'start' : i === points.length - 1 ? 'end' : 'middle'} fontSize="12" fill="var(--color-text-muted)">
          {points[i].label}
        </text>
      ))}
    </svg>
  );
}

/** Small icons for the evidence cards, drawn inline (no image files). */
export interface IconProps {
  name: Finding['icon'] | 'data';
}

export function Icon({ name }: IconProps) {
  const common: SVGProps<SVGSVGElement> = { width: 22, height: 22, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 1.9, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': true };
  switch (name) {
    case 'gavel':
      return (
        <svg {...common}>
          <path d="M14 13l-7.5 7.5a2.1 2.1 0 01-3-3L11 10" />
          <path d="M16 16l6-6M8 8l6-6M9 7l8 8M21 11l-8-8" />
        </svg>
      );
    case 'graduation':
      return (
        <svg {...common}>
          <path d="M22 10L12 5 2 10l10 5 10-5z" />
          <path d="M6 12v5c3 2 9 2 12 0v-5" />
        </svg>
      );
    case 'clock':
      return (
        <svg {...common}>
          <circle cx="12" cy="12" r="9" />
          <path d="M12 7v5l3 2" />
        </svg>
      );
    case 'people':
      return (
        <svg {...common}>
          <circle cx="9" cy="8" r="3.5" />
          <path d="M2.5 20a6.5 6.5 0 0113 0M16 4.5a3.5 3.5 0 010 7M21.5 20a6.5 6.5 0 00-4-6" />
        </svg>
      );
    case 'heart':
      return (
        <svg {...common}>
          <path d="M20.8 4.6a5.5 5.5 0 00-7.8 0L12 5.7l-1-1.1a5.5 5.5 0 00-7.8 7.8L12 21l8.8-8.6a5.5 5.5 0 000-7.8z" />
        </svg>
      );
    case 'data':
      return (
        <svg {...common}>
          <ellipse cx="12" cy="5" rx="8" ry="3" />
          <path d="M4 5v14c0 1.7 3.6 3 8 3s8-1.3 8-3V5M4 12c0 1.7 3.6 3 8 3s8-1.3 8-3" />
        </svg>
      );
    default:
      return (
        <svg {...common}>
          <path d="M3 3v18h18" />
          <path d="M7 15l4-4 3 3 6-7" />
        </svg>
      );
  }
}
