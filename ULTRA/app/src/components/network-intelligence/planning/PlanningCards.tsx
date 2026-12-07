import { useState } from 'react';
import { CartesianGrid, Legend, Line, LineChart, ReferenceDot, ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { BUILD_VS_BUY, E07, MODEL, REFRESH, num } from '@/data/lyte-fiber/_shared/constants';
import { BUY_SENSITIVITY, CANDIDATES, TAKE_RATE_CURVES } from '@/data/lyte-fiber/_shared/datasets';
import { ActionList } from '@/components/network-intelligence/shared/DraftActions';
import CoverageMap from '@/components/network-intelligence/map/CoverageMap';
import { GroupLabel, CardShell, Pill, SourceRow, TableScroll, td, th } from '@/components/network-intelligence/shared/kit';

/**
 * Parker's cards. Step 8 "Where does the next dollar go?" (the ranked candidate
 * table, the candidate map with hub adjacency and the BEAD overlay, and the
 * take-rate curves: underwriting against recalibrated, with the Beeville and
 * Sinton actuals) and Step 9 "Build or buy" (the side-by-side comparison, the
 * IRR sensitivity to acquired-subscriber churn with the 20% crossover, and the
 * drafted investment committee memo).
 */

const axis = { fontSize: 11, fill: 'var(--color-chart-axis)' };

export function CandidateTable() {
  const [showAll, setShowAll] = useState(false);
  const ranked = [...CANDIDATES].filter((c) => !c.removed).sort((a, b) => b.score - a.score);
  const removed = CANDIDATES.filter((c) => c.removed);
  // The top eight and the removed C-03 tell the story; the rest are one click away.
  const rows = [...(showAll ? ranked : ranked.slice(0, 8)), ...removed];
  const nowrap = `${td} whitespace-nowrap`;
  return (
    <>
      <TableScroll>
        <table className="w-full min-w-[44rem]">
          <caption className="sr-only">Candidate markets ranked by attractiveness</caption>
          <thead>
            <tr className="border-b border-border-subtle">
              <th scope="col" className={th}>#</th>
              <th scope="col" className={th}>Candidate</th>
              <th scope="col" className={`${th} text-right`}>Score</th>
              <th scope="col" className={`${th} text-right`}>Passings</th>
              <th scope="col" className={`${th} text-right`}>Per passing</th>
              <th scope="col" className={th}>Hub</th>
              <th scope="col" className={`${th} text-right`}>Terminal</th>
              <th scope="col" className={`${th} text-right`}>IRR</th>
              <th scope="col" className={`${th} text-right`}>Payback</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((c) => {
              const clears = !c.removed && c.irr >= MODEL.hurdlePct;
              const dropped = !c.removed && c.irrBefore >= MODEL.hurdlePct && c.irr < MODEL.hurdlePct;
              return (
                <tr key={c.id} className={`border-b border-border-subtle last:border-0 ${c.removed ? 'opacity-70' : clears ? 'bg-brand/[0.05]' : ''}`}>
                  <td className={`${nowrap} tabular-nums`}>{c.removed ? '–' : ranked.indexOf(c) + 1}</td>
                  <td className={`${nowrap} font-semibold text-text`}>
                    <span className={c.removed ? 'line-through' : ''}>{c.id}</span> <span className="font-normal text-text-subtle">{c.region}</span>
                    {c.removed && <span className="block text-[11px] font-normal text-warning-700">Removed: BEAD-committed</span>}
                  </td>
                  <td className={`${nowrap} text-right tabular-nums`}>{c.removed ? '–' : c.score}</td>
                  <td className={`${nowrap} text-right tabular-nums`}>{num(c.passings)}</td>
                  <td className={`${nowrap} text-right tabular-nums`}>${num(c.costPerPassing)}</td>
                  <td className={nowrap}>
                    {c.hub} · {c.hubDistanceMi} mi
                  </td>
                  <td className={`${nowrap} text-right tabular-nums`} title={c.cableStrength === 'Strong' ? 'Strong cable incumbent: recalibrated' : undefined}>
                    {c.terminalPenetration}%{c.cableStrength === 'Strong' && <span className="ml-1 text-[10.5px] text-warning-700">cable</span>}
                  </td>
                  <td className={`${nowrap} text-right font-semibold tabular-nums ${clears ? 'text-text' : ''}`}>
                    {c.irr}%{dropped && <span className="ml-1 text-[10.5px] font-normal text-warning-700">was {c.irrBefore}%</span>}
                  </td>
                  <td className={`${nowrap} text-right tabular-nums`}>{c.paybackYears} yrs</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </TableScroll>
      {ranked.length > 8 && (
        <button type="button" onClick={() => setShowAll((v) => !v)} aria-expanded={showAll} className="mt-1.5 rounded-md px-1.5 py-0.5 text-[12px] font-semibold text-brand hover:bg-brand/[0.06]">
          {showAll ? 'Show top 8' : `Show all ${ranked.length + removed.length}`}
        </button>
      )}
    </>
  );
}

export function TakeRateChart() {
  return (
    <figure>
      <div className="h-56 w-full" role="img" aria-label={`Take rate by month since launch. Underwriting curve reaches ${MODEL.month12Plan}% at month 12 and ${MODEL.terminalBefore}% at month 36; the recalibrated curve for cable-heavy markets reaches ${MODEL.month12Actual}% and ${MODEL.terminalAfter}%. Beeville and Sinton actuals are both ${MODEL.month12Actual}% at month 12.`}>
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={TAKE_RATE_CURVES as unknown as Array<Record<string, number | null>>} margin={{ top: 8, right: 12, bottom: 0, left: -12 }}>
            <CartesianGrid vertical={false} stroke="var(--color-chart-grid)" strokeDasharray="3 3" />
            <XAxis dataKey="month" tick={axis} axisLine={false} tickLine={false} tickFormatter={(v) => `M${v}`} />
            <YAxis tick={axis} axisLine={false} tickLine={false} tickFormatter={(v) => `${v}%`} domain={[0, 45]} />
            <Tooltip contentStyle={{ fontSize: 12, borderRadius: 8 }} labelFormatter={(v) => `Month ${v}`} formatter={(v) => (v === null ? '–' : `${v}%`)} />
            <Legend formatter={(v) => <span className="text-[11px] text-text-muted">{({ underwriting: 'Underwriting curve', recalibrated: 'Recalibrated (strong cable)', beeville: 'Beeville actual', sinton: 'Sinton actual' } as Record<string, string>)[v] ?? v}</span>} iconSize={9} />
            <Line dataKey="underwriting" stroke="var(--color-text-subtle)" strokeDasharray="5 4" strokeWidth={2} dot={false} isAnimationActive={false} />
            <Line dataKey="recalibrated" stroke="var(--color-chart-1)" strokeWidth={2.5} dot={false} isAnimationActive={false} />
            <Line dataKey="beeville" stroke="var(--color-chart-5)" strokeWidth={2} dot={{ r: 2.5 }} connectNulls={false} isAnimationActive={false} />
            <Line dataKey="sinton" stroke="var(--color-chart-3)" strokeWidth={2} dot={{ r: 2.5 }} connectNulls={false} isAnimationActive={false} />
          </LineChart>
        </ResponsiveContainer>
      </div>
      <figcaption className="text-[11.5px] text-text-muted">
        Month 12: both markets at {MODEL.month12Actual}%, {MODEL.belowCurvePts} points under plan.
      </figcaption>
    </figure>
  );
}

export function CandidateRanking({ points }: { points?: string[] }) {
  return (
    <CardShell
      eyebrow="Predictive intelligence · market selection"
      title={`${MODEL.clearing} of ${MODEL.scored} candidates clear the ${MODEL.hurdlePct}% hurdle`}
      points={points}
      aside={<Pill tone="good">{E07.id} leads · {E07.irr}% IRR</Pill>}
    >
      <section>
        <GroupLabel>Ranked candidates, recalibrated take rate</GroupLabel>
        <CandidateTable />
      </section>
      <div className="mt-4 space-y-4">
        <CoverageMap layer="candidates" size="lg" />
        <section>
          <GroupLabel>Take-rate curve: underwriting against recalibrated</GroupLabel>
          <TakeRateChart />
        </section>
      </div>
      <SourceRow
        sources={[
          { name: 'Vetro', asOf: REFRESH.vetro },
          { name: 'Sitetracker', asOf: REFRESH.sitetracker },
          { name: 'NetSuite', asOf: REFRESH.netsuite },
          { name: 'Address Database', asOf: REFRESH.addressDb },
          { name: 'Census ACS, FCC map', asOf: REFRESH.fcc },
          { name: 'BEAD awards', asOf: REFRESH.grants },
        ]}
      />
    </CardShell>
  );
}

export function Recalibration({ points }: { points?: string[] }) {
  const dropped = CANDIDATES.filter((c) => !c.removed && c.irrBefore >= MODEL.hurdlePct && c.irr < MODEL.hurdlePct);
  return (
    <CardShell eyebrow="Predictive intelligence · recalibration" title={`Terminal penetration ${MODEL.terminalBefore}% → ${MODEL.terminalAfter}% where cable is strong`} points={points}>
      <TakeRateChart />
      <div className="mt-3">
        <GroupLabel>What the recalibration changed</GroupLabel>
        <ul className="space-y-1 text-[12.5px] text-text-muted">
          <li>
            • Candidates clearing the {MODEL.hurdlePct}% hurdle: {MODEL.clearingBefore} → {MODEL.clearing}
          </li>
          {dropped.map((c) => (
            <li key={c.id}>
              • {c.id} ({c.region}, strong cable): {c.irrBefore}% → {c.irr}% IRR, now below the hurdle
            </li>
          ))}
          <li>• Candidates without a strong cable incumbent keep the {MODEL.terminalBefore}% terminal assumption</li>
        </ul>
      </div>
      <SourceRow sources={[{ name: 'Address Database', asOf: REFRESH.addressDb }, { name: 'Salesforce', asOf: REFRESH.salesforce }, { name: 'Market model', asOf: REFRESH.fabric }]} />
    </CardShell>
  );
}

export function BuildVsBuy({ points, actions = ['ic_memo'] }: { points?: string[]; actions?: string[] }) {
  const b = BUILD_VS_BUY;
  const rows = [
    { label: 'Cost per passing', build: `$${num(b.buildCostPerPassing)}`, buy: `$${num(b.buyCostPerPassing)}`, better: 'build' },
    { label: 'Time to target penetration', build: `${b.buildMonthsToTarget} months`, buy: `${b.buyMonthsToTarget} months`, better: 'buy' },
    { label: '10-year IRR', build: `${b.buildIrr}%`, buy: `${b.buyIrr}%`, better: 'buy' },
    { label: 'Payback', build: `${b.buildPaybackYears} years`, buy: `${b.buyPaybackYears} years`, better: 'buy' },
    { label: 'Customers on day one', build: 'None', buy: `About ${num(b.localSubs)}`, better: 'buy' },
  ];
  return (
    <CardShell eyebrow="Automated action · build or buy" title={`${E07.id}: buy wins on time, build wins on cost`} points={points}>
      <div className="grid gap-4 lg:grid-cols-2">
        <section>
          <GroupLabel>Side by side</GroupLabel>
          <table className="w-full">
            <caption className="sr-only">Build against buy for {E07.id}</caption>
            <thead>
              <tr className="border-b border-border-subtle">
                <th scope="col" className={th}>Measure</th>
                <th scope="col" className={`${th} text-right`}>Build</th>
                <th scope="col" className={`${th} text-right`}>Buy and upgrade</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.label} className="border-b border-border-subtle last:border-0">
                  <td className={td}>{r.label}</td>
                  <td className={`${td} text-right tabular-nums ${r.better === 'build' ? 'font-semibold text-text' : ''}`}>{r.build}</td>
                  <td className={`${td} text-right tabular-nums ${r.better === 'buy' ? 'font-semibold text-text' : ''}`}>{r.buy}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <p className="mt-1 text-[11.5px] text-text-subtle">Bold: the better case. Buy payback and timing are illustrative.</p>
        </section>
        <section>
          <GroupLabel>IRR against acquired-subscriber churn in year one</GroupLabel>
          <div className="h-52 w-full" role="img" aria-label={`Buy-and-upgrade IRR falls as acquired-subscriber churn rises, crossing the ${b.buildIrr}% build IRR at ${b.crossoverChurnPct}% churn.`}>
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={BUY_SENSITIVITY} margin={{ top: 8, right: 12, bottom: 0, left: -12 }}>
                <CartesianGrid vertical={false} stroke="var(--color-chart-grid)" strokeDasharray="3 3" />
                <XAxis dataKey="churn" type="number" domain={[5, 30]} ticks={[5, 10, 15, 20, 25, 30]} tick={axis} axisLine={false} tickLine={false} tickFormatter={(v) => `${v}%`} />
                <YAxis tick={axis} axisLine={false} tickLine={false} domain={[12, 17]} tickFormatter={(v) => `${v}%`} />
                <Tooltip contentStyle={{ fontSize: 12, borderRadius: 8 }} labelFormatter={(v) => `${v}% year-one churn`} formatter={(v, name) => [`${v}%`, name === 'buy' ? 'Buy and upgrade' : 'Build']} />
                <Legend formatter={(v) => <span className="text-[11px] text-text-muted">{v === 'buy' ? 'Buy and upgrade IRR' : 'Build IRR'}</span>} iconSize={9} />
                <ReferenceLine x={b.crossoverChurnPct} stroke="var(--color-critical)" strokeDasharray="4 3" label={{ value: `Crossover ${b.crossoverChurnPct}%`, position: 'insideTopLeft', fontSize: 10.5, fill: 'var(--color-critical-700)' }} />
                <ReferenceDot x={b.crossoverChurnPct} y={b.buildIrr} r={4} fill="var(--color-critical)" stroke="none" />
                <Line dataKey="build" stroke="var(--color-text-subtle)" strokeDasharray="5 4" strokeWidth={2} dot={false} isAnimationActive={false} />
                <Line dataKey="buy" stroke="var(--color-chart-1)" strokeWidth={2.5} dot={{ r: 2.5 }} isAnimationActive={false} />
              </LineChart>
            </ResponsiveContainer>
          </div>
          <p className="text-[11.5px] text-text-muted">Above {b.crossoverChurnPct}% acquired churn, building wins.</p>
        </section>
      </div>
      <div className="mt-4">
        <GroupLabel>Drafted for the CEO and CFO</GroupLabel>
        <ActionList ids={actions} />
      </div>
      <SourceRow
        sources={[
          { name: 'Market model', asOf: REFRESH.fabric },
          { name: 'Vetro', asOf: REFRESH.vetro },
          { name: 'Sitetracker', asOf: REFRESH.sitetracker },
          { name: 'NetSuite', asOf: REFRESH.netsuite },
          { name: 'FCC map', asOf: REFRESH.fcc },
        ]}
      />
    </CardShell>
  );
}
