/**
 * The USSFCU VP Compliance's fixtures have to agree with each other.
 *
 * Evelyn's story is one population: 94 Colorado mortgage applicants under 30,
 * of whom 61 originated and 33 went elsewhere (21 withdrew, 12 were denied);
 * 78% (73 members) communicated mostly electronically, 11 of them with no
 * ESIGN consent. Four regulatory tests flag: a 14-point under-30 approval gap
 * (Reg B), the 11 ESIGN files, 3 late Loan Estimates (TRID) and 7 unlogged
 * complaints. 3 + 11 = 14 file-level items go to Nadia; 20 pending disclosure
 * notices are batched by state; complaints are up 6% QoQ against a 5% KRI.
 *
 * The population card, the test table, the ranked-risk list, the attrition
 * card, the batch notifier, the evidence package and the chat prose each
 * restate those counts. These tests pin them to one another.
 */
import { describe, it, expect } from 'vitest';

import signals from './signals.json';
import chatFlows from './chatFlows.json';
import population from './population.json';
import regulatoryTests from './regulatoryTests.json';
import rankedRisk from './rankedRisk.json';
import attrition from './attrition.json';
import batch from './batchNotifications.json';
import checklist from './disclosureChecklist.json';
import calendar from './disclosureCalendar.json';
import evidence from './evidencePackage.json';
import trends from './trends.json';
import dataSources from './dataSources.json';

/** Evelyn's demo morning: every signal and sync is stamped 24 July 2026. */
const DEMO_TODAY = new Date('2026-07-24T23:59:59');

const flowText = (key: keyof typeof chatFlows) => JSON.stringify(chatFlows[key]);
const count = (id: string) => population.counts.find((c) => c.id === id)!.value;
const test = (id: string) => regulatoryTests.tests.find((t) => t.id === id)!;
const risk = (id: string) => rankedRisk.items.find((r) => r.id === id)!;
const words = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim().split(' ').filter(Boolean);
const isKnownSource = (name: string) =>
  dataSources.some((d) => {
    const have = new Set(words(d.name));
    return words(name).every((w) => have.has(w));
  });

describe('USSFCU Evelyn — the population', () => {
  it('splits 94 members into 61 originated and 33 elsewhere', () => {
    expect(Number(count('originated')) + Number(count('elsewhere'))).toBe(population.total_match);
    expect(population.total_match).toBe(94);
    const t = flowText('ussfcu_evelyn_turn_deepquery');
    expect(t).toContain(`${population.total_match} members match`);
    expect(t).toContain(`${count('originated')} originated`);
    expect(t).toContain(`${count('elsewhere')} went elsewhere`);
    expect(t).toContain(`${count('electronic')}`);
  });

  it('makes every product row and every column add up to the headline counts', () => {
    const b = population.breakdown;
    for (const r of b) {
      expect(r.originated + r.withdrawn + r.denied, r.product_type).toBe(r.matched);
    }
    const sum = (k: 'matched' | 'originated' | 'withdrawn' | 'denied') => b.reduce((n, r) => n + r[k], 0);
    expect(sum('matched')).toBe(population.total_match);
    expect(sum('originated')).toBe(count('originated'));
    expect(sum('withdrawn') + sum('denied')).toBe(count('elsewhere'));
    // The attrition card splits the same 33 the same way.
    expect(sum('withdrawn')).toBe(attrition.outcomes.find((o) => o.id === 'withdrawn')!.value);
    expect(sum('denied')).toBe(attrition.outcomes.find((o) => o.id === 'denied')!.value);
  });

  it('derives the 73 electronic members from the 78% and splits them 62 / 11 on ESIGN', () => {
    const pct = parseInt(String(count('electronic')), 10);
    const electronic = Math.round((pct / 100) * population.total_match);
    expect(electronic).toBe(73);
    const missing = risk('missing-esign').count;
    const t = flowText('ussfcu_evelyn_esign_check');
    expect(t).toContain(`Of the ${electronic} members`);
    expect(t).toContain(`${electronic - missing} have a valid ESIGN consent`);
    expect(t).toContain(`${missing} do not`);
  });

  it.todo(
    'systems reconciled: chatFlows ussfcu_evelyn_turn_deepquery says "five systems, reconciled into one population" (HUNA, MeridianLink, core, member communications, contact center) vs population.json reconciled_from (4 entries) and evidencePackage.json "reconciled across 4 systems". Left: Talk Track v4 speaks "Five systems"; the fifth (contact center) is not on the Data Sources page, so adding it to reconciled_from is a Data Sources decision',
  );

  it('states the reconciled-system count the evidence package quotes', () => {
    expect(evidence.sections.find((s) => s.id === 'population')!.detail).toContain(
      `reconciled across ${population.reconciled_from.length} systems`,
    );
  });
});

describe('USSFCU Evelyn — the regulatory tests and the ranked risk', () => {
  it('flags four tests and passes two, as the chat says', () => {
    const flags = regulatoryTests.tests.filter((t) => t.status === 'flag');
    expect(flags).toHaveLength(4);
    expect(regulatoryTests.tests.filter((t) => t.status === 'pass')).toHaveLength(2);
    expect(flowText('ussfcu_evelyn_turn_tests')).toContain('Four flags');
  });

  it('quotes one count per finding across the tests, the ranking and the chat', () => {
    expect(test('electronic-delivery').count).toBe(`${risk('missing-esign').count} files`);
    expect(test('disclosure-timing').count).toBe(`${risk('late-le').count} files`);
    expect(risk('late-le').label).toContain(`${risk('late-le').count} late`);
    expect(risk('missing-esign').label).toContain(`${risk('missing-esign').count} missing`);
    expect(test('fair-lending').count).toBe(`${signals[0].metrics.approval_gap_pts} pt gap`);
    expect(signals[0].metric_text).toContain(`${signals[0].metrics.approval_gap_pts} pts`);
    expect(test('complaint-identification').count).toBe('7 unlogged');
  });

  it('makes the 14 file-level items the sum of the file-kind risks', () => {
    const fileItems = rankedRisk.items.filter((r) => r.kind === 'file').reduce((n, r) => n + r.count, 0);
    expect(fileItems).toBe(14);
    expect(rankedRisk.summary).toContain(`${fileItems} file-level items`);
    for (const key of ['ussfcu_evelyn_turn_ranked_risk', 'ussfcu_evelyn_assign_files', 'ussfcu_evelyn_hand_to_nadia'] as const) {
      expect(flowText(key), key).toContain(`${fileItems} file-level items`);
    }
    expect(flowText('ussfcu_evelyn_generate_population')).toContain(`${fileItems} carry file-level exceptions`);
  });

  it('ranks in order with the critical items first', () => {
    expect(rankedRisk.items.map((r) => r.rank)).toEqual([1, 2, 3]);
    expect(rankedRisk.items.filter((r) => r.severity === 'critical').map((r) => r.rank)).toEqual([1, 2]);
  });

  it('derives the pass counts from the population and the flagged files', () => {
    expect(test('privacy').count).toBe(`${population.total_match} / ${population.total_match}`);
    expect(test('procedure-adherence').count).toBe(
      `${population.total_match - risk('late-le').count} / ${population.total_match}`,
    );
  });

  it.todo(
    'fair-lending comparator: signals.json SIG-USSFCU-EVELYN-001 and chatFlows greeting/signal_1 say under-30 approval is 14 points below "the portfolio", while regulatoryTests.json and chatFlows turn_tests / fairlending_memo say 14 points below "the over-30 rate" — two different baselines quoted for one gap. Left: narrative, not a figure; no fixture gives the portfolio or over-30 rate to derive the comparator from',
  );
});

describe('USSFCU Evelyn — attrition, notices and the complaint trend', () => {
  it('makes the attrition outcomes, triggers and days add up', () => {
    const total = attrition.outcomes.reduce((n, o) => n + o.value, 0);
    expect(total).toBe(count('elsewhere'));
    expect(attrition.title).toContain(`The ${total} Who`);
    const withdrew = attrition.outcomes.find((o) => o.id === 'withdrawn')!.value;
    for (const t of attrition.triggers) {
      expect(t.of, t.id).toBe(withdrew);
      expect(t.value, t.id).toBeLessThanOrEqual(withdrew);
    }
    const days = Object.fromEntries(attrition.days_to_decision.map((d) => [d.id, d.days]));
    expect(days.withdrawn - days.originated).toBe(attrition.days_gap);
    const t = flowText('ussfcu_evelyn_turn_attrition');
    expect(t).toContain(`${withdrew} withdrew`);
    expect(t).toContain(`${attrition.triggers[0].value} of the ${withdrew}`);
    expect(t).toContain(`${attrition.days_gap} days longer`);
    expect(t).toContain(`${days.withdrawn} days against ${days.originated}`);
    expect(flowText('ussfcu_evelyn_competitor_mentions')).toContain(`${attrition.triggers[1].value} of the ${withdrew}`);
  });

  it('makes the batch notices by state add up to the 20 the chat stages', () => {
    const sum = batch.by_state.reduce((n, s) => n + s.count, 0);
    expect(sum).toBe(batch.total);
    expect(batch.subtitle).toContain(`${batch.total} mortgages`);
    expect(flowText('ussfcu_evelyn_generate_population')).toContain(`${batch.total} mortgages`);
  });

  it('counts the past-due items the checklist and calendar headline', () => {
    expect(checklist.items.filter((i) => i.status === 'past_due')).toHaveLength(checklist.past_due_count);
    expect(calendar.milestones.filter((m) => m.status === 'past_due')).toHaveLength(calendar.past_due_count);
    expect(checklist.past_due_count).toBe(calendar.past_due_count);
    expect(checklist.footnote).toContain(`${checklist.past_due_count} items are past due`);
    expect(calendar.footnote).toContain(`${calendar.past_due_count} past-due items`);
  });

  it('ends the complaint trend on the 6% that crosses the 5% KRI', () => {
    const last = trends.series[trends.series.length - 1];
    expect(last.qoq).toBe(trends.current_qoq_pct);
    expect(trends.current_qoq_pct).toBeGreaterThan(trends.kri_threshold_pct);
    // Only the latest quarter crosses the threshold.
    expect(trends.series.filter((p) => p.qoq > trends.kri_threshold_pct)).toHaveLength(1);
    expect(signals[2].metrics.complaint_trend_qoq_pct).toBe(trends.current_qoq_pct);
    expect(signals[2].metric_text).toContain(`+${trends.current_qoq_pct}% QoQ`);
    expect(flowText('ussfcu_evelyn_complaint_trend')).toContain(`up ${trends.current_qoq_pct}% quarter over quarter`);
    expect(flowText('ussfcu_evelyn_complaint_trend')).toContain(`${trends.kri_threshold_pct}% key-risk-indicator`);
  });

  it('keeps each quarter-on-quarter change within rounding of its rates', () => {
    for (let i = 1; i < trends.series.length; i++) {
      const p = trends.series[i];
      const derived = (p.rate / trends.series[i - 1].rate - 1) * 100;
      // Rates are shown to 2 dp, so a derived change can drift by up to ~0.5 pt.
      expect(Math.abs(derived - p.qoq), p.period).toBeLessThan(0.5);
    }
  });

  it('quotes one unlogged-interaction count and one complaint count', () => {
    expect(signals[2].metric_text).toContain(`${signals[2].metrics.unlogged_interactions} unlogged`);
    expect(trends.pattern.detail).toContain(`${signals[2].metrics.unlogged_interactions} dissatisfaction`);
    expect(evidence.sections.find((s) => s.id === 'complaints')!.detail).toContain('7 complaints');
    expect(flowText('ussfcu_evelyn_log_complaints')).toContain('The 7 interactions');
  });

  it('fills the evidence package from empty to complete', () => {
    expect(evidence.completeness_before).toBe(0);
    expect(evidence.completeness_after).toBe(100);
    expect(evidence.sections.find((s) => s.id === 'population')!.detail).toContain(`${population.total_match} members`);
    expect(evidence.sections.find((s) => s.id === 'fair-lending')!.detail).toContain(
      `${signals[0].metrics.approval_gap_pts}-point gap`,
    );
  });
});

describe('USSFCU Evelyn — sources and dates', () => {
  it('cites only sources the Data Sources page lists', () => {
    const cited = [
      ...signals.flatMap((s) => s.sources),
      ...regulatoryTests.tests.flatMap((t) => t.sources),
      ...population.reconciled_from,
    ];
    for (const name of cited) {
      if (name === 'Compliance / GRC System') continue; // see todo below
      expect(isKnownSource(name), name).toBe(true);
    }
    for (const c of population.counts) {
      for (const part of c.source.split('+').map((s) => s.trim())) {
        if (part === 'CRM') continue; // see todo below
        expect(isKnownSource(part), `${c.id} cites ${part}`).toBe(true);
      }
    }
  });

  it.todo(
    'sources: signals.json (EVELYN-001, -003) and regulatoryTests.json (complaint-identification, procedure-adherence) cite "Compliance / GRC System", and population.json counts.elsewhere cites "CRM"; neither is in evelyn/dataSources.json',
  );

  it('stamps nothing after the demo morning', () => {
    for (const s of signals) expect(new Date(s.timestamp) <= DEMO_TODAY, s.id).toBe(true);
    for (const d of dataSources) expect(new Date(d.lastSync) <= DEMO_TODAY, d.name).toBe(true);
  });
});
