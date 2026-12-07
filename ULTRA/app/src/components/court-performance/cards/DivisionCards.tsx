import { useMemo, useState } from 'react';
import { Lock, Search } from 'lucide-react';
import { ACCOUNTABLE_OWNER, COURTHOUSES, OWNER_TBC, type Courthouse } from '@/data/sclac/_shared/constants';
import {
  AGGREGATE_NOTE,
  CROSS_CUTTING,
  DIVISIONS,
  DIVISION_KPIS,
  REGIONS,
  SITES,
  SRL_BENCHMARK,
  byUserType,
  divisionValue,
  peersOf,
  sampleFlag,
  sitesHearing,
  type DivisionId,
  type Site,
} from '@/data/sclac/_shared/divisions';
import { FEEDBACK, SOURCES, countBy, fmt, kpi, rankCourthouses, source, valueAt } from '@/data/sclac/_shared/selectors';
import { DataTypeBadge, Gated } from '@/components/court-performance/shared/labels';
import { DataStatusPill, Label, SCard, SrTable } from '@/components/court-performance/shared/courtUi';
import { Select } from '@/components/kpi';

/**
 * The drill-downs (Jeff persona feedback and the CX program view): division
 * spaces with a courthouse filter, all 36 courthouses (searchable, grouped by
 * region, like-for-like peers, sample sizes), and court users by user type and
 * language. Every value is illustrative; rank numbers carry the comparison,
 * never colour alone, and a ranking is a prompt for discussion.
 */

/** A division as the chips and table read it (only the confidential ones carry `aggregateOnly`). */
interface Division {
  id: DivisionId;
  name: string;
  aggregateOnly?: boolean;
}

const chip = (on: boolean) =>
  `rounded-full border px-2.5 py-1 text-[11px] font-medium transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-brand ${
    on ? 'border-brand bg-brand text-white' : 'border-border bg-surface text-text-muted hover:border-brand/30 hover:text-brand'
  }`;

/** A division's KPI source, named by division (generic until Mina or CTS confirms the system). */
const sourceFor = (kpiId: string, divisionName: string) => {
  const k = kpi(kpiId);
  if (k.sourceId === 'S08') return `${divisionName} case management system (IT/CTS as data steward)`;
  try {
    return source(k.sourceId).name;
  } catch {
    return k.sourceId;
  }
};

export interface DivisionSpaceProps {
  initial?: DivisionId;
  compact?: boolean;
}

/** One division space: its KPIs, sources, owners and gaps, filterable by courthouse. */
export function DivisionSpace({ initial = 'FL', compact = false }: DivisionSpaceProps) {
  const [divId, setDivId] = useState<DivisionId>(initial);
  const [site, setSite] = useState('All');
  // divId is always one of DIVISIONS' ids (the prop and the chips set it).
  const d: Division = DIVISIONS.find((x) => x.id === divId)!;
  const sites = sitesHearing(divId);
  const samples = COURTHOUSES.filter((c) => sites.some((s) => s.sample === c));
  const scope = site === 'All' ? samples : samples.filter((c) => c === site);

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap gap-1.5" role="group" aria-label="Division">
        {DIVISIONS.map((x: Division) => (
          <button key={x.id} type="button" aria-pressed={divId === x.id} onClick={() => { setDivId(x.id); setSite('All'); }} className={chip(divId === x.id)}>
            {x.aggregateOnly && <Lock className="mr-1 inline h-3 w-3" aria-hidden="true" />}
            {x.name}
          </button>
        ))}
      </div>
      {!compact && (
        <p className="text-[11px] text-text-muted">
          Cross-cutting views span divisions: {CROSS_CUTTING.map((c) => c.name).join(', ')}. Each division space has the same structure, so every leader finds their measures in the same place.
        </p>
      )}

      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-xs text-text">
          <strong>{d.name}</strong> is heard at {sites.length} of the Court's {SITES.length} courthouses
          {samples.length ? `, ${samples.length} of them sample courthouses with preview values` : ', none of them sample courthouses'}.
        </p>
        {!d.aggregateOnly && samples.length > 0 && (
          <Select label="Courthouse" width="w-56" value={site} onChange={setSite} options={[{ value: 'All', label: 'All sample courthouses' }, ...samples.map((c) => ({ value: c, label: c }))]} />
        )}
      </div>

      {d.aggregateOnly && (
        <div className="flex gap-2 rounded-lg border border-border bg-surface-2 p-2.5 text-[11.5px] leading-relaxed text-text">
          <Lock className="mt-0.5 h-3.5 w-3.5 flex-shrink-0 text-text-muted" aria-hidden="true" />
          {AGGREGATE_NOTE}
        </div>
      )}

      <div className="overflow-x-auto">
        <table className="w-full min-w-[640px] text-left text-xs">
          <caption className="sr-only">{d.name} division KPIs</caption>
          <thead>
            <tr className="border-b border-border-subtle text-text-muted">
              <th scope="col" className="py-2 pr-2 font-semibold">KPI</th>
              <th scope="col" className="py-2 pr-2 font-semibold">Source</th>
              <th scope="col" className="py-2 pr-2 font-semibold">Owner</th>
              <th scope="col" className="py-2 pr-2 font-semibold">Status</th>
              <th scope="col" className="py-2 pr-2 text-right font-semibold">{d.aggregateOnly ? 'Division total' : 'Preview'}</th>
              <th scope="col" className="py-2 font-semibold">Sample</th>
            </tr>
          </thead>
          <tbody>
            {DIVISION_KPIS.map((id) => {
              const k = kpi(id);
              const vals = scope.map((c) => divisionValue(id, divId, c)).filter((r): r is NonNullable<typeof r> => Boolean(r));
              const v = vals.length ? vals.reduce((a, r) => a + r.value, 0) / vals.length : null;
              // Summed only when every r.n has been checked as present.
              const n = vals.length && vals.every((r) => r.n != null) ? vals.reduce((a, r) => a + r.n!, 0) : null;
              const flag = sampleFlag(n);
              return (
                <tr key={id} className="border-b border-border-subtle/60 align-top">
                  <td className="py-1.5 pr-2 font-medium text-text">
                    {k.name} <span className="text-[10px] font-normal text-text-subtle">{k.kpiId}</span>
                  </td>
                  <td className="py-1.5 pr-2 text-text-muted">{sourceFor(id, d.name)}</td>
                  <td className="py-1.5 pr-2 text-text-muted">{OWNER_TBC}</td>
                  <td className="py-1.5 pr-2">
                    <DataStatusPill status={k.dataStatus} />
                  </td>
                  <td className="py-1.5 pr-2 text-right tabular-nums text-text">
                    {v == null ? <span className="text-text-subtle">No value</span> : <Gated type="illustrative">{fmt(id, v)}</Gated>}
                  </td>
                  <td className="py-1.5 text-text-muted">
                    {v == null ? '—' : (
                      <span className="inline-flex flex-wrap items-center gap-1">
                        <DataTypeBadge type="illustrative" />
                        {n != null && <span className="tabular-nums">n {n.toLocaleString()}</span>}
                        {flag && <span className="font-semibold text-warning">{flag}</span>}
                      </span>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <p className="text-[11px] text-text-muted">Owners roll up to {ACCOUNTABLE_OWNER}. Preview values are illustrative; a division's own values arrive with its case system feed.</p>
    </div>
  );
}

/** Jeff's "Show me one division" turn. */
export function DivisionSpaceCard() {
  return (
    <SCard title="Division spaces" subtitle="The same structure for every division, with a courthouse filter. Juvenile and mental health show aggregates only.">
      <DivisionSpace initial="FL" compact />
    </SCard>
  );
}

const SORTS: Record<string, (a: Site, b: Site) => number> = {
  name: (a, b) => a.name.localeCompare(b.name),
  region: (a, b) => REGIONS.indexOf(a.region) - REGIONS.indexOf(b.region) || a.name.localeCompare(b.name),
  size: (a, b) => b.divisions.length - a.divisions.length || a.name.localeCompare(b.name),
};

export interface CourthouseTableProps {
  kpiId?: string;
}

/** All 36 courthouses: search, sort, group by region, like-for-like by division. */
export function CourthouseTable({ kpiId = 'K05' }: CourthouseTableProps) {
  const [q, setQ] = useState('');
  const [sort, setSort] = useState('region');
  const [group, setGroup] = useState(true);
  const [div, setDiv] = useState<DivisionId | 'All'>('All');
  const ranked = rankCourthouses(kpiId);
  const rankOf = (c: Courthouse) => {
    const i = ranked.findIndex((r) => r.courthouse === c);
    return i < 0 ? null : ranked.length - i; // 1 = highest preview value
  };
  const rows = useMemo(
    () =>
      SITES.filter((s) => (div === 'All' || s.divisions.includes(div)) && s.name.toLowerCase().includes(q.trim().toLowerCase())).sort(SORTS[sort]),
    [q, sort, div],
  );
  const groups: Array<{ region: string | null; rows: Site[] }> = group ? REGIONS.map((r) => ({ region: r, rows: rows.filter((s) => s.region === r) })).filter((g) => g.rows.length) : [{ region: null, rows }];
  const k = kpi(kpiId);

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-2">
        <label className="relative flex min-w-[200px] flex-1 items-center">
          <Search className="pointer-events-none absolute left-2 h-3.5 w-3.5 text-text-subtle" aria-hidden="true" />
          <span className="sr-only">Search courthouses</span>
          <input
            type="search"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search 36 courthouses"
            className="w-full rounded-lg border border-border bg-surface py-1.5 pl-7 pr-2 text-xs text-text placeholder:text-text-subtle"
          />
        </label>
        <Select label="Division" width="w-52" value={div} onChange={setDiv} options={[{ value: 'All', label: 'All divisions' }, ...DIVISIONS.map((d) => ({ value: d.id, label: d.name }))]} />
        <Select
          label="Sort"
          width="w-36"
          value={sort}
          onChange={setSort}
          options={[
            { value: 'region', label: 'Region' },
            { value: 'name', label: 'Name' },
            { value: 'size', label: 'Site size' },
          ]}
        />
        <label className="flex items-center gap-1.5 text-[11px] font-semibold text-text-muted">
          <input type="checkbox" checked={group} onChange={(e) => setGroup(e.target.checked)} className="h-3.5 w-3.5 accent-[var(--color-brand)]" />
          Group by region
        </label>
      </div>
      <p className="text-[11px] leading-relaxed text-text-muted">
        {div === 'All'
          ? 'Compare a courthouse with peers that hear the same divisions; pick a division to compare like for like.'
          : // div is a division id here (not 'All').
            `Like for like: the ${rows.length} courthouses that hear ${DIVISIONS.find((d) => d.id === div)!.name}.`}{' '}
        Rank numbers among the sample courthouses are a prompt for discussion, not a league table.
      </p>
      <div className="max-h-[520px] overflow-auto rounded-lg border border-border-subtle">
        <table className="w-full min-w-[720px] text-left text-xs">
          <caption className="sr-only">The Court's 36 courthouses</caption>
          <thead className="sticky top-0 bg-surface-2 text-text-muted">
            <tr>
              <th scope="col" className="px-2.5 py-2 font-semibold">Courthouse</th>
              <th scope="col" className="px-2.5 py-2 font-semibold">Divisions heard (site size)</th>
              <th scope="col" className="px-2.5 py-2 font-semibold" title="Courthouses that hear the same divisions">Peers</th>
              <th scope="col" className="px-2.5 py-2 text-right font-semibold">{k.name}</th>
              <th scope="col" className="px-2.5 py-2 font-semibold">Rank in sample</th>
              <th scope="col" className="px-2.5 py-2 font-semibold">Coverage</th>
            </tr>
          </thead>
          <tbody>
            {groups.map((g) => [
              g.region && (
                <tr key={`h-${g.region}`} className="bg-surface">
                  <th colSpan={6} scope="colgroup" className="px-2.5 pb-1 pt-3 text-[10px] font-bold uppercase tracking-wider text-text-subtle">
                    {g.region} · {g.rows.length}
                  </th>
                </tr>
              ),
              ...g.rows.map((s) => {
                const v = s.sample ? valueAt(kpiId, s.sample) : null;
                const flag = sampleFlag(v?.n);
                const rank = s.sample ? rankOf(s.sample) : null;
                return (
                  <tr key={s.name} className="border-t border-border-subtle/60 align-top">
                    <td className="px-2.5 py-1.5 font-medium text-text">
                      {s.name}
                      {s.sample && <span className="ml-1 text-[10px] font-normal text-text-subtle">sample</span>}
                    </td>
                    <td className="px-2.5 py-1.5 text-text-muted">
                      <span className="font-semibold tabular-nums text-text">{s.divisions.length}</span> · {s.divisions.map((id) => DIVISIONS.find((d) => d.id === id)!.name /* every site's divisions are DIVISIONS ids */).join(', ')}
                    </td>
                    <td className="px-2.5 py-1.5 tabular-nums text-text-muted">{peersOf(s, div === 'All' ? undefined : div).length}</td>
                    <td className="px-2.5 py-1.5 text-right tabular-nums">
                      {v ? (
                        <Gated type="illustrative">
                          <span className="text-text">{fmt(kpiId, v.value)}</span>
                          <span className="block text-[10px] text-text-subtle">n {v.n?.toLocaleString() ?? '—'}{flag ? ` · ${flag}` : ''}</span>
                        </Gated>
                      ) : (
                        <span className="text-text-subtle">Not in sample</span>
                      )}
                    </td>
                    <td className="px-2.5 py-1.5 text-text-muted">{rank ? <span className="tabular-nums">#{rank} of {COURTHOUSES.length}</span> : '—'}</td>
                    <td className="whitespace-nowrap px-2.5 py-1.5 text-text-muted">{s.sample ? 'Preview values' : 'To confirm'}</td>
                  </tr>
                );
              }),
            ])}
          </tbody>
        </table>
      </div>
      <p className="flex items-center gap-1.5 text-[11px] text-text-muted">
        <DataTypeBadge type="illustrative" /> Courthouse names and divisions are the Court's public directory; values are illustrative.
      </p>
    </div>
  );
}

/** Court users by user type and language. */
export function UserTypeView() {
  const rows = byUserType('K05');
  const langs = Object.entries(countBy(FEEDBACK, (s) => s.language)).sort((a, b) => b[1] - a[1]);
  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <div className="min-w-0">
        <Label>Next-step clarity by user type</Label>
        <table className="w-full text-left text-xs">
          <caption className="sr-only">Next-step clarity preview by user type</caption>
          <thead>
            <tr className="border-b border-border-subtle text-text-muted">
              <th scope="col" className="py-1.5 pr-2 font-semibold">User type</th>
              <th scope="col" className="py-1.5 pr-2 text-right font-semibold">Preview</th>
              <th scope="col" className="py-1.5 text-right font-semibold">Responses</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.userType} className="border-b border-border-subtle/60">
                <td className="py-1.5 pr-2 font-medium text-text">{r.userType}</td>
                <td className="py-1.5 pr-2 text-right tabular-nums text-text">
                  <Gated type="illustrative">{fmt('K05', r.value)}</Gated>
                </td>
                <td className="py-1.5 text-right tabular-nums text-text-muted">
                  {r.n.toLocaleString()}
                  {sampleFlag(r.n) && <span className="ml-1 font-semibold text-warning">{sampleFlag(r.n)}</span>}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        <p className="mt-2 rounded-lg bg-surface-2 px-2.5 py-2 text-[11px] leading-relaxed text-text">
          <strong>Public benchmark:</strong> {SRL_BENCHMARK.text} <span className="text-text-muted">({SRL_BENCHMARK.source})</span>
        </p>
        <p className="mt-1.5 text-[11px] text-text-muted">Self-represented litigants were named as the hardest-experience population; this cut is where their experience shows.</p>
      </div>
      <div className="min-w-0">
        <Label>Feedback signals by language</Label>
        <ul className="space-y-1">
          {langs.map(([lang, n]) => (
            <li key={lang} className="flex items-center justify-between gap-2 rounded-lg border border-border-subtle px-2.5 py-1.5 text-xs">
              <span className="font-medium text-text">{lang}</span>
              <span className="tabular-nums text-text-muted">
                <Gated type="illustrative">{n}</Gated>
              </span>
            </li>
          ))}
        </ul>
        <p className="mt-2 text-[11px] leading-relaxed text-text-muted">
          Language access is a cross-cutting view: interpreter requests filled on time is now a scorecard KPI, its source to be confirmed with interpreter services.
        </p>
      </div>
      <div className="lg:col-span-2">
        <p className="flex items-center gap-1.5 text-[11px] text-text-muted">
          <DataTypeBadge type="illustrative" /> Values and counts are illustrative; the benchmark is a real national figure.
        </p>
      </div>
    </div>
  );
}

/** Mina scene 6: the sources that exist but are not shared yet. */
export function AccessNeededCard() {
  const waiting = SOURCES.filter((s) => s.status === 'Access needed');
  return (
    <SCard title="Data waiting on access" subtitle="Sources that exist but are not shared yet, and who controls them. Every system owner is to be confirmed under the accountable owner.">
      <ul className="space-y-1.5">
        {waiting.map((s) => (
          <li key={s.sourceId} className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-border-subtle px-3 py-2 text-xs">
            <span className="min-w-0">
              <span className="block font-medium text-text">{s.name}</span>
              <span className="block text-[10.5px] text-text-subtle">
                {s.department} · {s.owner}
              </span>
            </span>
            <DataStatusPill status={s.status} />
          </li>
        ))}
      </ul>
      <p className="mt-2 text-[11px] text-text-muted">Accountable owner: {ACCOUNTABLE_OWNER}.</p>
      <SrTable caption="Sources waiting on access" columns={['Source', 'Department', 'Owner']} rows={waiting.map((s) => [s.name, s.department, s.owner])} />
    </SCard>
  );
}
