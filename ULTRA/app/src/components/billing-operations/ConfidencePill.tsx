/**
 * ConfidencePill — one confidence score, tiered the way the platform tiers it.
 *
 * The colour is not decoration: it is the auto-resolve decision. Green means
 * the platform would resolve this without a human, amber means it routes to an
 * operator, red means SME escalation. Using the admin's own thresholds here
 * (rather than an arbitrary 80/60 split) is what makes the operator's table and
 * the admin's slider the same story told twice.
 */
import { THRESHOLD_DEFAULTS } from '@/data/att/_shared/constants';

export interface ConfidencePillProps {
  /** A percentage, as a number or a numeric string. */
  value?: number | string | null;
  thresholds?: { high: number; medium: number };
  size?: 'sm' | 'md';
  showTier?: boolean;
}

export default function ConfidencePill({ value, thresholds = THRESHOLD_DEFAULTS, size = 'md', showTier = false }: ConfidencePillProps) {
  if (value == null) return null;
  const n = typeof value === 'string' ? parseFloat(value) : value;

  const tier = n >= thresholds.high ? 'high' : n >= thresholds.medium ? 'medium' : 'low';
  const style = {
    high: 'bg-success-50 text-success-800 border-success-200',
    medium: 'bg-warning-50 text-warning-800 border-warning-200',
    low: 'bg-critical-50 text-critical-800 border-critical-200',
  }[tier];
  const tierLabel = { high: 'Auto-resolve', medium: 'Operator review', low: 'SME escalation' }[tier];
  const sizing = size === 'sm' ? 'text-[9.5px] px-1.5 py-0.5' : 'text-[11px] px-2 py-0.5';

  return (
    <span
      title={`${n}% — ${tierLabel} tier (high ≥${thresholds.high}%, medium ${thresholds.medium}–${thresholds.high - 1}%)`}
      className={`inline-flex items-center gap-1 rounded-full border font-bold tabular-nums whitespace-nowrap ${style} ${sizing}`}
    >
      {n}%
      {showTier && <span className="font-medium opacity-75">· {tierLabel}</span>}
    </span>
  );
}
