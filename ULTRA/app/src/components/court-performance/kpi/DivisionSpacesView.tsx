import { useState } from 'react';
import { CLEARANCE, DISPOSITION_GOALS, MEDIAN_DAYS, dispositionBand, siteValues } from '@/data/sclac/kpi/caseTypes';
import { WORKLOAD_LABEL, workload } from '@/data/sclac/kpi/context';
import { DIVISION_STAFF, JOB_FAMILIES, JOB_FAMILY_PERIOD, divisionValues, siteValuesFor, type Scope } from '@/data/sclac/kpi/breakdowns';
import { measure, type Measure } from '@/data/sclac/kpi/measures';
import { AGGREGATE_AREAS, AGGREGATE_NOTE, DIVISIONS, MIN_STAFF_GROUP, divisionLabel, site as siteById, sitesHearing, type CaseTypeId, type DivisionId } from '@/data/sclac/kpi/places';
import type { Band } from '@/data/sclac/kpi/bands';
import { bandForValue, bandWord, latestBand, latestOf } from '@/data/sclac/kpi/selectors';
import { setScope, useKpiState } from './store';
import { DataTable, TrendChart } from './kpiParts';
import { trendOf, type Trend } from '@/data/sclac/kpi/trend';
import { MetricCard, Select } from '@/components/kpi';
import { statusOfBand } from './viz/kit';
import { splitValue } from './scoped';
import { usePersonaKey } from './helpers';
import { KpiCard } from './MeasureCard';

/**
 * Division spaces (screen 4). One space per operations division, named by what
 * it covers, each with the same layout. Jeff's: the division's case measures,
 * its workload beside them with no target or band, and a courthouse filter;
 * inside a space the case areas are filters. Nancy's: the division's workforce
 * measures at aggregate level. Juvenile and Mental Health show aggregates only.
 */

const CASE_OF_AREA: Partial<Record<string, CaseTypeId>> = {
  Felony: 'felony',
  Misdemeanor: 'misdemeanor',
  'Infractions and traffic': 'infractions',
  'Family Law': 'family',
  'Family Court Services': 'family',
  Probate: 'probate',
  'Mental Health': 'mental_health',
  'Civil unlimited': 'civil_unlimited',
  'Civil limited': 'civil_limited',
  'Small claims': 'small_claims',
  'Unlawful detainer': 'unlawful_detainer',
  'Juvenile Dependency': 'dependency',
  'Juvenile Justice': 'juvenile_justice',
  Appeals: 'appeals',
  'Appellate Division': 'appeals',
};
const HEADLINE: Partial<Record<string, CaseTypeId>> = { D1: 'felony', D2: 'family', D3: 'civil_unlimited', D4: 'dependency', D6: 'appeals' };
const caseName: Record<CaseTypeId, string> = { felony: 'Felony', misdemeanor: 'Misdemeanor', infractions: 'Infractions and traffic', family: 'Family Law', probate: 'Probate', mental_health: 'Mental Health', civil_unlimited: 'Civil unlimited', civil_limited: 'Civil limited', small_claims: 'Small claims', unlawful_detainer: 'Unlawful detainer', dependency: 'Juvenile Dependency', juvenile_justice: 'Juvenile Justice', appeals: 'Appellate Division' };
const clearanceBand = (v: number): Band => (v >= 100 ? 'green' : v >= 95 ? 'yellow' : 'red');
const WORD: Record<Band, string> = { green: 'On target', yellow: 'Watch', red: 'Below target' };

/** A division measure: the KPI kit's MetricCard (figure large, band and trend in words, sparkline, note). */
type Division = (typeof DIVISIONS)[number];

export interface SlotProps {
  m: Measure;
  value: string;
  period: string;
  band: Band | null;
  note: string;
  series?: number[];
  trend?: Trend | null;
}

function Slot({ m, value, period, band, note, series, trend }: SlotProps) {
  const { figure, words } = splitValue(value);
  const word = band ? WORD[band] : 'No time goal; median shown';
  return (
    <MetricCard
      to={`/kpi/${m.id}`}
      size="md"
      title={m.name}
      figure={figure}
      words={words}
      period={period}
      status={statusOfBand(band)}
      statusLabel={word}
      trend={trend ?? undefined}
      series={series}
      footnote={note}
      ariaLabel={`${m.name}: ${value}, ${period}. ${word}.${trend ? ` ${trend.word}.` : ''} Opens the measure.`}
    />
  );
}

function caseSlots(divisionId: string, area: string, siteId: string) {
  const ct = CASE_OF_AREA[area] ?? HEADLINE[divisionId];
  const aggregate = ct && (ct === 'mental_health' || ct === 'dependency' || ct === 'juvenile_justice');
  const site = aggregate ? null : siteId;
  const clr = measure('clearance-rate');
  const ttd = measure('time-to-disposition');
  const app = measure('hearing-appearance');
  const out: SlotProps[] = [];
  if (divisionId === 'D5') {
    const fill = measure('interpreter-requests-filled');
    const fillAt = site ? siteValuesFor(fill).find((x) => x.site.id === site) : null;
    out.push({ m: fill, value: fill.format(fillAt?.value ?? fill.series[fill.series.length - 1].value), period: latestOf(fill).period, band: latestBand(fill).band, series: fill.series.map((p) => p.value), trend: trendOf(fill), note: fillAt ? `At this courthouse. Court-wide ${latestOf(fill).value}.` : 'Court-wide. Read with interpreter request volume.' });
    const lang = measure('languages-remote');
    out.push({ m: lang, value: latestOf(lang).value, period: latestOf(lang).period, band: latestBand(lang).band, note: 'Remote ASL at 10 courthouses. Court-wide.' });
  } else if (ct) {
    const base = CLEARANCE[ct];
    const atSite = site ? siteValues('clearance', ct).find((x) => x.site.id === site) : null;
    const cv = atSite ? atSite.value : base.fy2425;
    const unmapped = area && !CASE_OF_AREA[area] ? ` ${area} has no case-type figure, so ${caseName[ct]} is shown.` : '';
    out.push({ m: clr, value: `${caseName[ct]} ${cv}%`, period: 'FY 2024-25', band: clearanceBand(cv), trend: atSite ? null : trendOf(clr, { values: [cv], prior: { value: base.fy2324, label: 'FY 2023-24' } }), note: `${atSite ? `${caseName[ct]} Court-wide, FY 2023-24` : 'FY 2023-24'}: ${base.fy2324}%.${site && !atSite ? ' Not heard at this courthouse; division value shown.' : ''}${unmapped}` });
    const g = DISPOSITION_GOALS[ct];
    if (g) {
      const at = site ? siteValues('disposition', ct).find((x) => x.site.id === site) : null;
      const v = at ? at.value : g.latest;
      out.push({ m: ttd, value: `${v}% within goal`, period: latestOf(ttd).period, band: dispositionBand(v, g.goal), note: `Goal: ${g.goalText}. Median ${g.medianDays} days.` });
    } else {
      out.push({ m: ttd, value: `${MEDIAN_DAYS[ct]} days median`, period: latestOf(ttd).period, band: null, note: 'No state time goal for this case area, so the median is shown with no band.' });
    }
  }
  // Every division has a value for hearing appearance.
  const d = divisionValues(app).find((x) => x.id === divisionId)!;
  const s = site ? siteValuesFor(app).find((x) => x.site.id === site) : null;
  const v = s?.value ?? d.value;
  const band = bandForValue(app, v);
  out.push({ m: app, value: app.format(v), period: latestOf(app).period, band, trend: trendOf(app), note: s ? 'At this courthouse.' : `Division value. Court-wide ${latestOf(app).value}.` });
  return { slots: out, aggregate };
}

export interface WorkloadProps {
  divisionId: string;
}

function Workload({ divisionId }: WorkloadProps) {
  const w = workload(divisionId);
  const labels = WORKLOAD_LABEL[divisionId] ?? { filings: 'New filings', pending: 'Pending caseload' };
  const fmt = (v: number) => Math.round(v).toLocaleString('en-US');
  const f = w.filings;
  const p = w.pending;
  return (
    <section aria-label="Workload" className="rounded-xl border border-dashed border-border bg-surface p-3.5">
      <h4 className="text-[13px] font-semibold text-text">Workload beside the measures</h4>
      <p className="mb-2 text-[11.5px] text-text-muted">Context for the case measures: no target and no band, and not counted as KPIs.</p>
      <div className="grid gap-4 @3xl:grid-cols-2">
        <TrendChart
          points={f.map((x, i) => ({ period: String(i), label: x.label, value: x.value }))}
          format={fmt}
          height={170}
          summary={`${labels.filings}: ${fmt(f[f.length - 1].value)} in ${f[f.length - 1].label}; volumes dip in late December and August.`}
        />
        <TrendChart
          points={p.map((x, i) => ({ period: String(i), label: x.label, value: x.value }))}
          format={fmt}
          height={170}
          summary={`${labels.pending}: ${fmt(p[p.length - 1].value)} at the end of ${p[p.length - 1].label}, from ${fmt(p[0].value)} in ${p[0].label}.`}
        />
      </div>
    </section>
  );
}

export interface SpaceProps {
  d: Division;
}

function JeffSpace({ d }: SpaceProps) {
  // The store (store.js) holds the scorecard filter as a Scope.
  const { scope } = useKpiState() as { scope: Scope };
  const [area, setArea] = useState<string>('');
  const siteId = scope.kind === 'site' && sitesHearing(d.id).some((s) => s.id === scope.id) ? scope.id : '';
  const { slots, aggregate } = caseSlots(d.id, area, siteId);
  const sites = sitesHearing(d.id);
  const areaIsAggregate = AGGREGATE_AREAS.includes(area) || d.id === 'D4';
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-3">
        <div className="flex flex-wrap gap-1.5" aria-label="Case areas">
          {['', ...d.areas].map((a) => (
            <button
              key={a || 'all'}
              type="button"
              aria-pressed={area === a}
              onClick={() => setArea(a)}
              className={`rounded-full border px-3 py-1 text-[11.5px] font-semibold ${area === a ? 'border-brand bg-brand text-white' : 'border-border bg-surface text-text-muted hover:border-brand/40 hover:text-brand'}`}
            >
              {a || 'All case areas'}
            </button>
          ))}
        </div>
        <Select
          label="Courthouse"
          width="w-64"
          value={areaIsAggregate ? '' : siteId}
          disabled={areaIsAggregate}
          onChange={(v: string) => setScope(v ? { kind: 'site', id: v } : { kind: 'division', id: d.id })}
          options={[{ value: '', label: `All ${sites.length} courthouses` }, ...sites.map((s) => ({ value: s.id, label: s.name }))]}
        />
      </div>
      {(aggregate || areaIsAggregate) && <p className="rounded-lg bg-surface-2 px-3 py-2 text-[12px] text-text-muted">{AGGREGATE_NOTE}</p>}
      <div className="grid gap-3 @2xl:grid-cols-3">
        {slots.map((s) => (
          <Slot key={s.m.id} {...s} />
        ))}
      </div>
      <Workload divisionId={d.id} />
    </div>
  );
}

/** Job families in each division, aggregate; groups under the minimum size suppressed. */
const FAMILY_SHARE: Record<string, Partial<Record<DivisionId, number>>> = {
  'Court clerks': { D1: 0.35, D2: 0.2, D3: 0.25, D4: 0.08, D6: 0.12 },
  'Judicial assistants': { D5: 1 },
  'Court reporters': { D5: 1 },
  'Court interpreters': { D5: 1 },
  'Administrative and support': { D1: 0.2, D2: 0.18, D3: 0.18, D4: 0.14, D5: 0.15, D6: 0.15 },
  'Legal and research': { D2: 0.3, D3: 0.4, D6: 0.3 },
};
function divisionFamilies(divisionId: DivisionId) {
  return JOB_FAMILIES.filter((j) => FAMILY_SHARE[j.name]?.[divisionId]).map((j) => {
    // Filtered above to the families with a share in this division.
    const auth = Math.round(j.authorized * FAMILY_SHARE[j.name][divisionId]!);
    const vac = Math.round((auth * j.vacant) / j.authorized);
    return { name: j.name, auth, vac, suppressed: auth < MIN_STAFF_GROUP };
  });
}

function NancySpace({ d }: SpaceProps) {
  const ids = ['engagement', 'supervisor-coaching', 'upskilling', 'compliance-training', 'cs-training-coverage'];
  const fams = divisionFamilies(d.id);
  return (
    <div className="space-y-4">
      <p className="text-[12px] text-text-muted">
        About {DIVISION_STAFF[d.id].toLocaleString('en-US')} staff. Aggregate only: groups under {MIN_STAFF_GROUP} people are suppressed. Attendance and meet and confer do not break down by division.
      </p>
      <div className="grid gap-3 @xl:grid-cols-2 @4xl:grid-cols-3">
        {ids.map((id) => {
          const m = measure(id);
          // Each of these staff measures has a value for every division.
          const dv = divisionValues(m).find((x) => x.id === d.id)!;
          const band = bandForValue(m, dv.value);
          return (
            // A division's history is the Court-wide one moved by its offset, so the change shown is the Court-wide change.
            <MetricCard
              key={id}
              to={`/kpi/${id}`}
              size="md"
              title={m.name}
              figure={splitValue(m.format(dv.value)).figure}
              words={splitValue(m.format(dv.value)).words}
              period={`${latestOf(m).period}${dv.n ? ` · ${dv.n.toLocaleString('en-US')} responses` : ''}`}
              status={statusOfBand(band)}
              statusLabel={bandWord(m, band)}
              trend={trendOf(m)}
              footnote={`Court-wide ${latestOf(m).value}.`}
              ariaLabel={`${m.name}: ${m.format(dv.value)}. ${bandWord(m, band)}. Court-wide ${latestOf(m).value}. Opens the measure.`}
            />
          );
        })}
      </div>
      <div>
        <h4 className="mb-1.5 text-[12.5px] font-semibold text-text">Vacancies by job family in this division, {JOB_FAMILY_PERIOD}</h4>
        <DataTable
          caption="Vacancies by job family in this division"
          columns={['Job family', 'Vacancy rate', 'Vacant of authorized']}
          rows={fams.map((f) => (f.suppressed ? [f.name, 'Suppressed (small group)', '—'] : [f.name, `${Math.round((f.vac / f.auth) * 100)}%`, `${f.vac.toLocaleString('en-US')} of ${f.auth.toLocaleString('en-US')}`]))}
          dense
        />
      </div>
    </div>
  );
}

/** The CX Director's measures that break down by division (Oct 30 requirements), in the same card design. */
const CX_DIVISION = ['aggregate-satisfaction', 'online-self-service', 'hearing-appearance', 'engagement', 'cs-training-coverage'];

function CxSpace({ d }: SpaceProps) {
  const scope: Scope = { kind: 'division', id: d.id };
  return (
    <div className="space-y-3">
      <p className="text-[12px] text-text-muted">The experience measures that report by division; staff measures are aggregate, and groups under the minimum size are suppressed.</p>
      <div className="grid gap-2.5 @5xl:grid-cols-2">
        {CX_DIVISION.map((id) => (
          <KpiCard key={id} m={measure(id)} scope={scope} />
        ))}
      </div>
    </div>
  );
}

/** One division's space, for an answer about it: the same content as the page, without the division tabs. */
export interface DivisionSpaceCardProps {
  divisionId?: string;
}

export function DivisionSpaceCard({ divisionId }: DivisionSpaceCardProps) {
  const p = usePersonaKey();
  const d = DIVISIONS.find((x) => x.id === divisionId);
  if (!d) return null;
  return (
    <section aria-label={divisionLabel(d.id)} className="space-y-3 rounded-xl border border-border bg-surface p-4">
      <div>
        <h3 className="text-[14px] font-bold text-text">{d.name}</h3>
        <p className="text-[12px] text-text-muted">Covers {d.areas.join(', ')}.</p>
      </div>
      {p === 'cx' ? <CxSpace d={d} /> : p === 'jeff' ? <JeffSpace d={d} /> : <NancySpace d={d} />}
    </section>
  );
}

export default function DivisionSpacesView() {
  const p = usePersonaKey();
  // The store (store.js) holds the scorecard filter as a Scope.
  const { scope } = useKpiState() as { scope: Scope };
  // A courthouse picked elsewhere (or kept across a persona switch) opens the first division it hosts.
  const fromScope = scope.kind === 'division' ? scope.id : scope.kind === 'site' ? siteById(scope.id)?.divisions[0] : null;
  const [picked, setPicked] = useState<DivisionId | null>(null);
  // With nothing picked, Family Law (Division Two), the Court's pilot, opens first.
  const active = picked ?? fromScope ?? 'D2';
  // `active` is always one of the divisions' ids.
  const d = DIVISIONS.find((x) => x.id === active)!;
  return (
    <div className="space-y-4">
      <div role="tablist" aria-label="Divisions" className="grid grid-cols-2 gap-1.5 @2xl:grid-cols-3 @5xl:grid-cols-6">
        {DIVISIONS.map((x) => (
          <button
            key={x.id}
            type="button"
            role="tab"
            aria-selected={active === x.id}
            onClick={() => {
              setPicked(x.id);
              setScope({ kind: 'division', id: x.id });
            }}
            className={`h-full rounded-lg border px-3 py-1.5 text-left text-[12px] font-semibold leading-tight ${active === x.id ? 'border-brand bg-brand text-white' : 'border-border bg-surface text-text-muted hover:border-brand/40 hover:text-brand'}`}
          >
            <span className="block text-[10.5px] font-medium opacity-80">Division {x.number}</span>
            {x.name}
          </button>
        ))}
      </div>
      <section aria-label={divisionLabel(d.id)} className="space-y-3">
        <div>
          <h3 className="text-[15px] font-bold text-text">{d.name}</h3>
          <p className="text-[12px] text-text-muted">Covers {d.areas.join(', ')}.</p>
        </div>
        {p === 'cx' ? <CxSpace key={d.id} d={d} /> : p === 'jeff' ? <JeffSpace key={d.id} d={d} /> : <NancySpace d={d} />}
      </section>
    </div>
  );
}
