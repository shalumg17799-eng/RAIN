/**
 * The Oct 23 Solutions POC review, as rules (see SCLAC-POC-Review-Oct23-Plan.md):
 * short text that leads to the visual, never a wall of text; the briefing
 * keeps every story pattern without saying anything twice.
 */
import { describe, expect, it } from 'vitest';
import type { PersonaManifest } from '@core/types';
import jeff from '@/markets/sled/clients/sclac/personas/jeff/manifest';
import nancy from '@/markets/sled/clients/sclac/personas/nancy/manifest';
import { splitSentences } from './kpi/flows';
import type { TrackerFlow } from './transformation/flows';
import { resolveFlowKey } from '@core/engine/chatFlowEngine';
import { briefingTalkTrack, executiveBriefing } from './kpi/briefing';
import { measure } from './kpi/measures';
import { attentionCards, briefingNotes, briefingSummary, krisRaised, latestOf } from './kpi/selectors';
import { BRIEFING_OPEN_EVENT } from '@/components/decks/court-kpi-deck/events';

const PERSONAS: Array<[string, PersonaManifest]> = [
  ['jeff', jeff],
  ['nancy', nancy],
];

describe('F1, F2, F15: short text, then the visual', () => {
  it.each([
    ['cx', false],
    ['jeff', false],
    ['jeff', true],
    ['nancy', false],
    ['nancy', true],
  ] as const)('%s (notes approved: %s): the introduction is two short sentences', (p, shared) => {
    const t = briefingSummary(p, { shared });
    expect(splitSentences(t).length).toBeLessThanOrEqual(2);
    expect(t.length).toBeLessThanOrEqual(160);
  });

  it.each(['jeff', 'nancy'] as const)('%s: each attention card and note is one line', (p) => {
    for (const c of attentionCards(p)) {
      expect(splitSentences(c.body), c.id).toHaveLength(1);
      expect(c.body.length, c.id).toBeLessThanOrEqual(170);
    }
    for (const n of briefingNotes(p)) expect(splitSentences(n.text)).toHaveLength(1);
  });

  it.each(PERSONAS)('%s: no answer is a wall of text', (_, m) => {
    for (const [key, f] of Object.entries(m.flows.chatFlows)) {
      const t = f.ai_message ?? '';
      expect(splitSentences(t).length, key).toBeLessThanOrEqual(2);
      expect(t.length, key).toBeLessThanOrEqual(260);
    }
  });

  it('every tracker answer leads with one sentence; the detail sits in key points', () => {
    for (const [key, f] of Object.entries(jeff.flows.chatFlows).filter(([k]) => k.startsWith('tr_'))) {
      const t = f as TrackerFlow;
      expect(splitSentences(t.ai_message ?? ''), key).toHaveLength(1);
      expect((t.ai_message ?? '').length, key).toBeLessThanOrEqual(200);
    }
  });
});

describe('F16: the SET presentation is the last turn', () => {
  it.each(PERSONAS)('%s: typed requests reach it, and the manifest opens it over the page', (p, m) => {
    const key = p === 'jeff' ? 'kj_deck' : 'kn_deck';
    for (const q of ['Create my SET presentation', 'Make me a presentation for SET', 'Can you build slides for my report?', 'Write a talk track for the SET meeting']) {
      const raw = resolveFlowKey(m.flows, q).flowKey as string;
      expect(raw, q).toBe(key);
    }
    expect(m.features?.overlayOpenEvent).toBe(BRIEFING_OPEN_EVENT);
    expect(m.overlayComponent).toBeTruthy();
    expect(splitSentences(m.flows.chatFlows[key].ai_message ?? '')).toHaveLength(1);
  });

  it.each(['jeff', 'nancy'] as const)('%s: the briefing leads with the scorecard’s hero and lists the raised KRIs', (p) => {
    const b = executiveBriefing(p);
    expect(b.standing.hero.id).toBe(b.recommendation.options[0].measureId);
    expect(b.recommendation.options[0].recommended).toBe(true);
    expect(b.risks.kris.map((x) => x.id)).toEqual(krisRaised(p).map((x) => x.id));
    expect(b.standing.hero.value).toBe(latestOf(measure(b.standing.hero.id)).value);
    // KPIs and KRIs only: no tracker figures, so no synthetic label.
    expect(briefingTalkTrack(b)).not.toMatch(/synthetic|portfolio|P-\d{3}/i);
  });

  it("Jeff's hero is not an HR measure (Beth: lean into his own office)", () => {
    expect(measure(executiveBriefing('jeff').standing.hero.id).area).not.toBe('Human Resources');
  });
});

describe('the presentation request never jumps a decline or a data question', () => {
  const route = (m: PersonaManifest, q: string) => resolveFlowKey(m.flows, q).flowKey as string;
  it.each(PERSONAS)('%s: declines and ordinary questions stay where they were', (p, m) => {
    const deck = p === 'jeff' ? 'kj_deck' : 'kn_deck';
    expect(route(m, 'Make a slide on the budget')).toBe('decline_keepout');
    expect(route(m, 'Make a presentation listing which employees are out of compliance')).toBe('decline_individual');
    expect(route(m, 'What is on deck for next month?')).not.toBe(deck);
    expect(route(m, 'Show me the presentation of the clearance rate')).not.toBe(deck);
    if (p === 'nancy') expect(route(m, 'Should we propose a change to attendance in the talk track?')).toBe('decline_labor');
    for (const q of ['Create my SET presentation', 'Prepare the executive briefing', 'Draft slides for SET']) expect(route(m, q), q).toBe(deck);
  });
});

describe('Oct 26 feedback: Family Law first, counts that add up', () => {
  it('Time to Disposition leads with Family Law, the pilot', () => {
    const ttd = measure('time-to-disposition');
    expect(ttd.trendLabel).toBe('Family Law Time to Disposition');
    expect(latestOf(ttd).value).toBe('Family Law 70% within 12 months');
  });

  it.each(['jeff', 'nancy'] as const)('%s: the briefing counts add up to every KPI', (p) => {
    const k = executiveBriefing(p).standing.kpis;
    expect(k.below + k.watch + k.good + k.none).toBe(k.total);
    if (k.none) expect(executiveBriefing(p).narration.standing).toMatch(/monitoring measures? with no target/);
  });

  it('the scorecard answer names the KPI with no target, so its counts reach the total', () => {
    const f = jeff.flows.chatFlows.kj_scorecard as { ai_message: string; lead: string };
    const nums = (t: string) => [...t.matchAll(/(\d+) (?:are )?(?:on target|in watch|below target)/g)].map((x) => Number(x[1]));
    const total = Number(f.lead.match(/your (\d+) KPIs/)![1]);
    expect(nums(f.lead).reduce((a, b) => a + b, 0) + 1).toBe(total);
    expect(f.lead).toMatch(/Workforce Diversity Representation is a monitoring measure with no target/);
  });

  it('the division space opens on Division Two, Family Law', () => {
    const f = jeff.flows.chatFlows.kj_division as { card: { divisionId: string }; lead: string };
    expect(f.card.divisionId).toBe('D2');
    expect(f.lead).toMatch(/^Here is Division Two, Family Law/);
  });
});
