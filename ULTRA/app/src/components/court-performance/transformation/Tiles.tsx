import { ArrowDownRight, ArrowUpRight } from 'lucide-react';
import { Spark } from '@/components/court-performance/kpi/kpiParts';
import { toneOfSeries } from '@/components/court-performance/kpi/viz/tone';
import { InfoTip, StatusBadge } from './transformationParts';
import { goToPanel } from './ui';
import type { Tile as TileData } from '@/data/sclac/transformation/selectors';

/**
 * The seven KPI tiles (spec §3, §4): value, target, status in words and
 * colour, and a 12-month sparkline. A tile is a button that drills to its
 * chart; the info button beside the number explains it.
 */

const STATUS_RULE = 'On track meets target; Watch is within 10% of it; Off track is worse.';

export interface TileProps {
  t: TileData;
}

function Tile({ t }: TileProps) {
  const m = t.meta;
  const Better = m.higherIsBetter ? ArrowUpRight : ArrowDownRight;
  const label = `${m.name}: ${t.display}${m.id === 'readiness' ? ' of 5' : ''}, target ${m.targetLabel}, ${t.status ?? 'no data in this view'}. ${t.basis}.${t.second ? ` ${t.second}.` : ''} Opens its chart.`;
  return (
    <div className="relative flex w-full min-w-0 flex-col rounded-xl border border-border bg-surface transition-colors hover:border-brand/40">
      <button
        type="button"
        onClick={() => goToPanel(m.panel)}
        aria-label={label}
        className="flex flex-1 flex-col rounded-xl p-3 text-left focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
      >
        <span className="pr-6 text-[11.5px] font-bold leading-tight text-text-muted">
          {m.n}. {m.short}
        </span>
        <span className="mt-1.5 text-[26px] font-bold leading-none tabular-nums text-text">{t.display}</span>
        <span className="mt-1 flex items-center gap-1 text-[11px] text-text-muted">
          <Better className="h-3 w-3" aria-hidden="true" />
          Target {m.targetLabel}
        </span>
        <span className="mt-2">
          <StatusBadge status={t.status} />
        </span>
        {t.second && <span className="mt-1.5 text-[11px] font-semibold leading-snug text-text">{t.second}</span>}
        <span className="mt-auto pt-2">
          <Spark values={t.spark} width={120} height={28} target={m.target} tone={toneOfSeries(t.spark, m.higherIsBetter)} />
        </span>
        <span className="mt-1 text-[10.5px] leading-snug text-text-muted">{t.basis}</span>
        {t.note && <span className="mt-0.5 text-[10.5px] italic leading-snug text-text-muted">{t.note}</span>}
      </button>
      <span className="absolute right-2 top-2">
        <InfoTip label={`About ${m.name}`} align="right">
          <strong className="block text-text">{m.name}</strong>
          <span className="mt-1 block">{m.definition}</span>
          <span className="mt-1 block">
            <strong>Calculation:</strong> {m.calculation}
          </span>
          <span className="mt-1 block">
            <strong>Target:</strong> {m.targetLabel} ({m.higherIsBetter ? 'higher is better' : 'lower is better'}). {STATUS_RULE}
          </span>
          <span className="mt-1 block">
            <strong>Source:</strong> {m.source}.
          </span>
          {m.id === 'readiness' && <span className="mt-1 block">The pulse is quarterly; the sparkline holds each quarter's score through its months.</span>}
        </InfoTip>
      </span>
    </div>
  );
}

export interface TilesProps {
  tiles: TileData[];
}

export default function Tiles({ tiles }: TilesProps) {
  return (
    <div role="list" aria-label="Seven KPIs" className="grid grid-cols-2 gap-2.5 @2xl:grid-cols-4 @6xl:grid-cols-7">
      {tiles.map((t) => (
        <div role="listitem" key={t.meta.id} className="flex min-w-0">
          <Tile t={t} />
        </div>
      ))}
    </div>
  );
}
