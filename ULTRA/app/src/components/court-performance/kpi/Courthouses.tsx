import { Fragment, useId, useMemo, useState, type ReactNode } from 'react';
import { MessageCircleQuestion, Search } from 'lucide-react';
import { CLEARANCE, DISPOSITION_GOALS, siteValues } from '@/data/sclac/kpi/caseTypes';
import { sampleFlag, scoped, siteValuesFor } from '@/data/sclac/kpi/breakdowns';
import { measure } from '@/data/sclac/kpi/measures';
import { CASE_TYPES, CODE_NAMES, DISTRICTS, SITES, hearsLabel, peersOf, type CaseTypeId, type Site } from '@/data/sclac/kpi/places';
import { SITE_VACANCY, WORK_LOCATION, assessed, averageRiskScore, lowOrModerateShare, type RiskRating } from '@/data/sclac/kpi/sites';
import { setCompareCode, useKpiState } from './store';
import { usePersonaKey } from './helpers';
import { PeerBar, Select } from '@/components/kpi';

/**
 * Courthouse comparison (screen 5). All 36 courthouses in a sortable,
 * searchable table grouped by the Court's 12 districts. Each site is compared
 * with the courthouses that hear the same case types, with site size shown;
 * survey values show their sample size and small samples are flagged. The
 * order is a prompt for discussion, never a league table: no rank numbers and
 * no colour on the values.
 */

const MEASURES_J = ['clearance-rate', 'time-to-disposition', 'aggregate-satisfaction', 'interpreter-requests-filled', 'hearing-appearance'];
const CLEARANCE_OF_CODE: Partial<Record<string, CaseTypeId>> = { CR: 'felony', TR: 'infractions', FL: 'family', PR: 'probate', CV: 'civil_unlimited', SC: 'small_claims', UD: 'unlawful_detainer', AP: 'appeals' };
const DISPOSITION_OF_CODE: Partial<Record<string, CaseTypeId>> = { CR: 'felony', FL: 'family', CV: 'civil_unlimited' };
const AGGREGATE_CODES = ['MH', 'DP', 'JJ'];
const fmtN = (v: number) => v.toLocaleString('en-US');
const median = (xs: Array<number | null>) => {
  const s = xs.filter((x) => x != null).sort((a, b) => a - b);
  if (!s.length) return null;
  const k = Math.floor(s.length / 2);
  return s.length % 2 ? s[k] : (s[k - 1] + s[k]) / 2;
};

/** A site's value for a measure under a case-area filter, or a reason it has none. */
function valueAt(mid: string, s: Site, code: string | undefined) {
  const m = measure(mid);
  if (code && AGGREGATE_CODES.includes(code)) return { reason: 'Aggregate only' };
  if (m.caseTypes) {
    if (code) {
      const ct = (mid === 'clearance-rate' ? CLEARANCE_OF_CODE : DISPOSITION_OF_CODE)[code];
      if (!ct) return { reason: mid === 'time-to-disposition' ? 'No time goal' : 'Not reported' };
      const v = siteValues(mid === 'clearance-rate' ? 'clearance' : 'disposition', ct).find((x) => x.site.id === s.id);
      return v ? { value: v.value, text: mid === 'clearance-rate' ? `${v.value}%` : `${v.value}% within goal` } : { reason: 'Not heard here' };
    }
    const sv = scoped(m, { kind: 'site', id: s.id });
    if (typeof sv === 'string') return { reason: sv };
    return { value: sv.value, text: `${sv.subject}: ${sv.value}%${mid === 'time-to-disposition' ? ' within goal' : ''}`, subject: sv.subject };
  }
  // A measure reported by site has a value for every courthouse.
  const v = siteValuesFor(m).find((x) => x.site.id === s.id)!;
  const flag = sampleFlag(v.n);
  if (flag?.startsWith('Suppressed')) return { reason: flag, n: v.n };
  return { value: v.value, text: m.format(v.value), n: v.n, flag };
}

/** The CX Director's measures that report by courthouse; interpreter requests filled opens first (Oct 30 requirements). */
const MEASURES_CX = ['interpreter-requests-filled', 'aggregate-satisfaction', 'hearing-appearance'];

export interface JeffComparisonProps {
  options?: string[];
  initial?: string;
  /** A case-area code in place of the store's comparison filter. */
  codeOverride?: string;
}

function JeffComparison({ options = MEASURES_J, initial = 'clearance-rate', codeOverride }: JeffComparisonProps) {
  const { compareCode } = useKpiState();
  const [mid, setMid] = useState(initial);
  const [q, setQ] = useState('');
  const [sort, setSort] = useState('district');
  const ids = { q: useId() };
  const m = measure(mid);
  const code = codeOverride ?? compareCode;
  const rows = useMemo(() => {
    const sites = SITES.filter((s) => (!code || s.codes.includes(code)) && s.name.toLowerCase().includes(q.trim().toLowerCase()));
    return sites.map((s) => {
      const v = valueAt(mid, s, code);
      const peers = peersOf(s, code || undefined);
      // Compare like with like: each peer is read for this site's own case type
      // (Whittier hears only Family Law, so its peers are read for Family Law),
      // and only peers with a comparable value count (Oct 30 review, fix 6).
      const own = !code && v.subject ? CASE_TYPES.find((c) => c.name === v.subject)?.code : code;
      const peerVals = peers
        .map((p) => {
          const pv = valueAt(mid, p, own || undefined);
          return pv.value != null && (pv.subject == null || pv.subject === v.subject) ? pv.value : null;
        })
        .filter((x) => x != null);
      return { s, v, peers: peerVals.length, peerMed: median(peerVals) };
    });
  }, [mid, code, q]);
  const sorted = [...rows].sort((a, b) => {
    if (sort === 'name') return a.s.name.localeCompare(b.s.name);
    if (sort === 'size') return b.s.filings - a.s.filings;
    if (sort === 'high' || sort === 'low') {
      const av = a.v.value ?? -Infinity;
      const bv = b.v.value ?? -Infinity;
      return sort === 'high' ? bv - av : (a.v.value ?? Infinity) - (b.v.value ?? Infinity);
    }
    return DISTRICTS.indexOf(a.s.district) - DISTRICTS.indexOf(b.s.district) || a.s.name.localeCompare(b.s.name);
  });
  type Row = (typeof rows)[number];
  const fmtPeer = (r: Row) => (r.peerMed == null ? '—' : mid === 'clearance-rate' || m.caseTypes ? `${r.peerMed.toFixed(0)}%` : m.format(r.peerMed));
  // The difference of the two figures as shown, so 84% against 88% reads −4, never −3.5 (Oct 30 review, fix 6).
  const shown = (x: number) => Number(String(mid === 'clearance-rate' || m.caseTypes ? Math.round(x) : m.format(x)).replace(/[^\d.-]/g, ''));
  const diff = (r: Row) => {
    if (r.v.value == null || r.peerMed == null) return '—';
    const d = shown(r.v.value) - shown(r.peerMed);
    const dp = (String(shown(r.peerMed)).split('.')[1] ?? '').length;
    const n = Math.abs(d).toFixed(dp);
    return `${d > 0 ? '+' : d < 0 ? '−' : '±'}${n} ${Number(n) === 1 ? 'point' : 'points'}`;
  };
  // One scale for every row's bar: the values and peer medians on screen, padded a little.
  const domain = (() => {
    const xs = rows.flatMap((r) => [r.v.value, r.peerMed]).filter((v) => v != null);
    if (!xs.length) return [0, 100];
    const lo = Math.min(...xs);
    const hi = Math.max(...xs);
    const pad = Math.max(1, (hi - lo) * 0.15);
    return [Math.max(0, Math.floor(lo - pad)), Math.ceil(hi + pad)];
  })();
  const grouped = sort === 'district';
  // Grouped rows already say their district; survey measures alone carry responses.
  const showDistrict = !grouped;
  const showN = rows.some((r) => r.v.n != null);
  const cols = ['Courthouse', ...(showDistrict ? ['District'] : []), 'Hears', 'Site size (filings a year)', 'Value', 'Peer median', 'Difference from peers', ...(showN ? ['Responses'] : [])];
  return (
    <div className="space-y-3">
      <Prompt text="What differs at the top and bottom sites? Each courthouse sits beside the courthouses that hear the same case types, with its size as context. The order is a prompt for discussion, not a ranking." />
      <div className="flex flex-wrap items-end gap-3">
        <Select label="Measure" labelPosition="stacked" width="w-72" value={mid} onChange={setMid} options={options.map((x) => ({ value: x, label: measure(x).name }))} />
        <Select label="Case area" labelPosition="stacked" width="w-48" value={code} onChange={setCompareCode} options={[{ value: '', label: 'All case types' }, ...Object.entries(CODE_NAMES).map(([c, n]) => ({ value: c, label: n }))]} />
        <Select
          label="Sort"
          labelPosition="stacked"
          width="w-48"
          value={sort}
          onChange={setSort}
          options={[
            { value: 'district', label: 'By district' },
            { value: 'high', label: 'Highest value first' },
            { value: 'low', label: 'Lowest value first' },
            { value: 'size', label: 'Largest site first' },
            { value: 'name', label: 'Name' },
          ]}
        />
        <Field id={ids.q} label="Search">
          <span className="relative">
            <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-text-muted" aria-hidden="true" />
            <input id={ids.q} type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Courthouse name" className={`${SELECT} w-56 pl-8`} />
          </span>
        </Field>
      </div>
      {/* Every measure has a non-empty series. */}
      <p className="text-[12px] text-text-muted" aria-live="polite">
        {rows.length} of {SITES.length} courthouses{code ? ` that hear ${CODE_NAMES[code].toLowerCase()} cases` : ''}. {m.name}, {m.id === 'clearance-rate' ? 'FY 2024-25' : m.series.at(-1)!.label}.
        {code && AGGREGATE_CODES.includes(code) ? ' Juvenile and mental health matters are shown in aggregate only, so no courthouse values appear.' : ''}
      </p>
      <div className="max-w-full overflow-x-auto rounded-xl border border-border">
        <table className="w-full min-w-[620px] border-collapse text-left text-[12px]">
          <caption className="sr-only">Courthouse comparison: {m.name}</caption>
          <thead className="bg-surface-2">
            <tr>
              {cols.map((c) => (
                <th key={c} scope="col" className="px-3 py-2 font-semibold text-text-muted">
                  {c}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {sorted.map((r, i) => (
              <Fragment key={r.s.id}>
                {grouped && (i === 0 || sorted[i - 1].s.district !== r.s.district) && (
                  <tr className="border-t border-border bg-surface-2/60">
                    <th colSpan={cols.length} scope="colgroup" className="px-3 py-1.5 text-[11.5px] font-bold uppercase tracking-wider text-text-muted">
                      {r.s.district} District
                    </th>
                  </tr>
                )}
                <tr className="border-t border-border-subtle">
                  <th scope="row" className="px-3 py-2 font-medium text-text">
                    {r.s.name}
                  </th>
                  {showDistrict && <td className="px-3 py-2 text-text">{r.s.district}</td>}
                  <td className="px-3 py-2 text-text-muted">{hearsLabel(r.s)}</td>
                  <td className="px-3 py-2 tabular-nums text-text">{fmtN(r.s.filings)}</td>
                  <td className="px-3 py-2 tabular-nums font-semibold text-text">
                    {r.v.value != null ? (
                      <span className="flex min-w-[170px] items-center gap-2">
                        <span className="min-w-0 flex-1">{r.v.text}</span>
                        <PeerBar value={r.v.value} peer={r.peerMed} min={domain[0]} max={domain[1]} higherIsBetter={m.higherIsBetter} className="w-24 flex-none" />
                      </span>
                    ) : (
                      r.v.text ?? <span className="font-normal text-text-muted">{r.v.reason}</span>
                    )}
                  </td>
                  <td className="px-3 py-2 tabular-nums text-text">
                    {fmtPeer(r)} <span className="text-text-muted">({r.peers} {r.peers === 1 ? 'peer' : 'peers'})</span>
                  </td>
                  <td className="px-3 py-2 tabular-nums text-text">{diff(r)}</td>
                  {showN && <td className="px-3 py-2 tabular-nums text-text">{r.v.n != null ? `${fmtN(r.v.n)}${r.v.flag ? ` · ${r.v.flag}` : ''}` : '—'}</td>}
                </tr>
              </Fragment>
            ))}
          </tbody>
        </table>
      </div>
      {/* Civil unlimited always has a time goal (caseTypes.ts). */}
      <p className="text-[11.5px] text-text-muted">
        Peers are the courthouses that hear the same case types (with a case area chosen, every courthouse that hears it). Clearance FY 2024-25: Court-wide civil unlimited {CLEARANCE.civil_unlimited.fy2425}%; time goal {DISPOSITION_GOALS.civil_unlimited!.goalText}.
      </p>
    </div>
  );
}

/** The search box, the same height and border as the kit's Select beside it. */
const SELECT = 'h-9 rounded-lg border border-border bg-surface px-3 text-[12.5px] text-text shadow-sm placeholder:text-text-subtle hover:border-brand/40 focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/25';
export interface FieldProps {
  id: string;
  label: ReactNode;
  children: ReactNode;
}
const Field = ({ id, label, children }: FieldProps) => (
  <div className="flex flex-col gap-1">
    <label htmlFor={id} className="text-[11.5px] font-semibold text-text-muted">
      {label}
    </label>
    {children}
  </div>
);
export interface PromptProps {
  text: string;
}
const Prompt = ({ text }: PromptProps) => (
  <p className="flex items-start gap-2 rounded-xl border border-brand/25 bg-brand/[0.05] px-3 py-2 text-[12.5px] leading-relaxed text-text">
    <MessageCircleQuestion className="mt-0.5 h-4 w-4 flex-shrink-0 text-brand" aria-hidden="true" />
    {text}
  </p>
);

interface SiteRow {
  site: Site;
  rating?: RiskRating | null;
  score?: number | null;
  value?: number;
  suppressed?: boolean;
}

function NancySites() {
  const [tab, setTab] = useState<string>('risk');
  const [q, setQ] = useState('');
  const qid = useId();
  const match = (s: Site) => s.name.toLowerCase().includes(q.trim().toLowerCase());
  const a = assessed();
  return (
    <div className="space-y-3">
      <Prompt
        text={
          tab === 'risk'
            ? 'What differs at the high-risk sites? Ratings describe the work location, never the people in it; staff size is shown as context.'
            : 'What differs where vacancies run highest? Rates are for the site as a whole, never a team; sites under the minimum staff size are suppressed.'
        }
      />
      <div className="flex flex-wrap items-end gap-3">
        <div role="tablist" aria-label="Site view" className="inline-flex rounded-lg border border-border bg-surface p-0.5">
          {[
            ['risk', 'Work location risk'],
            ['vacancy', 'Vacancies'],
          ].map(([id, label]) => (
            <button key={id} type="button" role="tab" aria-selected={tab === id} onClick={() => setTab(id)} className={`rounded-md px-3 py-1.5 text-[12px] font-semibold ${tab === id ? 'bg-brand text-white' : 'text-text-muted hover:text-text'}`}>
              {label}
            </button>
          ))}
        </div>
        <Field id={qid} label="Search">
          <input id={qid} type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Courthouse name" className={`${SELECT} w-56`} />
        </Field>
      </div>
      {/* The vacancy measure has a non-empty series. */}
      <p className="text-[12px] text-text-muted">
        {tab === 'risk'
          ? `${a.length} of ${SITES.length} courthouses assessed so far in 2026 on the rolling schedule: ${Math.round(lowOrModerateShare())}% at low or moderate risk, ${a.filter((w) => w.rating === 'High').length} rated high. Average risk score ${averageRiskScore()} on a 1 to 5 scale.`
          : `Vacancy rate by courthouse, ${measure('vacancy-rate').series.at(-1)!.label}; Court-wide ${measure('vacancy-rate').latestText}.`}
      </p>
      <div className="max-w-full overflow-x-auto rounded-xl border border-border">
        <table className="w-full min-w-[480px] border-collapse text-left text-[12px]">
          <caption className="sr-only">{tab === 'risk' ? 'Work location risk by courthouse' : 'Vacancy rate by courthouse'}</caption>
          <thead className="bg-surface-2">
            <tr>
              {['Courthouse', 'Staff (site size)', tab === 'risk' ? 'Risk rating' : 'Vacancy rate', tab === 'risk' ? 'Risk score' : 'Note'].map((c) => (
                <th key={c} scope="col" className="px-3 py-2 font-semibold text-text-muted">
                  {c}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {DISTRICTS.map((d) => {
              // One row shape for either table: risk rows carry rating and score, vacancy rows value and suppressed.
              const sites: SiteRow[] = (tab === 'risk' ? WORK_LOCATION : SITE_VACANCY).filter((x) => x.site.district === d && match(x.site));
              if (!sites.length) return null;
              return (
                <Fragment key={d}>
                  <tr className="border-t border-border bg-surface-2/60">
                    <th colSpan={4} scope="colgroup" className="px-3 py-1.5 text-[11.5px] font-bold uppercase tracking-wider text-text-muted">
                      {d} District
                    </th>
                  </tr>
                  {sites.map((x) => (
                    <tr key={x.site.id} className="border-t border-border-subtle">
                      <th scope="row" className="px-3 py-2 font-medium text-text">
                        {x.site.name}
                      </th>
                      <td className="px-3 py-2 tabular-nums text-text">{x.site.staff < 10 ? 'Under 10' : `About ${fmtN(x.site.staff)}`}</td>
                      {tab === 'risk' ? (
                        <>
                          <td className="px-3 py-2 text-text">{x.rating ?? <span className="text-text-muted">Scheduled later in the cycle</span>}</td>
                          <td className="px-3 py-2 tabular-nums text-text">{x.score ?? '—'}</td>
                        </>
                      ) : (
                        <>
                          <td className="px-3 py-2 tabular-nums text-text">{x.suppressed ? <span className="text-text-muted">Suppressed (small site)</span> : `${x.value!.toFixed(1)}%`}</td>
                          <td className="px-3 py-2 text-text-muted">{x.suppressed ? `Under ${10} staff` : ''}</td>
                        </>
                      )}
                    </tr>
                  ))}
                </Fragment>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}

/** The courthouse comparison for an answer about it; `code` narrows it to one case type, as the answer's view does. */
export interface CourthouseComparisonCardProps {
  code?: string;
}

export function CourthouseComparisonCard({ code }: CourthouseComparisonCardProps) {
  const p = usePersonaKey();
  return (
    <div className="rounded-xl border border-border bg-surface p-4">
      {p === 'nancy' ? <NancySites /> : <JeffComparison key={p} {...(p === 'cx' ? { options: MEASURES_CX, initial: 'interpreter-requests-filled' } : {})} codeOverride={code} />}
    </div>
  );
}

export default function CourthouseComparisonView() {
  const p = usePersonaKey();
  const { cxScope } = useKpiState();
  // The CX Director's Family Law view compares the courthouses that hear Family Law.
  // Keyed by persona: a switch from Jeff opens the CX Director's own default measure, not his.
  if (p === 'cx') return <JeffComparison key="cx" options={MEASURES_CX} initial="interpreter-requests-filled" codeOverride={cxScope === 'family' ? 'FL' : undefined} />;
  return p === 'jeff' ? <JeffComparison key="jeff" /> : <NancySites />;
}
