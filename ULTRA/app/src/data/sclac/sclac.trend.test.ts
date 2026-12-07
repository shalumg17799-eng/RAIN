/**
 * Business-aware trends (Oct 23 Solutions POC review): a KRI that rises is
 * worse and must read red, "even though it's going up". The tone follows the
 * measure's good direction, never the line's.
 */
import { describe, expect, it } from 'vitest';
import { MEASURES, measure } from './kpi/measures';
import { byPriority, deltaText, trendOf } from './kpi/trend';
import { kpisFor, krisFor } from './kpi/measures';
import { caseTypeView } from './kpi/breakdowns';
import { toneOfSeries } from '@/components/court-performance/kpi/viz/tone';

describe('trend tone follows the business meaning', () => {
  it('rising custody case aging and regrettable separations are worsening', () => {
    for (const id of ['custody-case-aging', 'regrettable-separation']) {
      const t = trendOf(measure(id));
      expect(t.dir, id).toBe('up');
      expect(t.tone, id).toBe('worsening');
      expect(t.word).toBe('Worsening');
    }
  });

  it('falling lower-is-better measures are improving', () => {
    for (const id of ['self-help-wait', 'judicial-threats', 'investigation-time']) {
      const t = trendOf(measure(id));
      expect(t.dir, id).toBe('down');
      expect(t.tone, id).toBe('improving');
    }
  });

  it('every directional move agrees with higherIsBetter', () => {
    for (const m of MEASURES) {
      const t = trendOf(m);
      if (t.tone !== 'improving' && t.tone !== 'worsening') continue;
      const good = (t.dir === 'up') === m.higherIsBetter;
      expect(t.tone, m.id).toBe(good ? 'improving' : 'worsening');
    }
  });

  it('measures with no good direction are never judged', () => {
    for (const id of ['workforce-diversity', 'internal-fill']) expect(['steady', 'neutral']).toContain(trendOf(measure(id)).tone);
  });

  it('civil clearance compares fiscal years, as its card does', () => {
    const t = trendOf(measure('clearance-rate'));
    expect(t.vs).toBe('vs FY 2023-24');
    expect(t.tone).toBe('worsening');
    expect(t.delta).toBe('−9 pts');
    const fam = caseTypeView(measure('clearance-rate'), 'family');
    expect(trendOf(measure('clearance-rate'), { values: fam.series, prior: fam.prior }).vs).toBe('vs FY 2023-24');
  });

  it('a change reads in the measure’s own unit', () => {
    expect(trendOf(measure('custody-case-aging')).delta).toBe('+30 defendants');
    expect(deltaText(measure('hearing-appearance'), 1)).toBe('+1 pt');
    expect(deltaText(measure('hearing-appearance'), -3)).toBe('−3 pts');
  });

  it('the tracker sparklines read their own good direction', () => {
    expect(toneOfSeries([20, 30], false)).toBe('worsening');
    expect(toneOfSeries([30, 20], false)).toBe('improving');
    expect(toneOfSeries([30, 30], true)).toBe('steady');
  });
});

describe('priority pulls the eye to what needs watching', () => {
  it("Jeff's KPI snapshot leads with below-target measures, not an HR one", () => {
    const top = byPriority(kpisFor('jeff'), 'Strategy office (OCSI)').slice(0, 3);
    expect(top.map((m) => m.id)).toEqual(expect.arrayContaining(['clearance-rate', 'tech-on-time']));
    expect(top[0].area).not.toBe('Human Resources');
  });

  it("Nancy's KPI snapshot leads with customer service training", () => {
    expect(byPriority(kpisFor('nancy'))[0].id).toBe('cs-training-coverage');
  });

  it('the KRI snapshot leads with compliance training', () => {
    expect(byPriority(krisFor('jeff'))[0].id).toBe('compliance-training');
  });
});
