import { CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { TargetBar } from '@/components/kpi';
import { Canvas } from '@/components/tax-agency/campaign-stages/stageBits';
import { Pill } from '@/components/tax-agency/shared/taxAgencyUi';
import { GroupLabel, Masked, SystemChip } from '@/components/tax-agency/warehouse/warehouseBits';
import { SPEND } from '@/data/md-comptroller/_shared/warehouse';
import { AGENCY_SPEND, DUPLICATE_PAIRS, PAYMENT_ROUTES, SPEND_PACE } from '@/data/md-comptroller/revops/data';

/**
 * R4a "Where the money goes" (spec v4): spend against plan by agency, the
 * fiscal year's spending pace, and the 23 possible duplicate vendor payments
 * paid through two routes. Bespoke because the answer needs a plan marker per
 * agency, a pace line against a straight-line plan and a masked pairs list in
 * one card, each with its source.
 *
 * `view` lets Rhea's side turns reuse the card: `pairs` lists all 23 pairs,
 * `agencies` focuses on the agencies running ahead of plan.
 */
export interface SpendAndDuplicatesProps {
  view?: 'summary' | 'pairs' | 'agencies';
}

const money = (n: number) => `$${n.toLocaleString('en-US')}`;
const millions = (n: number) => `$${(n / 1_000_000).toFixed(1)} million`;
const ahead = AGENCY_SPEND.filter((a) => a.spentPct > a.planPct);

function AgencyBars({ focus = false }: { focus?: boolean }) {
  const scale = Math.max(...AGENCY_SPEND.map((a) => Math.max(a.spentPct, a.planPct))) * 1.1;
  return (
    <section>
      <GroupLabel>Spend against each agency&apos;s plan, share of annual budget</GroupLabel>
      <ul className="space-y-2">
        {AGENCY_SPEND.map((a) => {
          const isAhead = a.spentPct > a.planPct;
          return (
            <li key={a.id} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-3 gap-y-1 sm:grid-cols-[5.5rem_minmax(0,1fr)_6.5rem]">
              <span className={`text-[12.5px] ${isAhead ? 'font-semibold text-text' : 'text-text-muted'}`}>{a.label}</span>
              <TargetBar
                className="order-3 col-span-2 sm:order-none sm:col-span-1"
                value={a.spentPct}
                target={a.planPct}
                max={scale}
                status={isAhead ? 'warn' : 'good'}
                valueLabel={`${a.label}: ${a.spentPct}% spent against a plan of ${a.planPct}%${isAhead ? ', ahead of plan' : ''}`}
                compact
              />
              <span className="flex items-center justify-end gap-1.5 text-[12.5px] tabular-nums">
                <span className="font-semibold text-text">{a.spentPct}%</span>
                {isAhead && <Pill tone="warning">+{a.spentPct - a.planPct} pts</Pill>}
              </span>
            </li>
          );
        })}
      </ul>
      <p className="mt-2 text-[12px] text-text-subtle">
        Bar: spent through {SPEND.throughMonth}. Marker: the agency&apos;s spending plan.{' '}
        {focus
          ? `${ahead.map((a) => a.label).join(', ').replace(/, ([^,]*)$/, ' and $1')} are ahead of plan, by ${Math.min(...ahead.map((a) => a.spentPct - a.planPct))} to ${Math.max(...ahead.map((a) => a.spentPct - a.planPct))} points. Agencies are masked in this illustrative view.`
          : `${ahead.length} agencies are ahead of plan. Agencies are masked in this illustrative view.`}
      </p>
      <div className="mt-2 flex flex-wrap gap-1.5">
        <SystemChip name="R*STARS general ledger" asOf="5:30 AM" />
        <SystemChip name="Budget plan" asOf="Fiscal year" />
      </div>
    </section>
  );
}

function SpendPace() {
  return (
    <section>
      <GroupLabel>Spending pace, share of the annual budget</GroupLabel>
      <div
        className="h-44 w-full"
        role="img"
        aria-label={`Cumulative spending reached ${SPEND.pctOfBudget}% of the annual budget by the end of ${SPEND.throughMonth}, against a straight-line plan of about ${SPEND.paceTargetPct}%`}
      >
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={SPEND_PACE} margin={{ top: 8, right: 12, bottom: 0, left: 4 }}>
            <CartesianGrid vertical={false} stroke="var(--color-chart-grid)" strokeDasharray="3 3" />
            <XAxis dataKey="month" tick={{ fontSize: 11, fill: 'var(--color-chart-axis)' }} axisLine={false} tickLine={false} />
            <YAxis domain={[0, 100]} ticks={[0, 25, 50, 75, 100]} tick={{ fontSize: 11, fill: 'var(--color-chart-axis)' }} axisLine={false} tickLine={false} width={40} tickFormatter={(v) => `${v}%`} />
            <Tooltip contentStyle={{ fontSize: 12, borderRadius: 8 }} formatter={(value, name) => [`${value}%`, name === 'planPct' ? 'Plan' : 'Spent']} />
            <Line type="linear" dataKey="planPct" stroke="var(--color-chart-axis)" strokeDasharray="4 4" strokeWidth={1.5} dot={false} isAnimationActive={false} />
            <Line type="linear" dataKey="actualPct" stroke="var(--color-chart-1)" strokeWidth={2.5} dot={{ r: 2.5 }} connectNulls={false} isAnimationActive={false} />
          </LineChart>
        </ResponsiveContainer>
      </div>
      <p className="mt-1 text-[12px] text-text-subtle">
        Solid: spent, July to {SPEND.throughMonth}. Dashed: straight-line plan. {SPEND.pctOfBudget}% against about {SPEND.paceTargetPct}%, on pace.
      </p>
      <div className="mt-2 flex flex-wrap gap-1.5">
        <SystemChip name="Finance mart (R*STARS, budget plan)" asOf="5:30 AM" />
      </div>
    </section>
  );
}

function DuplicatePairs({ all = false }: { all?: boolean }) {
  const rows = all ? DUPLICATE_PAIRS : DUPLICATE_PAIRS.slice(0, 5);
  return (
    <section className="rounded-xl border border-warning/30 bg-warning/[0.05] p-3 sm:p-4">
      <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
        <p className="text-[13.5px] font-semibold text-text">
          {SPEND.duplicatePairs} possible duplicate payments · {millions(SPEND.duplicateAmount)}
        </p>
        <Pill tone="warning">Review before the next payment run</Pill>
      </div>
      <p className="mb-2 text-[12.5px] text-text-muted">
        Same vendor, same amount, same invoice number, paid once by {PAYMENT_ROUTES[0]} and once by {PAYMENT_ROUTES[1]}.
      </p>
      <div className="overflow-x-auto">
        <table className="w-full min-w-[30rem] text-left text-[12.5px]">
          <caption className="sr-only">Possible duplicate vendor payments, masked</caption>
          <thead>
            <tr className="border-b border-border-subtle text-[11px] uppercase tracking-[0.06em] text-text-subtle">
              <th scope="col" className="py-1.5 pr-3 font-semibold">Vendor</th>
              <th scope="col" className="py-1.5 pr-3 font-semibold">Invoice</th>
              <th scope="col" className="py-1.5 pr-3 text-right font-semibold">Amount, each</th>
              <th scope="col" className="py-1.5 font-semibold">Paid through</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((p) => (
              <tr key={p.id} className="border-b border-border-subtle last:border-0">
                <td className="py-1.5 pr-3"><Masked>{p.vendor}</Masked></td>
                <td className="py-1.5 pr-3"><Masked>{p.invoice}</Masked></td>
                <td className="py-1.5 pr-3 text-right font-semibold tabular-nums text-text">{money(p.amount)}</td>
                <td className="py-1.5 text-text-muted">Both routes</td>
              </tr>
            ))}
          </tbody>
          {all && (
            <tfoot>
              <tr>
                <td colSpan={2} className="pt-2 font-semibold text-text">{SPEND.duplicatePairs} pairs</td>
                <td className="pt-2 pr-3 text-right font-semibold tabular-nums text-text">{money(SPEND.duplicateAmount)}</td>
                <td />
              </tr>
            </tfoot>
          )}
        </table>
      </div>
      {!all && <p className="mt-2 text-[12px] text-text-subtle">The 5 largest of {SPEND.duplicatePairs} pairs. Nothing is held until someone reviews it.</p>}
      <div className="mt-2 flex flex-wrap gap-1.5">
        <SystemChip name="ADPICS payments and purchase orders" asOf="5:30 AM" />
        <SystemChip name="R*STARS general ledger" asOf="5:30 AM" />
        <SystemChip name="Vendor records" asOf="2:00 AM" />
      </div>
    </section>
  );
}

export default function SpendAndDuplicates({ view = 'summary' }: SpendAndDuplicatesProps) {
  return (
    <Canvas
      eyebrow={`Spend against budget · through ${SPEND.throughMonth}`}
      title={view === 'pairs' ? `${SPEND.duplicatePairs} possible duplicate payments, ${millions(SPEND.duplicateAmount)}` : `${SPEND.pctOfBudget}% of the annual budget, on pace`}
      illustrative
      illustrativeNote="Spend by agency, the pace, and the duplicate payments are illustrative; vendors and invoices are synthetic and masked."
    >
      <div className="space-y-5">
        {view !== 'pairs' && <AgencyBars focus={view === 'agencies'} />}
        {view === 'summary' && <SpendPace />}
        {view !== 'agencies' && <DuplicatePairs all={view === 'pairs'} />}
      </div>
    </Canvas>
  );
}
