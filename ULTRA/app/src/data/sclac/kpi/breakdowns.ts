/**
 * Ask AI: every breakdown the measures tables name ("Breakdowns" column),
 * and the scorecard filter's view of a measure for one division or one
 * courthouse. Parts are balanced so they roll up to the Court-wide value, and
 * staff breakdowns never go below the minimum group size.
 */
import type { Band } from './bands';
import { KPI_WORD } from './bands';
import { CLEARANCE, DISPOSITION_GOALS, MEDIAN_DAYS, clearanceSeries, costByCaseType, dispositionBand, dispositionSeries, siteValues } from './caseTypes';
import { BENCHMARK, COMMUNITY, JUDICIAL_THREATS, SURVEY_WAVES, measure, num, type Measure } from './measures';
import { CASE_TYPES, DISTRICTS, DIVISIONS, MIN_STAFF_GROUP, SITES, balance, caseType, division, rng, site, type CaseTypeId, type DivisionId } from './places';
import { assessed, averageRiskScore } from './sites';
import { COURT, latest, HEADLINE_CASE, divisionValues, SITE_CASE_ORDER, siteValuesFor, sampleFlag, fmtV } from './breakdowns.lib';
import type { Scope, ScopedView, Row, Table } from './breakdowns.lib';
export { COURT, sampleFlag, DIVISION_STAFF, divisionValues, siteValuesFor } from './breakdowns.lib';
export type { Scope, Row, Table, ScopedView } from './breakdowns.lib';
import { regrettableByDivision, regrettableByFamily, vacancyByJobFamily } from './breakdowns.workforce';
export { JOB_FAMILIES, JOB_FAMILY_PERIOD, REGRETTABLE_BY_DIVISION, REGRETTABLE_BY_FAMILY, REGRETTABLE_PERIOD, headcountShare, interpretersAndReporters, jobFamilyRate, onStaff } from './breakdowns.workforce';

/**
 * The measure as the scorecard filter sees it. Returns a reason string when
 * the measure does not break down to that scope (Court-wide only, or a site
 * that does not hear the case type).
 */
export function scoped(m: Measure, scope: Scope = COURT): ScopedView | string {
  const cw = m.series.map((p) => p.value);
  if (!scope || scope.kind === 'court') return { value: cw[cw.length - 1], series: cw, n: latest(m).n };
  if (m.courtWideOnly) return 'Court-wide only';
  if (scope.kind === 'division') {
    if (!m.scopes?.division) return 'Not reported by division';
    if (m.caseTypes) {
      const id = HEADLINE_CASE[m.id]?.[scope.id];
      if (!id) return m.id === 'time-to-disposition' ? 'No state time goal for this division' : 'Not reported for this division';
      return caseTypeView(m, id);
    }
    const d = divisionValues(m).find((x) => x.id === scope.id)!;
    const shift = d.value - cw[cw.length - 1];
    return { value: d.value, series: cw.map((v) => Math.min(100, v + shift)), n: d.n };
  }
  if (!m.scopes?.site) return 'Not reported by courthouse';
  const s = site(scope.id);
  if (m.caseTypes) {
    const id = SITE_CASE_ORDER.find((c) => s.codes.includes(caseType(c).code) && (m.id === 'clearance-rate' || DISPOSITION_GOALS[c]));
    if (!id) return m.id === 'time-to-disposition' ? 'No case type with a time goal here' : 'Does not hear these case types';
    if (caseType(id).division === 'D4' || id === 'mental_health') return 'Aggregate only (confidential case area)';
    const v = siteValues(m.id === 'clearance-rate' ? 'clearance' : 'disposition', id).find((x) => x.site.id === s.id)!;
    const base = caseTypeView(m, id);
    const shift = v.value - base.value;
    // No prior year for a single courthouse: the case type's Court-wide FY 2023-24 figure is not this courthouse's.
    return { ...base, prior: undefined, value: v.value, series: base.series.map((x) => x + shift), band: m.id === 'time-to-disposition' ? dispositionBand(v.value, DISPOSITION_GOALS[id]!.goal) : clearanceBand(v.value) };
  }
  const v = siteValuesFor(m).find((x) => x.site.id === s.id)!;
  const shift = v.value - cw[cw.length - 1];
  return { value: v.value, series: cw.map((x) => Math.min(100, x + shift)), n: v.n };
}

const clearanceBand = (v: number): Band => (v >= 100 ? 'green' : v >= 95 ? 'yellow' : 'red');

/** One case type's row as a scoped view. */
export function caseTypeView(m: Measure, id: CaseTypeId): ScopedView {
  const ct = caseType(id);
  if (m.id === 'clearance-rate') {
    const series = clearanceSeries(id);
    return { value: CLEARANCE[id].fy2425, series, subject: ct.name, band: clearanceBand(CLEARANCE[id].fy2425), goalText: `FY 2023-24: ${CLEARANCE[id].fy2324}%`, prior: { value: CLEARANCE[id].fy2324, label: 'FY 2023-24' } };
  }
  const g = DISPOSITION_GOALS[id]!;
  return { value: g.latest, series: dispositionSeries(id) as number[], subject: ct.name, band: dispositionBand(g.latest, g.goal), goalText: `Goal ${g.goalText}` };
}

/** Case-type rows for a division (or every case type, Court-wide). */
export function caseTypeRows(m: Measure, divisionId?: DivisionId): Row[] {
  const types = CASE_TYPES.filter((c) => !divisionId || c.division === divisionId);
  if (m.id === 'clearance-rate')
    return types.map((c) => ({ label: c.name, value: `${CLEARANCE[c.id].fy2425}%`, raw: CLEARANCE[c.id].fy2425, extra: `${CLEARANCE[c.id].fy2324}%`, band: clearanceBand(CLEARANCE[c.id].fy2425) }));
  if (m.id === 'time-to-disposition')
    return types.map((c) => {
      const g = DISPOSITION_GOALS[c.id];
      return g
        ? { label: c.name, value: `${g.latest}% within goal`, raw: g.latest, extra: `${g.goalText.charAt(0).toUpperCase()}${g.goalText.slice(1)} · median ${g.medianDays} days`, band: dispositionBand(g.latest, g.goal) }
        : { label: c.name, value: `${MEDIAN_DAYS[c.id]} days median`, extra: 'No state time goal; median shown', band: null };
    });
  return costByCaseType().filter((c) => types.some((t) => t.id === c.id)).map((c) => ({ label: c.name, value: `Index ${c.value.toFixed(1)}`, raw: c.value }));
}

// ─── breakdown tables for Measure detail ───────────────────────────

const divisionTable = (m: Measure, staff = false): Table => {
  const rows = divisionValues(m).map((d) => {
    const flag = d.n != null ? sampleFlag(d.n) : null;
    return { label: `Division ${division(d.id).number}: ${division(d.id).name}`, value: flag?.startsWith('Suppressed') ? '—' : fmtV(m, d.value), raw: d.value, n: d.n ?? null, flag };
  });
  return { id: 'division', title: 'By division', columns: ['Division', 'Value', ...(rows.some((r) => r.n != null) ? ['Responses'] : [])], rows, note: staff ? `Aggregate only; groups under ${MIN_STAFF_GROUP} people are suppressed.` : undefined };
};

const districtTable = (m: Measure): Table => {
  const sites = siteValuesFor(m);
  const rows = DISTRICTS.map((d) => {
    const inD = sites.filter((s) => s.site.district === d);
    const w = inD.reduce((a, s) => a + s.site.filings, 0);
    const v = inD.reduce((a, s) => a + s.value * s.site.filings, 0) / w;
    const n = inD.some((s) => s.n != null) ? inD.reduce((a, s) => a + (s.n ?? 0), 0) : null;
    const flag = sampleFlag(n);
    return { label: `${d} District`, value: flag?.startsWith('Suppressed') ? '—' : fmtV(m, v), raw: v, n, flag };
  });
  return { id: 'district', title: 'By courthouse group (district)', columns: ['District', 'Value', ...(rows.some((r) => r.n != null) ? ['Responses'] : [])], rows };
};

const fixedTable = (id: string, title: string, columns: string[], rows: Array<[string, string, string?]>, note?: string): Table => ({
  id,
  title,
  columns,
  rows: rows.map(([label, value, extra]) => ({ label, value, ...(extra ? { extra } : {}) })),
  note,
});

/** Parts balanced to a whole and formatted. */
const balanced = (id: string, title: string, m: Measure, items: Array<[string, number, number]>, columns = ['Group', 'Value'], decimals = 1, note?: string): Table => ({
  id,
  title,
  columns,
  rows: balance(latest(m).value, items.map(([label, weight, offset]) => ({ label, weight, offset })), decimals).map((p) => ({ label: p.label, value: fmtV(m, p.value), raw: p.value })),
  note,
});

export function breakdowns(m: Measure): Table[] {
  switch (m.id) {
    case 'aggregate-satisfaction': {
      const n = latest(m).n ?? 0;
      const ch = balance(latest(m).value, [
        { label: 'In person', weight: 50, offset: -2.5 },
        { label: 'Online', weight: 35, offset: 2.8 },
        { label: 'Phone', weight: 15, offset: 0.4 },
      ]);
      return [
        { id: 'channel', title: "By channel (weighted by each channel's share of transactions)", columns: ['Channel', 'Satisfied', 'Responses'], rows: ch.map((c) => ({ label: c.label, value: `${c.value.toFixed(0)}%`, raw: c.value, n: Math.round((n * c.weight) / 100) })) },
        divisionTable(m),
        districtTable(m),
      ];
    }
    case 'online-self-service':
      return [
        balanced('transaction', 'By transaction type', m, [['Traffic payments', 40, 12], ['Jury service responses', 25, 9], ['Electronic filing', 18, -10], ['Records and copy requests', 10, -14], ['Fee waiver applications', 7, -21]], ['Transaction type', 'Completed online or by phone'], 0),
        divisionTable(m),
      ];
    case 'interpreter-requests-filled':
      return [
        balanced('language', 'By language', m, [['Spanish', 70, 1.8], ['Korean', 6, -2.1], ['Mandarin', 5, -1.4], ['Armenian', 5, -3.8], ['Vietnamese', 4, -0.9], ['Cantonese', 3, -2.6], ['Tagalog', 3, 0.4], ['Russian', 2, -1.2], ['American Sign Language', 2, -4.6]], ['Language', 'Filled'], 1),
        districtTable(m),
        balanced('event', 'By event type', m, [['Arraignments', 30, 1.6], ['Hearings', 38, 0.2], ['Trials', 14, -1.9], ['Self-help appointments', 10, -2.4], ['Mediations', 8, -0.8]], ['Event type', 'Filled'], 1),
      ];
    case 'languages-remote':
      return [
        fixedTable('mode', 'By mode', ['Mode', 'Languages'], [['In person', '190 languages'], ['Remote video', '78 languages'], ['Remote ASL', 'At 10 courthouses']]),
        fixedTable('list', 'Most requested languages', ['Language', 'Available'], [['Spanish', 'In person and remote'], ['Korean', 'In person and remote'], ['Mandarin', 'In person and remote'], ['Armenian', 'In person and remote'], ['Vietnamese', 'In person and remote'], ['American Sign Language', 'In person; remote at 10 courthouses']]),
      ];
    case 'ada-digital-accessibility':
      return [
        balanced('content', 'By content type', m, [['Web pages', 55, 4], ['PDF forms', 30, -7], ['Online services', 10, 2], ['Video and media', 5, -3]], ['Content type', 'Passing WCAG 2.1 AA'], 0),
        fixedTable('age', 'Open deficiencies by age', ['Age', 'Open'], [['0 to 30 days', '14'], ['31 to 60 days', '6'], ['More than 60 days', '3']], 'Fixes within 30 days are part of the measure; 3 items are past that line.'),
      ];
    case 'self-help-wait':
      return [balanced('center', 'By center group', m, [['Central (Stanley Mosk)', 30, 5], ['San Fernando Valley', 20, -2], ['South (Compton, Long Beach)', 22, 1], ['East (Pomona, El Monte)', 14, -3], ['West and Southwest', 14, -4]], ['Center group', 'Median wait'], 0)];
    case 'facilities-disruptions': {
      const counts = [2, 0, 1, 0, 1, 1, 0, 1, 1, 1, 0, 1];
      return [fixedTable('district', 'By courthouse group, last 12 months', ['District', 'Disruptions'], DISTRICTS.map((d, i) => [`${d} District`, String(counts[i])]), 'Each event counts once. Totals 9 for the last 12 months, including the November 2025 spike.')];
    }
    case 'public-trust':
      return [
        fixedTable('item', 'By item, 2026 wave', ['Item', 'Public', 'Court users'], []),
        fixedTable('benchmark', 'National benchmark', ['Measure', 'Value'], [['Trust and confidence in state courts, national (NCSC 2025)', '62%']]),
      ].map((t) =>
        t.id === 'item'
          ? { ...t, rows: [['Trust', '65%', '70%'], ['Fairness', '66%', '70%'], ['Transparency', '64%', '69%']].map(([label, value, extra]) => ({ label, value, extra })), note: 'Public and court user results are reported separately before combining: 67% combined.' }
          : t,
      );
    case 'transparency-datasets':
      return [fixedTable('late', 'Late items, Q3 2026', ['Item', 'Published'], [['Quarterly caseload statistics report', '6 days after its scheduled date']], '16 of 17 scheduled items published on schedule.')];
    case 'records-requests':
      return [fixedTable('volume', 'Request volume', ['Month', 'Requests received'], [['Apr 2026', '138'], ['May 2026', '151'], ['Jun 2026', '144'], ['Jul 2026', '133'], ['Aug 2026', '149'], ['Sep 2026', '142']])];
    case 'community-engagement': {
      const last12 = COMMUNITY.monthlyEvents.slice(12).reduce((a, b) => a + b, 0);
      const r = rng(9);
      const raw = DISTRICTS.map(() => 1 + r());
      const sum = raw.reduce((a, b) => a + b, 0);
      const counts = raw.map((x) => Math.max(4, Math.round((x / sum) * last12)));
      counts[0] += last12 - counts.reduce((a, b) => a + b, 0);
      return [fixedTable('district', 'Events by district, last 12 months', ['District', 'Events'], DISTRICTS.map((d, i) => [`${d} District`, String(counts[i])]), `All 12 districts had at least one event; ${last12} events in the last 12 months.`)];
    }
    case 'stakeholder-satisfaction':
      return [
        {
          id: 'group',
          title: 'By stakeholder group, 2026',
          columns: ['Group', 'Satisfied', 'Responses'],
          rows: balance(72, [
            { label: 'Justice partners', weight: 30, offset: 2 },
            { label: 'State Bar members', weight: 35, offset: -3 },
            { label: 'County agencies', weight: 20, offset: 1 },
            { label: 'Community organizations', weight: 15, offset: -1 },
          ], 0).map((p) => ({ label: p.label, value: `${p.value}%`, raw: p.value, n: Math.round((436 * p.weight) / 100), flag: sampleFlag(Math.round((436 * p.weight) / 100)) })),
        },
      ];
    case 'clearance-rate':
      return [
        { id: 'case', title: 'By case type, FY 2024-25', columns: ['Case type', 'FY 2024-25', 'FY 2023-24'], rows: caseTypeRows(m) },
        { id: 'division', title: 'By division, FY 2024-25 (headline case type)', columns: ['Division', 'Clearance'], rows: DIVISIONS.filter((d) => HEADLINE_CASE[m.id][d.id]).map((d) => ({ label: `Division ${d.number}: ${caseType(HEADLINE_CASE[m.id][d.id]!).name}`, value: `${CLEARANCE[HEADLINE_CASE[m.id][d.id]!].fy2425}%` })) },
        districtCaseTable('clearance', m.headlineDivision ? HEADLINE_CASE[m.id][m.headlineDivision]! : 'civil_unlimited'),
      ];
    case 'time-to-disposition':
      return [{ id: 'case', title: 'By case type against its goal, Sep 2026', columns: ['Case type', 'Within goal', 'Goal'], rows: caseTypeRows(m) }, districtCaseTable('disposition', m.headlineDivision ? HEADLINE_CASE[m.id][m.headlineDivision]! : 'civil_unlimited')];
    case 'virtual-share':
      return [
        balanced('case', 'By case type', m, [['Civil', 30, 9], ['Family Law', 25, 6], ['Probate', 8, 12], ['Criminal', 30, -9], ['Traffic', 7, -4]], ['Case type', 'Held virtually'], 0),
        divisionTable(m),
      ];
    case 'virtual-gap':
      return [fixedTable('rates', 'Both underlying rates, Q3 2026', ['Hearing type', 'Satisfied'], [['Virtual hearings', '78%'], ['In-person hearings', '82%']], 'The gap is in-person minus virtual: 4 points.')];
    case 'hearing-appearance':
      return [divisionTable(m), balanced('case', 'By case type', m, [['Criminal', 45, -1.5], ['Family Law', 20, -2], ['Civil', 20, 3], ['Traffic', 15, 1]], ['Case type', 'All parties present'], 0)];
    case 'vacancy-rate':
      return [vacancyByJobFamily()];
    case 'upskilling':
    case 'compliance-training':
    case 'cs-training-coverage':
      return [divisionTable(m, true)];
    case 'workforce-diversity':
      return [diversityTable()];
    case 'judicial-threats':
      return [fixedTable('annual', 'Documented threats by year (Court-wide)', ['Year', 'Threats'], [...JUDICIAL_THREATS.byYear.map(([y, n]): [string, string] => [y, String(n)]), [JUDICIAL_THREATS.ytd.label, String(JUDICIAL_THREATS.ytd.count)] as [string, string]], 'Court-wide counts only; no incident detail.')];
    case 'regrettable-separation':
      return [regrettableByFamily(), regrettableByDivision(), fixedTable('reasons', 'Top departure reasons, last four quarters', ['Reason', 'Share of regrettable separations'], [['Career advancement elsewhere', '31%'], ['Pay', '24%'], ['Commute and location', '17%'], ['Workload', '15%'], ['Other', '13%']], 'Aggregate only; no individual detail.')];
    case 'time-role-vacant':
      return [timeVacantBySegment()];
    case 'offer-decline':
      return [fixedTable('reasons', 'Top decline reasons, last four quarters', ['Reason', 'Share of declines'], [['Accepted another offer', '38%'], ['Salary', '27%'], ['Commute and location', '19%'], ['Start date', '9%'], ['Other', '7%']])];
    case 'tech-on-time':
      return [
        fixedTable(
          'projects',
          'Projects completed, Q3 2026',
          ['Project', 'Delivery', 'Variance note'],
          [
            ['Jury management system upgrade', '21 days after target', 'Vendor release slipped; target date unchanged to keep the variance visible'],
            ['Courtroom audio-visual refresh, phase 2', '12 days after target', 'Equipment delivery delayed'],
            ['Twelve other projects', 'On time or within 7 days', ''],
          ].map(([a, b, c]) => [a, b, c] as [string, string, string]),
          '12 of 14 projects completed on time: 86%, below the 90% line.',
        ),
      ];
    case 'cost-per-case':
      return [{ id: 'case', title: 'By case type, FY 2025-26 (index, Court-wide = 100)', columns: ['Case type', 'Index'], rows: caseTypeRows(m) }];
    case 'engagement':
      return [waveTable(m), fixedTable('items', 'Selected items, 2026 wave', ['Item', 'Favorable'], [['Well-being', `${measure('well-being').series.slice(-1)[0].value}%`], ['Suggestions acted on', `${measure('suggestions-acted-on').series.slice(-1)[0].value}%`]]), divisionTable(m, true)];
    case 'supervisor-coaching':
      return [waveTable(m), divisionTable(m, true)];
    case 'requisition-referral':
      return [balanced('class', 'By classification group', m, [['Court clerk series', 40, -3], ['Judicial assistants', 18, 3], ['Court interpreters', 8, 19], ['Court reporters', 8, 16], ['IT and technical', 10, 6], ['Administrative and support', 16, -6]], ['Classification group', 'Median days'], 0)];
    case 'work-location-risk':
      return [
        fixedTable(
          'summary',
          'Assessments, 2026 to date',
          ['Rating', 'Sites'],
          [
            ...(['Low', 'Moderate', 'High'] as const).map((r) => [`${r} risk`, String(assessed().filter((w) => w.rating === r).length)] as [string, string]),
            ['Not yet assessed this year (rolling schedule)', String(SITES.length - assessed().length)],
          ],
          `Average risk score ${averageRiskScore()} on a 1 to 5 scale. Site differences are a prompt for discussion; see the courthouse comparison.`,
        ),
      ];
    case 'students-outreach':
      return [fixedTable('event', 'By event type, FY 2025-26', ['Event type', 'Students'], [['Career days', '980'], ['Courthouse tours', '760'], ['Mock trials', '420'], ['Internship information sessions', '240']])];
    case 'training-effect':
      return [fixedTable('course', 'Per course', ['Course', 'Before', 'After', 'Change'], [], undefined)].map((t) => ({
        ...t,
        rows: [{ label: 'Courtesy and clarity at the public counter', value: '58 complaints', cells: ['Courtesy and clarity at the public counter', '58 complaints', '51 complaints', 'Down 12%'] }],
        note: 'Complaints on the course theme in the 6 months before rollout (Jul to Dec 2025) and after (Jan to Jun 2026).',
      }));
    default:
      return [];
  }
}

const districtCaseTable = (kind: 'clearance' | 'disposition', id: CaseTypeId): Table => {
  const vals = siteValues(kind, id);
  const rows = DISTRICTS.map((d) => {
    const inD = vals.filter((v) => v.site.district === d);
    if (!inD.length) return { label: `${d} District`, value: 'Does not hear this case type' };
    const w = inD.reduce((a, v) => a + v.site.filings, 0);
    const v = inD.reduce((a, x) => a + x.value * x.site.filings, 0) / w;
    return { label: `${d} District`, value: kind === 'clearance' ? `${v.toFixed(0)}%` : `${v.toFixed(0)}% within goal`, raw: v };
  });
  return { id: 'district', title: `By courthouse group (district): ${caseType(id).name}`, columns: ['District', 'Value'], rows };
};

export const TALENT_SEGMENTS = (() => {
  const m = measure('time-role-vacant');
  return balance(latest(m).value, [
    { label: 'Court interpreters', weight: 20, offset: 70 },
    { label: 'Court reporters', weight: 24, offset: 53 },
    { label: 'IT and technical', weight: 18, offset: -6 },
    { label: 'Judicial assistants', weight: 40, offset: -27 },
    { label: 'Court clerks', weight: 70, offset: -34 },
  ], 0);
})();
const timeVacantBySegment = (): Table => ({
  id: 'segment',
  title: 'By critical talent segment, Sep 2026',
  columns: ['Segment', 'Average days vacant'],
  rows: TALENT_SEGMENTS.map((s) => ({ label: s.label, value: `${s.value} days`, raw: s.value })),
});

const diversityTable = (): Table => ({
  id: 'groups',
  title: 'Representation ratio by group (workforce share ÷ county labor force share)',
  columns: ['Group', '2026', '2025', '2024'],
  rows: [
    ['Hispanic or Latino', '1.04', '1.03', '1.03'],
    ['White', '0.82', '0.83', '0.84'],
    ['Black or African American', '1.61', '1.62', '1.60'],
    ['Asian', '1.07', '1.06', '1.05'],
    ['Two or more groups', '0.71', '0.70', '0.69'],
  ].map(([label, value, a, b]) => ({ label, value, cells: [label, value, a, b] })),
  note: 'A ratio of 1.00 means the workforce mirrors the county labor force. Groups below the minimum size are suppressed. Monitoring measure: no band.',
});

const waveTable = (m: Measure): Table => ({
  id: 'waves',
  title: 'Survey waves',
  columns: ['Wave', 'Favorable', 'Government benchmark', 'Gap to benchmark', 'Responses', 'Participation'],
  rows: m.series.map((p) => {
    const bench = BENCHMARK[m.id]?.[p.period];
    const w = SURVEY_WAVES.find((x) => x.wave === p.period)!;
    return {
      label: p.label,
      value: `${p.value.toFixed(1)}%`,
      raw: p.value,
      n: p.n ?? null,
      cells: [p.label, `${p.value.toFixed(1)}%`, `${bench.toFixed(1)}%`, `${(bench - p.value).toFixed(1)} points under`, num(w.responses), `${w.participation}%`],
    };
  }),
});

/** The band word for a row's band, for tables. */
export const rowBandWord = (b: Band | null | undefined) => (b ? KPI_WORD[b] : '');
export const DIVISION_ORDER = DIVISIONS.map((d) => d.id);
export { SITES };
