import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { BarChart3, Info } from 'lucide-react';
import { ICONS } from '@core/contract/icons';
import type { LyteKpi } from '@/data/lyte-fiber/_shared/kpis';
import { KPIS } from '@/data/lyte-fiber/_shared/kpis';

/**
 * A leader's KPI row (spec §7, §12): value, trend, target, and the system the
 * figure comes from, with an "Open in Power BI" affordance on every tile. The
 * affordance is deliberately inert in the demo; it says Corporate Intelligence
 * extends Lyte's Power BI investment rather than replacing it.
 */

function Tile({ kpi }: { kpi: LyteKpi }) {
  const [note, setNote] = useState(false);
  const Icon = ICONS[kpi.icon] ?? ICONS.gauge;
  return (
    <div className="flex min-w-0 flex-col rounded-xl border border-border-subtle bg-surface px-3 py-2.5 shadow-[0_1px_2px_rgba(0,0,0,0.03)]">
      <div className="flex items-start gap-2">
        <span className="mt-0.5 flex h-6 w-6 flex-shrink-0 items-center justify-center rounded-md bg-brand/10">
          <Icon className="h-3.5 w-3.5 text-brand" aria-hidden="true" />
        </span>
        <div className="min-w-0 flex-1">
          <p className="text-[11px] font-medium leading-tight text-text-subtle">{kpi.label}</p>
          <p className="mt-0.5 text-[16px] font-bold leading-tight text-text tabular-nums">{kpi.value}</p>
          <p className={`mt-0.5 text-[11px] font-semibold leading-snug ${kpi.good ? 'text-success-700' : 'text-warning-700'}`}>{kpi.trend}</p>
        </div>
      </div>
      <p className="mt-1.5 text-[11px] leading-snug text-text-muted">
        <span className="font-semibold text-text">Target</span> {kpi.target}
      </p>
      <p className="mt-0.5 text-[10.5px] leading-snug text-text-subtle" title={kpi.calc}>
        Source: {kpi.source}
      </p>
      <div className="mt-auto pt-1.5">
        <button
          type="button"
          onClick={() => setNote((v) => !v)}
          aria-expanded={note}
          className="inline-flex items-center gap-1 rounded-md px-1 py-0.5 text-[11px] font-semibold text-brand hover:bg-brand/[0.06]"
        >
          <BarChart3 className="h-3 w-3" aria-hidden="true" />
          Open in Power BI
        </button>
        {note && (
          <p role="status" className="mt-1 flex items-start gap-1 text-[10.5px] leading-snug text-text-muted">
            <Info className="mt-px h-3 w-3 flex-shrink-0" aria-hidden="true" />
            Opens this KPI in Lyte&apos;s Power BI workspace once connected. Not live in this demo.
          </p>
        )}
      </div>
    </div>
  );
}

export function KpiGrid({ kpis }: { kpis: LyteKpi[] }) {
  return (
    <div className="grid grid-cols-1 gap-2 min-[480px]:grid-cols-2 xl:grid-cols-4">
      {kpis.map((k) => (
        <Tile key={k.id} kpi={k} />
      ))}
    </div>
  );
}

/** The `statsComponent` form: shown on the briefing, hidden once the thread moves on. */
function KpiRow({ kpis, visible = true }: { kpis: LyteKpi[]; visible?: boolean }) {
  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          initial={false}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0, height: 0, marginBottom: 0, overflow: 'hidden' }}
          transition={{ duration: 0.25 }}
          className="mb-3"
        >
          <KpiGrid kpis={kpis} />
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export function CoraKpiRow({ visible = true }: { visible?: boolean }) {
  return <KpiRow kpis={KPIS.cx} visible={visible} />;
}

export function RowanKpiRow({ visible = true }: { visible?: boolean }) {
  return <KpiRow kpis={KPIS.revenue} visible={visible} />;
}

export function ParkerKpiRow({ visible = true }: { visible?: boolean }) {
  return <KpiRow kpis={KPIS.planning} visible={visible} />;
}
