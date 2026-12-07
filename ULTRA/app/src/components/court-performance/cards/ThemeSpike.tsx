import { Bar, BarChart, CartesianGrid, Legend, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import InsightMiniCard from '@/components/cards/InsightMiniCard';
import { fireChip } from '@/components/common/fireChip';
import { DEMO_TODAY, RECENT_WINDOW_START } from '@/data/sclac/_shared/constants';
import { dayLabel, signalsSince, themeCounts } from '@/data/sclac/_shared/selectors';
import { Label, Quote, SCard, SrTable } from '@/components/court-performance/shared/courtUi';

/**
 * Scene 2: the alert arrives before Mina asks (criterion 6) — drawn with the
 * platform's own signal card — then the theme by source chart for the last
 * three weeks and three redacted example comments.
 */

const CHANNELS = [
  { id: 'S04', label: 'Kiosk', color: 'var(--color-chart-1)' },
  { id: 'S05', label: 'Text survey', color: 'var(--color-chart-2)' },
  { id: 'S16', label: 'Public reviews', color: 'var(--color-chart-3)' },
];

const STATUS = 'Status and next steps';

export interface ThemeAlertProps {
  chip?: string;
}

/** The unprompted theme-spike alert. Clicking it asks the scene 2 question (`chip`), when given. */
export function ThemeAlert({ chip }: ThemeAlertProps) {
  const xs = signalsSince();
  const top = themeCounts(xs)[0];
  const signal = {
    id: 'SIG-SCL-SPIKE',
    severity: 'critical',
    title: `Theme spike: ${top.theme}, Family Law`,
    metric_text: `${top.count} of ${xs.length} signals since ${dayLabel(RECENT_WINDOW_START)} · kiosk, text, reviews`,
  };
  return (
    <div className="flex max-w-md">
      <InsightMiniCard signal={signal} onClick={() => chip && fireChip(chip)} />
    </div>
  );
}

export function ThemeBySourceCard() {
  const xs = signalsSince();
  const themes = themeCounts(xs).map((t) => t.theme);
  const data: Array<{ theme: string; [channel: string]: string | number }> = themes.map((theme) => ({
    theme,
    ...Object.fromEntries(CHANNELS.map((c) => [c.label, xs.filter((s) => s.theme === theme && s.sourceId === c.id).length])),
  }));
  const status = xs.filter((s) => s.theme === STATUS);
  const quotes = status.filter((s, i, arr) => arr.findIndex((x) => x.text === s.text) === i).slice(0, 3);

  return (
    <div className="space-y-3">
      <ThemeAlert />
      <SCard
        dataType="illustrative"
        title="Family Law feedback by theme and source"
        subtitle={`${xs.length} signals, ${dayLabel(RECENT_WINDOW_START)} to ${dayLabel(DEMO_TODAY)}.`}
        evidence={{ title: 'Family Law signals in the last three weeks', sourceIds: ['S04', 'S05', 'S16'], signalIds: xs.map((s) => s.signalId) }}
      >
        <div className="grid gap-4 lg:grid-cols-[1.4fr_1fr]">
          <figure aria-label={`Stacked bars of ${xs.length} signals by theme and source; ${themes[0]} leads with ${status.length}`} className="min-w-0">
            <div className="h-60">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={data} layout="vertical" margin={{ top: 4, right: 12, bottom: 4, left: 8 }}>
                  <CartesianGrid horizontal={false} stroke="var(--color-chart-grid)" strokeDasharray="3 3" />
                  <XAxis type="number" allowDecimals={false} tick={{ fontSize: 10, fill: 'var(--color-chart-axis)' }} axisLine={false} tickLine={false} />
                  <YAxis type="category" dataKey="theme" width={150} tick={{ fontSize: 10.5, fill: 'var(--color-text-muted)' }} axisLine={false} tickLine={false} />
                  <Tooltip cursor={{ fill: 'var(--color-surface-2)' }} contentStyle={{ fontSize: 12, borderRadius: 8 }} />
                  <Legend wrapperStyle={{ fontSize: 11 }} iconType="circle" />
                  {CHANNELS.map((c) => (
                    <Bar key={c.id} dataKey={c.label} stackId="s" fill={c.color} isAnimationActive={false} />
                  ))}
                </BarChart>
              </ResponsiveContainer>
            </div>
            <SrTable
              caption="Family Law signals by theme and source since September 21"
              columns={['Theme', ...CHANNELS.map((c) => c.label)]}
              rows={data.map((d) => [d.theme, ...CHANNELS.map((c) => d[c.label])])}
            />
          </figure>
          <div className="min-w-0 space-y-2">
            <Label>What people said</Label>
            {quotes.map((s) => (
              <Quote key={s.signalId} signal={s} />
            ))}
          </div>
        </div>
      </SCard>
    </div>
  );
}

/** "Show me the comments": every signal in the window, newest first. */
export function RecentCommentsCard() {
  const xs = [...signalsSince()].sort((a, b) => b.receivedAt.localeCompare(a.receivedAt));
  return (
    <SCard
      dataType="illustrative"
      title="Family Law comments, last three weeks"
      subtitle={`${xs.length} signals, newest first.`}
      evidence={{ title: 'Family Law comments', sourceIds: ['S04', 'S05', 'S16'], signalIds: xs.map((s) => s.signalId) }}
    >
      <div className="grid gap-2 sm:grid-cols-2">
        {xs.map((s) => (
          <div key={s.signalId} className="min-w-0">
            <p className="mb-1 text-[10.5px] font-semibold text-brand">{s.theme}</p>
            <Quote signal={s} />
          </div>
        ))}
      </div>
    </SCard>
  );
}
