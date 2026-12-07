import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell, ReferenceLine } from 'recharts';

const usdB = (n: number) => `$${(n / 1e9).toFixed(2)}B`;
/** A step in basis points, signed as the card prints it (−30 bps, +22 bps). */
const bpsLabel = (bps: number) => `${bps < 0 ? '−' : '+'}${Math.abs(bps)} bps`;

export interface ConsolidatedCapitalImpact {
  current_capital_ratio: number;
  do_nothing_capital_ratio: number;
  remediate_capital_ratio: number;
  well_capitalized_threshold: number;
  current_buffer_usd: number;
  do_nothing_buffer_usd: number;
  do_nothing_buffer_reduction_bps: number;
  remediate_buffer_reduction_bps: number;
  waterfall_steps_bps: {
    abs_trigger: number;
    hedge_loss: number;
    abs_remediate: number;
    hedge_restructure: number;
  };
}

export interface CapitalWaterfallProps {
  scenarios: {
    consolidated_capital_impact: ConsolidatedCapitalImpact;
  };
}

interface WaterfallBar {
  label: string;
  value: number;
  fill: string;
  display: string;
}

export default function CapitalWaterfall({ scenarios }: CapitalWaterfallProps) {
  const c = scenarios.consolidated_capital_impact;
  const steps = c.waterfall_steps_bps;
  const step = (label: string, bps: number): WaterfallBar => ({ label, value: bps / 100, fill: bps < 0 ? 'var(--color-critical-700)' : 'var(--color-success-500)', display: bpsLabel(bps) });
  const data: WaterfallBar[] = [
    { label: 'Current', value: c.current_capital_ratio * 100, fill: 'var(--color-brand)', display: 'Current' },
    step('ABS Trigger', steps.abs_trigger),
    step('Hedge Loss', steps.hedge_loss),
    { label: 'Do Nothing', value: c.do_nothing_capital_ratio * 100, fill: 'var(--color-text-subtle)', display: 'Do Nothing' },
    step('ABS Remediate', steps.abs_remediate),
    step('Hedge Restructure', steps.hedge_restructure),
    { label: 'Remediate', value: c.remediate_capital_ratio * 100, fill: 'var(--color-brand)', display: 'Remediate' },
  ];

  return (
    <div className="bg-surface-2 rounded-xl p-4 border border-border-subtle">
      <p className="text-xs font-semibold text-text-muted mb-3">
        Regulatory Capital Ratio — Scenario Waterfall
      </p>
      <ResponsiveContainer width="100%" height={220}>
        <BarChart data={data} margin={{ top: 8, right: 16, left: -16, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#eee" />
          <XAxis dataKey="label" tick={{ fontSize: 9, fill: 'var(--color-text-subtle)' }} axisLine={false} tickLine={false} interval={0} />
          <YAxis
            tick={{ fontSize: 10, fill: 'var(--color-text-subtle)' }}
            axisLine={false}
            tickLine={false}
            domain={[6.5, 11]}
            tickFormatter={(v: number) => `${v.toFixed(1)}%`}
          />
          <Tooltip
            formatter={(value, _name, ctx) => [ctx.payload.display || `${value}%`, ctx.payload.label]}
            contentStyle={{ fontSize: 12, borderRadius: 8, border: '1px solid var(--color-border-subtle)' }}
          />
          <ReferenceLine
            y={c.well_capitalized_threshold * 100}
            stroke="var(--color-success-500)"
            strokeDasharray="4 4"
            label={{ value: `Well-Capitalized (${(c.well_capitalized_threshold * 100).toFixed(1)}%)`, fill: 'var(--color-success-500)', fontSize: 9, position: 'right' }}
          />
          <Bar dataKey="value" radius={[3, 3, 0, 0]} animationDuration={900}>
            {data.map((entry, idx) => (
              <Cell key={idx} fill={entry.fill} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
      <div className="grid grid-cols-3 gap-2 mt-3">
        <div className="bg-surface rounded-lg p-2 border border-border-subtle">
          <p className="text-[9px] uppercase text-text-subtle font-semibold">Current Buffer</p>
          <p className="text-[12px] font-bold text-info-700">{usdB(c.current_buffer_usd)}</p>
        </div>
        <div className="bg-surface rounded-lg p-2 border border-border-subtle">
          <p className="text-[9px] uppercase text-text-subtle font-semibold">Do Nothing</p>
          <p className="text-[12px] font-bold text-critical-600">{usdB(c.do_nothing_buffer_usd)}</p>
          <p className="text-[9px] text-text-subtle">−{c.do_nothing_buffer_reduction_bps} bps</p>
        </div>
        <div className="bg-surface rounded-lg p-2 border border-border-subtle">
          <p className="text-[9px] uppercase text-text-subtle font-semibold">Remediate</p>
          <p className="text-[12px] font-bold text-success-700">{(c.remediate_capital_ratio * 100).toFixed(2)}%</p>
          <p className="text-[9px] text-text-subtle">−{c.remediate_buffer_reduction_bps} bps</p>
        </div>
      </div>
    </div>
  );
}
