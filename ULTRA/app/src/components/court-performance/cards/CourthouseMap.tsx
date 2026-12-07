import { lazy, Suspense } from 'react';
import { Zap } from 'lucide-react';
import { BASELINE_PERIOD, COURTHOUSES, type Courthouse } from '@/data/sclac/_shared/constants';
import { FEEDBACK, courtWide, fmt, kpi, valueAt } from '@/data/sclac/_shared/selectors';
import { Label, Quote, SCard, SrTable } from '@/components/court-performance/shared/courtUi';
import { DataTypeBadge } from '@/components/court-performance/shared/labels';

/**
 * Scene 3: where next-step clarity is lowest. The one spatial view in the demo
 * (spec §1.13): the county with the four sample courthouses, shaded by K05,
 * each pin also carrying its rank as a number.
 * The map itself (MapLibre, offline) is lazy-loaded from ./CountyMap.
 */

const CountyMap = lazy(() => import('./CountyMap'));
const K05 = 'K05';
const MOSK = 'Stanley Mosk';

export interface StatLineProps {
  kpiId: string;
  note: string;
}

function StatLine({ kpiId, note }: StatLineProps) {
  const k = kpi(kpiId);
  return (
    <div className="flex items-baseline justify-between gap-2 border-b border-border-subtle py-1.5 last:border-0">
      <span className="text-xs text-text-muted">{k.name}</span>
      <span className="text-right">
        <span className="text-sm font-bold tabular-nums text-text">{fmt(kpiId, valueAt(kpiId, MOSK)?.value)}</span>
        <span className="block text-[10px] text-text-subtle">{note}</span>
      </span>
    </div>
  );
}

const moskQuotes = () =>
  FEEDBACK.filter((s) => s.courthouse === MOSK && /hearing date|proof of service/i.test(s.text)).filter((s, i, arr) => arr.findIndex((x) => x.text === s.text) === i);

export function FastButUnclear() {
  return (
    <div className="flex gap-2 rounded-lg border border-warning/30 bg-warning/[0.06] p-2.5">
      <Zap className="mt-0.5 h-3.5 w-3.5 flex-shrink-0 text-warning" aria-hidden="true" />
      <p className="text-xs leading-relaxed text-text">
        <strong>A hypothesis to check, not a finding.</strong> In the preview, Mosk serves people fastest and rejects the fewest filings, yet reads lowest on next-step clarity. The gaps are 3 to 5 points, on only 106 responses at Mosk (200 to 407 elsewhere), with no significance test. Long Beach has a practice worth sharing: its public and employee entry lanes move at the same time.
      </p>
    </div>
  );
}

export function MoskDrillCard() {
  const courtWideQuote = FEEDBACK.find((s) => s.text.startsWith('I filed my papers'));
  return (
    <SCard
      title="Next-step clarity by sample courthouse"
      subtitle={`Preview: ${fmt(K05, courtWide(K05))} across the four sample courthouses against a provisional 80% target; Stanley Mosk reads ${fmt(K05, valueAt(K05, MOSK)?.value)}.`}
      right={<DataTypeBadge type="illustrative" />}
      evidence={{ title: 'Stanley Mosk drill', kpiIds: ['K05', 'K11', 'K12'], sourceIds: ['S05', 'S04', 'S08', 'S10'], signalIds: FEEDBACK.filter((s) => s.courthouse === MOSK).map((s) => s.signalId) }}
    >
      <div className="grid gap-4 lg:grid-cols-[1.25fr_1fr]">
        <div className="min-w-0">
          <Suspense fallback={<div className="h-[300px] rounded-xl border border-border-subtle bg-surface-2" />}>
            <CountyMap />
          </Suspense>
          <SrTable
            caption="Next-step clarity by courthouse, September 2026"
            columns={['Courthouse', 'Next-step clarity', 'October 2025']}
            rows={COURTHOUSES.map((c) => [c, fmt(K05, valueAt(K05, c)?.value), fmt(K05, valueAt(K05, c, BASELINE_PERIOD)?.value)])}
          />
        </div>
        <div className="min-w-0 space-y-3">
          <div className="rounded-lg border border-border-subtle p-2.5">
            <Label>Stanley Mosk · September</Label>
            <StatLine kpiId="K05" note="#4 of 4 sample" />
            <StatLine kpiId="K12" note="#1 of 4 sample" />
            <StatLine kpiId="K11" note="#1 of 4 sample" />
          </div>
          <FastButUnclear />
          <div className="space-y-2">
            <Label>At Mosk</Label>
            {moskQuotes().map((s) => (
              <Quote key={s.signalId} signal={s} />
            ))}
            <Label>Most repeated across the sample</Label>
            {courtWideQuote && <Quote signal={courtWideQuote} />}
          </div>
        </div>
      </div>
    </SCard>
  );
}

/** "Show me what people say at Mosk": every Mosk signal. */
export function MoskCommentsCard() {
  const xs = FEEDBACK.filter((s) => s.courthouse === MOSK);
  return (
    <SCard
      title="What people say at Stanley Mosk"
      subtitle={`From field observation: one room answered to five different service names, and restroom signage contradicted itself. Below, ${xs.length} illustrative Family Law signals since September 1.`}
      right={<DataTypeBadge type="illustrative" />}
      evidence={{ title: 'Stanley Mosk feedback', sourceIds: ['S04', 'S05', 'S16'], signalIds: xs.map((s) => s.signalId) }}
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

export interface CompareCourthousesCardProps {
  a?: Courthouse;
  b?: Courthouse;
}

/** "Compare Mosk to Long Beach": the ten seeded KPIs side by side. */
export function CompareCourthousesCard({ a = MOSK, b = 'Long Beach' }: CompareCourthousesCardProps) {
  const ids = ['K03', 'K05', 'K06', 'K11', 'K12', 'K15', 'K19', 'K32', 'K33'];
  return (
    <SCard
      title={`${a} and ${b}, September preview`}
      subtitle="A prompt for discussion: what each site could learn from the other."
      right={<DataTypeBadge type="illustrative" />}
      evidence={{ title: `${a} and ${b}`, kpiIds: ids, sourceIds: ['S05', 'S06', 'S08', 'S10', 'S15', 'S24'] }}
    >
      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs">
          <caption className="sr-only">{`${a} compared with ${b}, September 2026`}</caption>
          <thead>
            <tr className="border-b border-border-subtle">
              <th scope="col" className="py-2 pr-3 font-semibold text-text-muted">KPI</th>
              <th scope="col" className="py-2 pr-3 text-right font-semibold text-text-muted">{a}</th>
              <th scope="col" className="py-2 pr-3 text-right font-semibold text-text-muted">{b}</th>
              <th scope="col" className="py-2 font-semibold text-text-muted">Higher for people</th>
            </tr>
          </thead>
          <tbody>
            {ids.map((id) => {
              const va = valueAt(id, a)?.value;
              const vb = valueAt(id, b)?.value;
              const lower = kpi(id).betterWhen === 'Lower';
              // Every one of these ids has a September value at all four courthouses in the seed.
              const better = va === vb ? '—' : (lower ? va! < vb! : va! > vb!) ? a : b;
              return (
                <tr key={id} className="border-b border-border-subtle/60 last:border-0">
                  <td className="py-2 pr-3 text-text">{kpi(id).name}</td>
                  <td className="py-2 pr-3 text-right tabular-nums">{fmt(id, va)}</td>
                  <td className="py-2 pr-3 text-right tabular-nums">{fmt(id, vb)}</td>
                  <td className="py-2 font-medium text-text-muted">{better}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </SCard>
  );
}
