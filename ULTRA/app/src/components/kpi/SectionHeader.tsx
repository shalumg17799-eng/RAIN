/**
 * KPI kit section header: a title, an optional one-line description, a status
 * strip (counts by status, in words) and a slot on the right for filters or
 * actions. Gives every KPI section the same rhythm, so a long page scans by
 * its headings.
 *
 * Props: title, description, counts [{ status, count, label }], right, id, as.
 */
import type { ReactNode } from 'react';
import { StatusBadge } from './Badges';
import type { KitStatus } from './tone';

/** One count in the status strip ("3 below target"). */
export interface SectionHeaderCount {
  status: KitStatus | string;
  count: number;
  label: string;
}

export interface SectionHeaderProps {
  title: ReactNode;
  description?: ReactNode;
  /** Counts by status; zero counts are left out. */
  counts?: SectionHeaderCount[];
  /** Filters or actions on the right. */
  right?: ReactNode;
  id?: string;
  /** The heading element. */
  as?: 'h2' | 'h3' | 'h4' | 'h5' | 'h6';
  className?: string;
}

export default function SectionHeader({ title, description, counts, right, id, as: H = 'h3', className = '' }: SectionHeaderProps) {
  return (
    <div className={`mb-2.5 flex flex-wrap items-end justify-between gap-x-3 gap-y-2 ${className}`}>
      <div className="min-w-0">
        <H id={id} className="text-[14px] font-bold leading-snug text-text">
          {title}
        </H>
        {description && <p className="mt-0.5 text-[12px] text-text-muted">{description}</p>}
      </div>
      <div className="flex flex-wrap items-center gap-1.5">
        {counts?.filter((c) => c.count).map((c) => (
          <StatusBadge key={c.label} status={c.status} label={`${c.count} ${c.label}`} />
        ))}
        {right}
      </div>
    </div>
  );
}
