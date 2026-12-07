/**
 * The Executive Briefing (SCLAC-Executive-Briefing-Plan.md): every figure on
 * a slide is the screens' figure, every owner is the registry's, and nothing
 * on it is a name, a calendar date, a confidence score or a tracker figure.
 */
import { describe, expect, it } from 'vitest';
import { SLIDE_IDS, countsOf, executiveBriefing, figure } from './kpi/briefing';
import { CLEARANCE } from './kpi/caseTypes';
import { MEASURES, kpisFor, krisFor, measure, ownerName } from './kpi/measures';
import { STORY, krisRaised, latestOf } from './kpi/selectors';
import { trendOf } from './kpi/trend';
import BANK from './kpi/briefingNarration.json';
import { makeChatResolver } from '@/components/decks/court-kpi-deck/presentationChat';
import { SLIDES } from '@/components/decks/court-kpi-deck/slides';

const PS = ['jeff', 'nancy'] as const;
// Next-step owners are areas from the registry, plus the CX program and Enterprise Risk Management (Oct 30 requirements: areas, not people).
const OWNERS = new Set([...MEASURES.map(ownerName), ...MEASURES.map((m) => m.area), 'Customer Experience Program', 'Enterprise Risk Management']);

describe('every figure is the screens’ figure', () => {
  it.each(PS)('%s: summary counts, hero and KRIs come from the selectors', (p) => {
    const b = executiveBriefing(p);
    expect(b.standing.kpis).toEqual(countsOf(kpisFor(p)));
    expect(b.standing.kris).toEqual(countsOf(krisFor(p)));
    expect(b.standing.kpis.below + b.standing.kpis.watch + b.standing.kpis.good + b.standing.kpis.none).toBe(kpisFor(p).length);
    // The deck leads with what it recommends.
    expect(b.standing.hero).toEqual(figure(measure(b.recommendation.options.find((o) => o.recommended)!.measureId)));
    expect(b.risks.kris.map((k) => k.id)).toEqual(krisRaised(p).map((m) => m.id));
    for (const k of b.risks.kris) expect(k.value).toBe(latestOf(measure(k.id)).value);
  });

  it.each(PS)('%s: the scorecard groups add up to every KPI', (p) => {
    const b = executiveBriefing(p);
    expect(b.scorecard.groups.reduce((a, g) => a + g.counts.total, 0)).toBe(kpisFor(p).length);
    expect(b.appendix.kpiRows).toHaveLength(kpisFor(p).length);
    expect(b.appendix.kriRows).toHaveLength(krisFor(p).length);
    for (const { f } of b.appendix.kpiRows) expect(f.value).toBe(latestOf(measure(f.id)).value);
  });

  it('Jeff (Oct 30): one recommendation, measuring interpreter demand in the Family Law pilot, with the three next steps and owners the spec names; the civil backlog is under "Also raise"', () => {
    const b = executiveBriefing('jeff');
    const cc = STORY.civilClearance();
    expect(b.recommendation.options[0]).toMatchObject({ recommended: true, measureId: 'interpreter-requests-filled', title: 'Measure interpreter demand in the Family Law pilot' });
    expect(b.recommendation.options.filter((o) => o.recommended)).toHaveLength(1);
    expect(b.recommendation.options[1]).toMatchObject({ title: 'The civil backlog', badge: 'Also raise' });
    expect(b.nextSteps.map((s) => s.owners)).toEqual([['Customer Experience Program'], ['Operations, Language Access Services'], ['Human Resources, Recruitment and Staffing']]);
    expect(b.nextSteps[0].title).toMatch(/interpreter need at intake/);
    expect(b.nextSteps[1].title).toMatch(/interpreter field required/);
    expect(b.nextSteps[2].title).toMatch(/counted demand in the interpreter staffing plan/);
    expect(b.evidence.findings[0].body).toContain('89%');
    // The civil backlog keeps its figures, now as a finding to raise.
    expect(b.evidence.findings[1].body).toContain(`${CLEARANCE.civil_unlimited.fy2324}% to ${CLEARANCE.civil_unlimited.fy2425}%`);
    expect(b.evidence.findings[1].body).toContain(`${cc.ageFrom} to ${cc.ageTo} days`);
    expect(b.trend.chart.points.at(-1)!.value).toBe(measure('interpreter-requests-filled').series.at(-1)!.value);
    expect(b.recommendation.stats[0].k).toBe('89%');
  });

  it('Nancy: the retention story reads the regrettable-separation series and the turnover band', () => {
    const b = executiveBriefing('nancy');
    const r = STORY.regrettable();
    expect(b.trend.chart.points.map((x) => x.value)).toEqual(measure('regrettable-separation').series.map((x) => x.value));
    expect(b.trend.rows[1].value).toBe(`${r.value}%`);
    expect(b.recommendation.options[0]).toMatchObject({ recommended: true, measureId: 'regrettable-separation' });
    expect(trendOf(measure('regrettable-separation')).tone).toBe('worsening');
  });

  it.each(PS)('%s: each option states the measure’s own value, band and trend', (p) => {
    for (const o of executiveBriefing(p).recommendation.options) {
      const f = figure(measure(o.measureId));
      expect(o.attrs.find((a) => a.l === 'Band')!.v).toBe(f.word);
      expect(o.attrs.find((a) => a.l === 'Trend')!.v).toContain(f.trend.word);
      expect(o.attrs.find((a) => a.l === 'Owner')!.v).toBe(f.owner);
    }
  });
});

describe('owners, sources and the trace', () => {
  it.each(PS)('%s: every next-step owner is in the registry, and every trace is the measure’s own', (p) => {
    const b = executiveBriefing(p);
    for (const s of b.nextSteps) for (const o of s.owners) expect(OWNERS.has(o), o).toBe(true);
    for (const l of b.lineage) {
      const m = measure(l.id);
      expect(l.source).toBe(m.instrument);
      expect(l.chain.find((n) => n.stage === 'Owner')!.system).toBe(ownerName(m));
      expect(l.value).toBe(latestOf(m).value);
    }
    expect(b.lineage.map((l) => l.id)).toContain(b.standing.hero.id);
  });
});

describe('what the briefing never says', () => {
  const text = (p: (typeof PS)[number]) => JSON.stringify(executiveBriefing(p));
  it.each(PS)('%s: no staff or Radiant names, no calendar dates, no confidence scores, no tracker figures', (p) => {
    const t = text(p);
    expect(t).not.toMatch(/Susanna|Veronica|Yvonne|Tram-Quon|Chiang|Richard|Beth|Lam\b|Venkat|Radiant|Prafull|Shobhit/);
    expect(t).not.toMatch(/\b(January|February|March|April|May|June|July|August|September|October|November|December) \d{1,2},? \d{4}\b/);
    // "Public confidence" is a measure; a confidence score on a figure is what must not appear.
    expect(t).not.toMatch(/\d+% confidence|confidence score/i);
    expect(t).not.toMatch(/synthetic|P-\d{3}|value realized|portfolio health/i);
    // The CX program's own facts stay out (format only, decision 1).
    expect(t).not.toMatch(/Family Law focus|ORIGINS|34 interviews|4\.52/);
  });
});

describe('the deck works as a deck', () => {
  it.each(PS)('%s: one slide per id, a talk track for each, and a chat answer for every anticipated question', (p) => {
    const b = executiveBriefing(p);
    expect(SLIDES).toHaveLength(SLIDE_IDS.length);
    for (const id of SLIDE_IDS) expect(b.narration[id], id).toBeTruthy();
    const chat = makeChatResolver(b.chat, SLIDE_IDS);
    for (const { q } of b.appendix.qa) expect((chat.resolve(q, 'a3') as { isDefault?: boolean }).isDefault, q).toBeUndefined();
    expect(chat.findById('g_owners')).not.toBeNull();
    expect(chat.resolve('where do these numbers come from', 'risks').action).toBe('lineage');
    expect(b.closing.steps).toHaveLength(b.nextSteps.length);
  });

  it.each(PS)('%s: the talk track is short enough to present', (p) => {
    const b = executiveBriefing(p);
    // About 150 spoken words a minute: the eight main slides fit in a 15-minute SET slot.
    const words = SLIDE_IDS.slice(0, 8).reduce((a, id) => a + b.narration[id].split(/\s+/).length, 0);
    expect(words).toBeLessThan(150 * 15);
  });
});

describe('the ElevenLabs narration bank', () => {
  // api/_tts.js only speaks this frozen copy; regenerate it with
  // `npx vite-node scripts/generate-sclac-narration.ts` when the script changes.
  it.each(PS)('%s: the proxy reads exactly what the transcript shows', (p) => {
    expect(BANK.narration[p]).toEqual(executiveBriefing(p).narration);
  });
});
