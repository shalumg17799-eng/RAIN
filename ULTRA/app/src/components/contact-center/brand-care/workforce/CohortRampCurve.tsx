import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, Legend, ReferenceLine, ScatterChart, Scatter, ZAxis, Cell } from 'recharts';

const topicColor: Record<string, string> = { hosting: 'var(--color-critical-500)', domains: 'var(--color-warning-500)', billing: 'var(--color-success-500)' };

/** One agent: knowledge-base adherence against handle time, by topic. */
interface AdherencePoint {
  agent: string;
  handleTime: number;
  adherence: number;
  topic: string;
}

/** Recharts fills these in when it clones the tooltip. */
interface ScatterTooltipProps {
  active?: boolean;
  payload?: { payload: AdherencePoint }[];
}

function ScatterTooltip({ active, payload }: ScatterTooltipProps) {
  if (!active || !payload?.length) return null;
  const d = payload[0].payload;
  return (
    <div className="bg-surface border border-border rounded-lg shadow-lg px-3 py-2 text-xs">
      <p className="font-semibold text-text capitalize">{d.topic} · adherence {d.adherence}%</p>
      <p className="text-text-muted">Handle time {Math.floor(d.handleTime)}:{String(Math.round((d.handleTime % 1) * 60)).padStart(2, '0')}</p>
    </div>
  );
}

/** Recharts fills these in when it clones the tooltip: the cohort and benchmark values, in order. */
interface CustomTooltipProps {
  active?: boolean;
  payload?: { value?: number }[];
  label?: string;
}

function CustomTooltip({ active, payload, label }: CustomTooltipProps) {
  if (!active || !payload?.length) return null;
  // An active tooltip on the category axis always carries its week label.
  return (
    <div className="bg-surface border border-border rounded-lg shadow-lg px-3 py-2 text-xs">
      <p className="font-semibold text-text mb-0.5">Week {label!.replace('W', '')}</p>
      <p className="text-brand">Nov cohort: {payload[0].value} min</p>
      <p className="text-text-muted">Benchmark: {payload[1]?.value ?? '—'} min</p>
    </div>
  );
}

export interface CohortRampCurveProps {
  metrics: {
    cohortRamp: { week: string; cohort: number; benchmark: number }[];
    cohortAdherence: string;
    cohortBenchmark: string;
    kbAdherenceScatter: AdherencePoint[];
  };
}

export default function CohortRampCurve({ metrics }: CohortRampCurveProps) {
  const data = metrics.cohortRamp;
  return (
    <div className="bg-surface rounded-xl border border-border-subtle p-4 shadow-[0_1px_3px_rgba(0,0,0,0.04)]">
      <h3 className="text-sm font-bold text-text mb-1">Handle Time by Week — November Cohort vs Benchmark</h3>
      <p className="text-[11px] text-text-subtle mb-3">Target 9:30 by week 6. The cohort is stalled at 15:10 — KB adherence {metrics.cohortAdherence} vs {metrics.cohortBenchmark} benchmark.</p>
      <ResponsiveContainer width="100%" height={210}>
        <LineChart data={data} margin={{ top: 4, right: 12, left: -18, bottom: 0 }}>
          <XAxis dataKey="week" tick={{ fontSize: 10, fill: 'var(--color-text-muted)' }} axisLine={false} tickLine={false} />
          <YAxis tick={{ fontSize: 10, fill: 'var(--color-text-subtle)' }} axisLine={false} tickLine={false} unit="m" />
          <Tooltip content={<CustomTooltip />} />
          <Legend wrapperStyle={{ fontSize: 11 }} />
          <ReferenceLine y={9.5} stroke="var(--color-text-subtle)" strokeDasharray="4 4" label={{ value: 'Target 9:30', fontSize: 9, fill: 'var(--color-text-subtle)', position: 'insideBottomRight' }} />
          <Line type="monotone" dataKey="cohort" name="Nov cohort" stroke="var(--color-brand)" strokeWidth={2.5} dot={{ r: 3 }} />
          <Line type="monotone" dataKey="benchmark" name="Benchmark" stroke="var(--color-border)" strokeWidth={2} strokeDasharray="5 4" dot={false} />
        </LineChart>
      </ResponsiveContainer>
      <div className="mt-3 border-t border-border-subtle pt-3">
        <p className="text-[10px] font-semibold text-text-muted uppercase tracking-wide mb-1">Knowledge-Base Adherence by Agent (flagged by topic)</p>
        <ResponsiveContainer width="100%" height={150}>
          <ScatterChart margin={{ top: 6, right: 12, left: -18, bottom: 2 }}>
            <XAxis type="number" dataKey="adherence" name="Adherence" unit="%" domain={[40, 95]} tick={{ fontSize: 9.5, fill: 'var(--color-text-subtle)' }} axisLine={false} tickLine={false} />
            <YAxis type="number" dataKey="handleTime" name="Handle time" unit="m" domain={[9, 19]} tick={{ fontSize: 9.5, fill: 'var(--color-text-subtle)' }} axisLine={false} tickLine={false} />
            <ZAxis range={[60, 60]} />
            <ReferenceLine x={85} stroke="var(--color-text-subtle)" strokeDasharray="4 4" label={{ value: '85% target', fontSize: 8.5, fill: 'var(--color-text-subtle)', position: 'top' }} />
            <Tooltip content={<ScatterTooltip />} cursor={{ strokeDasharray: '3 3' }} />
            <Scatter data={metrics.kbAdherenceScatter}>
              {metrics.kbAdherenceScatter.map((d, i) => <Cell key={i} fill={topicColor[d.topic]} />)}
            </Scatter>
          </ScatterChart>
        </ResponsiveContainer>
        <div className="flex items-center gap-3 text-[9px] text-text-muted -mt-1">
          <span className="inline-flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-critical-500" />Hosting</span>
          <span className="inline-flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-warning-500" />Domains</span>
          <span className="inline-flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-success-500" />Billing</span>
        </div>
      </div>
      <div className="mt-2 rounded-lg bg-warning-500/[0.06] px-3 py-2">
        <p className="text-[10px] text-warning-700 font-semibold">→ The 5 agents below 60% adherence cluster in hosting & domain troubleshooting. Needs ~3 more weeks — don't count the cohort in the Dec 8 plan.</p>
      </div>
    </div>
  );
}
