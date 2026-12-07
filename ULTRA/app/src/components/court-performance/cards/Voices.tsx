import { Bar, BarChart, CartesianGrid, Legend, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { Link2 } from 'lucide-react';
import { FEEDBACK, crossVoiceSignals, themeStatusMatrix } from '@/data/sclac/_shared/selectors';
import { dataTypeOf, fmtMeasure, measuresOf } from '@/data/sclac/_shared/cxIndex';
import { Label, Quote, SCard, SrTable } from '@/components/court-performance/shared/courtUi';
import { Gated } from '@/components/court-performance/shared/labels';

/**
 * Nancy Griffin's views (spec Part 3): court users and staff side by side (the
 * staff side is the staff and judges voice of the Court Experience Index, in
 * aggregate only), and where unowned feedback clusters.
 */

/** Step 2: customer themes with sentiment, employee voice, and the comment on both sides. */
export function VoiceSplitView() {
  const themes = themeStatusMatrix();
  const data = themes.map((t) => {
    const xs = FEEDBACK.filter((s) => s.theme === t.theme);
    return { theme: t.theme, Negative: xs.filter((s) => s.sentiment === 'Negative').length, Positive: xs.filter((s) => s.sentiment === 'Positive').length };
  });
  const bridge = crossVoiceSignals();
  return (
    <SCard
      title="Court users and staff, side by side"
      subtitle={`${FEEDBACK.length} illustrative Family Law signals from court users; the staff and judges voice of the index, aggregate only.`}
      dataType="illustrative"
      evidence={{ title: 'Court users and staff', kpiIds: ['K28'], sourceIds: ['S04', 'S05', 'S16', 'S02', 'S12'], signalIds: FEEDBACK.map((s) => s.signalId) }}
    >
      <div className="grid gap-4 lg:grid-cols-[1.5fr_1fr]">
        <figure aria-label={`Court user themes: ${data.map((d) => `${d.theme} ${d.Negative + d.Positive}`).join(', ')}`} className="min-w-0">
          <Label>Court users</Label>
          <div className="h-56">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data} layout="vertical" margin={{ top: 0, right: 12, bottom: 0, left: 8 }}>
                <CartesianGrid horizontal={false} stroke="var(--color-chart-grid)" strokeDasharray="3 3" />
                <XAxis type="number" allowDecimals={false} tick={{ fontSize: 10, fill: 'var(--color-chart-axis)' }} axisLine={false} tickLine={false} />
                <YAxis type="category" dataKey="theme" width={150} tick={{ fontSize: 10.5, fill: 'var(--color-text-muted)' }} axisLine={false} tickLine={false} />
                <Tooltip cursor={{ fill: 'var(--color-surface-2)' }} contentStyle={{ fontSize: 12, borderRadius: 8 }} />
                <Legend wrapperStyle={{ fontSize: 11 }} iconType="circle" />
                <Bar dataKey="Negative" stackId="s" fill="var(--color-chart-1)" isAnimationActive={false} />
                <Bar dataKey="Positive" stackId="s" fill="var(--color-chart-3)" isAnimationActive={false} />
              </BarChart>
            </ResponsiveContainer>
          </div>
          <SrTable caption="Court user themes by sentiment" columns={['Theme', 'Negative', 'Positive']} rows={data.map((d) => [d.theme, d.Negative, d.Positive])} />
        </figure>
        <div className="min-w-0 space-y-2.5">
          <Label>Staff and judges</Label>
          <ul className="space-y-1">
            {measuresOf('Employee').map((m) => (
              <li key={m.id} className="flex items-center justify-between gap-2 rounded-lg border border-border-subtle px-2.5 py-1.5 text-xs">
                <span className="min-w-0 text-text">{m.name}</span>
                <span className="flex-shrink-0 text-right tabular-nums text-text-muted">
                  {dataTypeOf(m) === 'none' ? (
                    <span className="text-text-subtle">No data yet</span>
                  ) : (
                    <Gated type="illustrative">{m.trendOnly ? 'Trend only' : fmtMeasure(m.id)}</Gated>
                  )}
                </span>
              </li>
            ))}
          </ul>
          <p className="text-[10.5px] text-text-muted">Engagement survey: 2024 wave; the 2026 file is still to load. Judge satisfaction has no survey yet.</p>
        </div>
      </div>
      {bridge.length > 0 && (
        <div className="mt-3 flex gap-2.5 rounded-lg border border-brand/20 bg-brand/[0.04] p-3">
          <Link2 className="mt-0.5 h-4 w-4 flex-shrink-0 text-brand" aria-hidden="true" />
          <div className="min-w-0">
            <p className="text-xs font-semibold text-text">On both sides of the counter</p>
            <p className="mb-2 text-[11.5px] text-text-muted">
              {bridge.length} times at {bridge[0].courthouse}: a public trust issue and a workplace practice question at once.
            </p>
            <Quote signal={bridge[0]} />
          </div>
        </div>
      )}
    </SCard>
  );
}

/** Step 4: theme × loop status, with the unowned patterns flagged and the praise quoted. */
export function ThemeStatusMatrix() {
  const rows = themeStatusMatrix();
  const praise = FEEDBACK.filter((s) => s.sentiment === 'Positive' && s.loopStatus === 'New');
  const flag = (r: ReturnType<typeof themeStatusMatrix>[number]) => r.status.New === r.count || (r.theme === 'Staff helpfulness' && r.status.New > 0);
  return (
    <SCard
      dataType="illustrative"
      title="What is unowned, by theme"
      subtitle="Every theme against its loop status. Flagged: a theme nobody has picked up, and praise no team has heard."
      evidence={{ title: 'Theme by loop status', sourceIds: ['S04', 'S05', 'S16'], signalIds: FEEDBACK.map((s) => s.signalId) }}
    >
      <div className="grid gap-4 lg:grid-cols-[1.4fr_1fr]">
        <div className="min-w-0 overflow-x-auto">
          <table className="w-full text-left text-xs">
            <caption className="sr-only">Feedback themes by loop status</caption>
            <thead>
              <tr className="border-b border-border-subtle">
                <th scope="col" className="py-2 pr-2 font-semibold text-text-muted">Theme</th>
                {['New', 'Reviewed', 'Assigned', 'Closed'].map((st) => (
                  <th key={st} scope="col" className="px-1 py-2 text-center font-semibold text-text-muted">
                    {st}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.theme} className={`border-b border-border-subtle/60 last:border-0 ${flag(r) ? 'bg-warning/[0.05]' : ''}`}>
                  <td className="py-2 pr-2 font-medium text-text">
                    {r.theme}
                    {flag(r) && (
                      <span className="ml-1.5 rounded bg-warning/10 px-1.5 py-0.5 text-[10px] font-semibold text-warning">
                        {r.status.New} of {r.count} New
                      </span>
                    )}
                  </td>
                  {(['New', 'Reviewed', 'Assigned', 'Closed'] as const).map((st) => (
                    <td key={st} className={`px-1 py-2 text-center tabular-nums ${st === 'New' && r.status.New ? 'font-bold text-text' : 'text-text-muted'}`}>
                      {r.status[st] || '·'}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="min-w-0 space-y-2">
          <Label>Praise that has not reached staff</Label>
          {praise.map((s) => (
            <Quote key={s.signalId} signal={s} />
          ))}
        </div>
      </div>
    </SCard>
  );
}
