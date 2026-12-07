/**
 * The Court Experience Index and the drill-downs (Oct 15 feedback: the CX
 * program view and the Jeff persona). The rules the view enforces are asserted
 * here, so a data change cannot quietly turn a preview into a claim.
 */
import { describe, expect, it } from 'vitest';
import {
  BASELINE_QUARTER,
  FURTHER_MEASURES,
  MEASURES,
  VOICE_ORDER,
  availabilityCounts,
  dataTypeCounts,
  dataTypeOf,
  divergence,
  findingLabel,
  measureIndex,
  overallDirection,
  rawValue,
  scoreHeldBack,
  scoredMeasures,
  voiceDirection,
  voiceIndex,
} from './_shared/cxIndex';
import { COURTHOUSES } from './_shared/constants';
import { DIVISIONS, SITES, byUserType, peersOf, sampleFlag, siteFor, sitesHearing } from './_shared/divisions';
import { courtWide, fmt } from './_shared/selectors';
import { fmtMeasure, previewOf } from './_shared/cxIndex';

describe('the 32 index measures', () => {
  it('match the feedback split: 13 have data, 13 exist but are not shared or to confirm, 6 not collected', () => {
    expect(MEASURES).toHaveLength(32);
    expect(availabilityCounts()).toEqual({ data: 13, pending: 13, none: 6, total: 32 });
    expect(new Set(MEASURES.map((m) => m.id)).size).toBe(32);
  });
  it('five voices, digital with no data yet', () => {
    expect(VOICE_ORDER).toEqual(['Customer', 'Process', 'Digital', 'Employee', 'Business']);
    expect(voiceIndex('Digital')).toBeNull();
    for (const v of VOICE_ORDER.filter((x) => x !== 'Digital')) expect(voiceIndex(v)).not.toBeNull();
  });
  it('"calls transferred between centers" sits outside the 32, with the further strategy measures', () => {
    expect(MEASURES.map((m) => m.name)).not.toContain('Calls transferred between centers');
    expect(FURTHER_MEASURES.map((m) => m.name)).toContain('Calls transferred between centers');
  });
  it('the Idea Box is not a measure; pilots are formal pilots', () => {
    expect(MEASURES.map((m) => `${m.name} ${m.source}`).join(' ')).not.toMatch(/Idea Box/);
  });
});

describe('index rules', () => {
  it('every measure is indexed to 100 at its baseline quarter', () => {
    for (const m of scoredMeasures()) expect(measureIndex(m.id, BASELINE_QUARTER)).toBeCloseTo(100, 6);
  });
  it('a shorter wait counts as better', () => {
    const wait = MEASURES.find((m) => m.id === 'P1')!;
    expect(wait.betterWhen).toBe('Lower');
    expect((rawValue('P1') as number) < (rawValue('P1', BASELINE_QUARTER) as number)).toBe(true);
    expect(measureIndex('P1') as number).toBeGreaterThan(100);
  });
  it('index measures that share a scorecard KPI quote the scorecard figure exactly', () => {
    expect(rawValue('P1')).toBeCloseTo(courtWide('K12') as number, 6);
    expect(fmtMeasure('P1')).toBe(fmt('K12', courtWide('K12')));
    expect(fmtMeasure('P2')).toBe(fmt('K11', courtWide('K11')));
    expect(fmtMeasure('P3')).toBe(fmt('K15', courtWide('K15')));
    expect(previewOf('C4')).toBe(fmt('K05', courtWide('K05')));
  });
  it('one input is Court data, twelve are illustrative, nineteen have no value', () => {
    expect(dataTypeCounts()).toEqual({ court: 1, illustrative: 12, none: 19, total: 32 });
    expect(MEASURES.filter((m) => dataTypeOf(m) === 'court').map((m) => m.name)).toEqual(['Portfolio fit']);
  });
  it('the overall finding is mixed, so it takes the label of its least real input', () => {
    const label = findingLabel(scoredMeasures());
    expect(label.type).toBe('mixed');
    expect(label.courtShare).toBeCloseTo(1 / 13, 6);
  });
  it('the score is held back below half coverage, and no direction is claimable', () => {
    expect(scoreHeldBack()).toBe(true);
    expect(overallDirection().claimable).toBe(false);
    for (const v of VOICE_ORDER) expect(voiceDirection(v).claimable).toBe(false);
  });
  it('court users and staff diverge in the preview, which is flagged as a signal', () => {
    const d = divergence();
    expect(d.diverging).toBe(true);
    expect(d.users).toBeGreaterThan(0);
    expect(d.staff).toBeLessThan(0);
  });
});

describe('36 courthouses and the divisions', () => {
  it('the directory: 36 courthouses, 11 divisions, every sample courthouse mapped', () => {
    expect(SITES).toHaveLength(36);
    expect(new Set(SITES.map((s) => s.name)).size).toBe(36);
    expect(DIVISIONS).toHaveLength(11);
    for (const c of COURTHOUSES) expect(siteFor(c)).toBeDefined();
    expect(siteFor('Long Beach').name).toBe('Governor George Deukmejian Courthouse');
  });
  it('division counts as the directory lists them', () => {
    expect(sitesHearing('FL')).toHaveLength(13);
    expect(sitesHearing('CR')).toHaveLength(23);
    expect(sitesHearing('AP').map((s) => s.name)).toEqual(['Stanley Mosk Courthouse']);
    expect(sitesHearing('MH').map((s) => s.name).sort()).toEqual(['Hollywood Courthouse', 'Norwalk Courthouse']);
  });
  it('juvenile and mental health spaces are aggregate only', () => {
    expect(DIVISIONS.filter((d) => 'aggregateOnly' in d && d.aggregateOnly).map((d) => d.id)).toEqual(['DP', 'JJ', 'MH']);
  });
  it('like for like: with a division chosen, peers all hear it', () => {
    const mosk = siteFor('Stanley Mosk');
    expect(peersOf(mosk, 'FL').every((s) => s.divisions.includes('FL'))).toBe(true);
    expect(peersOf(mosk, 'FL')).toHaveLength(12);
  });
  it('small samples are flagged and tiny ones suppressed', () => {
    expect(sampleFlag(12)).toBe('Suppressed (under 30)');
    expect(sampleFlag(57)).toBe('Small sample');
    expect(sampleFlag(553)).toBeNull();
    const jurors = byUserType().find((r) => r.userType === 'Jurors');
    expect(sampleFlag(jurors?.n)).toBe('Small sample');
  });
});
