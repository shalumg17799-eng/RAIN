import { Users, Briefcase, Calculator, Landmark } from 'lucide-react';

/** Plain constants and helpers for the stage cards, kept out of component files for fast refresh. */

export const AUDIENCE_ICON = { families: Users, business: Briefcase, preparers: Calculator, legislators: Landmark };

/** Audience colors: four distinct, all AA as text on their own tint. */
export const AUDIENCE_TONE = {
  preparers: { text: 'text-chart-3', bg: 'bg-chart-3/[0.08]', border: 'border-chart-3/25', bar: 'bg-chart-3', hex: 'var(--color-chart-3)' },
  business: { text: 'text-info-700', bg: 'bg-info-700/[0.08]', border: 'border-info-700/25', bar: 'bg-info-700', hex: 'var(--color-info-700)' },
  families: { text: 'text-brand', bg: 'bg-brand/[0.08]', border: 'border-brand/25', bar: 'bg-brand', hex: 'var(--color-brand)' },
  legislators: { text: 'text-warning-800', bg: 'bg-warning-800/[0.08]', border: 'border-warning-800/25', bar: 'bg-warning-800', hex: 'var(--color-warning-800)' },
};
