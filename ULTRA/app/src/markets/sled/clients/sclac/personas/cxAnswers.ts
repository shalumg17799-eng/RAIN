/**
 * The CX Director's answers about one measure ("How is X doing?", "Who owns
 * X?", X for a division or a courthouse), drawn from catalog blocks (step 3
 * of the gap ladder: compose `stack`, `stat`, `sparkline` and `data_table`)
 * rather than the KPI view's bespoke card. Contract data only: the figures
 * are the selectors' own, so the answer and every screen agree.
 */
import { spec } from '@core/catalog/bespoke';
import { scoped } from '@/data/sclac/kpi/breakdowns';
import { contextFigure } from '@/data/sclac/kpi/context';
import { measure, ownerName, type Measure } from '@/data/sclac/kpi/measures';
import { bandForValue, bandWord, latestBand, latestOf } from '@/data/sclac/kpi/selectors';
import { trendOf } from '@/data/sclac/kpi/trend';
import type { KpiFlow } from '@/data/sclac/kpi/flows';
import { divisionLabel, site as siteById } from '@/data/sclac/kpi/places';

/** A generated measure answer: value, owner, a division's or a courthouse's figure. */
export const isMeasureAnswer = (key: string) => /^m_(value|owner|div|site)__/.test(key);

const STATUS = { green: 'good', yellow: 'warning', red: 'critical' } as const;
const DIRECTION_STATUS: Record<string, 'good' | 'critical' | 'neutral'> = { Improving: 'good', Declining: 'critical', 'Holding steady': 'neutral' };

function figureFor(m: Measure, flow: KpiFlow) {
  const scope = flow.card?.scope;
  const where = !scope || scope.kind === 'court' ? 'Court-wide' : scope.kind === 'division' ? divisionLabel(scope.id) : siteById(scope.id)?.name ?? 'Court-wide';
  const sv = scope && scope.kind !== 'court' ? scoped(m, scope) : null;
  if (sv && typeof sv !== 'string') {
    const band = sv.band !== undefined ? sv.band : bandForValue(m, sv.value);
    return { value: m.format(sv.value), where, band, word: bandWord(m, band), series: sv.series };
  }
  const band = latestBand(m).band;
  return { value: latestOf(m).value, where: sv ? `Court-wide (${String(sv).toLowerCase()})` : where, band, word: bandWord(m, band), series: m.series.map((p) => p.value) };
}

export function cxMeasureAnswer(flow: KpiFlow): ReturnType<typeof spec>[] | undefined {
  if (!flow.measureId) return undefined;
  const m = measure(flow.measureId);
  const f = figureFor(m, flow);
  const t = trendOf(m);
  const status = m.type === 'Index' ? DIRECTION_STATUS[f.word] ?? 'neutral' : f.band ? STATUS[f.band] : 'neutral';
  const pair = m.readWith ? (m.readWith.startsWith('ctx-') ? contextFigure(m.readWith)?.name : measure(m.readWith).name) : null;
  return [
    spec('stack', {
      gap: 'sm',
      children: [
        spec('stat', {
          label: `${m.name} · ${f.where}`,
          value: f.value,
          caption: `${latestOf(m).period} · ${f.word}`,
          status,
          ...(t.word === 'No comparison yet' ? {} : { trend: { direction: t.dir, label: `${t.delta || t.word} ${t.vs}`.trim(), good: t.tone === 'improving' } }),
        }),
        ...(f.series.length > 1 ? [spec('sparkline', { values: f.series, tone: t.tone === 'neutral' ? 'neutral' : t.tone, target: latestBand(m).target })] : []),
        spec('data_table', {
          caption: `Where ${m.name} comes from`,
          columns: [
            { key: 'field', label: 'Field' },
            { key: 'value', label: 'Value' },
          ],
          rows: [
            { field: 'Owning area', value: ownerName(m) },
            { field: 'Source', value: m.instrument },
            { field: 'Frequency', value: m.frequency },
            { field: 'Calculation', value: m.calculation },
            ...(pair ? [{ field: 'Read with', value: pair }] : []),
          ],
        }),
      ],
    }),
  ];
}
