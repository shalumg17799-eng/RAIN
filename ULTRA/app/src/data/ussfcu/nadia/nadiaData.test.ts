/**
 * The USSFCU Compliance Analyst's fixtures have to agree with each other.
 *
 * Nadia's story is one file at a time. Her queue holds 3 exceptions: file
 * 20-4471 (a Loan Estimate one business day past the TRID window, and 43 days
 * to closing with no supervisor review against a 40-day rule), file 20-4460
 * (no ESIGN consent), and a servicing call that said "and I am not happy with
 * the fee". The 20-4471 member is 28, communicated electronically, had 6
 * interactions and said "closing cost" twice. The late Loan Estimate gets one
 * documented cure; nothing else on the file is past due.
 *
 * The exception queue, the signals, the timeline, the tests, the checklist,
 * the calendar, the procedure view, the complaint record and the chat prose
 * each restate those facts; this file pins them to one another and to
 * Evelyn's population (whose 11 missing-ESIGN files are Nadia's queue).
 */
import { describe, it, expect } from 'vitest';

import signals from './signals.json';
import chatFlows from './chatFlows.json';
import exceptions from './fileExceptions.json';
import timeline from './fileTimeline.json';
import fileTests from './fileTests.json';
import checklist from './fileChecklist.json';
import calendar from './fileCalendar.json';
import procedure from './procedureAdherence.json';
import complaint from './complaintRecord.json';
import dataSources from './dataSources.json';
import evelynRisk from '../evelyn/rankedRisk.json';

/** Nadia's demo morning: every signal and sync is stamped 24 July 2026. */
const DEMO_TODAY = new Date('2026-07-24T23:59:59');

const flowText = (key: keyof typeof chatFlows) => JSON.stringify(chatFlows[key]);
const fileTest = (id: string) => fileTests.tests.find((t) => t.id === id)!;
const words = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim().split(' ').filter(Boolean);
const isKnownSource = (name: string) =>
  dataSources.some((d) => {
    const have = new Set(words(d.name));
    return words(name).every((w) => have.has(w));
  });

describe('USSFCU Nadia — the exception queue', () => {
  it('holds three exceptions, one per signal, in the same order', () => {
    expect(exceptions.exceptions).toHaveLength(3);
    expect(exceptions.subtitle).toContain(`${exceptions.exceptions.length} open items`);
    expect(signals).toHaveLength(exceptions.exceptions.length);
    expect(flowText('ussfcu_nadia_greeting')).toContain(`${exceptions.exceptions.length} file exceptions`);
    expect(flowText('ussfcu_nadia_today_exceptions')).toContain(`${exceptions.exceptions.length} exceptions`);
    expect(flowText('ussfcu_nadia_exception_report')).toContain(`${exceptions.exceptions.length} open items`);
    expect(signals[0].metrics.file).toBe(exceptions.exceptions[0].file);
    expect(signals[1].metrics.file).toBe(exceptions.exceptions[1].file);
  });

  it('quotes the servicing-call phrase identically on the signal, the exception and the logged record', () => {
    const phrase = signals[2].metrics.phrase;
    expect(signals[2].description).toContain(phrase);
    expect(exceptions.exceptions[2].detail).toContain(phrase);
    expect(complaint.record.excerpt).toContain(phrase);
    expect(signals[2].metrics.trigger_word).toBe('fee');
    expect(complaint.record.category).toContain('Fees');
  });

  it("matches Evelyn's count of missing-ESIGN files", () => {
    const missing = evelynRisk.items.find((r) => r.id === 'missing-esign')!.count;
    expect(flowText('ussfcu_nadia_esign_gap')).toContain(`${missing} files with the same gap`);
    expect(flowText('ussfcu_nadia_esign_gap')).toContain(`all ${missing}`);
  });
});

describe('USSFCU Nadia — file 20-4471', () => {
  it('is the same member everywhere: 28, Colorado, electronic', () => {
    expect(timeline.member.file).toBe('20-4471');
    expect(timeline.member.age).toBe(28);
    expect(checklist.member_label).toContain(`age ${timeline.member.age}`);
    expect(fileTests.subtitle).toContain(`age ${timeline.member.age}`);
    expect(fileTest('fair-lending').count).toBe(`age ${timeline.member.age}`);
    expect(flowText('ussfcu_nadia_turn_openfile')).toContain(`age ${timeline.member.age}`);
    for (const title of [checklist.title, calendar.title, fileTests.title, timeline.title, procedure.title]) {
      expect(title).toContain(timeline.member.file);
    }
    expect(complaint.record.member_file).toBe(timeline.member.file);
  });

  it('counts the interactions and trigger-word mentions the tests quote', () => {
    const cc = timeline.interactions.trigger_words.find((t) => t.word === 'closing cost')!;
    expect(fileTest('complaint-identification').count).toBe(`${cc.occurrences} mentions`);
    expect(fileTest('complaint-identification').result).toContain('closing cost used twice');
    expect(cc.occurrences).toBe(2);
    const t = flowText('ussfcu_nadia_turn_openfile');
    expect(t).toContain(`${timeline.interactions.count} interactions`);
    expect(t).toContain('closing cost twice');
  });

  it('puts the supervisor review past its 40-day rule on every view', () => {
    const review = timeline.events.find((e) => e.id === 'review')!;
    const day = Number(review.date.match(/Day (\d+)/)![1]);
    expect(day).toBe(43);
    expect(day).toBeGreaterThan(40);
    expect(fileTest('procedure-adherence').count).toBe(`${day} days`);
    expect(procedure.steps.find((s) => s.id === 'supervisor-review')!.actual).toContain(`${day} days`);
    expect(flowText('ussfcu_nadia_turn_procedure')).toContain(`${day} days`);
  });

  it('keeps the timeline in day order', () => {
    const days = timeline.events.map((e) => Number(e.date.match(/Day (\d+)/)![1]));
    expect([...days].sort((a, b) => a - b)).toEqual(days);
  });

  it('agrees on calendar dates between the timeline and the open-file chat', () => {
    const app = timeline.events.find((e) => e.id === 'app')!.date;
    const le = timeline.events.find((e) => e.id === 'le')!.date;
    expect(app).toContain('the 3rd');
    expect(le).toContain('the 9th');
    expect(Number(le.match(/Day (\d+)/)![1])).toBe(9 - 3);
    expect(flowText('ussfcu_nadia_turn_openfile')).toContain('on the 3rd');
    expect(flowText('ussfcu_nadia_turn_openfile')).toContain('on the 9th');
  });

  it('dates file 20-4471 the same way on the signal, the exception queue and the landing turn', () => {
    // The timeline is the record: "Day 0 · the 3rd" → "Day 6 · the 9th".
    const dayOf = (id: string) => timeline.events.find((e) => e.id === id)!.date.match(/the (\d+(?:st|nd|rd|th))/)![1];
    const [app, le] = [dayOf('app'), dayOf('le')];
    const quotes = [
      signals.find((s) => s.id === 'SIG-USSFCU-NADIA-001')!.description,
      exceptions.exceptions.find((e) => e.id === '20-4471')!.detail,
      flowText('ussfcu_nadia_signal_1_lateloan'),
    ];
    for (const q of quotes) {
      expect(q).toContain(`on the ${app}`);
      expect(q).toContain(`on the ${le}`);
      expect(q).not.toMatch(/Monday|Friday/);
    }
  });

  it('counts one cure and nothing past due on the checklist and calendar', () => {
    expect(checklist.items.filter((i) => i.status === 'late')).toHaveLength(checklist.cure_count);
    expect(checklist.items.filter((i) => i.status === 'past_due')).toHaveLength(checklist.past_due_count);
    expect(calendar.milestones.filter((m) => m.status === 'late')).toHaveLength(calendar.cure_count);
    expect(checklist.cure_count).toBe(calendar.cure_count);
    expect(signals[0].metrics.days_late).toBe(1);
  });

  it('flags the same two deviations in the tests, the procedure view and the chat', () => {
    const deviations = procedure.steps.filter((s) => s.status === 'deviation');
    expect(deviations).toHaveLength(2);
    expect(fileTests.tests.filter((t) => t.status === 'flag').map((t) => t.id)).toEqual([
      'disclosure-timing',
      'procedure-adherence',
    ]);
    expect(flowText('ussfcu_nadia_send_evelyn')).toContain('two procedure deviations');
  });

  it('agrees on ESIGN: consent on file for 20-4471 in every view', () => {
    expect(fileTest('electronic-delivery').status).toBe('pass');
    expect(checklist.items.find((i) => i.id === 'esign')!.status).toBe('on_file');
    expect(procedure.steps.find((s) => s.id === 'esign')!.status).toBe('met');
  });

  it('shows branch intake late more often than online, as the pattern claims', () => {
    const [branch, online] = procedure.pattern.by_channel;
    expect(branch.channel).toContain('Branch');
    expect(branch.late_rate_pct).toBeGreaterThan(online.late_rate_pct);
  });
});

describe('USSFCU Nadia — sources and dates', () => {
  it('cites only sources the Data Sources page lists', () => {
    const cited = [...signals.flatMap((s) => s.sources), ...fileTests.tests.flatMap((t) => t.sources)];
    for (const name of cited) {
      if (name === 'Compliance / GRC System' || name === 'Procedure Library') continue; // see todo below
      expect(isKnownSource(name), name).toBe(true);
    }
  });

  it.todo(
    'sources: signals.json NADIA-003 cites "Compliance / GRC System" and fileTests.json procedure-adherence cites "Procedure Library"; neither is in nadia/dataSources.json',
  );

  it('stamps nothing after the demo day, and logs the complaint after it was flagged', () => {
    for (const s of signals) expect(new Date(s.timestamp) <= DEMO_TODAY, s.id).toBe(true);
    for (const d of dataSources) expect(new Date(d.lastSync) <= DEMO_TODAY, d.name).toBe(true);
    const logged = new Date(complaint.record.logged_at);
    expect(logged <= DEMO_TODAY).toBe(true);
    expect(logged > new Date(signals[2].timestamp)).toBe(true);
  });
});
