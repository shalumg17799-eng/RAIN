import type { ComponentProps } from 'react';
import { TrendBadge } from '@/components/kpi';
import type { Trend } from '@/data/sclac/kpi/trend';

export interface TrendPillProps extends Omit<ComponentProps<typeof TrendBadge>, 'trend'> {
  trend: Trend | null | undefined;
}

/**
 * The trend in one glance (Oct 23 review): the KPI kit's TrendBadge, fed by
 * `trendOf`. A measure with nothing to compare against shows no pill.
 */
export default function TrendPill({ trend, ...rest }: TrendPillProps) {
  if (!trend || (!trend.delta && trend.word === 'No comparison yet')) return null;
  return <TrendBadge trend={trend} {...rest} />;
}
