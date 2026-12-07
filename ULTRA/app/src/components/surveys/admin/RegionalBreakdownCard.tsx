import { Bar, BarChart, Cell, LabelList, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import IntelligenceCard from '@/components/surveys/shared/IntelligenceCard';
import { AiDisclaimer, ConfidenceBadge } from '@/components/surveys/shared/TrustBits';
import { REGIONAL_BREAKDOWN } from '@/data/doit/_shared/constants';

/**
 * Wait-time complaints by region.
 *
 * The outlier is the finding, so it is marked in the bar colour AND in a label
 * rather than left for the reader to spot: Western is nineteen points clear of
 * the next region, which is what turns "wait times are a problem" into a
 * recommendation with an address on it.
 */
type RegionRow = (typeof REGIONAL_BREAKDOWN)[number];

export interface RegionTooltipProps {
  active?: boolean;
  payload?: Array<{ payload: RegionRow }>;
}

function RegionTooltip({ active, payload }: RegionTooltipProps) {
  if (!active || !payload?.length) return null;
  const row = payload[0].payload;
  return (
    <div className="rounded-lg border border-border bg-surface px-3 py-2 shadow-lg">
      <p className="text-[11px] font-semibold text-text">{row.region} region</p>
      <p className="text-[11px] text-text-muted">
        <span className="font-semibold tabular-nums text-text">{row.pct}%</span> of open-text cites wait times
      </p>
      {row.outlier && <p className="text-[10.5px] font-semibold text-warning">Outlier</p>}
    </div>
  );
}

export default function RegionalBreakdownCard() {
  const data = [...REGIONAL_BREAKDOWN];
  // Read off the data, so the sentence cannot drift from the bars.
  const [top, next] = data;
  const lowest = data[data.length - 1];
  const ratio = top.pct / lowest.pct;
  const vsLowest = ratio >= 2 ? 'more than double' : ratio >= 1.8 ? 'nearly double' : `${ratio.toFixed(1)}×`;

  return (
    <IntelligenceCard
      eyebrow="Wait-time complaints by region"
      intro="Share of open-text responses citing wait times, across the surveys in scope."
      footer={
        <div className="flex flex-wrap items-center justify-between gap-2">
          <AiDisclaimer />
          <ConfidenceBadge score={90} />
        </div>
      }
    >
      <div className="h-[164px] w-full">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} layout="vertical" margin={{ top: 4, right: 74, bottom: 4, left: 0 }}>
            <XAxis type="number" domain={[0, 70]} hide />
            <YAxis
              type="category"
              dataKey="region"
              width={72}
              tickLine={false}
              axisLine={false}
              tick={{ fontSize: 11.5, fill: 'var(--color-text-muted)' }}
            />
            <Tooltip cursor={{ fill: 'var(--color-surface-2)' }} content={<RegionTooltip />} />
            <Bar dataKey="pct" radius={[0, 4, 4, 0]} barSize={22}>
              {data.map((row) => (
                <Cell key={row.region} fill={row.outlier ? 'var(--color-warning)' : 'var(--color-chart-1)'} />
              ))}
              <LabelList
                dataKey="pct"
                position="right"
                formatter={(v) => `${v}%`}
                style={{ fontSize: 11.5, fill: 'var(--color-text)', fontWeight: 600 }}
              />
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>

      <p className="mt-2 flex flex-wrap items-center gap-1.5 text-[12px] leading-relaxed text-text">
        <span className="rounded bg-warning/15 px-1.5 py-0.5 text-[10.5px] font-bold uppercase tracking-wide text-warning">
          Outlier
        </span>
        {top.region} is {top.pct - next.pct} points clear of {next.region} and {vsLowest} {lowest.region}. Whatever is happening with
        wait times, it is concentrated there.
      </p>
    </IntelligenceCard>
  );
}
