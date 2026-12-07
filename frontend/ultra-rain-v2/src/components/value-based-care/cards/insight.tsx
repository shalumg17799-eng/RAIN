/**
 * Use Case A insight visuals: site comparisons, the low-value measure list
 * and the quality tracker. The CEO's financial visuals (PMPM trend, gap
 * waterfall, segment pyramid, scenario panel) were removed with the CEO
 * persona. Each reads the master numbers (`data/rain/_shared/constants.ts`),
 * so a card, a tile and a sentence can never disagree. Used in answers and
 * on the workbenches alike.
 */
import { Bar as RBar, BarChart, CartesianGrid, Cell, ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { CONTRACT, LOW_VALUE, LV_MEASURES, MEASURES, SITES, isMet, num, usdK } from '@/data/rain/_shared/constants';
import { Meter, ValueBasedCareCard, Pill } from '@/components/value-based-care/shell/valueBasedCareKit';
import { categoryAxis, useWidth } from '@/components/value-based-care/shell/useWidth';

const AXIS = { stroke: 'var(--color-chart-axis)', fontSize: 11, tickLine: false } as const;
const chart = (i: number) => `var(--color-chart-${(i % 8) + 1})`;

type SiteMetric = 'imaging' | 'lowValue' | 'social';

const SOCIAL: Record<string, number> = { elko: 44, wells: 31, winnemucca: 35, battleMountain: 29, lovelock: 33, ely: 41, fallon: 42 };

const SITE_METRIC: Record<SiteMetric, { title: string; eyebrow: string; value: (id: string) => number; fmt: (v: number) => string; ref?: { value: number; label: string }; worst: (v: number) => boolean }> = {
  imaging: { eyebrow: 'Low back pain imaging', title: 'Imaging rate by site, share of eligible visits', value: (id) => SITES.find((s) => s.id === id)!.imagingPct, fmt: (v) => `${v}%`, ref: { value: LOW_VALUE.networkRatePct, label: `Network ${LOW_VALUE.networkRatePct}%` }, worst: (v) => v >= 20 },
  lowValue: { eyebrow: 'Low-value care', title: 'Low-value spend by site, annualized', value: (id) => SITES.find((s) => s.id === id)!.lowValue / 1000, fmt: (v) => `$${v}K`, worst: (v) => v >= 150 },
  social: { eyebrow: 'Social needs', title: 'Members with a social needs screening, by site', value: (id) => SOCIAL[id], fmt: (v) => `${v}%`, ref: { value: 38, label: 'Network 38%' }, worst: (v) => v < 33 },
};

export function SiteCompare({ metric = 'lowValue', points, onSelect, selected }: { metric?: SiteMetric; points?: string[]; onSelect?: (id: string) => void; selected?: string | null }) {
  const m = SITE_METRIC[metric];
  const data = SITES.map((s) => ({ id: s.id, label: s.name, value: m.value(s.id) }));
  const { ref, width } = useWidth<HTMLDivElement>();
  return (
    <ValueBasedCareCard eyebrow={m.eyebrow} title={m.title} points={points}>
      <div ref={ref} className="h-[230px]">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} margin={{ top: 6, right: 8, left: 0, bottom: 0 }}>
            <CartesianGrid stroke="var(--color-chart-grid)" vertical={false} />
            <XAxis dataKey="label" {...AXIS} {...categoryAxis(width, (l) => l.replace('Battle Mountain', 'Battle Mtn'))} />
            <YAxis tickFormatter={(v) => m.fmt(Number(v))} {...AXIS} width={46} domain={[0, 'auto']} />
            <Tooltip formatter={(v) => m.fmt(Number(v))} />
            {m.ref && <ReferenceLine y={m.ref.value} stroke="var(--color-chart-axis)" strokeDasharray="4 4" />}
            <RBar dataKey="value" radius={[3, 3, 0, 0]} onClick={onSelect ? (d) => onSelect(String((d as unknown as { id: string }).id)) : undefined} cursor={onSelect ? 'pointer' : undefined}>
              {data.map((d) => (
                <Cell key={d.id} fill={selected === d.id ? 'var(--color-brand)' : m.worst(d.value) ? 'var(--color-critical)' : chart(0)} fillOpacity={selected && selected !== d.id ? 0.55 : 1} />
              ))}
            </RBar>
          </BarChart>
        </ResponsiveContainer>
      </div>
      <p className="mt-1 text-[11.5px] text-text-subtle">
        {m.ref ? `Dashed line: ${m.ref.label.toLowerCase()}. ` : ''}
        {onSelect ? 'Select a bar to explain that site in the Ask AI pane.' : ''}
      </p>
    </ValueBasedCareCard>
  );
}

/** The low-value measure library, largest first. */
export function LvMeasures({ limit = 14, points, onSelect, selected, site }: { limit?: number; points?: string[]; onSelect?: (id: string) => void; selected?: string | null; site?: string }) {
  const rows = [...LV_MEASURES].sort((a, b) => b.dollars - a.dollars).slice(0, limit);
  const max = rows[0].dollars;
  return (
    <ValueBasedCareCard eyebrow="Low-value care" title={limit < 14 ? `The ${limit} largest low-value measures` : 'The 14-measure library, by annual spend'} points={points} aside={site ? <Pill tone="brand">{site}</Pill> : undefined}>
      <ul className="divide-y divide-border-subtle">
        {rows.map((r) => {
          const body = (
            <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-3 gap-y-1 py-2">
              <span className="min-w-0 text-[13px] text-text">
                {r.name} <span className="text-[11px] text-text-subtle">· {r.basis}</span>
              </span>
              <span className="text-right text-[13px] font-semibold tabular-nums text-text">{usdK(r.dollars)}</span>
              <span className="col-span-2 flex items-center gap-2">
                <span className="min-w-0 flex-1">
                  <Meter className="h-1.5" max={max} spans={[{ from: 0, to: r.dollars, className: 'fill-critical/70' }]} />
                </span>
                <span className="w-[86px] text-right text-[11px] text-text-muted">{num(r.services)} services</span>
              </span>
            </div>
          );
          return (
            <li key={r.id}>
              {onSelect ? (
                <button type="button" onClick={() => onSelect(r.id)} aria-pressed={selected === r.id} className={`w-full rounded-lg px-1 text-left hover:bg-surface-2/60 ${selected === r.id ? 'bg-brand/[0.07]' : ''}`}>
                  {body}
                </button>
              ) : (
                body
              )}
            </li>
          );
        })}
      </ul>
      <p className="mt-2 text-[12px] text-text-muted">All {LOW_VALUE.measures} measures: {num(LOW_VALUE.services)} services, {usdK(LOW_VALUE.annual)} a year (Choosing Wisely and USPSTF based).</p>
    </ValueBasedCareCard>
  );
}

/** The quality gate tracker: five measures, current, target, status. */
export function QualityTracker({ points, onSelect, selected, projected = false }: { points?: string[]; onSelect?: (id: string) => void; selected?: string | null; projected?: boolean }) {
  const met = MEASURES.filter(isMet).length;
  return (
    <ValueBasedCareCard
      eyebrow="Quality gate"
      title={`${met} of ${MEASURES.length} met · ${CONTRACT.gateNeeded} needed for shared savings`}
      points={points}
      aside={<Pill tone={met >= CONTRACT.gateNeeded ? 'good' : 'critical'}>{met >= CONTRACT.gateNeeded ? 'Gate passes' : 'Gate at risk'}</Pill>}
    >
      <ul className="space-y-2.5">
        {MEASURES.map((m) => {
          const ok = isMet(m);
          const gapPts = Math.abs(m.target - m.current);
          const body = (
            <div className="grid grid-cols-[minmax(0,1fr)_auto] gap-x-3 gap-y-1">
              <span className="min-w-0 text-[13px] font-semibold text-text">
                {m.name} <span className="font-normal text-text-subtle">({m.id}{m.higherIsBetter ? '' : ', lower is better'})</span>
              </span>
              <Pill tone={ok ? 'good' : 'critical'}>{ok ? 'Met' : m.id === 'CMS165' ? 'Not met: about 180 more' : `Not met: ${gapPts} pts`}</Pill>
              <span className="col-span-2">
                <Meter
                  className="h-2.5"
                  markers={[m.target]}
                  spans={[
                    { from: 0, to: m.current, className: ok ? 'fill-success' : 'fill-critical/70' },
                    ...(projected ? [{ from: Math.min(m.current, m.projected), to: Math.max(m.current, m.projected), className: 'fill-brand/40' }] : []),
                  ]}
                />
                <span className="mt-0.5 flex justify-between text-[11.5px] text-text-muted">
                  <span>
                    Current <b className="text-text">{m.current}%</b>
                    {projected && <> · projected {m.projected}%</>}
                  </span>
                  <span>
                    Target {m.higherIsBetter ? `${m.target}% or higher` : `${m.target}% or lower`}
                  </span>
                </span>
              </span>
            </div>
          );
          return (
            <li key={m.id}>
              {onSelect ? (
                <button type="button" onClick={() => onSelect(m.id)} aria-pressed={selected === m.id} className={`w-full rounded-lg p-1.5 text-left hover:bg-surface-2/60 ${selected === m.id ? 'bg-brand/[0.07] ring-1 ring-brand/30' : ''}`}>
                  {body}
                </button>
              ) : (
                body
              )}
            </li>
          );
        })}
      </ul>
    </ValueBasedCareCard>
  );
}

