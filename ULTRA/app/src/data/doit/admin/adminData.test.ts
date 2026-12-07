/**
 * The DoIT administrator's signal cards and prose have to agree with the
 * constants.
 *
 * Marcus's story: two surveys wait on his sign-off (Permit Renewal Feedback,
 * 9 questions to ~1,800, tomorrow; Service Center Exit Survey, 6 questions to
 * ~420, Thursday). Across six resident-experience surveys on four platforms
 * (1,433 responses), wait times are cited in 41% of open text and lead the
 * themes in four; satisfaction fell from 80% to 72%. Western is the outlier at
 * 58%. One data-quality flag — 22 responses, 12% of a 178-response survey, in
 * a 40-minute window — moves that survey's score by about three points if
 * excluded, so he decides.
 *
 * doitData.test.ts already pins chip routing, the briefing variants and the
 * flag's denominator. This file pins every signal metric, metric_text and
 * quoted figure to the canonical constants, the cited sources and the date.
 */
import { describe, it, expect } from 'vitest';

import signalsJson from './signals.json';
import flowsJson from './chatFlows.json';
import authorFlowsJson from '../author/chatFlows.json';
import dataSources from '../_shared/dataSources.json';
import {
  ACTIVE_SURVEYS,
  APPROVAL_QUEUE,
  CROSS_SURVEY,
  CROSS_SURVEY_TOTAL,
  DATA_QUALITY_FLAG,
  DATA_QUALITY_FLAG_PCT,
  PORTFOLIO_SURVEYS,
  REGIONAL_BREAKDOWN,
} from '../_shared/constants';

type Signal = {
  id: string;
  metric_text: string;
  description: string;
  sources: string[];
  timestamp: string;
  metrics: Record<string, number>;
};
type Flow = { ai_message?: string; data_sources_used?: string[] };

/** The DoIT demo morning: every signal is stamped 13 August 2026. */
const DEMO_TODAY = new Date('2026-08-13T23:59:59');

const signals = signalsJson as unknown as Signal[];
const flows = flowsJson as unknown as Record<string, Flow>;
const authorFlows = authorFlowsJson as unknown as Record<string, Flow>;
const sig = (id: string) => signals.find((s) => s.id === id)!;
const msg = (key: string) => flows[key]?.ai_message ?? '';
const num = (n: number) => n.toLocaleString('en-US');

describe('DoIT admin — the approval queue', () => {
  const s = () => sig('SIG-DOIT-ADM-001');

  it('totals the queue the card summarises', () => {
    expect(s().metrics.pending).toBe(APPROVAL_QUEUE.length);
    expect(s().metric_text).toContain(`${APPROVAL_QUEUE.length} pending`);
    expect(s().metrics.questions_total).toBe(APPROVAL_QUEUE.reduce((n, a) => n + a.questions, 0));
    expect(s().metrics.recipients_total).toBe(APPROVAL_QUEUE.reduce((n, a) => n + a.recipients, 0));
  });

  it('describes each queued survey with its own name, author, size and audience', () => {
    for (const a of APPROVAL_QUEUE) {
      expect(s().description, a.id).toContain(a.name);
      expect(s().description, a.id).toContain(a.author);
      expect(s().description, a.id).toContain(`${a.questions} questions`);
      expect(s().description, a.id).toContain(`~${num(a.recipients)}`);
    }
    expect(msg('admin_survey_1')).toContain(`about ${num(APPROVAL_QUEUE[0].recipients)}`);
    expect(msg('admin_survey_1')).toContain('Nine questions');
    expect(msg('admin_survey_2')).toContain(`about ${num(APPROVAL_QUEUE[1].recipients)}`);
    expect(msg('admin_survey_2')).toContain('Six questions');
    expect(msg('admin_survey_2')).toContain(APPROVAL_QUEUE[1].launch);
  });
});

describe('DoIT admin — the cross-survey wait-time theme', () => {
  const s = () => sig('SIG-DOIT-ADM-002');

  it('quotes the portfolio’s own counts', () => {
    expect(s().metrics.surveys).toBe(PORTFOLIO_SURVEYS.length);
    expect(s().metrics.surveys).toBe(CROSS_SURVEY.surveysInScope);
    expect(s().metrics.responses).toBe(CROSS_SURVEY_TOTAL);
    expect(s().metrics.share_pct).toBe(CROSS_SURVEY.waitTimesSharePct);
    expect(s().metrics.delta_pct).toBe(CROSS_SURVEY.waitTimesDeltaPct);
    expect(s().metrics.top_theme_in).toBe(CROSS_SURVEY.topThemeIn);
    expect(s().metric_text).toContain(`${CROSS_SURVEY.waitTimesSharePct}% of open-text`);
    expect(s().description).toContain(`${CROSS_SURVEY.waitTimesSharePct}%`);
    expect(msg('admin_greeting')).toContain(`${CROSS_SURVEY.topThemeIn} of your ${CROSS_SURVEY.topThemeOf} resident surveys`);
    expect(msg('admin_picker')).toContain(`the ${CROSS_SURVEY.surveysInScope} resident-experience surveys`);
  });

  it('counts the platforms and authors the prose names', () => {
    const platforms = new Set(PORTFOLIO_SURVEYS.map((p) => p.platform));
    const authors = new Set(PORTFOLIO_SURVEYS.map((p) => p.author));
    expect(platforms.size).toBe(4);
    expect(authors.size).toBe(4);
    expect(s().description).toContain('four platforms');
    expect(msg('admin_results')).toContain('four platforms, four different authors');
    expect(s().sources).toHaveLength(platforms.size);
  });

  it('derives the satisfaction fall from its start and end', () => {
    const fall = CROSS_SURVEY.satisfactionStart - CROSS_SURVEY.satisfactionEnd;
    expect(msg('admin_trend')).toContain(`fallen ${fall} points`);
    expect(msg('admin_trend')).toContain(`from ${CROSS_SURVEY.satisfactionStart}% to ${CROSS_SURVEY.satisfactionEnd}%`);
  });

  it('quotes the Q1 wait-time rise in the unit the constant, the card and the signal use', () => {
    // CROSS_SURVEY.waitTimesDeltaPct is a percent ("+9%" on CrossSurveyInsightCard, "up 9% vs Q1" on the signal).
    const rise = `${CROSS_SURVEY.waitTimesDeltaPct}%`;
    expect(s().metric_text).toContain(`up ${rise} vs Q1`);
    const quoting = Object.entries(flows).filter(([, f]) => /on Q1/.test(f.ai_message ?? ''));
    expect(quoting.map(([k]) => k)).toContain('admin_greeting');
    for (const [k, f] of quoting) {
      expect(f.ai_message, k).toContain(`up ${rise} on Q1`);
      expect(f.ai_message, k).not.toMatch(/\d+ points on Q1/);
    }
  });

  it('quotes one active-survey count to both personas', () => {
    expect(msg('admin_picker')).toContain(`All ${ACTIVE_SURVEYS} active`);
    expect(msg('admin_both_approved')).toContain(`${ACTIVE_SURVEYS} active surveys`);
    expect(msg('__default__')).toContain(`${ACTIVE_SURVEYS} active surveys`);
    expect(authorFlows.author_my_surveys?.ai_message).toContain(`${ACTIVE_SURVEYS} active surveys`);
  });
});

describe('DoIT admin — the regional outlier', () => {
  const s = () => sig('SIG-DOIT-ADM-003');

  it('carries the regional breakdown unchanged', () => {
    for (const r of REGIONAL_BREAKDOWN) {
      expect(s().metrics[r.region.toLowerCase()], r.region).toBe(r.pct);
      expect(s().description, r.region).toContain(`${r.region}${r.region === 'Western' ? ' sits at' : ''} ${r.pct}%`);
    }
  });

  it('makes "nineteen points clear" and "more than double the lowest" true of the rows', () => {
    const [first, second] = [...REGIONAL_BREAKDOWN].sort((a, b) => b.pct - a.pct);
    const lowest = Math.min(...REGIONAL_BREAKDOWN.map((r) => r.pct));
    expect(first.pct - second.pct).toBe(19);
    expect(first.pct).toBeGreaterThan(lowest * 2);
    expect(s().metric_text).toBe(`${first.region} ${first.pct}% · next highest ${second.pct}%`);
    expect(REGIONAL_BREAKDOWN.filter((r) => r.outlier).map((r) => r.region)).toEqual([first.region]);
  });
});

describe('DoIT admin — the data-quality flag', () => {
  const s = () => sig('SIG-DOIT-ADM-004');

  it('quotes the flagged count, share and window the constants derive', () => {
    expect(s().metrics.flagged).toBe(DATA_QUALITY_FLAG.responses);
    expect(s().metric_text).toBe(`${DATA_QUALITY_FLAG.responses} responses · ${DATA_QUALITY_FLAG_PCT}% of the dataset`);
    expect(s().description).toContain(`${DATA_QUALITY_FLAG_PCT}% of that survey`);
    expect(DATA_QUALITY_FLAG.reason).toContain(`${s().metrics.window_minutes} minutes`);
    expect(s().description).toContain(`${s().metrics.window_minutes}-minute window`);
  });

  it('stores the flag share the card prints, derived from 22 of 178', () => {
    expect(DATA_QUALITY_FLAG_PCT).toBe(Math.round((DATA_QUALITY_FLAG.responses / DATA_QUALITY_FLAG.total) * 100));
    expect(s().metrics.share_pct).toBe(DATA_QUALITY_FLAG_PCT);
  });

  it('moves the score by the points the card and the exclusion turn both quote', () => {
    const m = msg('admin_flag_excluded').match(/from (\d+)% to (\d+)%/)!;
    expect(Number(m[2]) - Number(m[1])).toBe(s().metrics.score_delta_pts);
    expect(s().description).toContain('about three points');
  });
});

describe('DoIT admin — sources and dates', () => {
  it('cites only sources the Data Sources page lists, on the cards and in the turns', () => {
    const names = new Set(dataSources.map((d) => d.name));
    for (const s of signals) for (const src of s.sources) expect(names.has(src), `${s.id} cites ${src}`).toBe(true);
    for (const [key, f] of [...Object.entries(flows), ...Object.entries(authorFlows)]) {
      for (const src of f.data_sources_used ?? []) expect(names.has(src), `${key} cites ${src}`).toBe(true);
    }
  });

  it('stamps nothing after the demo morning', () => {
    for (const s of signals) expect(new Date(s.timestamp) <= DEMO_TODAY, s.id).toBe(true);
  });
});
