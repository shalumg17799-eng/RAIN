/**
 * The director's cross-team Q2 overtime budget, in dollars, shaped for the
 * overtime budget card's `director` variant. Every figure is read from
 * director_metrics.json `budget`, so the card, the DIR-003 signal and the
 * chat quote the same numbers.
 */
import directorMetrics from './director_metrics.json';

const b = directorMetrics.budget;
const k = (n: number) => `$${Math.round(n / 1000)}K`;

export const DIRECTOR_OVERTIME_BUDGET = {
  usedPct: Math.round((b.spent_to_date / b.q2_total) * 100),
  weeksLeft: b.weeks_remaining,
  spent: k(b.spent_to_date),
  total: k(b.q2_total),
  projectedPct: b.projected_pct,
  projectedEnd: k(b.projected_end),
  over: k(b.projected_end - b.q2_total),
  drivers: b.drivers.map((d) => ({ label: d.team, amount: k(d.amount), pct: d.share })),
};
