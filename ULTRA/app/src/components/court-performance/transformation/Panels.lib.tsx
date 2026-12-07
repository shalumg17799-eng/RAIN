/** Declarations split out of Panels.jsx to keep it under 400 lines; behaviour unchanged. */
import type { Bucket } from '@/data/sclac/transformation/tables';

/**
 * The tracker's chart panels (spec §4): one per KPI, in the spec's grid, plus
 * the benefits list KPI 1 names. Each chart drills to its records in the
 * drawer, and each has a text summary and a table view.
 */
export const signed = (n: number) => (n > 0 ? `+${n}` : String(n));

export const empty = (what: string) => <p className="rounded-lg bg-surface-2 px-3 py-4 text-center text-[12px] text-text-muted">No {what} in this view.</p>;

/** Bucket colours from the theme's chart palette; unranked is gray (spec §3). */
export const BUCKET_FILL: Record<Bucket, string> = {
  'Mandate or law': 'var(--color-chart-1)',
  'General order': 'var(--color-chart-3)',
  'Cost of delay': 'var(--color-chart-2)',
  'Vendor deadline': 'var(--color-chart-4)',
  'CEO or APJ priority': 'var(--color-chart-7)',
  Unranked: 'var(--color-text-muted)', // gray, dark enough for its white count (5.3:1)
};
