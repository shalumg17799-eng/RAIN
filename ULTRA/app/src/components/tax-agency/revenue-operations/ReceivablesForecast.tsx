import { useId, useState } from 'react';
import { Area, CartesianGrid, ComposedChart, Line, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { Canvas } from '@/components/tax-agency/campaign-stages/stageBits';
import { Pill } from '@/components/tax-agency/shared/taxAgencyUi';
import { GroupLabel, PublicSource, SystemChip } from '@/components/tax-agency/warehouse/warehouseBits';
import { CONTACT_BASELINE_PCT, DRIVERS, FORECAST, RECEIVABLES_NOW, juneAtContactRate } from '@/data/md-comptroller/revops/data';
import { RECEIVABLES } from '@/data/md-comptroller/_shared/warehouse';

const data = FORECAST.map((p) => ({ ...p, band: [p.low, p.high] }));

/** The what-if: share of new delinquent accounts reached within 30 days. */
interface WhatIfProps {
  initialPct: number;
}

function WhatIf({ initialPct }: WhatIfProps) {
  const [pct, setPct] = useState(initialPct);
  const id = useId();
  const june = juneAtContactRate(pct);
  const delta = june - RECEIVABLES.forecastJune;
  return (
    <div className="rounded-xl border border-border-subtle bg-surface-2/40 px-3 py-3">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <label htmlFor={id} className="text-[13px] font-semibold text-text">
          What if: new delinquent accounts reached within 30 days
        </label>
        <Pill tone="neutral">Illustrative model</Pill>
      </div>
      <div className="mt-2 flex flex-wrap items-center gap-3">
        <input
          id={id}
          type="range"
          min={30}
          max={80}
          step={5}
          value={pct}
          onChange={(e) => setPct(Number(e.target.value))}
          className="min-w-[160px] flex-1 accent-brand"
          aria-valuetext={`${pct}% reached within 30 days`}
        />
        <span className="w-12 text-right text-[14px] font-bold text-text">{pct}%</span>
      </div>
      <p className="mt-1.5 text-[13px] text-text-muted" aria-live="polite">
        June 30 receivables: <span className="font-bold text-text">about ${june} million</span>
        {delta !== 0 && (
          <span className={delta < 0 ? 'text-success' : 'text-warning'}>
            {' '}
            ({delta < 0 ? '−' : '+'}${Math.abs(delta)} million against the trend)
          </span>
        )}
        . Today {CONTACT_BASELINE_PCT}% are reached in 30 days; those accounts resolve about {RECEIVABLES.earlyContactLift} times as often.
      </p>
    </div>
  );
}

/**
 * R4 "What happens next?" (spec §10 R4): the receivables trend to June 30
 * with a confidence band, the drivers that move it, and a what-if for earlier
 * contact. `initialPct` lets the scenario side turn open the what-if moved.
 */
export interface ReceivablesForecastProps {
  /** Where the what-if opens; the scenario side turn opens it moved. */
  initialPct?: number;
}

export default function ReceivablesForecast({ initialPct = CONTACT_BASELINE_PCT }: ReceivablesForecastProps) {
  const maxEffect = Math.max(...DRIVERS.map((d) => Math.abs(d.effectM)));
  return (
    <Canvas
      eyebrow="Accounts receivable to June 30"
      title={`About $${RECEIVABLES.forecastJune} million on the current trend`}
      illustrative
      illustrativeNote="The forecast, band, drivers, and what-if are illustrative; FY 2024 and FY 2025 closes are public."
      footer={
        <div className="flex flex-wrap gap-1.5">
          <PublicSource id="testimony" />
          <SystemChip name="Collections mart" asOf="2:30 AM" />
          <SystemChip name="MyCOMConnect contacts" asOf="6:00 AM" />
        </div>
      }
    >
      <p className="mb-2 text-[12.5px] text-text-muted">
        FY 2024 close ${RECEIVABLES.fy2024}M · FY 2025 close ${RECEIVABLES.lastYear}M (public) · today ${RECEIVABLES_NOW}M · June 30 about ${RECEIVABLES.forecastJune}M
      </p>
      <div className="h-52 w-full" role="img" aria-label={`Receivables forecast from $${RECEIVABLES_NOW} million today to about $${RECEIVABLES.forecastJune} million by June 30, with a widening confidence band`}>
        <ResponsiveContainer width="100%" height="100%">
          <ComposedChart data={data} margin={{ top: 8, right: 12, bottom: 0, left: -8 }}>
            <CartesianGrid vertical={false} stroke="var(--color-chart-grid)" strokeDasharray="3 3" />
            <XAxis dataKey="month" tick={{ fontSize: 11, fill: 'var(--color-chart-axis)' }} axisLine={false} tickLine={false} />
            <YAxis domain={[670, 720]} tick={{ fontSize: 11, fill: 'var(--color-chart-axis)' }} axisLine={false} tickLine={false} width={44} tickFormatter={(v) => `$${v}M`} />
            <Tooltip
              contentStyle={{ fontSize: 12, borderRadius: 8 }}
              formatter={(value, name) => (Array.isArray(value) ? [`$${value[0]}M to $${value[1]}M`, 'Confidence band'] : [`$${value}M`, name === 'value' ? 'Trend' : name])}
            />
            <Area type="monotone" dataKey="band" stroke="none" fill="var(--color-chart-1)" fillOpacity={0.12} isAnimationActive={false} />
            <Line type="monotone" dataKey="value" stroke="var(--color-chart-1)" strokeWidth={2.5} dot={{ r: 2.5 }} isAnimationActive={false} />
          </ComposedChart>
        </ResponsiveContainer>
      </div>

      <div className="mt-4">
        <GroupLabel>What moves it most, $ millions by June 30</GroupLabel>
        <ul className="space-y-2">
          {DRIVERS.map((d) => (
            <li key={d.id} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-3 gap-y-1 sm:grid-cols-[minmax(0,16rem)_1fr_auto]">
              <span className="text-[12.5px] text-text">{d.label}</span>
              <span className="order-3 col-span-2 h-2.5 rounded-full bg-surface-2 sm:order-none sm:col-span-1">
                <span
                  className={`block h-2.5 rounded-full ${d.effectM < 0 ? 'bg-success' : 'bg-warning'}`}
                  style={{ width: `${(Math.abs(d.effectM) / maxEffect) * 100}%` }}
                />
              </span>
              <span className={`text-right text-[12.5px] font-semibold tabular-nums ${d.effectM < 0 ? 'text-success' : 'text-warning'}`}>
                {d.effectM < 0 ? '−' : '+'}${Math.abs(d.effectM)}M
              </span>
            </li>
          ))}
        </ul>
      </div>

      <div className="mt-4">
        <WhatIf initialPct={initialPct} />
      </div>
    </Canvas>
  );
}
