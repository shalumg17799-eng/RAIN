export type SummaryTileTone = 'bad' | 'warn' | 'good' | 'default';

const TILE_TONES: Record<SummaryTileTone, string> = { bad: 'text-critical', warn: 'text-warning', good: 'text-success', default: 'text-text' };

export interface SummaryTileProps {
  value: number;
  unit?: string;
  label: string;
  sub: string;
  tone?: SummaryTileTone;
  /** 0–100: draws a completion ring before the numeral. */
  ring?: number;
}

/** A summary tile: the numeral is the tile. */
export function SummaryTile({ value, unit, label, sub, tone = 'default', ring }: SummaryTileProps) {
  return (
    <div className="flex items-center gap-3 rounded-xl border border-border bg-surface px-3.5 py-3">
      {ring != null && <Ring pct={ring} />}
      <div className="min-w-0">
        <p className={`flex items-baseline gap-1.5 leading-none ${TILE_TONES[tone]}`}>
          <span className="text-[30px] font-bold tabular-nums tracking-tight">{value}</span>
          {unit && <span className="text-[14px] font-semibold text-text-muted">{unit}</span>}
        </p>
        <p className="mt-1.5 text-[12.5px] font-semibold leading-tight text-text">{label}</p>
        <p className="text-[11.5px] leading-snug text-text-muted">{sub}</p>
      </div>
    </div>
  );
}

function Ring({ pct }: { pct: number }) {
  const r = 16;
  const c = 2 * Math.PI * r;
  return (
    <svg viewBox="0 0 40 40" className="h-11 w-11 flex-shrink-0 -rotate-90" role="img" aria-label={`${pct}% completed`}>
      <circle cx="20" cy="20" r={r} fill="none" strokeWidth="5" className="stroke-surface-2" />
      <circle
        cx="20"
        cy="20"
        r={r}
        fill="none"
        strokeWidth="5"
        strokeLinecap="round"
        strokeDasharray={`${(pct / 100) * c} ${c}`}
        className="stroke-success"
      />
    </svg>
  );
}
