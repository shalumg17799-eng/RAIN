/** Components split out of CxIndex.tsx to keep it under 400 lines; behaviour unchanged. */
import { BASELINE_QUARTER, LATEST_QUARTER, VOICE_ORDER, availabilityCounts, dataTypeCounts, divergence, findingLabel, fmtIndex, indexSentence, measuresOf, overallIndex, overallSeries, quarterLabel, quarterShort, scoreHeldBack, scoredMeasures, voiceIndex, voiceSeries } from '@/data/sclac/_shared/cxIndex';
import { HATCH } from '@/components/court-performance/shared/hatch';
import { useCourtOnly } from '@/components/court-performance/shared/store';
import { Label, SCard, SrTable } from '@/components/court-performance/shared/courtUi';
import { DataTypeBadge, Gated, type DataTypeKind } from '@/components/court-performance/shared/labels';
import { VOICE_LABEL, type Voice } from '@/data/sclac/_shared/constants';
import { ArrowRight, GitCompareArrows } from 'lucide-react';
import { total, needed, STEPS } from './CxIndex.lib';

export interface IndexLineProps {
  values: Array<number | null>;
  type?: DataTypeKind;
  width?: number;
  height?: number;
  base?: number;
}

/** A small index line. Illustrative series draw dashed and grey; Court data draws solid in brand. */
export function IndexLine({ values, type = 'illustrative', width = 120, height = 34, base = 100 }: IndexLineProps) {
  const pts = values.filter((v): v is number => v != null);
  if (pts.length < 2) return <div style={{ width, height }} className="rounded border border-dashed border-border" aria-hidden="true" />;
  const lo = Math.min(base, ...pts) - 2;
  const hi = Math.max(base, ...pts) + 2;
  const x = (i: number) => (i / (pts.length - 1)) * (width - 6) + 3;
  const y = (v: number) => height - 3 - ((v - lo) / (hi - lo)) * (height - 6);
  const d = pts.map((v, i) => `${i ? 'L' : 'M'}${x(i).toFixed(1)},${y(v).toFixed(1)}`).join(' ');
  const court = type === 'court';
  return (
    <svg viewBox={`0 0 ${width} ${height}`} width={width} height={height} aria-hidden="true" className={court ? 'text-brand' : 'text-text-subtle'}>
      <line x1="0" x2={width} y1={y(base)} y2={y(base)} stroke="var(--color-border)" strokeDasharray="2 3" />
      <path d={d} fill="none" stroke="currentColor" strokeWidth="1.8" strokeDasharray={court ? undefined : '4 3'} strokeLinecap="round" />
      <circle cx={x(pts.length - 1)} cy={y(pts[pts.length - 1])} r="2.4" fill="currentColor" />
    </svg>
  );
}

export interface CoverageGaugeProps {
  showAvailability?: boolean;
}

/** The three bands of the gauge: Court data, illustrative, no data. */
export function CoverageGauge({ showAvailability = true }: CoverageGaugeProps) {
  const t = dataTypeCounts();
  const a = availabilityCounts();
  const bands = [
    { key: 'court', n: t.court, label: 'Court data', style: { background: 'var(--color-brand)' } },
    { key: 'illustrative', n: t.illustrative, label: 'Illustrative', style: { background: HATCH, backgroundColor: 'var(--color-surface-2)' } },
    { key: 'none', n: t.none, label: 'No data yet', style: { background: 'transparent' } },
  ];
  return (
    <figure aria-label={`Coverage: ${t.court} of ${total} measures Court data, ${t.illustrative} illustrative, ${t.none} with no data`} className="min-w-0">
      <div className="flex h-4 overflow-hidden rounded-full border border-border">
        {bands.map((b) => (
          <div key={b.key} style={{ width: `${(b.n / total) * 100}%`, ...b.style }} className={b.key === 'none' ? '' : 'border-r border-surface'} />
        ))}
      </div>
      <figcaption className="mt-2 space-y-1">
        <p className="flex flex-wrap gap-x-3 gap-y-1 text-[11px] text-text-muted">
          {bands.map((b) => (
            <span key={b.key} className="inline-flex items-center gap-1">
              <span className="inline-block h-2.5 w-2.5 rounded-sm border border-border" style={b.style} aria-hidden="true" />
              <strong className="tabular-nums text-text">{b.n}</strong> {b.label.toLowerCase()}
            </span>
          ))}
          <span>of {total} measures</span>
        </p>
        {showAvailability && (
          <p className="text-[11.5px] leading-relaxed text-text">
            At the Court today, <strong>{a.data} of {total}</strong> measures have data, {a.pending} exist but are not shared or need confirming, and {a.none} are not
            collected. In this prototype, {t.court} of those {a.data} is Court data and {t.illustrative} are illustrative.
          </p>
        )}
      </figcaption>
    </figure>
  );
}

/** Top band: the index, its direction, and the coverage gauge, side by side. */
export function IndexHeadline() {
  const courtOnly = useCourtOnly();
  const label = findingLabel(scoredMeasures());
  const held = scoreHeldBack();
  const v = overallIndex();
  return (
    <SCard
      title="Is the overall experience improving across the Court?"
      subtitle={`Court Experience Index, ${quarterLabel(LATEST_QUARTER)}, against a baseline of 100 in ${quarterLabel(BASELINE_QUARTER)}. Five voices, one fifth each.`}
      right={<DataTypeBadge type={label.type} courtShare={label.courtShare} />}
    >
      <div className="grid gap-4 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]">
        <div className="overflow-hidden rounded-xl border border-dashed border-text-subtle/50 bg-surface-2">
          {/* Hatched strip: the illustrative mark, kept off the text so the figures stay readable. */}
          <div className="h-2" style={{ background: HATCH }} aria-hidden="true" />
          <div className="p-4">
          {courtOnly ? (
            <div>
              <p className="text-[10px] font-bold uppercase tracking-wider text-text-subtle">Court data only</p>
              <p className="mt-1 text-lg font-bold text-text">Score held back</p>
              <p className="mt-1 text-[11.5px] leading-relaxed text-text-muted">
                Only {dataTypeCounts().court} of {total} measures carry Court data. The score appears once at least {needed} do; until then the gauge and the measures
                are the answer.
              </p>
            </div>
          ) : (
            <div>
              <p className="text-[10px] font-bold uppercase tracking-wider text-text-subtle">Preview</p>
              <p className="mt-1 flex items-end gap-2">
                <span className="text-4xl font-bold tabular-nums leading-none text-text-muted">{fmtIndex(v)}</span>
                <span className="pb-1 text-xs text-text-subtle">baseline 100</span>
              </p>
              <div className="mt-2">
                <IndexLine values={overallSeries().map((p) => p.value)} width={220} height={40} />
              </div>
              <p className="mt-2 text-[11.5px] font-semibold text-text">Direction: not claimed on illustrative values</p>
              {held && (
                <p className="mt-1 text-[11px] leading-relaxed text-text-muted">
                  In production this score is held back until at least {needed} of {total} measures have data; today {availabilityCounts().data} do.
                </p>
              )}
            </div>
          )}
          </div>
        </div>
        <div className="min-w-0 space-y-3">
          <div>
            <Label>How much of this rests on real data</Label>
            <CoverageGauge />
          </div>
        </div>
      </div>
      <p className="mt-3 rounded-lg bg-surface-2 px-3 py-2 text-[12.5px] leading-relaxed text-text">{indexSentence()}</p>
      <SrTable
        caption="Court Experience Index by quarter"
        columns={['Quarter', 'Index (illustrative preview)']}
        rows={overallSeries().map((p) => [quarterLabel(p.quarter), fmtIndex(p.value)])}
      />
    </SCard>
  );
}

/** Radiant's enterprise CX framework: data from every channel moves through five steps. */
export function FiveSteps() {
  return (
    <ol className="grid grid-cols-1 gap-1.5 sm:grid-cols-5" aria-label="Five steps from siloed data to impact">
      {STEPS.map(([name, note], i) => (
        <li key={name} className={`flex items-start gap-2 rounded-lg border px-2.5 py-2 ${i === 2 ? 'border-brand/40 bg-brand/[0.05]' : 'border-border-subtle bg-surface'}`}>
          <span className={`flex h-5 w-5 flex-shrink-0 items-center justify-center rounded-full text-[10px] font-bold ${i === 2 ? 'bg-brand text-white' : 'bg-surface-2 text-text-muted'}`}>{i + 1}</span>
          <span className="min-w-0">
            <span className="block text-[11.5px] font-semibold text-text">{name}</span>
            <span className="block text-[10.5px] leading-snug text-text-muted">{note}</span>
          </span>
        </li>
      ))}
    </ol>
  );
}

export interface VoiceTrendsProps {
  onOpenVoice?: (voice: Voice) => void;
}

/** Second band: the five voices, each with its own coverage. Divergence is flagged. */
export function VoiceTrends({ onOpenVoice }: VoiceTrendsProps) {
  const courtOnly = useCourtOnly();
  const div = divergence();
  return (
    <SCard title="The five voices" subtitle="A rising total can hide a falling voice, so every voice is always shown. Each line is indexed to its own baseline of 100.">
      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 xl:grid-cols-5">
        {VOICE_ORDER.map((voice) => {
          const list = measuresOf(voice);
          const a = availabilityCounts(list);
          const label = findingLabel(scoredMeasures(voice));
          const v = voiceIndex(voice);
          return (
            <section key={voice} className="flex min-w-0 flex-col gap-1.5 rounded-xl border border-border-subtle bg-surface p-3" aria-label={VOICE_LABEL[voice]}>
              <p className="text-xs font-semibold text-text">{VOICE_LABEL[voice]}</p>
              <div className="min-h-[18px]">{v != null ? <DataTypeBadge type={label.type} courtShare={label.courtShare} /> : <DataTypeBadge type="none" />}</div>
              {v == null ? (
                <p className="text-sm font-semibold text-text-subtle">No data yet</p>
              ) : (
                <Gated type={label.type}>
                  <div className="flex items-end justify-between gap-2">
                    <span className="text-xl font-bold tabular-nums text-text-muted">{fmtIndex(v)}</span>
                    <IndexLine values={voiceSeries(voice).map((p) => p.value)} type={label.type} width={84} height={30} />
                  </div>
                </Gated>
              )}
              <p className="text-[10.5px] text-text-muted">
                {a.data} of {a.total} measures have data
                {a.none ? ` · ${a.none} not collected` : ''}
              </p>
              {onOpenVoice && (
                <button type="button" onClick={() => onOpenVoice(voice)} className="mt-auto inline-flex items-center gap-1 self-start text-[11px] font-semibold text-brand hover:underline">
                  Measures <ArrowRight className="h-3 w-3" aria-hidden="true" />
                </button>
              )}
            </section>
          );
        })}
      </div>
      {div.diverging && !courtOnly && (
        <div className="mt-3 flex gap-2.5 rounded-lg border border-warning/30 bg-warning/[0.06] p-3">
          <GitCompareArrows className="mt-0.5 h-4 w-4 flex-shrink-0 text-warning" aria-hidden="true" />
          <p className="text-[11.5px] leading-relaxed text-text">
            <strong>Divergence to watch.</strong> Court users and staff are moving apart in the preview: the court users line sits {fmtIndex(voiceIndex('Customer'))} and staff
            and judges {fmtIndex(voiceIndex('Employee'))}. A gap like this is a signal of its own. The values are illustrative, so it is shown as a pattern, not a finding.
          </p>
        </div>
      )}
      <SrTable
        caption="Voice indices by quarter (illustrative)"
        columns={['Voice', ...voiceSeries('Customer').map((p) => quarterShort(p.quarter))]}
        rows={VOICE_ORDER.map((v) => [VOICE_LABEL[v], ...voiceSeries(v).map((p) => fmtIndex(p.value))])}
      />
    </SCard>
  );
}
