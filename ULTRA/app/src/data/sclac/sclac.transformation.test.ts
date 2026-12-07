/**
 * Strategy and Transformation KPI Tracker: the demo spec's acceptance
 * criteria (§8) and every total in its synthetic tables (§5), as tests.
 */
import { describe, expect, it, vi } from 'vitest';

// The tracker is hidden for the next session (Oct 30 review, SHOW_TRACKER);
// its rules are still tested here, with the tab switched on.
vi.mock('@/data/sclac/_shared/constants', async (load) => ({ ...(await load<typeof import('@/data/sclac/_shared/constants')>()), SHOW_TRACKER: true }));
import { BENEFITS, BUCKETS, COMPLETED, DIVISION_CAPACITY, GOALS, OFFICES, PORTFOLIO_MIX, STATUSES, TREND } from './transformation/tables';
import { PROJECTS, PULSE, STAFF } from './transformation/portfolio';
import {
  ALL,
  adoption,
  benefitRows,
  capacityStrain,
  completeness,
  improvedSinceStart,
  onTime,
  portfolioHealth,
  priorityMix,
  readiness,
  statusOf,
  tiles,
  usersInvolved,
  valueRealized,
  type TrackerFilter,
} from './transformation/selectors';

const tile = (id: string, f: TrackerFilter = ALL) => tiles(f).find((t) => t.meta.id === id)!;

describe('the seven tiles (criterion 1)', () => {
  it('show the spec values, targets and statuses: six off track, one on watch (on time to plan uses EPMO\'s 90%, Oct 30 review)', () => {
    const got = tiles().map((t) => [t.meta.short, t.display, t.meta.targetLabel, t.status]);
    expect(got).toEqual([
      ['Value realized', '58%', '75%', 'Off track'],
      ['Portfolio health', '70%', '85%', 'Off track'],
      ['Prioritized', '68%', '100%', 'Off track'],
      ['Capacity strain', '31%', '15% or less', 'Off track'],
      ['Adoption at 60 days', '64%', '80%', 'Off track'],
      ['On time to plan', '75%', '90%', 'Off track'],
      ['Change readiness', '3.6', '4.0 of 5', 'Watch'],
    ]);
  });
  it('each Court-wide sparkline is the §5.1 row, and ends on the tile value', () => {
    const rows = [TREND.valueRealized, TREND.portfolioHealth, TREND.prioritized, TREND.capacityStrain, TREND.adoption, TREND.onTime, TREND.readiness];
    tiles().forEach((t, i) => {
      expect(t.spark).toEqual(rows[i]);
      expect(t.spark).toHaveLength(12);
      if (t.meta.id !== 'readiness') expect(t.spark[11]).toBe(t.value);
    });
  });
  it('KPI 6 shows 40% to original estimate; KPI 7 is the pulse alone, with no Idea Box (Oct 30 review)', () => {
    expect(tile('onTime').second).toBe('40% to original estimate');
    expect(tile('readiness').second).toBeUndefined();
    expect(JSON.stringify(tiles())).not.toMatch(/idea box/i);
  });
  it('every trend improves over the year', () => {
    expect(improvedSinceStart().every((x) => x.improved)).toBe(true);
  });
  it('status rule: meets target, within 10%, worse; lower-is-better handled', () => {
    expect(statusOf(80, 80, true)).toBe('On track');
    expect(statusOf(72, 80, true)).toBe('Watch');
    expect(statusOf(71, 80, true)).toBe('Off track');
    expect(statusOf(3.6, 4.0, true)).toBe('Watch');
    expect(statusOf(15, 15, false)).toBe('On track');
    expect(statusOf(16.5, 15, false)).toBe('Watch');
    expect(statusOf(17, 15, false)).toBe('Off track');
  });
});

describe('the synthetic tables reconcile (spec §5)', () => {
  it('114 projects whose bucket × status cross-tab equals §5.2', () => {
    expect(PROJECTS).toHaveLength(114);
    expect(new Set(PROJECTS.map((p) => p.id)).size).toBe(114);
    for (const b of BUCKETS) for (const s of STATUSES) expect(PROJECTS.filter((p) => p.bucket === b && p.status === s).length, `${b} ${s}`).toBe(PORTFOLIO_MIX[b][s]);
    const h = portfolioHealth();
    expect([h.by['On track'], h.by['At risk'], h.by['Off track']]).toEqual([80, 22, 12]);
  });
  it('36 unranked, 13 of them at risk or off track; 45% involved users before build', () => {
    const m = priorityMix();
    expect([m.unranked, m.unrankedAtRiskOrOff]).toEqual([36, 13]);
    const u = usersInvolved();
    expect([u.yes, u.total, Math.round(u.value as number)]).toEqual([51, 114, 45]);
  });
  it('every project carries a real goal, sub-goal and lead office; no person is named', () => {
    const subs = GOALS.flatMap((g) => g.subGoals);
    for (const p of PROJECTS) {
      expect(subs).toContain(p.subGoal);
      expect(p.subGoal.startsWith(`${p.goal}.`)).toBe(true);
      expect(OFFICES).toContain(p.office);
      expect(p.sponsor).toMatch(/lead$|^Strategy office \(OCSI\)$/);
    }
  });
  it('444 staff on projects, 136 on three or more; each division as §5.5', () => {
    expect(STAFF).toHaveLength(444);
    const c = capacityStrain();
    expect([c.staff, c.strained, Math.round(c.value as number)]).toEqual([444, 136, 31]);
    for (const d of DIVISION_CAPACITY) expect(c.divisions.find((x) => x.division === d.division)).toMatchObject({ staff: d.staff, onThreePlus: d.onThreePlus });
    expect(Math.round(c.divisions[0].strain as number)).toBe(55);
  });
  it('adoption averages 64% by launch; the kiosk and case notes template are lowest and neither involved users', () => {
    const a = adoption();
    expect(Math.round(a.value as number)).toBe(64);
    expect(a.rows.slice(0, 2).map((r) => [r.name, Math.round(r.adoption), r.usersInvolved])).toEqual([
      ['Self-help check-in kiosk', 40, false],
      ['Updated case notes template', 48, false],
    ]);
  });
  it("on time (EPMO's definition, within 7 days): 15 of 20, 15 on or before target, 8 to original, 10 moved (days computed from dates)", () => {
    const o = onTime();
    expect([o.n, o.toPlan, o.onOrBefore, o.toOriginal, o.moved]).toEqual([20, 15, 15, 8, 10]);
    const spec: Record<string, [number, number]> = {
      'P-110': [-2, -2], 'P-112': [-7, -7], 'P-118': [-1, -1], 'P-115': [47, -2], 'P-121': [11, 11], 'P-127': [-1, -1], 'P-130': [0, 0],
      'P-124': [40, -2], 'P-139': [-2, -2], 'P-136': [75, -2], 'P-133': [98, 29], 'P-089': [-2, -2], 'P-142': [73, 14], 'P-145': [54, -2],
      'P-052': [-4, -4], 'P-102': [62, -1], 'P-014': [89, -2], 'P-148': [127, 35], 'P-033': [28, 0], 'P-061': [12, 12],
    };
    for (const r of o.rows) expect([r.daysVsOriginal, r.daysVsCurrent], r.id).toEqual(spec[r.id]);
  });
  it('completeness: 48 of 119 completed have no completion date; 93 of 230 no original target', () => {
    const c = completeness();
    expect([c.total.projects, c.total.completed, c.total.noCompletionDate, c.total.noOriginalTarget]).toEqual([230, 119, 48, 93]);
    expect([Math.round(c.total.noCompletionPct), Math.round(c.total.noOriginalPct)]).toEqual([40, 40]);
    expect(c.rows.map((r) => r.leadPmo)).toEqual(['CTS PMO', 'EPMO', 'Other', 'Not recorded']);
  });
  it('benefits: ten scored average 58%; P-052 capped; P-066 and P-074 flagged, not scored', () => {
    const v = valueRealized();
    expect(v.scored).toHaveLength(10);
    expect(v.value).toBeCloseTo(58, 6);
    expect(v.flagged.map((r) => r.projectId)).toEqual(['P-066', 'P-074']);
    const rows = benefitRows();
    expect(rows.find((r) => r.projectId === 'P-052')).toMatchObject({ progress: 100, capped: true });
    expect(rows.find((r) => r.projectId === 'P-014')!.progress).toBeCloseTo(60, 6);
    expect(rows.slice(0, 2).map((r) => r.projectId).sort()).toEqual(['P-007', 'P-038']);
  });
  it('the pulse averages back to the Court-wide quarter scores', () => {
    expect(readiness().series.map((s) => Number((s.score as number).toFixed(6)))).toEqual([3.3, 3.4, 3.5, 3.6]);
    expect(PULSE.every((c) => c.scores.every((s) => s > 1 && s < 5))).toBe(true);
  });
});

describe('KPI 1 and KPI 6 recompute from their rows (criterion 3)', () => {
  it('a changed benefit row changes value realized', () => {
    const changed = BENEFITS.map((b) => (b.projectId === 'P-007' ? { ...b, actual: 30 } : b));
    expect(valueRealized(ALL, changed).value).toBeCloseTo(64, 6);
  });
  it('a changed completion date changes on time to plan', () => {
    const changed = COMPLETED.map((c) => (c.id === 'P-148' ? { ...c, completionDate: '2026-07-30' } : c));
    expect(onTime(ALL, changed).value).toBe(80);
  });
});

describe('filters (criterion 4)', () => {
  const filters: TrackerFilter[] = [
    ...GOALS.map((g) => ({ goal: g.id, office: 'all' as const })),
    ...GOALS.flatMap((g) => g.subGoals.map((s) => ({ goal: s, office: 'all' as const }))),
    ...OFFICES.map((o) => ({ goal: 'all', office: o })),
  ];
  it('every goal and every lead office changes every tile it has records for', () => {
    const base = tiles();
    for (const f of [...GOALS.map((g) => ({ goal: g.id, office: 'all' as const })), ...OFFICES.map((o) => ({ goal: 'all', office: o }))]) {
      const t = tiles(f);
      t.forEach((x, i) => {
        if (x.value !== null) expect(x.value === base[i].value && x.spark.join() === base[i].spark.join() && x.basis === base[i].basis, `${JSON.stringify(f)} ${x.meta.id}`).toBe(false);
      });
    }
  });
  it('Goal 1: every tile recomputes from Goal 1 records only', () => {
    const g1: TrackerFilter = { goal: '1', office: 'all' };
    expect(Math.round(valueRealized(g1).value as number)).toBe(55);
    expect(portfolioHealth(g1).total).toBe(PROJECTS.filter((p) => p.goal === '1').length);
    expect(onTime(g1).n).toBe(COMPLETED.filter((c) => c.goal === '1').length);
    expect(adoption(g1).rows.map((r) => r.goal)).toEqual(['1', '1', '1']);
  });
  it('no filter crashes; an empty view says so instead of showing 0%', () => {
    for (const f of filters) for (const o of ['all', ...OFFICES] as const) for (const t of tiles({ ...f, office: o })) if (t.value === null) expect(t.display).toBe('—');
  });
});

// ─── talk to data (spec §6) ────────────────────────────────────────

import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { beforeEach } from 'vitest';
import { resolveFlowKey } from '@core/engine/chatFlowEngine';
import type { PersonaManifest } from '@core/types';
import jeff from '@/markets/sled/clients/sclac/personas/jeff/manifest';
import nancy from '@/markets/sled/clients/sclac/personas/nancy/manifest';
import { TQ, TRACKER_ACTIONS, TRACKER_QUESTIONS, trackerAnswerText, type TrackerFlow } from './transformation/flows';
import { matchTracker } from './transformation/matcher';
import { getTrackerState, resetTrackerSession, approveAction } from '@/components/court-performance/transformation/store';
import { trackerCsv } from '@/components/court-performance/transformation/exportCsv';

const resolve = (m: PersonaManifest) => (text: string) => resolveFlowKey(m.flows, text).flowKey as string;
const flow = (key: string) => jeff.flows.chatFlows[key] as TrackerFlow;

/** The spec's expected answers, as fragments each answer must contain. */
const EXPECTED: Array<[string, string, string[], string[]]> = [
  [TQ.offTrack, 'tr_off_track', ['six of the seven KPIs are off track', 'value realized', 'portfolio health', 'prioritized portfolio', 'capacity strain', 'adoption at 60 days', 'on time to plan (75% against 90%)', 'one is on watch', 'change readiness at 3.6 against 4.0', 'All seven have improved since October 2025'], []],
  [TQ.projects, 'tr_projects', ['12 of the 114 projects are off track', 'One is a mandate or law project and one is a general order', 'P-007', 'P-038', 'P-074'], ['P-007', 'P-038', 'P-074']],
  [TQ.unranked, 'tr_unranked', ['36 of 114 projects (32%)', '13 of those are at risk or off track'], []],
  [TQ.stretched, 'tr_stretched', ['Strategy office (OCSI): 17 of 31 staff (55%)', 'the highest of any office'], []],
  [TQ.plan, 'tr_plan', ['15 of 20 projects', '(75%)', 'within 7 days of their current target', 'against a target of 90%', '8 of 20 (40%)', '10 of 20 had their target moved', 'The Court delivers to its plan; first estimates are the opportunity'], ['P-121', 'P-133', 'P-142', 'P-148', 'P-061']],
  [TQ.missingDates, 'tr_missing_dates', ['48 of 119 completed projects (40%)', 'most of them under CTS PMO', '93 of 230 projects have no original target date', 'left out of on time to plan'], []],
  [TQ.benefits, 'tr_benefits', ['(P-007)', '(P-038)', 'both at 40% of target', 'the data warehouse access review (P-066)', 'counter queue management pilot (P-074)'], ['P-007', 'P-038', 'P-066', 'P-074']],
  [TQ.adoption, 'tr_adoption', ['self-help check-in kiosk (40%)', 'updated case notes template (48%)', 'Neither involved end users before build'], ['Self-help check-in kiosk', 'Updated case notes template']],
  [TQ.goal1, 'tr_goal__1', ['Every tile now shows Goal 1 only', 'strategic value realized 55%'], []],
  [TQ.gaps, 'tr_gaps', ['Three things', 'P-066 and P-074 have none', '48 of 119', 'quarterly, so readiness lags'], ['P-066', 'P-074']],
];

describe('the ten questions (criterion 5)', () => {
  it.each(EXPECTED)('"%s" answers as §6 expects, three runs in a row, with cited records', (q, key, fragments, cites) => {
    for (let run = 0; run < 3; run++) {
      expect(resolve(jeff)(q)).toBe(key);
      const f = flow(key);
      // The lead and its key points, as the answer reads on screen (Oct 23 review: one lead sentence, the detail as bullets).
      for (const frag of fragments) expect(trackerAnswerText(f), frag).toContain(frag);
      expect(f.tracker.cites).toEqual(expect.arrayContaining(cites));
      expect(f.tracker.tables.length).toBeGreaterThan(0);
    }
  });
  it('the strip offers exactly the ten questions, and each answer offers a draft except the goal filter', () => {
    expect(TRACKER_QUESTIONS).toHaveLength(10);
    const withAction = EXPECTED.filter(([, k]) => flow(k).tracker.action).map(([, k]) => k);
    expect(withAction).toEqual(EXPECTED.map(([, k]) => k).filter((k) => k !== 'tr_goal__1'));
  });
  it('typed paraphrases reach the tracker; Scorecard questions do not', () => {
    const r = resolve(jeff);
    expect(r('which KPIs are off track?')).toBe('tr_off_track');
    expect(r('are any off track projects mandates')).toBe('tr_projects');
    expect(r('how many projects are unranked')).toBe('tr_unranked');
    expect(r('who is overloaded on projects')).toBe('tr_stretched');
    expect(r('did we finish on time against the plan')).toBe('tr_plan');
    expect(r('which projects are missing completion dates')).toBe('tr_missing_dates');
    expect(r('show benefits furthest behind')).toBe('tr_benefits');
    expect(r('which launches have low adoption')).toBe('tr_adoption');
    expect(r('filter to goal 3.2')).toBe('tr_goal__3.2');
    expect(r('show only CTS PMO')).toBe('tr_office__CTS PMO');
    expect(r('clear the filters')).toBe('tr_goal__all');
    // The Idea Box is on the keep-out list (Oct 30 review).
    expect(r('how is idea box reach trending')).toBe('decline_keepout');
    expect(r('What about the Idea Box?')).toBe('decline_keepout');
    expect(r('What is clearance at Pasadena?')).toBe('m_site__clearance-rate__pasadena-courthouse');
    expect(r('Which measures are off target, and since when?')).toBe('kj_off_target');
    expect(matchTracker('what is the weather')).toBeNull();
  });
  it('Nancy has no tracker: no tab, no tracker answers', () => {
    expect(nancy.features?.navSlots).not.toContain('transformation');
    expect(Object.keys(nancy.flows.chatFlows).some((k) => k.startsWith('tr_'))).toBe(false);
    expect(resolve(nancy)(TQ.projects)).not.toMatch(/^tr_/);
    expect(jeff.features?.navSlots).toContain('transformation');
  });
  it('every tracker answer carries a capability, a source and the tab it opens', () => {
    for (const [key, f] of Object.entries(jeff.flows.chatFlows).filter(([k]) => k.startsWith('tr_'))) {
      const t = f as TrackerFlow;
      expect(t.capability, key).toBeTruthy();
      expect(t.data_sources_used?.length, key).toBeGreaterThan(0);
      expect(t.view?.path, key).toBe('/transformation');
      // A tracker answer offers tracker questions, and the last one the SET presentation (Oct 23 review).
      for (const c of t.suggested_chips ?? []) expect(resolve(jeff)(c), `${key} → ${c}`).toMatch(/^tr_|^kj_deck$/);
    }
  });
});

describe('suggested actions wait for approval (criterion 6)', () => {
  beforeEach(() => resetTrackerSession());
  it('an answer drafts its action; nothing is approved or logged until the user approves', () => {
    jeff.flows.onFlowEnter?.(resolve(jeff)(TQ.projects));
    expect((getTrackerState().actions as Record<string, string>)['tr-review']).toBe('Draft');
    expect(getTrackerState().log).toHaveLength(0);
    approveAction('tr-review', TRACKER_ACTIONS['tr-review'].done);
    expect((getTrackerState().actions as Record<string, string>)['tr-review']).toBe('Approved');
    expect(getTrackerState().log).toHaveLength(1);
  });
  it('"Show me Goal 1 only" sets the filter; the next portfolio answer clears it to Court-wide', () => {
    jeff.flows.onFlowEnter?.(resolve(jeff)(TQ.goal1));
    expect(getTrackerState().filter).toEqual({ goal: '1', office: 'all' });
    jeff.flows.onFlowEnter?.(resolve(jeff)(TQ.offTrack));
    expect(getTrackerState().filter).toEqual({ goal: 'all', office: 'all' });
  });
  it('a fresh conversation clears drafts and the filter', () => {
    jeff.flows.onFlowEnter?.(resolve(jeff)(TQ.goal1));
    jeff.flows.onSessionStart?.();
    expect(getTrackerState().filter).toEqual({ goal: 'all', office: 'all' });
    expect(getTrackerState().actions).toEqual({});
  });
  it('every action uses SET, never "cabinet", and names offices, not people', () => {
    for (const a of Object.values(TRACKER_ACTIONS)) expect(`${a.title} ${a.to} ${a.subject} ${a.body}`).not.toMatch(/cabinet|TheyDo/i);
    expect(TRACKER_ACTIONS['tr-slide'].title).toContain('SET');
  });
});

describe('no SYNTHETIC banner, Idea Box or interview notes anywhere on the tracker (Oct 30 review, fixes 1 and 2)', () => {
  it('the CSV export carries no banner', () => {
    const csv = trackerCsv(ALL);
    expect(csv.split('\n')[0]).toMatch(/^# Strategy and Transformation KPIs: .*, Sep 2026$/);
    expect(csv).not.toMatch(/synthetic|idea box/i);
    expect(csv).toContain('"Strategic value realized","58%","75%","Off track"');
  });
  it('no surface says SYNTHETIC, Idea Box, cites an interview or the unregistered unit-level projects', () => {
    for (const d of ['src/components/court-performance/transformation', 'src/data/sclac/transformation'])
      for (const f of readdirSync(d)) {
        const strings = (readFileSync(join(d, f), 'utf8').match(/(['"`])(?:(?!\1).)*\1/g) ?? []).join(' ');
        expect(strings, f).not.toMatch(/synthetic|idea box|strategy interview|taken from the|unit-level/i);
      }
    for (const [key, f] of Object.entries(jeff.flows.chatFlows).filter(([k]) => k.startsWith('tr_'))) expect(trackerAnswerText(f as TrackerFlow), key).not.toMatch(/synthetic|idea box|strategy interview|unit-level/i);
  });
  it('"Capacity strain by office", and one name for the Strategy office', () => {
    expect(readFileSync('src/components/court-performance/transformation/Panels.tsx', 'utf8')).toContain('Capacity strain by office');
    expect(JSON.stringify([DIVISION_CAPACITY, PROJECTS.map((p) => p.sponsor)])).not.toMatch(/Court Strategy and Innovation/);
  });
});

describe('hygiene', () => {
  const files: string[] = [];
  const walk = (d: string) => readdirSync(d).forEach((n) => (statSync(join(d, n)).isDirectory() ? walk(join(d, n)) : files.push(join(d, n))));
  ['src/data/sclac/transformation', 'src/components/court-performance/transformation'].forEach(walk);
  it.each(files.map((f) => [f]))('%s names no Radiant staff, uses no TheyDo, says SET not cabinet', (f) => {
    const text = readFileSync(f, 'utf8');
    expect(text).not.toMatch(/\b(Lam|Beth|Prafull|Srini|Shankar|Rama|Yvonne|Venkat)\b/);
    expect(text).not.toMatch(/theydo|cabinet/i);
  });
  it('lead office is never charted as a comparison: no panel groups by office', () => {
    const panels = readFileSync('src/components/court-performance/transformation/Panels.tsx', 'utf8');
    expect(panels).not.toMatch(/OFFICES|leadPmo|\.office\b/);
  });
});
