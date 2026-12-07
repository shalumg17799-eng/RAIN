import { useState } from 'react';
import { Bar, BarChart, CartesianGrid, Legend, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { BASE, DRIVERS, MARKETS, MARSHALL_COHORT, REFRESH, RISK, RISK_BY_MARKET, RISK_HORIZON, num, usdK } from '@/data/lyte-fiber/_shared/constants';
import type { DriverId } from '@/data/lyte-fiber/_shared/constants';
import { TOP_AT_RISK } from '@/data/lyte-fiber/_shared/datasets';
import { GroupLabel, CardShell, Meter, Pill, SourceRow, Swatch, TableScroll, td, th } from '@/components/network-intelligence/shared/kit';

/**
 * Step 2, "Who is likely to cancel, and why": the risk horizon toggle, at-risk
 * subscribers stacked by driver and market, the channel comparison, and the
 * top-25 account table with risk score, reason codes and promo end.
 *
 * `focus: 'marshall'` is the side turn "Show only the Marshall promo cohort".
 */
export interface ChurnRiskPanelProps {
  points?: string[];
  focus?: 'marshall';
}

type Horizon = 30 | 60 | 90;

const DRIVER_COLOR: Record<DriverId, string> = {
  promo: 'var(--color-chart-1)',
  service: 'var(--color-chart-2)',
  cable: 'var(--color-chart-5)',
  moves: 'var(--color-chart-6)',
};
const SHORT: Record<DriverId, string> = { promo: 'Promo ending', service: 'Service issues', cable: 'Cable win-back', moves: 'Moves' };

function cells(h: Horizon) {
  return h === 90 ? RISK_BY_MARKET : RISK_HORIZON[h];
}

function totalFor(h: Horizon) {
  const c = cells(h);
  return DRIVERS.reduce((s, d) => s + MARKETS.reduce((t, m) => t + c[d.id][m], 0), 0);
}

const reasonLabel = (d: DriverId) => SHORT[d];

export default function ChurnRiskPanel({ points, focus }: ChurnRiskPanelProps) {
  const [horizon, setHorizon] = useState<Horizon>(focus === 'marshall' ? 60 : 90);
  const [showAll, setShowAll] = useState(false);
  const c = cells(horizon);
  const total = totalFor(horizon);
  const data = MARKETS.map((m) => ({ market: m, ...Object.fromEntries(DRIVERS.map((d) => [d.id, c[d.id][m]])) }));
  const byDriver = DRIVERS.map((d) => ({ ...d, n: MARKETS.reduce((t, m) => t + c[d.id][m], 0) }));
  const allRows = focus === 'marshall' ? TOP_AT_RISK.filter((a) => a.market === 'Marshall' && a.drivers.includes('promo')) : TOP_AT_RISK;
  // Ten rows by default keep the card short; the rest are one click away.
  const rows = showAll ? allRows : allRows.slice(0, 10);

  return (
    <CardShell
      eyebrow="Churn risk · predictive"
      title={focus === 'marshall' ? `Marshall promo cohort: ${MARSHALL_COHORT.highRisk} high-risk of ${num(MARSHALL_COHORT.rollingOff)} rolling off` : `${num(RISK.highRisk)} subscribers at high risk in the next ${RISK.horizonDays} days`}
      points={points}
      aside={<Pill tone="warning">{usdK(RISK.revenueAtRisk)} at risk, next {RISK.horizonDays} days</Pill>}
    >
      <div className="mb-3 flex flex-wrap items-center gap-2">
        <span className="text-[12px] font-semibold text-text-muted">Risk horizon</span>
        <div role="radiogroup" aria-label="Risk horizon" className="inline-flex rounded-lg border border-border p-0.5">
          {([30, 60, 90] as Horizon[]).map((h) => (
            <button
              key={h}
              type="button"
              role="radio"
              aria-checked={horizon === h}
              onClick={() => setHorizon(h)}
              className={`rounded-md px-2.5 py-0.5 text-[12px] font-semibold ${horizon === h ? 'bg-brand text-brand-fg' : 'text-text-muted hover:bg-surface-2'}`}
            >
              {h} days
            </button>
          ))}
        </div>
        <span className="text-[12px] text-text-muted">
          <span className="font-semibold text-text">{num(total)}</span> high-risk · {usdK(total * BASE.arpu * 3)} at risk, next {horizon} days
        </span>
      </div>

      <div className="grid gap-4 lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
        <section>
          <GroupLabel>At-risk subscribers by driver and market</GroupLabel>
          <div className="h-56 w-full" role="img" aria-label={`High-risk subscribers in the next ${horizon} days by market, stacked by driver: ${byDriver.map((d) => `${SHORT[d.id]} ${d.n}`).join(', ')}.`}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data} margin={{ top: 4, right: 8, bottom: 0, left: -12 }}>
                <CartesianGrid vertical={false} stroke="var(--color-chart-grid)" strokeDasharray="3 3" />
                <XAxis dataKey="market" tick={{ fontSize: 10.5, fill: 'var(--color-chart-axis)' }} axisLine={false} tickLine={false} interval={0} />
                <YAxis tick={{ fontSize: 11, fill: 'var(--color-chart-axis)' }} axisLine={false} tickLine={false} allowDecimals={false} />
                <Tooltip contentStyle={{ fontSize: 12, borderRadius: 8 }} formatter={(v, name) => [v as number, SHORT[name as DriverId] ?? name]} />
                <Legend formatter={(v) => <span className="text-[11px] text-text-muted">{SHORT[v as DriverId]}</span>} iconSize={9} />
                {DRIVERS.map((d) => (
                  <Bar key={d.id} dataKey={d.id} stackId="r" fill={DRIVER_COLOR[d.id]} isAnimationActive={false} />
                ))}
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>
        <section className="space-y-3">
          <div>
            <GroupLabel>Drivers, next {horizon} days</GroupLabel>
            <ul className="space-y-1">
              {byDriver.map((d) => (
                <li key={d.id} className="flex items-center gap-2 text-[12.5px]">
                  <Swatch color={DRIVER_COLOR[d.id]} />
                  <span className="flex-1 text-text-muted">{d.short}</span>
                  <span className="font-semibold tabular-nums text-text">{num(d.n)}</span>
                  {horizon === 90 && <span className="w-9 text-right tabular-nums text-text-subtle">{d.share}%</span>}
                </li>
              ))}
            </ul>
          </div>
          <div>
            <GroupLabel>First-year churn by sales channel</GroupLabel>
            {[
              { label: 'Door-to-door', v: RISK.firstYearChurn.doorToDoor },
              { label: 'Online', v: RISK.firstYearChurn.online },
            ].map((ch) => (
              <div key={ch.label} className="mb-1 flex items-center gap-2 text-[12.5px]">
                <span className="w-24 text-text-muted">{ch.label}</span>
                <Meter pct={(ch.v / 20) * 100} />
                <span className="w-9 text-right font-semibold tabular-nums text-text">{ch.v}%</span>
              </div>
            ))}
          </div>
        </section>
      </div>

      <section className="mt-4">
        <GroupLabel>{focus === 'marshall' ? 'Marshall promo cohort, highest risk' : 'Highest-risk accounts'}</GroupLabel>
        <TableScroll>
          <table className="w-full min-w-[40rem]">
            <caption className="sr-only">At-risk accounts with risk score, reason codes and promo end</caption>
            <thead>
              <tr className="border-b border-border-subtle">
                <th scope="col" className={th}>Account</th>
                <th scope="col" className={th}>Address ID</th>
                <th scope="col" className={th}>Market</th>
                <th scope="col" className={th}>Plan, channel</th>
                <th scope="col" className={`${th} text-right`}>Risk</th>
                <th scope="col" className={th}>Reason codes</th>
                <th scope="col" className={th}>Promo ends</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((a) => (
                <tr key={a.id} className="border-b border-border-subtle last:border-0">
                  <td className={`${td} font-mono text-[11.5px]`}>{a.id}</td>
                  <td className={`${td} font-mono text-[11.5px]`}>{a.addressId}</td>
                  <td className={td}>{a.market}</td>
                  <td className={td}>{a.plan}, {a.channel.toLowerCase()}</td>
                  <td className={`${td} text-right font-semibold tabular-nums text-text`}>{a.riskScore.toFixed(2)}</td>
                  <td className={td}>{a.drivers.map(reasonLabel).join(', ')}</td>
                  <td className={td}>{a.promoEndsInDays === null ? 'Off promo' : `In ${a.promoEndsInDays} days`}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </TableScroll>
        {allRows.length > 10 && (
          <button type="button" onClick={() => setShowAll((v) => !v)} aria-expanded={showAll} className="mt-1.5 rounded-md px-1.5 py-0.5 text-[12px] font-semibold text-brand hover:bg-brand/[0.06]">
            {showAll ? 'Show top 10' : `Show all ${allRows.length}`}
          </button>
        )}
      </section>
      <SourceRow
        sources={[
          { name: 'Salesforce', asOf: REFRESH.salesforce },
          { name: 'Billing', asOf: REFRESH.billing },
          { name: 'Ticketing' },
          { name: 'SolarWinds', asOf: REFRESH.solarwinds },
          { name: 'Churn model', asOf: REFRESH.fabric },
        ]}
      />
    </CardShell>
  );
}
