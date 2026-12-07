import type { ReactNode } from 'react';
import { StatusSummary } from '@/components/kpi';
import type { KitStatus } from '@/components/kpi/tone';
import type { Measure } from '@/data/sclac/kpi/measures';
import { bandWord, latestBand } from '@/data/sclac/kpi/selectors';

/**
 * How a set of measures stands, in one glance: the KPI kit's StatusSummary,
 * counted by the band word on the cards (so "Below target" in the watch tone
 * counts as below target), with the worst band's measures named.
 */
const KPI_ROWS: Array<[string, KitStatus]> = [
  ['Below target', 'bad'],
  ['Watch', 'warn'],
  ['On target', 'good'],
];
const KRI_ROWS: Array<[string, KitStatus]> = [
  ['Outside tolerance', 'bad'],
  ['Watch', 'warn'],
  ['Within tolerance', 'good'],
];

export interface BandSummaryProps {
  list: Measure[];
  kind?: 'KPI' | 'KRI';
  title?: string;
  footnote?: ReactNode;
  className?: string;
}

export default function BandSummary({ list, kind = 'KPI', title, footnote, className = '' }: BandSummaryProps) {
  const words = list.map((m) => bandWord(m, latestBand(m).band));
  const rows = kind === 'KRI' ? KRI_ROWS : KPI_ROWS;
  const segments = rows.map(([w, status]) => ({ key: w, label: w, status, count: words.filter((x) => x === w).length }));
  const other = list.length - segments.reduce((a, s) => a + s.count, 0);
  const unbanded = list.filter((m) => !rows.some(([w]) => w === bandWord(m, latestBand(m).band)));
  const worst = list.filter((m) => bandWord(m, latestBand(m).band) === rows[0][0]).slice(0, 4);
  return (
    <StatusSummary
      className={className}
      title={title ?? `${list.length} ${kind}s`}
      segments={[...segments, { key: 'none', label: 'No target', status: 'neutral', count: other }]}
      worst={{ label: rows[0][0], items: worst.map((m) => ({ label: m.name, to: `/kpi/${m.id}` })) }}
      footnote={
        other > 0 || footnote ? (
          <>
            {other > 0 ? `No target: ${unbanded.map((m) => m.name).join(', ')} (monitoring or baseline year).` : ''}
            {other > 0 && footnote ? ' ' : ''}
            {footnote}
          </>
        ) : null
      }
    />
  );
}
