/**
 * The DoIT author's signal cards and prose have to agree with the constants.
 *
 * Sarah's story: the Maryland Resident Experience Survey closed overnight
 * with 212 responses (88% completion, 72% satisfaction, down 6 points); the
 * cleaning sweep proposes five fixes and leaves the 14 speeders to her. Her
 * Permit Renewal Feedback draft ships tomorrow (26 hours) with 8 of 9
 * questions answerable and one blocker (Q7), to the Permit Renewers list of
 * about 1,800.
 *
 * doitData.test.ts already pins the cleaning arithmetic, chip routing and the
 * draft's blocker count. This file pins what it does not: the signal metrics
 * and metric_text to the canonical constants, the prose that quotes them, the
 * cited sources, and the demo date.
 */
import { describe, it, expect } from 'vitest';

import signalsJson from './signals.json';
import flowsJson from './chatFlows.json';
import adminSignalsJson from '../admin/signals.json';
import dataSources from '../_shared/dataSources.json';
import {
  ACTIVE_SURVEYS,
  APPROVAL_QUEUE,
  CLEANING_FIXES,
  DISTRIBUTION_LISTS,
  SURVEY_1_FINDINGS,
  SURVEY_1_TOTAL,
} from '../_shared/constants';

type Signal = {
  id: string;
  metric_text: string;
  description: string;
  sources: string[];
  timestamp: string;
  metrics: Record<string, number>;
};

/** The DoIT demo morning: every signal is stamped 13 August 2026. */
const DEMO_TODAY = new Date('2026-08-13T23:59:59');

const signals = signalsJson as unknown as Signal[];
const adminSignals = adminSignalsJson as unknown as Signal[];
const flows = flowsJson as unknown as Record<string, { ai_message?: string }>;
const sig = (id: string) => signals.find((s) => s.id === id)!;
const msg = (key: string) => flows[key]?.ai_message ?? '';

describe('DoIT author — survey 1 results', () => {
  const s = () => sig('SIG-DOIT-AUTH-001');

  it('quotes the closed survey’s totals on the card and in every greeting', () => {
    expect(s().metrics.responses_total).toBe(SURVEY_1_TOTAL);
    expect(s().metric_text).toBe(`${SURVEY_1_TOTAL} responses · ${SURVEY_1_FINDINGS.completionPct}% completion`);
    expect(s().metrics.completion_rate_pct).toBe(SURVEY_1_FINDINGS.completionPct);
    expect(s().metrics.satisfaction_pct).toBe(SURVEY_1_FINDINGS.satisfactionPct);
    expect(s().metrics.satisfaction_delta_pts).toBe(SURVEY_1_FINDINGS.satisfactionDeltaPts);
    expect(s().description).toContain(`${SURVEY_1_TOTAL} responses`);
    for (const key of ['author_greeting', 'author_cleaning', 'author_results_all', 'author_greeting_draft_done']) {
      expect(msg(key), key).toContain(String(SURVEY_1_TOTAL));
    }
  });

  it('describes as many classes of fix as the cleaning card lists', () => {
    expect(CLEANING_FIXES).toHaveLength(5);
    expect(s().description).toContain('five classes of fix');
  });

  it('derives "14 responses is 7% of your sample" from the speeders row', () => {
    const speeders = CLEANING_FIXES.find((f) => f.key === 'speeders')!;
    const pct = Math.round((speeders.excludes / SURVEY_1_TOTAL) * 100);
    expect(pct).toBe(7);
    expect(msg('author_speeders')).toContain(`${speeders.excludes} responses is ${pct}% of your sample`);
    expect(msg('author_cleaning')).toContain(`${speeders.excludes} fast responses`);
  });

  it('names the incomplete count it says remain when nothing is cleaned', () => {
    const incomplete = CLEANING_FIXES.find((f) => f.key === 'incomplete')!;
    expect(incomplete.excludes).toBe(8);
    expect(msg('author_results_all')).toContain('eight abandoned starts');
  });
});

describe('DoIT author — the Permit Renewal draft', () => {
  const s = () => sig('SIG-DOIT-AUTH-002');

  it('ships at the same moment on the author’s card and the admin’s', () => {
    const admin = adminSignals.find((a) => a.id === 'SIG-DOIT-ADM-001')!;
    expect(s().metrics.hours_to_send).toBe(admin.metrics.hours_to_earliest);
    expect(s().description).toContain('tomorrow');
    expect(APPROVAL_QUEUE[0].launch).toBe('Tomorrow');
  });

  it('counts the same questions the approver will review', () => {
    expect(s().metrics.questions_total).toBe(APPROVAL_QUEUE[0].questions);
  });

  it('quotes the saved lists and their sizes exactly', () => {
    const permit = DISTRIBUTION_LISTS.find((l) => l.id === 'permit-renewers-2025')!;
    expect(APPROVAL_QUEUE[0].recipients).toBe(permit.contacts);
    expect(msg('author_q7_set')).toContain(`about ${permit.contacts.toLocaleString('en-US')} contacts`);
    const choose = msg('author_choose_list');
    expect(DISTRIBUTION_LISTS).toHaveLength(3);
    expect(choose).toContain('three saved distribution lists');
    for (const l of DISTRIBUTION_LISTS) {
      expect(choose, l.name).toContain(`${l.name} — ${l.contacts.toLocaleString('en-US')} contacts`);
    }
  });

  it('quotes the active-survey count the administrator sees', () => {
    expect(msg('author_my_surveys')).toContain(`${ACTIVE_SURVEYS} active surveys`);
  });
});

describe('DoIT author — sources and dates', () => {
  it('cites only sources the Data Sources page lists', () => {
    const names = new Set(dataSources.map((d) => d.name));
    for (const s of signals) for (const src of s.sources) expect(names.has(src), `${s.id} cites ${src}`).toBe(true);
  });

  it('stamps nothing after the demo morning', () => {
    for (const s of signals) expect(new Date(s.timestamp) <= DEMO_TODAY, s.id).toBe(true);
    for (const d of dataSources) expect(new Date(d.lastSync) <= DEMO_TODAY, d.name).toBe(true);
  });
});
