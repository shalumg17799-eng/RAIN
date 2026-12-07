/**
 * Ask AI: Nancy's site views (requirements, "Courthouse comparison: site
 * views for work location risk and vacancies"). Aggregate only: a site's
 * staff figures are suppressed below the minimum group size, and differences
 * are shown with site size as a prompt for discussion, never as a ranking of
 * staff.
 */
import { measure } from './measures';
import { MIN_STAFF_GROUP, SITES, balance, rng, seedOf, type Site } from './places';

export type RiskRating = 'Low' | 'Moderate' | 'High';

/** The three sites assessed high risk in 2026. */
const HIGH = ['compton-courthouse', 'norwalk-courthouse', 'michael-d-antonovich-antelope-valley-courthouse'];

/** 22 of 36 sites assessed so far in 2026 on the rolling schedule: 11 low, 8 moderate, 3 high. */
export const WORK_LOCATION: Array<{ site: Site; rating: RiskRating | null; score: number | null }> = (() => {
  const order = SITES.filter((s) => !HIGH.includes(s.id)).sort((a, b) => rng(seedOf(`wl-${a.id}`))() - rng(seedOf(`wl-${b.id}`))());
  const low = new Set(order.slice(0, 11).map((s) => s.id));
  const moderate = new Set(order.slice(11, 19).map((s) => s.id));
  return SITES.map((s) => {
    const r = rng(seedOf(`wl-score-${s.id}`))();
    if (HIGH.includes(s.id)) return { site: s, rating: 'High' as const, score: Math.round((3.7 + r * 0.5) * 10) / 10 };
    if (moderate.has(s.id)) return { site: s, rating: 'Moderate' as const, score: Math.round((2.5 + r * 0.6) * 10) / 10 };
    if (low.has(s.id)) return { site: s, rating: 'Low' as const, score: Math.round((1.4 + r * 0.6) * 10) / 10 };
    return { site: s, rating: null, score: null };
  });
})();

export const assessed = () => WORK_LOCATION.filter((w) => w.rating);
export const averageRiskScore = () => {
  const a = assessed();
  return Math.round((a.reduce((x, w) => x + (w.score ?? 0), 0) / a.length) * 10) / 10;
};
export const lowOrModerateShare = () => {
  const a = assessed();
  return (a.filter((w) => w.rating !== 'High').length / a.length) * 100;
};

/** Each site's vacancy rate, balanced by staff so the sites roll up to the Court-wide rate. */
export const SITE_VACANCY = (() => {
  const total = measure('vacancy-rate').series.at(-1)!.value;
  const parts = SITES.map((s) => ({ site: s, weight: s.staff, offset: (rng(seedOf(`vac-${s.id}`))() - 0.5) * 7 }));
  return balance(total, parts).map((p) => ({ site: p.site, value: p.value, suppressed: p.site.staff < MIN_STAFF_GROUP }));
})();
