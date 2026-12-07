import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';

/** One bar: an application step and its drop-off. */
interface FunnelRow {
  name: string;
  fullName: string;
  dropOff: number;
  visitors: number;
  isHighlight: boolean;
}

interface FunnelTooltipProps {
  active?: boolean;
  payload?: { payload: FunnelRow }[];
}

/** The behavioural-analytics fixture this chart reads. */
export interface MortgageFunnelData {
  mortgage_application_funnel: { page: string; visitors: number; drop_off_rate: number }[];
}

export interface MortgageFunnelBarProps {
  behavioralAnalytics: MortgageFunnelData;
}

const CustomTooltip = ({ active, payload }: FunnelTooltipProps) => {
  if (!active || !payload?.length) return null;
  const d = payload[0].payload;
  return (
    <div className="bg-surface rounded-lg shadow-lg border border-border-subtle px-4 py-3 text-xs">
      <p className="font-semibold text-text mb-1">{d.fullName}</p>
      <p className="text-text-muted">Drop-off: <span className="font-semibold text-text">{d.dropOff}%</span></p>
      <p className="text-text-muted">Visitors: <span className="font-semibold text-text">{d.visitors.toLocaleString()}</span></p>
    </div>
  );
};

/** Props: { behavioralAnalytics } — the fixture this chart/table draws, passed by its container. */
export default function MortgageFunnelBar({ behavioralAnalytics }: MortgageFunnelBarProps) {
  const data = behavioralAnalytics.mortgage_application_funnel.map((step, idx): FunnelRow => ({
    name: step.page.length > 18 ? step.page.substring(0, 18) + '…' : step.page,
    fullName: step.page,
    dropOff: Math.round(step.drop_off_rate * 100),
    visitors: step.visitors,
    isHighlight: idx === 4, // Step 4 = Income Verification
  }));
  return (
    <div className="bg-surface rounded-xl border border-border-subtle p-5">
      <h3 className="text-sm font-semibold text-text mb-1">Drop-Off Rate by Application Step</h3>
      <p className="text-xs text-text-subtle mb-4">Mortgage application funnel — current week</p>
      <ResponsiveContainer width="100%" height={280}>
        <BarChart data={data} margin={{ top: 4, right: 8, left: -8, bottom: 40 }} layout="vertical">
          <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="var(--color-border-subtle)" />
          <XAxis
            type="number"
            tick={{ fontSize: 10, fill: 'var(--color-text-subtle)' }}
            axisLine={false}
            tickLine={false}
            domain={[0, 50]}
            tickFormatter={(v) => `${v}%`}
          />
          <YAxis
            type="category"
            dataKey="name"
            tick={{ fontSize: 10, fill: 'var(--color-text-muted)' }}
            axisLine={false}
            tickLine={false}
            width={120}
          />
          <Tooltip content={<CustomTooltip />} cursor={{ fill: 'rgba(0,0,0,0.03)' }} />
          <Bar dataKey="dropOff" radius={[0, 4, 4, 0]} animationDuration={800} animationEasing="ease-out">
            {data.map((entry, idx) => (
              <Cell key={idx} fill={entry.isHighlight ? 'var(--color-critical-700)' : 'var(--color-brand)'} opacity={entry.isHighlight ? 1 : 0.7} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
