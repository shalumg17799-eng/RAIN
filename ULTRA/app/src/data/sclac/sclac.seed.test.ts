/**
 * The SCLAC seed contract. Every figure the scripts quote is asserted here
 * against the selectors (which read the workbook export), so a workbook revision
 * that moves a number fails a test instead of quietly contradicting the script.
 *
 * Covers build-spec acceptance criteria 1, 2, 5, 9 and the numeric half of 3.
 */
import { describe, expect, it } from 'vitest';
import demoScorecard from './_shared/seed/demoScorecard.json';
import {
  FEEDBACK,
  KPIS,
  MVP_KPIS,
  SEEDED_KPI_IDS,
  SOURCES,
  belowTarget,
  courtWide,
  courtWideN,
  fmt,
  gapSources,
  improving,
  kpiStatusCounts,
  kpisForKri,
  loopFunnel,
  loopStatusCounts,
  lowestOnCount,
  lowestRaw,
  namedOwnerCount,
  newSignals,
  readiness,
  kpi,
  signalsSince,
  themeCounts,
  valueAt,
  voiceOf,
} from './_shared/selectors';
import { BASELINE_PERIOD, VOICES } from './_shared/constants';

describe('criterion 1: scorecard matches Demo_Scorecard to two decimals', () => {
  it.each(demoScorecard.map((r) => [r.kpiId, r]))('%s', (kpiId, row) => {
    expect(courtWide(kpiId as string)).toBeCloseTo(row.latest as number, 2);
    expect(courtWide(kpiId as string, BASELINE_PERIOD)).toBeCloseTo(row.baseline as number, 2);
  });

  it('loads the 12 first-scorecard KPIs (Idea Box out, interpreter KPI in), 9 of them seeded', () => {
    expect(MVP_KPIS.map((k) => k.kpiId)).toEqual(['K03', 'K05', 'K06', 'K11', 'K12', 'K15', 'K19', 'K28', 'K32', 'K33', 'K34', 'K40']);
    expect(SEEDED_KPI_IDS.sort()).toEqual(demoScorecard.map((r) => r.kpiId).sort());
    expect(SEEDED_KPI_IDS).toHaveLength(9);
  });

  it('three KPIs with a target are below it in the preview; six other seeded KPIs have none', () => {
    expect(belowTarget().sort()).toEqual(['K03', 'K05', 'K32']);
    for (const id of SEEDED_KPI_IDS) expect(improving(id)).toBe(true);
    expect(SEEDED_KPI_IDS.length - belowTarget().length).toBe(6);
  });

  it('formats the scene 1 figures as scripted', () => {
    expect(fmt('K03', courtWide('K03'))).toBe('3.84');
    expect(fmt('K05', courtWide('K05'))).toBe('69.2%');
    expect(fmt('K32', courtWide('K32'))).toBe('59.3%');
    expect(fmt('K03', courtWide('K03', BASELINE_PERIOD))).toBe('3.54');
    expect(fmt('K05', courtWide('K05', BASELINE_PERIOD))).toBe('56.9%');
    expect(fmt('K32', courtWide('K32', BASELINE_PERIOD))).toBe('21.4%');
    expect(fmt('K12', courtWide('K12'))).toBe('42 min');
    expect(fmt('K19', courtWide('K19'))).toBe('85.9%');
  });
});

describe('criterion 2: every KPI has a focus area, core value and voice', () => {
  it.each(KPIS.map((k) => [k.kpiId]))('%s', (kpiId) => {
    const k = KPIS.find((x) => x.kpiId === kpiId)!;
    expect(k.focusArea).toMatch(/^FA[1-5]$/);
    expect(k.coreValue).toBeTruthy();
    expect(VOICES).toContain(voiceOf(kpiId as string));
  });
});

describe('scene 2: loudest Family Law theme in the last three weeks', () => {
  const recent = signalsSince();
  it('16 signals; status and next steps 6 (kiosk 4, text 1, review 1); wayfinding 4', () => {
    expect(recent).toHaveLength(16);
    const themes = themeCounts(recent);
    expect(themes[0]).toEqual({ theme: 'Status and next steps', count: 6 });
    expect(themes[1]).toEqual({ theme: 'Wayfinding and signage', count: 4 });
    const status = recent.filter((s) => s.theme === 'Status and next steps');
    expect(status.filter((s) => s.sourceId === 'S04')).toHaveLength(4);
    expect(status.filter((s) => s.sourceId === 'S05')).toHaveLength(1);
    expect(status.filter((s) => s.sourceId === 'S16')).toHaveLength(1);
  });
});

describe('scene 3: Stanley Mosk is lowest on next-step clarity but fastest', () => {
  it('quotes the Mosk figures', () => {
    expect(lowestRaw('K05')).toBe('Stanley Mosk');
    expect(fmt('K05', valueAt('K05', 'Stanley Mosk')?.value)).toBe('66.0%');
    expect(fmt('K05', valueAt('K05', 'Stanley Mosk', BASELINE_PERIOD)?.value)).toBe('53.7%');
    expect(fmt('K12', valueAt('K12', 'Stanley Mosk')?.value)).toBe('39 min');
    expect(lowestRaw('K12')).toBe('Stanley Mosk');
    expect(fmt('K11', valueAt('K11', 'Stanley Mosk')?.value)).toBe('13.7%');
    expect(lowestRaw('K11')).toBe('Stanley Mosk');
  });

  it('the Mosk comments exist at Mosk; the court-wide one does not', () => {
    const mosk = FEEDBACK.filter((s) => s.courthouse === 'Stanley Mosk').map((s) => s.text);
    expect(mosk).toContain('The letter says to wait for a hearing date but I never got one.');
    expect(mosk).toContain('Nobody explained proof of service until I was in front of the judge.');
    expect(mosk).not.toContain('I filed my papers and nobody told me what happens next.');
    const repeated = Object.entries(
      FEEDBACK.reduce<Record<string, number>>((a, s) => ({ ...a, [s.text]: (a[s.text] ?? 0) + 1 }), {}),
    ).sort((a, b) => b[1] - a[1])[0];
    expect(repeated[0]).toBe('I filed my papers and nobody told me what happens next.');
  });

  it('Mosk has the lowest raw value on eight of nine seeded KPIs, two of them where low is good', () => {
    expect(lowestOnCount('Stanley Mosk')).toHaveLength(8);
    const worst = SEEDED_KPI_IDS.filter((id) => !['K11', 'K12'].includes(id) && lowestRaw(id) === 'Stanley Mosk');
    expect(worst).toHaveLength(6);
  });
});

describe('scene 4: feedback with no owner', () => {
  it('funnel 33 / 22 / 15 / 9; 11 New, 4 of them wait times', () => {
    expect(loopFunnel()).toEqual({ received: 33, reviewed: 22, assigned: 15, closed: 9 });
    expect(loopStatusCounts()).toEqual({ New: 11, Reviewed: 7, Assigned: 6, Closed: 9 });
    expect(newSignals()).toHaveLength(11);
    const wait = FEEDBACK.filter((s) => s.theme === 'Wait times');
    expect(wait).toHaveLength(4);
    expect(wait.every((s) => s.loopStatus === 'New')).toBe(true);
  });
});

describe('scene 5: posted information accuracy', () => {
  it('85.9% court-wide from 78.2%; Mosk 82.1% lowest, Long Beach 90.4% highest', () => {
    expect(fmt('K19', courtWide('K19', BASELINE_PERIOD))).toBe('78.2%');
    expect(fmt('K19', valueAt('K19', 'Stanley Mosk')?.value)).toBe('82.1%');
    expect(fmt('K19', valueAt('K19', 'Long Beach')?.value)).toBe('90.4%');
  });
  it('two hours mismatches and two room-listing mismatches in the comments', () => {
    const posted = FEEDBACK.filter((s) => s.theme === 'Posted information accuracy');
    expect(posted).toHaveLength(2);
    expect(posted.every((s) => /hours|opens at/i.test(s.text))).toBe(true);
    expect(FEEDBACK.filter((s) => /room on my notice/i.test(s.text))).toHaveLength(2);
  });
});

describe('the Idea Box is out of the demo', () => {
  it('K30, K31 and its source are gone from the dictionary, the registry and the values', () => {
    expect(KPIS.map((k) => k.kpiId)).not.toContain('K30');
    expect(KPIS.map((k) => k.kpiId)).not.toContain('K31');
    expect(SOURCES.map((s) => s.sourceId)).not.toContain('S03');
    expect(SEEDED_KPI_IDS).not.toContain('K30');
  });
});

describe('the Oct 15 feedback revisions', () => {
  it('readiness: 4 report today, 2 need a baseline, 6 need a source', () => {
    const r = readiness();
    expect(r.report.map((k) => k.kpiId)).toEqual(['K11', 'K12', 'K15', 'K28']);
    expect(r.baseline.map((k) => k.kpiId)).toEqual(['K03', 'K40']);
    expect(r.source.map((k) => k.kpiId)).toEqual(['K05', 'K06', 'K19', 'K32', 'K33', 'K34']);
  });
  it('the feedback KPIs have no source yet, and K19 no longer shares a source with loop closure', () => {
    for (const id of ['K05', 'K06', 'K32', 'K33', 'K34']) expect(kpi(id).dataStatus).toBe('Not collected');
    expect(kpi('K19').sourceId).toBe('S15');
    expect(kpi('K33').sourceId).not.toBe('S15');
    expect(kpi('K19').definition).toMatch(/website, phone, counter and signage/);
  });
  it('K05 is provisional, K03 is a composite, K40 is interpreter requests', () => {
    expect(kpi('K05').targetProvisional).toBe(true);
    expect(kpi('K05').benchmarkSource).toMatch(/2005/);
    expect(kpi('K03').components?.map((c) => c.name)).toEqual(['ADA accommodation', 'Language access', 'Wayfinding']);
    expect(kpi('K40').name).toBe('Interpreter requests filled on time');
    expect(kpi('K40').sourceId).toBe('S13');
  });
  it('every source has a department; no KPI has a named owner yet; generic system names', () => {
    expect(SOURCES.every((s) => s.department)).toBe(true);
    expect(namedOwnerCount()).toBe(0);
    expect(SOURCES.map((s) => `${s.name} ${s.system}`).join(' ')).not.toMatch(/Odyssey|eCourts?\b/);
    expect(SOURCES.filter((s) => s.status === 'Access needed').map((s) => s.sourceId)).toEqual(['S04', 'S23', 'S25']);
  });
});

describe('scene 7: case delay risk pairings', () => {
  it('four KPIs, two seeded', () => {
    const paired = kpisForKri('Case delay risk').map((k) => k.kpiId);
    expect(paired).toEqual(['K05', 'K10', 'K11', 'K26']);
    expect(paired.filter((id) => SEEDED_KPI_IDS.includes(id))).toEqual(['K05', 'K11']);
    expect(fmt('K11', courtWide('K11'))).toBe('15.5%');
  });
});

describe('criterion 9 / scene 8: what the tool cannot answer yet', () => {
  it('38 KPIs: 14 exist, 4 partial, 12 have no source, 8 to be confirmed', () => {
    expect(kpiStatusCounts()).toEqual({ Exists: 14, Partial: 4, 'Access needed': 0, 'Not collected': 12, Unknown: 8 });
  });
  it('lists the ten sources with no source yet, to be confirmed or waiting on access', () => {
    expect(SOURCES).toHaveLength(24);
    expect(gapSources().map((s) => s.sourceId)).toEqual(['S04', 'S05', 'S06', 'S15', 'S20', 'S21', 'S22', 'S23', 'S24', 'S25']);
  });
  it('3 of 12 MVP KPIs have a target and 4 run on data that exists', () => {
    expect(MVP_KPIS.filter((k) => k.target != null)).toHaveLength(3);
    expect(MVP_KPIS.filter((k) => k.dataStatus === 'Exists').map((k) => k.kpiId)).toEqual(['K11', 'K12', 'K15', 'K28']);
  });
});

describe('criterion 5: themes and sentiment come from the workbook', () => {
  it('33 signals, 30 negative, seven themes', () => {
    expect(FEEDBACK).toHaveLength(33);
    expect(FEEDBACK.filter((s) => s.sentiment === 'Negative')).toHaveLength(30);
    expect(themeCounts().map((t) => t.theme).sort()).toEqual(
      ['Language access', 'Posted information accuracy', 'Serving the other party', 'Staff helpfulness', 'Status and next steps', 'Wait times', 'Wayfinding and signage'],
    );
    expect(FEEDBACK.every((s) => s.flag === 'SYNTHETIC')).toBe(true);
  });
  it('the next-step clarity sample for September is 953 responses', () => {
    expect(courtWideN('K05')).toBe(953);
  });
});
