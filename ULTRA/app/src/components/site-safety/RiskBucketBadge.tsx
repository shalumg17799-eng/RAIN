/**
 * RiskBucketBadge — the four risk buckets every TrackLynk finding is framed in.
 *
 * Deliberately NOT brand-tinted. The product brand is coral, and on a safety
 * product a coral badge next to a coral button reads as chrome rather than as
 * risk. Each bucket owns a distinct hue so a "safety" flag can never be mistaken
 * for a primary action.
 */
import { ShieldAlert, HeartPulse, Wrench, Scale } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';

interface BucketMeta {
  label: string;
  icon: LucideIcon;
  classes: string;
  dot: string;
}

/** Keyed by `RiskBucket` (data/aramco/types); fixtures carry the bucket as a plain string. */
const BUCKETS: Record<string, BucketMeta | undefined> = {
  safety: {
    label: 'Safety',
    icon: ShieldAlert,
    classes: 'bg-critical-50 text-critical-800 border-critical-200',
    dot: 'bg-critical-700',
  },
  health: {
    label: 'Health',
    icon: HeartPulse,
    classes: 'bg-warning-50 text-warning-800 border-warning-200',
    dot: 'bg-warning-600',
  },
  equipment: {
    label: 'Equipment',
    icon: Wrench,
    classes: 'bg-info-50 text-info-800 border-info-200',
    dot: 'bg-info-600',
  },
  compliance: {
    label: 'Compliance',
    icon: Scale,
    classes: 'bg-category1-50 text-category1-800 border-category1-200',
    dot: 'bg-category1-600',
  },
};

export interface RiskBucketBadgeProps {
  bucket: string;
  size?: 'sm' | 'md' | 'lg';
  withIcon?: boolean;
  className?: string;
}

export default function RiskBucketBadge({ bucket, size = 'md', withIcon = true, className = '' }: RiskBucketBadgeProps) {
  const meta = BUCKETS[bucket];
  if (!meta) return null;
  const Icon = meta.icon;
  const sizing =
    size === 'sm'
      ? 'text-[9.5px] px-1.5 py-0.5 gap-1'
      : size === 'lg'
      ? 'text-[12px] px-2.5 py-1 gap-1.5'
      : 'text-[10.5px] px-2 py-0.5 gap-1';
  const iconSize = size === 'lg' ? 'w-3.5 h-3.5' : size === 'sm' ? 'w-2.5 h-2.5' : 'w-3 h-3';

  return (
    <span
      className={`inline-flex items-center rounded-full border font-semibold uppercase tracking-wide whitespace-nowrap ${meta.classes} ${sizing} ${className}`}
    >
      {withIcon ? <Icon className={`${iconSize} flex-shrink-0`} /> : <span className={`w-1.5 h-1.5 rounded-full flex-shrink-0 ${meta.dot}`} />}
      {meta.label}
    </span>
  );
}
