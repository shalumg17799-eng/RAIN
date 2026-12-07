/**
 * The KPI kit: reusable, tenant-neutral components for KPI and KRI reporting
 * (first used by SCLAC's Ask the KPI). Token-only styling, data through
 * props, no imports from any tenant. Status is 'good' | 'warn' | 'bad' |
 * 'neutral'; a trend is { dir, tone, delta, vs, word } where tone follows
 * whether the move is good for the organisation, not its direction.
 */
export { StatusBadge, TrendBadge } from './Badges';
export { default as Sparkline } from './Sparkline';
export { default as TargetBar } from './TargetBar';
export { default as MetricCard } from './MetricCard';
export { default as HeroMetric } from './HeroMetric';
export { default as StatusSummary } from './StatusSummary';
export { default as TrendChart } from './TrendChart';
export { default as PeerBar } from './PeerBar';
export { default as Select } from './Select';
export { default as SectionHeader } from './SectionHeader';
export { default as KpiTable } from './KpiTable';
export { STATUS, TREND_TEXT, TREND_PILL, TREND_VAR, STATUS_VAR, toneOfSeries } from './tone';
