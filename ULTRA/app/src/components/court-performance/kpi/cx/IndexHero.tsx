import { Gauge } from 'lucide-react';
import { HeroMetric } from '@/components/kpi';
import { FAMILY, headline, indexSeries } from '@/data/sclac/kpi/experience';
import { LATEST_Q, directionWord, fmtIndex, indexTrend, quarterRange, statusOf } from './kit';

/**
 * The CX Director's first card (Oct 30 requirements): the Family Law index at
 * 99, holding steady, with court users who need an interpreter in another
 * language at 92 and falling behind. The kit's HeroMetric, fed by the index.
 */
export default function IndexHero() {
  const h = headline('family', 'all');
  const other = indexSeries('family', 'other');
  return (
    <HeroMetric
      eyebrow="Court Experience Index · Family Law pilot"
      title="Family Law court users"
      to="/cx-program"
      figure={fmtIndex(h.value)}
      words="index"
      period={LATEST_Q}
      status={statusOf(h.direction)}
      statusLabel={directionWord(h.direction)}
      trend={indexTrend(h.series, h.direction)}
      why={`Court users who need an interpreter in a language other than English or Spanish are at ${FAMILY.other()}, and falling behind.`}
      detail={`${h.coverage}. Baseline Oct 2024 to Sep 2025 = 100.`}
      series={h.series}
      target={100}
      seriesFrom={quarterRange().split(' to ')[0]}
      seriesTo={quarterRange().split(' to ')[1]}
      actions={[{ label: 'Open the Experience Index', to: '/cx-program', icon: Gauge, primary: true }, { label: `Other languages: ${fmtIndex(other[other.length - 1])}`, to: '/cx-program' }]}
    />
  );
}
