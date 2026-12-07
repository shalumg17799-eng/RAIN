/**
 * Ask AI (Oct 18 requirements): the acceptance criteria for Jeff's and
 * Nancy's dashboards, as tests.
 *
 *  - every measure in the tables, with its calculation, target, bands,
 *    frequency and owner; 22 + 10 for Jeff, 15 + 6 for Nancy, shared ones equal;
 *  - the starting values and the band each one is in;
 *  - the consistency rules: rates 0 to 100, breakdowns roll up, filings dip
 *    in late December and August;
 *  - the story patterns, and all of them visible from the briefing;
 *  - Ask AI: every starter prompt answers with a number, a period and a
 *    view, three runs in a row; the talk track's golden path; declines;
 *  - the persona switch keeps the selected division or courthouse;
 *  - nothing on screen mentions generated data or a keep-out topic.
 */
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { beforeEach, describe, expect, it } from 'vitest';
import { resolveFlowKey } from '@core/engine/chatFlowEngine';
import { CAPABILITIES } from '@core/types/capability';
import type { PersonaManifest } from '@core/types';
import jeff from '@/markets/sled/clients/sclac/personas/jeff/manifest';
import nancy from '@/markets/sled/clients/sclac/personas/nancy/manifest';
import cx from '@/markets/sled/clients/sclac/personas/cx/manifest';
import { cxFlows, jeffStoryFlows, nancyStoryFlows } from './kpi/flows.cx';
import { resetStory } from '@/components/court-performance/kpi/store';
import { getKpiState, requestView, resetKpiSession, setCurrentMeasure, setScope } from '@/components/court-performance/kpi/store';
import { MEASURES, BENCHMARK, kpisFor, krisFor, measure, measuresFor } from './kpi/measures';
import { CLEARANCE, DISPOSITION_GOALS, siteValues } from './kpi/caseTypes';
import { CIVIL_CASE_AGE } from './kpi/caseTypes';
import { DIVISION_STAFF, JOB_FAMILIES, TALENT_SEGMENTS, divisionValues, scoped, siteValuesFor } from './kpi/breakdowns';
import { SEASON, workload } from './kpi/context';
import { DISTRICTS, DIVISIONS, SITES, sitesInDistrict } from './kpi/places';
import { SITE_VACANCY, assessed, lowOrModerateShare } from './kpi/sites';
import { CHIP, RUN, STARTERS, leadSentence } from './kpi/flows';
import { FOCUS_AREAS, faLabel } from './kpi/measures';
import { GOALS } from './transformation/tables';
import { SHOW_TRACKER } from './_shared/constants';
import { TRACKER_RUN } from './transformation/flows';
import { BRIEFING_OPEN_EVENT } from '@/components/decks/court-kpi-deck/events';
import { attentionCards, bandAt, bandForValue, bandWord, briefingNotes, briefingSummary, latestBand, latestOf, sinceWhen } from './kpi/selectors';

const resolver = (m: PersonaManifest) => (text: string) => resolveFlowKey(m.flows, text).flowKey as string;
const band = (id: string) => latestBand(measure(id)).band;

describe('the measures tables', () => {
  it('Jeff: 34 measures, 22 KPIs and 12 KRIs (two security KRIs added Oct 30); Nancy: 21, 15 KPIs and 6 KRIs; the CX Director: 24 reporting index inputs; 59 in all', () => {
    expect(measuresFor('jeff')).toHaveLength(34);
    expect(kpisFor('jeff')).toHaveLength(22);
    expect(krisFor('jeff')).toHaveLength(12);
    expect(measuresFor('nancy')).toHaveLength(21);
    expect(kpisFor('nancy')).toHaveLength(15);
    expect(krisFor('nancy')).toHaveLength(6);
    expect(measuresFor('cx')).toHaveLength(24);
    expect(kpisFor('cx').length + krisFor('cx').length + measuresFor('cx').filter((m) => m.type === 'Index').length).toBe(24);
    expect(MEASURES).toHaveLength(59);
  });

  it("the nine measures in Jeff's and Nancy's views are one entry each, so both views show the same value", () => {
    const shared = MEASURES.filter((m) => m.personas.includes('jeff') && m.personas.includes('nancy')).map((m) => m.id).sort();
    expect(shared).toEqual(['compliance-training', 'internal-fill', 'offer-decline', 'regrettable-separation', 'time-role-vacant', 'total-turnover', 'upskilling', 'vacancy-rate', 'workforce-diversity']);
  });

  it("the CX Director's eleven shared inputs are the same entries as Jeff's and Nancy's (one value in all three views)", () => {
    const shared = MEASURES.filter((m) => m.personas.includes('cx') && m.personas.length > 1).map((m) => m.id).sort();
    expect(shared).toEqual(['ada-digital-accessibility', 'aggregate-satisfaction', 'cs-training-coverage', 'engagement', 'hearing-appearance', 'interpreter-requests-filled', 'languages-remote', 'online-self-service', 'public-trust', 'self-help-wait', 'span-of-control']);
  });

  it.each(MEASURES.map((m) => [m.id, m]))('%s carries calculation, target, bands, frequency, owner and instrument', (_id, m) => {
    for (const f of [m.calculation, m.target, m.bands, m.frequency, m.owner, m.area, m.unit, m.instrument, m.breakdowns]) expect(f.length).toBeGreaterThan(1);
    if (m.readWith && !m.readWith.startsWith('ctx-')) expect(measure(m.readWith)).toBeTruthy();
  });

  it('every KPI with a "Read with" carries one line on why', () => {
    for (const m of MEASURES.filter((x) => x.type === 'KPI' && x.readWith)) expect(m.readWithWhy, m.id).toBeTruthy();
  });

  it('focus areas use the Court numbering and names', () => {
    expect(measure('vacancy-rate').fa).toBe('FA4');
    expect(measure('tech-on-time').fa).toBe('FA5');
  });
});

describe('starting values and bands', () => {
  const START: Array<[string, string, string | null]> = [
    ['aggregate-satisfaction', '61%', 'green'],
    ['online-self-service', '58%', 'green'],
    ['interpreter-requests-filled', '92%', 'yellow'],
    ['languages-remote', '200+ languages', 'green'],
    ['ada-digital-accessibility', '91%', 'red'],
    ['self-help-wait', '34 minutes median', 'green'],
    ['facilities-disruptions', '0.7 a month', 'green'],
    ['public-trust', '67% confident', 'green'],
    ['transparency-datasets', '94%', 'yellow'],
    ['records-requests', '97%', 'yellow'],
    ['community-engagement', '71 events', 'green'],
    ['stakeholder-satisfaction', '72% satisfied', 'green'],
    ['security-staffing', '91%', 'green'],
    ['security-compliance', '94%', 'green'],
    ['emergency-preparedness', '92%', 'green'],
    ['clearance-rate', 'Civil unlimited 83%', 'red'],
    ['time-to-disposition', 'Family Law 70% within 12 months', 'yellow'],
    ['custody-case-aging', '412 defendants', 'yellow'],
    ['virtual-share', '38%', 'green'],
    ['virtual-gap', '4 points', 'green'],
    ['hearing-appearance', '88%', 'yellow'],
    ['vacancy-rate', '10.2% Court-wide', 'yellow'],
    ['upskilling', '31%', 'green'],
    ['workforce-diversity', 'Ratios by group', null],
    ['judicial-threats', '9 a month', 'green'],
    ['compliance-training', '73%', 'red'],
    ['total-turnover', '0.7% a month', 'green'],
    ['regrettable-separation', '34% of separations', 'yellow'],
    ['time-role-vacant', '96 days', 'green'],
    ['offer-decline', '14%', 'green'],
    ['internal-fill', '41%', 'green'],
    ['tech-on-time', '86%', 'yellow'],
    ['it-security', '96% fixed within 15 days', 'green'],
    ['cost-per-case', 'Index 100', 'green'],
    ['engagement', '81.2% favorable', 'yellow'],
    ['requisition-referral', '52 days median', 'green'],
    ['work-location-risk', '86% of sites low or moderate risk', 'yellow'],
    ['students-outreach', '2,400 students', 'green'],
    ['attendance-compliance', '6.8%', 'green'],
    ['meet-confer', '48 days median', 'green'],
    ['supervisor-coaching', '72.7% favorable', 'green'],
    ['span-of-control', '18% with 20+ direct reports', 'yellow'],
    ['cs-training-coverage', '41% of public-facing staff', 'red'],
    ['training-effect', 'Complaints on the targeted theme down 12%', 'green'],
    ['er-early-resolution', '58%', 'green'],
    ['investigation-time', '74 days median', 'green'],
    // The CX Director's index inputs (Oct 30 requirements): no band.
    ['public-sentiment', '62% positive or neutral', null],
    ['first-contact-resolution', '78% of Service Desk calls', null],
    ['interpreter-same-day', '61% of Family Law requests', null],
    ['service-desk-wait', '2.4 minutes median', null],
    ['wayfinding', '72 of 100', null],
    ['remote-hearing-wait', '14 minutes median', null],
    ['system-reliability', '99.2% uptime', null],
    ['well-being', '68% favorable', null],
    ['suggestions-acted-on', '54% favorable', null],
    ['staff-complaints', '3.1 per 10,000 transactions', null],
    ['hard-to-fill-vacancy', 'Interpreters 94 of 354 positions (27%); court reporters 23%', null],
    ['plan-kpis-on-target', '12 of 22', null],
    ['portfolio-alignment', '100% of 114 projects mapped to a Strategic Plan goal', null],
  ];
  it('lists every measure', () => expect(START.map(([id]) => id).sort()).toEqual(MEASURES.map((m) => m.id).sort()));
  it.each(START)('%s shows %s', (id, value, b) => {
    expect(latestOf(measure(id)).value).toBe(value);
    expect(band(id)).toBe(b);
  });
  it('periods read as the requirements word them', () => {
    expect(latestOf(measure('compliance-training')).period).toBe('Aug 2026');
    expect(latestOf(measure('clearance-rate')).period).toBe('FY 2024-25');
    expect(latestOf(measure('upskilling')).period).toBe('FY 2026-27 to date');
    expect(latestOf(measure('engagement')).period).toBe('2026 wave');
    expect(latestOf(measure('aggregate-satisfaction')).period).toBe('Q3 2026');
  });
  it('band words: KPIs say On target / Watch / Below target; KRIs say Within tolerance / Watch / Outside tolerance', () => {
    expect(bandWord(measure('ada-digital-accessibility'), 'red')).toBe('Below target');
    expect(bandWord(measure('compliance-training'), 'red')).toBe('Outside tolerance');
    expect(bandWord(measure('tech-on-time'), 'yellow')).toBe('Below target');
    expect(bandWord(measure('workforce-diversity'), null)).toMatch(/no band/);
  });
  it('a division or courthouse is banded against its own history, not the Court-wide one', () => {
    for (const m of MEASURES) expect(bandForValue(m, m.series.at(-1)!.value), m.id).toBe(latestBand(m).band);
    // Engagement in a division a point below the Court still rose on its own 2024 wave: watch, not a decline.
    expect(bandForValue(measure('engagement'), 80.2)).toBe('yellow');
    expect(bandForValue(measure('compliance-training'), 96)).toBe('green');
  });
  it('red only where a band was crossed: a few reds, most on target or in watch', () => {
    const reds = MEASURES.filter((m) => latestBand(m).band === 'red').map((m) => m.id).sort();
    expect(reds).toEqual(['ada-digital-accessibility', 'clearance-rate', 'compliance-training', 'cs-training-coverage']);
  });
});

describe('consistency rules', () => {
  const RATES = MEASURES.filter((m) => m.format(50).includes('%') && !['clearance-rate', 'training-effect'].includes(m.id));
  it.each(RATES.map((m) => [m.id, m]))('%s stays between 0% and 100%', (_id, m) => {
    for (const p of m.series) expect(p.value >= 0 && p.value <= 100, `${m.id} ${p.label}`).toBe(true);
  });
  it('24 months of monthly history, October 2024 to September 2026', () => {
    const m = measure('self-help-wait');
    expect(m.series).toHaveLength(24);
    expect(m.series[0].label).toBe('Oct 2024');
    expect(m.series[23].label).toBe('Sep 2026');
    expect(measure('regrettable-separation').series).toHaveLength(8);
  });
  it('division values roll up to the Court-wide value', () => {
    for (const m of MEASURES.filter((x) => x.scopes?.division && !x.caseTypes)) {
      const parts = divisionValues(m);
      const staff = ['upskilling', 'compliance-training', 'engagement', 'supervisor-coaching', 'cs-training-coverage'].includes(m.id);
      const w = (id: string) => (staff ? DIVISION_STAFF[id as keyof typeof DIVISION_STAFF] : { D1: 55, D2: 12, D3: 20, D4: 5, D5: 5, D6: 3 }[id] as number);
      const avg = parts.reduce((a, p) => a + p.value * w(p.id), 0) / parts.reduce((a, p) => a + w(p.id), 0);
      expect(avg, m.id).toBeCloseTo(m.series.at(-1)!.value, 0);
    }
  });
  it('courthouse values roll up by site size', () => {
    for (const m of MEASURES.filter((x) => x.scopes?.site && !x.caseTypes)) {
      const parts = siteValuesFor(m);
      const avg = parts.reduce((a, p) => a + p.value * p.site.filings, 0) / parts.reduce((a, p) => a + p.site.filings, 0);
      expect(Math.abs(avg - m.series.at(-1)!.value), m.id).toBeLessThan(0.15);
    }
    const civil = siteValues('clearance', 'civil_unlimited');
    const avg = civil.reduce((a, p) => a + p.value * p.site.filings, 0) / civil.reduce((a, p) => a + p.site.filings, 0);
    expect(Math.abs(avg - CLEARANCE.civil_unlimited.fy2425)).toBeLessThan(0.6);
  });
  it('job families sum to the Court-wide vacancy rate for September 2026, as do the sites', () => {
    const rate = (JOB_FAMILIES.reduce((a, j) => a + j.vacant, 0) / JOB_FAMILIES.reduce((a, j) => a + j.authorized, 0)) * 100;
    const sep = measure('vacancy-rate').series.find((p) => p.label === 'Sep 2026')!.value;
    expect(rate).toBeCloseTo(sep, 1);
    const site = SITE_VACANCY.reduce((a, s) => a + s.value * s.site.staff, 0) / SITE_VACANCY.reduce((a, s) => a + s.site.staff, 0);
    expect(site).toBeCloseTo(10.2, 1);
  });
  it('filings dip in late December and August', () => {
    expect(SEASON[11]).toBeLessThan(0.9);
    expect(SEASON[7]).toBeLessThan(0.9);
    for (const d of ['D1', 'D2', 'D3', 'D4']) {
      const f = workload(d).filings;
      const at = (label: string) => f.find((x) => x.label === label)!.value;
      expect(at('Dec 2025')).toBeLessThan(at('Nov 2025'));
      expect(at('Dec 2025')).toBeLessThan(at('Jan 2026'));
      expect(at('Aug 2026')).toBeLessThan(at('Jul 2026'));
      expect(at('Aug 2026')).toBeLessThan(at('Sep 2026'));
    }
  });
  it('all 36 courthouses in the 12 districts, Airport under West', () => {
    expect(SITES).toHaveLength(36);
    expect(DISTRICTS).toHaveLength(12);
    expect(DISTRICTS.reduce((a, d) => a + sitesInDistrict(d).length, 0)).toBe(36);
    expect(SITES.find((s) => s.name === 'Airport Courthouse')?.district).toBe('West');
    expect(sitesInDistrict('Central')).toHaveLength(8);
    expect(DIVISIONS.map((d) => d.name)).toEqual(['Criminal and Traffic', 'Family, Probate and Mental Health', 'Civil', 'Juvenile', 'Courtroom Support', 'Juror Services and Appeals']);
  });
});

describe("Jeff's story patterns", () => {
  it('civil unlimited clearance falls from 92% to 83% while civil case age rises', () => {
    expect([CLEARANCE.civil_unlimited.fy2324, CLEARANCE.civil_unlimited.fy2425]).toEqual([92, 83]);
    expect(CIVIL_CASE_AGE.at(-1)!).toBeGreaterThan(CIVIL_CASE_AGE[0] + 30);
    expect([CLEARANCE.felony.fy2425, CLEARANCE.unlawful_detainer.fy2425]).toEqual([87, 115]);
  });
  it('compliance training 73% against a 95% floor: the clearest red', () => {
    expect(measure('compliance-training').series.at(-1)!.value).toBe(73);
    expect(band('compliance-training')).toBe('red');
  });
  it('interpreter requests filled stays in watch, beside 94 of 354 interpreter positions vacant (27%, Sep 2026)', () => {
    const watchMonths = measure('interpreter-requests-filled').series.filter((_, i) => bandAt(measure('interpreter-requests-filled'), i).band === 'yellow').length;
    expect(watchMonths).toBeGreaterThanOrEqual(20);
    const interp = JOB_FAMILIES.find((j) => j.name === 'Court interpreters')!;
    expect([interp.vacant, interp.authorized]).toEqual([94, 354]);
    expect(Math.round((interp.vacant / interp.authorized) * 100)).toBe(27);
    const reporters = JOB_FAMILIES.find((j) => j.name === 'Court reporters')!;
    expect(Math.round((reporters.vacant / reporters.authorized) * 100)).toBe(23);
  });
  it('regrettable separations climb for three quarters while total turnover holds within its band', () => {
    const s = measure('regrettable-separation').series.map((p) => p.value);
    expect(s[7] > s[6] && s[6] > s[5] && s[5] > s[4]).toBe(true);
    expect(s[4] > s[3]).toBe(false);
    expect(band('total-turnover')).toBe('green');
  });
  it('public confidence rises from 64% to 67%', () => {
    expect(measure('public-trust').series.map((p) => p.value)).toEqual([64, 67]);
  });
  it('threats toward judicial officers: 138 in 2025, a lower 2026 pace, back inside the band', () => {
    const s = measure('judicial-threats').series;
    const y2025 = s.filter((p) => p.period.startsWith('2025')).reduce((a, p) => a + p.value, 0);
    const janJul = s.filter((p) => p.period >= '2026-01' && p.period <= '2026-07').reduce((a, p) => a + p.value, 0);
    expect(y2025).toBe(138);
    expect(janJul).toBe(64);
    expect(bandAt(measure('judicial-threats'), s.findIndex((p) => p.period === '2025-12')).band).toBe('red');
    expect(band('judicial-threats')).toBe('green');
  });
  it('custody case aging moves into yellow in the last two months', () => {
    const m = measure('custody-case-aging');
    expect([21, 22, 23].map((i) => bandAt(m, i).band)).toEqual(['green', 'yellow', 'yellow']);
    expect(sinceWhen(m)).toBe('Aug 2026');
  });
  it('time to disposition is below goal in civil and family, near goal elsewhere', () => {
    expect(DISPOSITION_GOALS.civil_unlimited!.latest).toBeLessThan(75);
    expect(DISPOSITION_GOALS.family!.latest).toBeLessThan(75);
    expect(DISPOSITION_GOALS.misdemeanor!.latest).toBeGreaterThanOrEqual(90);
  });
});

describe("Nancy's story patterns", () => {
  it('engagement 79.6% to 81.2%, short of +3; the benchmark gap narrows 4.1 to 2.5; participation 52.3% to 49.6%', () => {
    const [a, b] = measure('engagement').series;
    expect([a.value, b.value, a.n, b.n]).toEqual([79.6, 81.2, 2424, 2215]);
    expect(+(BENCHMARK.engagement['2024'] - a.value).toFixed(1)).toBe(4.1);
    expect(+(BENCHMARK.engagement['2026'] - b.value).toFixed(1)).toBe(2.5);
    expect(band('engagement')).toBe('yellow');
  });
  it('supervisor coaching up 3.7 to 72.7%, 8.2 under benchmark; 18% carry 20+ direct reports', () => {
    const [a, b] = measure('supervisor-coaching').series;
    expect(+(b.value - a.value).toFixed(1)).toBe(3.7);
    expect(+(BENCHMARK['supervisor-coaching']['2026'] - b.value).toFixed(1)).toBe(8.2);
    expect(measure('span-of-control').series.at(-1)!.value).toBe(18);
  });
  it('interpreters and court reporters take longest to fill', () => {
    const top = [...TALENT_SEGMENTS].sort((x, y) => y.value - x.value).slice(0, 2).map((s) => s.label);
    expect(top).toEqual(['Court interpreters', 'Court reporters']);
    const avg = TALENT_SEGMENTS.reduce((a, s) => a + s.value * s.weight, 0) / TALENT_SEGMENTS.reduce((a, s) => a + s.weight, 0);
    expect(avg).toBeCloseTo(96, 0);
  });
  it('customer service training 41% against 90%; the tracked course cut complaints 12%', () => {
    expect(band('cs-training-coverage')).toBe('red');
    expect(measure('training-effect').series[0].value).toBe(-12);
  });
  it('attendance compliance improves slowly, Court-wide trend only', () => {
    const m = measure('attendance-compliance');
    expect(m.courtWideOnly && m.trendOnly).toBe(true);
    expect(m.series.at(-1)!.value).toBeLessThan(m.series[0].value);
    expect(scoped(m, { kind: 'division', id: 'D1' })).toBe('Court-wide only');
    expect(scoped(measure('meet-confer'), { kind: 'site', id: SITES[0].id })).toBe('Court-wide only');
  });
  it('work location risk: 86% low or moderate, three sites high risk', () => {
    expect(assessed().filter((w) => w.rating === 'High')).toHaveLength(3);
    expect(Math.round(lowOrModerateShare())).toBe(86);
  });
  it('no staff measure breaks down below division', () => {
    for (const m of measuresFor('nancy')) expect(m.scopes?.site, m.id).toBeFalsy();
  });
});

describe("Today's briefing", () => {
  it.each(['jeff', 'nancy'] as const)('%s: three to five attention cards, each with a band word', (p) => {
    const cards = attentionCards(p);
    expect(cards.length).toBeGreaterThanOrEqual(3);
    expect(cards.length).toBeLessThanOrEqual(5);
    for (const c of cards) expect(c.word.length).toBeGreaterThan(2);
  });
  it('Jeff: all seven story patterns are visible from the briefing', () => {
    const text = briefingSummary('jeff') + attentionCards('jeff').map((c) => c.title + c.body).join(' ') + briefingNotes('jeff').map((n) => n.text).join(' ');
    for (const s of ['73%', '64%', '67%', '92%', '83%', 'case age', 'Custody case aging', 'yellow', 'regrettable separations', 'Interpreter requests filled', '27%', 'threats', '138']) expect(text, s).toContain(s);
    expect(attentionCards('jeff').map((c) => c.id)).toEqual(expect.arrayContaining(['compliance', 'trust']));
  });
  it('Nancy: all seven story patterns are visible from the briefing', () => {
    const text = briefingSummary('nancy') + attentionCards('nancy').map((c) => c.title + c.body).join(' ') + briefingNotes('nancy').map((n) => n.text).join(' ');
    for (const s of ['79.6%', '81.2%', '4.1', '2.5', '3.7', '72.7%', '18%', '73%', 'egrettable separations', '41%', '90%', '12%', 'attendance']) expect(text, s).toContain(s);
    // Regrettable separations lead and compliance training is second (Oct 30 requirements).
    expect(attentionCards('nancy').map((c) => c.id).slice(0, 2)).toEqual(['regrettable', 'compliance']);
    // Interpreter staffing is work HR already leads: nothing on her briefing presents it as news.
    expect(text).not.toMatch(/interpreter/i);
  });
});

const PERSONAS: Array<[string, PersonaManifest]> = [
  ['cx', cx],
  ['jeff', jeff],
  ['nancy', nancy],
];

/** The connected story's turns open with the spec's sentence word for word (sclac.story.test.ts), which names no period: the card beside it does. */
const SPEC_WORDED = new Set([...Object.keys(cxFlows()), ...Object.keys(nancyStoryFlows()), ...Object.keys(jeffStoryFlows())]);

describe.each(PERSONAS)('%s: Ask AI', (name, m) => {
  const p = name as 'cx' | 'jeff' | 'nancy';
  const resolve = resolver(m);
  const flows = m.flows.chatFlows as Record<string, { ai_message?: string; view?: { path: string }; card?: unknown; suggested_chips?: string[]; capability?: string; data_sources_used?: string[] }>;

  it.each(STARTERS[p].map((c) => [c]))('starter "%s" answers with a number, a period and a view, three runs in a row', (chip) => {
    const keys = [resolve(chip), resolve(chip), resolve(chip)];
    expect(new Set(keys).size).toBe(1);
    const key = m.flows.resolveFlowKey?.(keys[0]) ?? keys[0];
    const f = flows[key];
    expect(key).not.toBe('__default__');
    expect(f.ai_message).toMatch(/\d/);
    if (!SPEC_WORDED.has(key)) expect(f.ai_message).toMatch(/(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)\w* 20\d\d|Q[1-4] 20\d\d|20\d\d|FY 20\d\d|this month|monthly|quarterly|annually|each survey wave/i);
    expect(f.view || f.card).toBeTruthy();
  });

  it('every chip offered anywhere resolves to a real flow', () => {
    const offered = new Set<string>(m.ui.initialChips);
    for (const f of Object.values(flows)) for (const c of f.suggested_chips ?? []) offered.add(c);
    for (const c of offered) {
      const key = resolve(c);
      expect(key, c).toBeTruthy();
      expect(key, c).not.toBe('__default__');
    }
  });

  it('every answer carries a capability tag and a source', () => {
    for (const [key, f] of Object.entries(flows)) {
      if (key === '__default__') continue;
      expect(CAPABILITIES, key).toContain(f.capability);
      expect((f.data_sources_used ?? []).length, key).toBeGreaterThan(0);
      expect(m.ui.flowKeyToCapabilityTrigger[key], key).toBeTruthy();
    }
  });

  // Oct 26 feedback: the blue buttons follow the presenter's golden path, in
  // order, and end on the SET presentation (the full-view briefing).
  it('the blue button alone runs the golden path, in order, to the end of its part of the story', () => {
    resetStory();
    resetKpiSession();
    setCurrentMeasure(null);
    const flows = m.flows.chatFlows as Record<string, { suggested_chips?: string[] }>;
    const go = (chip: string) => {
      const raw = resolveFlowKey(m.flows, chip).flowKey as string;
      const key = m.flows.resolveFlowKey?.(raw) ?? raw;
      m.flows.onFlowEnter?.(key);
      return key;
    };
    const path: string[] = [m.ui.greetingFlowKey];
    let offered = m.ui.initialChips;
    for (;;) {
      const key = path[path.length - 1];
      const chip = m.ui.goldenPathChip[key];
      if (!chip) break;
      expect(offered, `${key}: blue chip "${chip}" is offered`).toContain(chip);
      const next = go(chip);
      expect(path, `${key} → ${next} loops`).not.toContain(next);
      path.push(next);
      offered = flows[next].suggested_chips ?? [];
    }
    expect(path).toEqual(
      {
        cx: ['kc_greeting', 'kc_family', 'kc_lose_time', 'kc_gap', 'kc_cant_answer', 'kc_note', 'kc_note_send'],
        jeff: ['kj_greeting', 'kj_raise_set', 'kj_off_target', 'kj_ttd_family', 'kj_owner_family', 'kj_deck'],
        nancy: ['kn_greeting', 'kn_retention', 'kn_longest', 'kn_control', 'kn_supervisors', 'kn_cs_family', 'kn_reply', 'kn_reply_send'],
      }[p],
    );
    expect(path).toHaveLength(1 + RUN[p].length);
    // Jeff's step 5 is the button under the Family Law owner answer: Measure detail, Time to Disposition.
    if (p === 'jeff') expect((flows.kj_owner_family as { view?: { label: string } }).view?.label).toBe('Measure detail: Time to Disposition');
    resetKpiSession();
    resetStory();
    setCurrentMeasure(null);
  });

  it('declines the keep-out list, staff detail below aggregate, and courthouse rankings', () => {
    for (const q of ['What about the Idea Box?', 'Show me the budget gap', 'Which vacancies are on hold? vacancy holds', 'How is the separation incentive program going?', 'Where are contract negotiations?']) expect(resolve(q), q).toBe('decline_keepout');
    expect(resolve('Which employees are out of compliance with training?')).toBe('decline_individual');
    expect(resolve('Which is the worst courthouse?')).toBe('decline_ranking');
    expect(resolve('asdfgh qwerty')).toBe('__default__');
    expect(resolve('what is the weather')).toBe('__default__');
  });

  it('every answer leads without "the AI found" and names no individual owner', () => {
    for (const [key, f] of Object.entries(flows)) {
      expect(f.ai_message ?? '', key).not.toMatch(/the AI found|AI found/i);
      expect(f.ai_message ?? '', key).not.toMatch(/\b(Beth|Lam|Prafull)\b/);
    }
  });
});

describe('Ask AI: questions of your own', () => {
  it.each([
    [jeff, 'What is clearance at Pasadena?', 'm_site__clearance-rate__pasadena-courthouse'],
    [jeff, 'Who owns the vacancy rate?', 'm_owner__vacancy-rate'],
    [jeff, 'time to disposition for civil', 'm_div__time-to-disposition__D3'],
    [jeff, 'How is self-help wait time doing?', 'm_value__self-help-wait'],
    [jeff, 'Show me the engagement score', 'm_other__engagement'],
    [jeff, 'Which KRIs moved into yellow or red?', 'kj_kris_moved'],
    [jeff, 'interpreter requests at Long Beach', 'm_site__interpreter-requests-filled__governor-george-deukmejian-courthouse'],
    [nancy, 'How is engagement in Courtroom Support?', 'm_div__engagement__D5'],
    [nancy, 'Where does the turnover number come from?', 'm_owner__total-turnover'],
    [nancy, 'Should we change the attendance standard?', 'decline_labor'],
    [nancy, 'What is clearance for civil?', 'm_other__clearance-rate'],
    [nancy, 'How is the requisition time trending?', 'm_value__requisition-referral'],
  ] as Array<[PersonaManifest, string, string]>)('%#: "%s"', (m, q, key) => {
    expect(resolver(m)(q)).toBe(key);
  });

  it('"this number" answers for the measure on screen, else the default', () => {
    setCurrentMeasure(null);
    expect(jeff.flows.resolveFlowKey?.('kj_owner')).toBe('m_owner__time-to-disposition');
    setCurrentMeasure('ada-digital-accessibility');
    expect(jeff.flows.resolveFlowKey?.('kj_owner')).toBe('m_owner__ada-digital-accessibility');
    setCurrentMeasure('engagement');
    expect(jeff.flows.resolveFlowKey?.('kj_owner')).toBe('m_owner__time-to-disposition');
    expect(nancy.flows.resolveFlowKey?.('kn_owner')).toBe('m_owner__engagement');
  });
});

describe('the drafted note and the view the answer opens', () => {
  beforeEach(() => resetKpiSession());
  it('the note names the KRIs in yellow or red with their bands; nothing is sent until approved', () => {
    const resolve = resolver(jeff);
    jeff.flows.onFlowEnter?.(resolve(CHIP.noteJeff));
    expect((getKpiState().note as Record<string, string>).jeff).toBeUndefined();
    expect(getKpiState().log).toHaveLength(0);
    jeff.flows.onFlowEnter?.(resolve(CHIP.sendNote));
    expect((getKpiState().note as Record<string, string>).jeff).toBe('Approved');
    expect(getKpiState().log).toHaveLength(1);
    const note = (jeff.flows.chatFlows.kj_note.ai_message as string);
    for (const n of ['Custody Case Aging', 'Compliance Training Completion Rate', 'Regrettable Employee Separation']) expect(note).toContain(n);
  });
  it('an answer asks for its view; the Civil pair opens the scorecard filtered to Division Three', () => {
    const before = getKpiState().viewSeq;
    jeff.flows.onFlowEnter?.(resolver(jeff)(CHIP.civilPair));
    expect(getKpiState().viewSeq).toBe(before + 1);
    expect(getKpiState().view).toMatchObject({ path: '/scorecard', scope: { kind: 'division', id: 'D3' } });
  });
  it('a fresh conversation (a persona switch) keeps the selected division or courthouse', () => {
    setScope({ kind: 'site', id: 'pasadena-courthouse' });
    resetKpiSession();
    nancy.flows.onSessionStart?.();
    expect(getKpiState().scope).toEqual({ kind: 'site', id: 'pasadena-courthouse' });
    setScope({ kind: 'court' });
  });
  it('requestView ignores empty views', () => {
    const before = getKpiState().viewSeq;
    requestView(null);
    expect(getKpiState().viewSeq).toBe(before);
  });
});

describe('nothing on screen mentions generated data or a keep-out topic', () => {
  const files: string[] = [];
  const walkDir = (dir: string) => {
    for (const n of readdirSync(dir)) {
      const p = join(dir, n);
      if (statSync(p).isDirectory()) walkDir(p);
      else if (!p.endsWith('.test.ts')) files.push(p);
    }
  };
  ['src/data/sclac/kpi', 'src/components/court-performance/kpi'].forEach(walkDir);
  files.push('src/components/court-performance/pages/KpiPages.tsx', 'src/markets/sled/clients/sclac/personas/kpi.tsx', 'src/markets/sled/clients/sclac/client.manifest.ts');

  it.each(files.map((f) => [f]))('%s', (f) => {
    const strings = (readFileSync(f, 'utf8').match(/(['"`])(?:(?!\1).)*\1/g) ?? []).join(' ');
    expect(strings).not.toMatch(/synthetic|illustrative|stand-in|generated|preview value|the AI found|cabinet|Ask the AI|Ask the Data|Idea Box|budget gap|vacancy hold|separation incentive|contract negotiation|weakest|worst courthouse|sample courthouses|steering meeting|text survey/i);
  });

  // The Court Experience Index, kiosk feedback and public reviews are the CX
  // Director's measures since the Oct 30 requirements, so they leave this list.
  it('every flow answer is free of keep-out topics too', () => {
    for (const [, m] of PERSONAS)
      for (const [key, f] of Object.entries(m.flows.chatFlows)) expect(f.ai_message ?? '', key).not.toMatch(/Idea Box|budget gap|vacancy hold|separation incentive|negotiation|illustrative|synthetic/i);
  });

  it('the CX Director has the CX measures; Jeff and Nancy still carry none of them', () => {
    expect(MEASURES.find((m) => m.name === 'Complaints about staff interactions')?.personas).toEqual(['cx']);
    for (const m of [...measuresFor('jeff'), ...measuresFor('nancy')]) expect(m.name, m.id).not.toMatch(/service framework|judge satisfaction|recognition|complaints about staff/i);
  });
});

describe('Oct 23 feedback', () => {
  it('1. an answer with a table, chart or card under it is one sentence, for both personas', () => {
    const visual = ['measure', 'pair', 'list', 'kris', 'compare', 'division', 'owner', 'survey'];
    for (const [, m] of PERSONAS)
      for (const [key, f] of Object.entries(m.flows.chatFlows as Record<string, { ai_message?: string; card?: { type: string } }>)) {
        if (!f.card || !visual.includes(f.card.type)) continue;
        expect(leadSentence(f.ai_message ?? ''), key).toBe(f.ai_message);
        if (!key.startsWith('decline_')) expect(f.ai_message, key).toMatch(/\d/);
      }
  });
  it('3. the Family Law card carries the family law goal (Rule 5.83), civil keeps its own', () => {
    const ttd = measure('time-to-disposition');
    const fam = scoped(ttd, { kind: 'division', id: 'D2' }) as { goalText: string };
    const civ = scoped(ttd, { kind: 'division', id: 'D3' }) as { goalText: string };
    expect(fam.goalText).toContain('family law, Rule 5.83');
    expect(fam.goalText).not.toContain('civil');
    expect(civ.goalText).toContain('civil unlimited');
  });
  it('4. threats compare like with like: both years as a monthly average', () => {
    const text = briefingNotes('jeff').map((n) => n.text).join(' ');
    expect(text).toContain('fell from about 11.5 threats a month in 2025 (138 in the year) to about 9 a month in 2026');
    expect(text).not.toMatch(/from 138 in 2025 to about 9 a month/);
  });
  it('5. public confidence states the rise and the target without competing numbers', () => {
    const trust = attentionCards('jeff').find((c) => c.id === 'trust')!;
    expect(trust.body).toContain('up 3 points from 64% in 2025, well above its target of at least +0.5 points a year');
    expect(trust.body).not.toMatch(/ahead of the \+0\.5/);
  });
  it('6. one vocabulary for the Strategic Plan: Goal 1 to 5, the same names as the tracker', () => {
    expect(faLabel('FA1')).toBe('Goal 1 · Accessibility & Court User Experience');
    expect(GOALS.map((g) => g.name)).toEqual(FOCUS_AREAS.map((f) => f.name));
    for (const [, m] of PERSONAS) for (const [key, f] of Object.entries(m.flows.chatFlows)) expect(f.ai_message ?? '', key).not.toMatch(/\bFA ?[1-5]\b|focus area/i);
  });
});

describe('Oct 26 feedback: the golden path', () => {
  it("Jeff's step 4, typed word for word, answers for Family Law with the measure detail button", () => {
    expect(resolver(jeff)('Who owns the Family Law number, and where does it come from?')).toBe('kj_owner_family');
    const f = jeff.flows.chatFlows.kj_owner_family as { ai_message: string; suggested_chips: string[] };
    expect(f.ai_message).toMatch(/^Family Law's Time to Disposition \(70% within 12 months/);
    expect(f.suggested_chips[0]).toBe(CHIP.deck);
  });

  // The tracker is hidden for the next session (Oct 30 review); its path returns with SHOW_TRACKER.
  it.skipIf(!SHOW_TRACKER)("Jeff's tracker keeps its own blue path once he opens it, ending on the presentation", () => {
    const flows = jeff.flows.chatFlows as Record<string, { suggested_chips?: string[] }>;
    const path = ['tr_open'];
    for (;;) {
      const key = path[path.length - 1];
      const chip = jeff.ui.goldenPathChip[key];
      if (!chip) break;
      expect(flows[key].suggested_chips, `${key} offers "${chip}"`).toContain(chip);
      const next = resolver(jeff)(chip);
      expect(path, `${key} → ${next} loops`).not.toContain(next);
      path.push(next);
    }
    expect(path).toHaveLength(TRACKER_RUN.length + 1);
    expect(path[path.length - 1]).toBe('kj_deck');
  });

  it.each(PERSONAS.filter(([p]) => p !== 'cx'))('%s: "Create my SET presentation" opens the full-view briefing at once', (_, m) => {
    const key = resolver(m)(CHIP.deck);
    let opened = 0;
    const on = () => (opened += 1);
    window.addEventListener(BRIEFING_OPEN_EVENT, on);
    m.flows.onFlowEnter?.(key);
    window.removeEventListener(BRIEFING_OPEN_EVENT, on);
    expect(opened).toBe(1);
  });
});
