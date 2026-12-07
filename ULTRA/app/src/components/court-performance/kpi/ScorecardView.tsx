import { Fragment, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { FOCUS_AREAS, HR_PROGRAMS, NANCY_ORDER, NANCY_SUBMISSIONS, faLabel, kpisFor, krisFor, measure, measuresFor, type Measure, type PersonaKey } from '@/data/sclac/kpi/measures';
import type { Scope } from '@/data/sclac/kpi/breakdowns';
import type { KitStatus } from '@/components/kpi/tone';
import { contextFigure } from '@/data/sclac/kpi/context';
import { say } from '@/data/sclac/kpi/flows';

const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
import { setScope, useKpiState } from './store';
import { KpiCard } from './MeasureCard';
import { ScopeFilter } from './kpiParts';
import { scopeLabel, usePersonaKey } from './helpers';
import { OWN_AREA, byPriority } from '@/data/sclac/kpi/trend';
import SnapshotHeader from './viz/SnapshotHeader';
import KpiTile from './viz/KpiTile';
import { SectionHeader } from '@/components/kpi';
import { bandWord, latestBand } from '@/data/sclac/kpi/selectors';

/** A group's KPIs by band word, for its heading (Court-wide, as ranked). */
const groupCounts = (items: Measure[]): Array<{ status: KitStatus; count: number; label: string }> => {
  const w = items.map((m) => bandWord(m, latestBand(m).band));
  return [
    { status: 'bad', count: w.filter((x) => x === 'Below target').length, label: 'below target' },
    { status: 'warn', count: w.filter((x) => x === 'Watch').length, label: 'watch' },
    { status: 'good', count: w.filter((x) => x === 'On target').length, label: 'on target' },
    { status: 'neutral', count: w.filter((x) => !['Below target', 'Watch', 'On target'].includes(x)).length, label: 'no target' },
  ];
};

/**
 * Scorecard (screen 2). Jeff's KPIs by Strategic Plan goal (Goal 1 to 5,
 * numbers always with their names); Nancy's by HR program, her six SET submissions first.
 * KRIs are never mixed in: they have their own panel. A filter switches
 * between Court-wide, a division and a courthouse.
 */

function groupsFor(p: PersonaKey) {
  const kpis = kpisFor(p);
  if (p === 'jeff') return FOCUS_AREAS.map((f) => ({ id: f.id, title: faLabel(f.id), items: kpis.filter((m) => m.fa === f.id) }));
  return HR_PROGRAMS.map((g) => ({ id: g, title: g, items: NANCY_ORDER.map(measure).filter((m) => m.program === g) })).filter((g) => g.items.length);
}

/** Nancy's six SET submissions, in the order she briefs them, as tiles. */
export interface SubmissionsProps {
  scope?: Scope;
}

function Submissions({ scope }: SubmissionsProps) {
  return (
    <section aria-labelledby="sub-title">
      <h3 id="sub-title" className="mb-2 text-[12px] font-bold uppercase tracking-wider text-text-muted">
        Your SET submissions
      </h3>
      <ol className="grid grid-cols-1 gap-2.5 @xs:grid-cols-2 @2xl:grid-cols-3 @5xl:grid-cols-6">
        {NANCY_SUBMISSIONS.map((id) => (
          <li key={id} className="min-w-0">
            <KpiTile m={measure(id)} scope={scope} />
          </li>
        ))}
      </ol>
    </section>
  );
}

/** Who owns each number, where it comes from and how often (feedback: "answer it up front"). */
export interface RegistryProps {
  p: PersonaKey;
}

export function Registry({ p }: RegistryProps) {
  const kris = krisFor(p);
  const sections =
    p === 'jeff'
      ? FOCUS_AREAS.map((f) => ({ title: faLabel(f.id), items: measuresFor('jeff').filter((m) => m.fa === f.id) }))
      : [
          ...HR_PROGRAMS.map((g) => ({ title: g, items: NANCY_ORDER.map(measure).filter((m) => m.program === g) })),
          { title: 'Workforce KRIs', items: kris },
        ].filter((x) => x.items.length);
  const pairName = (m: Measure) => (!m.readWith ? 'None' : m.readWith.startsWith('ctx-') ? contextFigure(m.readWith)?.name ?? 'None' : measure(m.readWith).name);
  const cols = ['Measure', 'Type', 'Owning area', 'Owning unit', 'Where it comes from', 'Frequency', 'Read with'];
  return (
    <div className="space-y-2">
      <p className="max-w-3xl text-[12.5px] leading-relaxed text-text-muted">
        Enterprise Risk Management, under EPMO, is accountable for data readiness across the KPI program. Ongoing measurement stays with each owning area below.
      </p>
      <div className="max-w-full overflow-x-auto rounded-lg border border-border-subtle">
        <table className="w-full min-w-[640px] border-collapse text-left text-[12px]">
          <caption className="sr-only">Every measure, its owner and where it comes from</caption>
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
            {sections.map((sec) => (
              <Fragment key={sec.title}>
                <tr className="border-t border-border bg-surface-2/60">
                  <th colSpan={cols.length} scope="colgroup" className="px-3 py-1.5 text-[11.5px] font-bold uppercase tracking-wider text-text-muted">
                    {sec.title}
                  </th>
                </tr>
                {sec.items.map((m) => (
                  <tr key={m.id} className="border-t border-border-subtle align-top">
                    <th scope="row" className="px-3 py-2 font-medium text-text">
                      <Link to={`/kpi/${m.id}`} className="hover:text-brand hover:underline">
                        {m.name}
                      </Link>
                    </th>
                    <td className="px-3 py-2 text-text">{m.type}</td>
                    <td className="px-3 py-2 text-text">{m.area}</td>
                    <td className="px-3 py-2 text-text">{m.unit}</td>
                    <td className="px-3 py-2 text-text">{m.instrument}</td>
                    <td className="px-3 py-2 text-text">{m.frequency}</td>
                    <td className="px-3 py-2 text-text">{pairName(m)}</td>
                  </tr>
                ))}
              </Fragment>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default function ScorecardView() {
  const p: PersonaKey = usePersonaKey();
  // The store (store.js) holds the scorecard filter as a Scope.
  const { scope } = useKpiState() as { scope: Scope };
  const [tab, setTab] = useState<string>('kpis');
  const groups = groupsFor(p);
  // The group lives in the URL: an answer opens /scorecard?group=FA3, the nav link opens every group.
  const [params, setParams] = useSearchParams();
  const group = params.get('group');
  const active = group && groups.some((g) => g.id === group) ? group : 'all';
  const pick = (id: string) =>
    setParams(
      (prev) => {
        const next = new URLSearchParams(prev);
        if (id === 'all') next.delete('group');
        else next.set('group', id);
        return next;
      },
      { replace: true },
    );
  const shown = active === 'all' ? groups : groups.filter((g) => g.id === active);
  // Consolidated tiles by default; the detailed cards on request (Oct 23 review: "a consolidated view and then an expanded view").
  const detail = params.get('view') === 'detail' ? 'detail' : 'glance';
  const pickDetail = (id: string) =>
    setParams(
      (prev) => {
        const next = new URLSearchParams(prev);
        if (id === 'glance') next.delete('view');
        else next.set('view', 'detail');
        return next;
      },
      { replace: true },
    );
  const kpis = kpisFor(p);
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div role="tablist" aria-label="Scorecard view" className="inline-flex rounded-lg border border-border bg-surface p-0.5">
          {[
            ['kpis', `${kpis.length} KPIs`],
            ['registry', 'All measures and owners'],
          ].map(([id, label]) => (
            <button
              key={id}
              type="button"
              role="tab"
              aria-selected={tab === id}
              onClick={() => setTab(id)}
              className={`rounded-md px-3 py-1.5 text-[12px] font-semibold ${tab === id ? 'bg-brand text-white' : 'text-text-muted hover:text-text'}`}
            >
              {label}
            </button>
          ))}
        </div>
        {tab === 'kpis' && <ScopeFilter scope={scope} onChange={setScope} />}
      </div>

      {tab === 'registry' ? (
        <Registry p={p} />
      ) : (
        <>
          <SnapshotHeader
            measures={kpis}
            ownArea={OWN_AREA[p as keyof typeof OWN_AREA]}
            scopedNote={scope?.kind && scope.kind !== 'court' ? `Snapshot: Court-wide. The tiles and cards below show ${scopeLabel(scope)}.` : null}
            heroEyebrow="Needs attention first"
            summaryTitle={`Your ${kpis.length} KPIs, Court-wide`}
            summaryFootnote={
              <>
                {cap(say(krisFor(p).length))} KRIs sit in the{' '}
                <Link to="/kri-panel" className="font-semibold text-brand hover:underline">
                  KRI panel
                </Link>
                .
              </>
            }
          />
          {p === 'nancy' && active === 'all' && <Submissions scope={scope} />}
          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border pt-3">
            <div className="flex flex-wrap gap-1.5" aria-label={p === 'jeff' ? 'Strategic Plan goals' : 'HR programs'}>
              {[{ id: 'all', title: 'All' }, ...groups].map((g) => (
                <button
                  key={g.id}
                  type="button"
                  aria-pressed={active === g.id}
                  onClick={() => pick(g.id)}
                  className={`rounded-full border px-3 py-1 text-[11.5px] font-semibold ${active === g.id ? 'border-brand bg-brand text-white' : 'border-border bg-surface text-text-muted hover:border-brand/40 hover:text-brand'}`}
                >
                  {g.title}
                </button>
              ))}
            </div>
            <div role="group" aria-label="Detail" className="inline-flex rounded-lg border border-border bg-surface p-0.5">
              {[
                ['glance', 'At a glance'],
                ['detail', 'Detailed'],
              ].map(([id, label]) => (
                <button
                  key={id}
                  type="button"
                  aria-pressed={detail === id}
                  onClick={() => pickDetail(id)}
                  className={`rounded-md px-3 py-1 text-[12px] font-semibold ${detail === id ? 'bg-brand text-white' : 'text-text-muted hover:text-text'}`}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>
          {scope?.kind && scope.kind !== 'court' && <p className="text-[12px] font-semibold text-text-muted">Showing {scopeLabel(scope)}.</p>}
          {shown.map((g) => (
            <section key={g.id} aria-labelledby={`g-${g.id}`}>
              <SectionHeader id={`g-${g.id}`} title={g.title} counts={groupCounts(g.items)} />
              {detail === 'glance' ? (
                // Consolidated: every KPI of the group as a tile, the most pressing first.
                <ul className="grid grid-cols-1 gap-2.5 @xs:grid-cols-2 @2xl:grid-cols-3 @4xl:grid-cols-4">
                  {byPriority(g.items, OWN_AREA[p as keyof typeof OWN_AREA]).map((m) => (
                    <li key={m.id} className="min-w-0">
                      <KpiTile m={m} scope={scope} />
                    </li>
                  ))}
                </ul>
              ) : (
                <div className="grid gap-3 @4xl:grid-cols-2">
                  {g.items.map((m) => (
                    <KpiCard key={m.id} m={m} scope={scope} />
                  ))}
                </div>
              )}
            </section>
          ))}
        </>
      )}
    </div>
  );
}
