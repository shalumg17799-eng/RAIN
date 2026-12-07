import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, CheckCircle2, CircleAlert, Layers } from 'lucide-react';
import { ACQ, CONTRACT, REFRESH, num } from '@/data/lyte-fiber/_shared/constants';
import { CHURN_BY_SOURCE, ONBOARDING_STAGES, REVIEW_QUEUE } from '@/data/lyte-fiber/_shared/datasets';
import { ARCHITECTURE, PORTABILITY } from '@/data/lyte-fiber/_shared/platform';
import LineageTrail from '@/components/network-intelligence/shared/LineageTrail';
import { GroupLabel, CardShell, Meter, Pill, SourceRow, TableScroll, td, th } from '@/components/network-intelligence/shared/kit';

/**
 * The shared data foundation (spec Step 10 and §12): the acquired operator's
 * onboarding pipeline, the review queue, the churn view with a source filter,
 * and the Azure architecture with the four artifacts Lyte keeps.
 */

/** The Address Database match rate as a half-donut, with the number printed beside it. */
export function MatchRateGauge() {
  const r = 46;
  const c = Math.PI * r;
  const filled = (ACQ.matchPct / 100) * c;
  return (
    <div className="flex items-center gap-4">
      <svg viewBox="0 0 110 62" className="h-[62px] w-[110px] flex-shrink-0" role="img" aria-label={`Address Database match ${ACQ.matchPct}%`}>
        <path d="M 9 56 A 46 46 0 0 1 101 56" fill="none" stroke="var(--color-border)" strokeWidth="11" strokeLinecap="round" />
        <path d="M 9 56 A 46 46 0 0 1 101 56" fill="none" stroke="var(--color-success-600)" strokeWidth="11" strokeLinecap="round" strokeDasharray={`${filled} ${c}`} />
      </svg>
      <div>
        <p className="text-[11px] font-semibold uppercase tracking-[0.06em] text-text-subtle">Address Database match, first pass</p>
        <p className="text-[26px] font-bold leading-none tabular-nums text-text">{ACQ.matchPct}%</p>
        <p className="mt-1 text-[12px] text-text-muted">
          {num(ACQ.matched)} of {num(ACQ.addresses)} addresses · {ACQ.review} in review
        </p>
      </div>
    </div>
  );
}

export function OnboardingPipeline({ points }: { points?: string[] }) {
  return (
    <CardShell eyebrow="Friction observability · acquisition onboarding" title={`${ACQ.name}: in the same views ${ACQ.daysToLand} days after the extracts arrived`} points={points} aside={<Pill tone="warning">{ACQ.review} addresses in review</Pill>}>
      <GroupLabel>Onboarding pipeline</GroupLabel>
      <ol className="grid gap-2 sm:grid-cols-5">
        {ONBOARDING_STAGES.map((s, i) => (
          <li key={s.id} className={`relative rounded-xl border p-2.5 ${s.status === 'warning' ? 'border-warning/35 bg-warning-subtle/50' : 'border-success/30 bg-success-subtle/40'}`}>
            <p className="flex items-center gap-1 text-[10.5px] font-bold uppercase tracking-[0.06em] text-text-subtle">
              {s.status === 'warning' ? <CircleAlert className="h-3 w-3 text-warning-700" aria-hidden="true" /> : <CheckCircle2 className="h-3 w-3 text-success-700" aria-hidden="true" />}
              Stage {i + 1}
            </p>
            <p className="mt-0.5 text-[12.5px] font-semibold leading-snug text-text">{s.label}</p>
            <p className="mt-0.5 text-[11.5px] leading-snug text-text-muted">{s.detail}</p>
            <p className="mt-1 text-[10.5px] font-medium text-text-subtle">{s.at}</p>
          </li>
        ))}
      </ol>
      <div className="mt-3 rounded-xl border border-border-subtle bg-surface-2/50 p-3">
        <MatchRateGauge />
      </div>
      <SourceRow
        sources={[
          { name: 'Acquired extracts', asOf: `${ACQ.daysToLand} days ago` },
          { name: 'Data Factory', asOf: REFRESH.fabric },
          { name: 'Address Database', asOf: REFRESH.addressDb },
          { name: `Data contract ${CONTRACT.version}` },
        ]}
      />
    </CardShell>
  );
}

export function ReviewQueue() {
  return (
    <TableScroll>
      <table className="w-full min-w-[34rem]">
        <caption className="sr-only">{ACQ.review} addresses held for review, by reason</caption>
        <thead>
          <tr className="border-b border-border-subtle">
            <th scope="col" className={th}>Why it did not match</th>
            <th scope="col" className={`${th} text-right`}>Addresses</th>
            <th scope="col" className={th}>Example</th>
            <th scope="col" className={th}>Next step</th>
          </tr>
        </thead>
        <tbody>
          {REVIEW_QUEUE.map((r) => (
            <tr key={r.reason} className="border-b border-border-subtle last:border-0">
              <td className={`${td} text-text`}>{r.reason}</td>
              <td className={`${td} text-right font-semibold tabular-nums text-text`}>{r.count}</td>
              <td className={`${td} font-mono text-[11.5px]`}>{r.example}</td>
              <td className={td}>{r.action}</td>
            </tr>
          ))}
        </tbody>
        <tfoot>
          <tr>
            <td className={`${td} font-semibold text-text`}>Held for review</td>
            <td className={`${td} text-right font-semibold tabular-nums text-text`}>{REVIEW_QUEUE.reduce((s, r) => s + r.count, 0)}</td>
            <td colSpan={2} />
          </tr>
        </tfoot>
      </table>
    </TableScroll>
  );
}

type Source = 'lyte' | 'acquired' | 'combined';
const SOURCE_LABEL: Record<Source, string> = { lyte: 'Lyte', acquired: ACQ.name, combined: 'Combined' };
const DRIVER_LABEL = { promo: 'Promo ending', service: 'Service issues', cable: 'Cable win-back', moves: 'Moves' } as const;

/** Cora's churn view re-rendered with a source filter, and the completeness flag on the acquired footprint. */
export function SourceFilteredChurn() {
  const [source, setSource] = useState<Source>('combined');
  const v = CHURN_BY_SOURCE[source];
  const flagged = source !== 'lyte';
  return (
    <CardShell eyebrow="Churn view · by source" title="The same churn view, now with the acquired company">
      <div role="radiogroup" aria-label="Source" className="mb-3 inline-flex flex-wrap rounded-lg border border-border p-0.5">
        {(Object.keys(SOURCE_LABEL) as Source[]).map((s) => (
          <button
            key={s}
            type="button"
            role="radio"
            aria-checked={source === s}
            onClick={() => setSource(s)}
            className={`rounded-md px-2.5 py-0.5 text-[12px] font-semibold ${source === s ? 'bg-brand text-brand-fg' : 'text-text-muted hover:bg-surface-2'}`}
          >
            {SOURCE_LABEL[s]}
          </button>
        ))}
      </div>
      <div className="grid gap-4 sm:grid-cols-[13rem_minmax(0,1fr)]">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.06em] text-text-subtle">Monthly churn</p>
          <p className="text-[28px] font-bold leading-none tabular-nums text-text">{v.churnPct}%</p>
          <p className="mt-1 text-[12px] text-text-muted">{num(v.subs)} active subscribers</p>
          {flagged && (
            <p className="mt-2 inline-flex items-center gap-1 rounded-full border border-warning/35 bg-warning-subtle px-2 py-0.5 text-[11px] font-semibold text-warning-700">
              <CircleAlert className="h-3 w-3" aria-hidden="true" />
              {ACQ.review} addresses unresolved
            </p>
          )}
        </div>
        <div>
          <GroupLabel>Churn drivers</GroupLabel>
          <ul className="space-y-1.5">
            {(Object.keys(DRIVER_LABEL) as Array<keyof typeof DRIVER_LABEL>).map((d) => (
              <li key={d} className="flex items-center gap-2 text-[12.5px]">
                <span className="w-28 flex-shrink-0 text-text-muted">{DRIVER_LABEL[d]}</span>
                <Meter pct={v.drivers[d]} />
                <span className="w-9 text-right font-semibold tabular-nums text-text">{v.drivers[d]}%</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
      <p className="mt-3 text-[11.5px] text-text-subtle">Share of each source&apos;s disconnects, by driver.</p>
    </CardShell>
  );
}

export function ArchitectureLayers({ compact = false }: { compact?: boolean }) {
  return (
    <div className="space-y-2">
      {ARCHITECTURE.map((l, i) => (
        <section key={l.id} id={`layer-${l.id}`} className="scroll-mt-20 rounded-xl border border-border bg-surface p-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="flex items-center gap-2 text-[13.5px] font-semibold text-text">
              <span className="flex h-5 w-5 items-center justify-center rounded-md bg-brand text-[11px] font-bold text-brand-fg">{ARCHITECTURE.length - i}</span>
              {l.layer}
            </p>
            {!compact && (
              <span className="flex flex-wrap gap-1">
                {l.capabilities.map((c) => (
                  <Pill key={c} tone="info">{c}</Pill>
                ))}
              </span>
            )}
          </div>
          <dl className={`mt-1.5 grid gap-x-4 gap-y-1 text-[12px] ${compact ? 'sm:grid-cols-2' : 'md:grid-cols-3'}`}>
            <div>
              <dt className="text-[10.5px] font-semibold uppercase tracking-[0.06em] text-text-subtle">Lyte today</dt>
              <dd className="text-text-muted">{l.today}</dd>
            </div>
            <div>
              <dt className="text-[10.5px] font-semibold uppercase tracking-[0.06em] text-text-subtle">Corporate Intelligence adds</dt>
              <dd className="text-text">{l.addition}</dd>
            </div>
            {!compact && (
              <div>
                <dt className="text-[10.5px] font-semibold uppercase tracking-[0.06em] text-text-subtle">Where the demo shows it</dt>
                <dd className="text-text-muted">{l.demo}</dd>
              </div>
            )}
          </dl>
        </section>
      ))}
    </div>
  );
}

export function Portability() {
  return (
    <ul className="grid gap-2 sm:grid-cols-2">
      {PORTABILITY.map((p) => (
        <li key={p.artifact} className="rounded-xl border border-success/30 bg-success-subtle/40 p-3">
          <p className="flex items-center gap-1.5 text-[13px] font-semibold text-text">
            <CheckCircle2 className="h-3.5 w-3.5 text-success-700" aria-hidden="true" />
            {p.artifact}
          </p>
          <p className="mt-0.5 text-[12px] text-text-muted">{p.lives}</p>
        </li>
      ))}
    </ul>
  );
}

/** Step 10's "Open the architecture view": the six layers in brief, and the way to the full page. */
export function ArchitectureSummary({ points }: { points?: string[] }) {
  return (
    <CardShell eyebrow="Architecture · Lyte's Azure platform" title="Six layers, on the platform Lyte already runs" points={points} illustrative={false}>
      <ArchitectureLayers compact />
      <div className="mt-3">
        <GroupLabel>What Lyte keeps</GroupLabel>
        <Portability />
      </div>
      <Link to="/platform" className="mt-3 inline-flex items-center gap-1.5 rounded-lg bg-brand px-3 py-1.5 text-[12.5px] font-semibold text-brand-fg hover:opacity-90">
        <Layers className="h-3.5 w-3.5" aria-hidden="true" />
        Open the architecture page
        <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
      </Link>
    </CardShell>
  );
}

export function ContractLineage() {
  return (
    <LineageTrail
      title="Lineage, acquired subscribers"
      sources={[
        { name: `${ACQ.name} extracts`, refreshed: `${ACQ.daysToLand} days ago` },
        { name: 'Data Factory', refreshed: '3 days ago' },
        { name: 'Address Database match', refreshed: '2 days ago' },
        { name: 'Semantic model', refreshed: 'Yesterday' },
      ]}
      contractVersion={`${CONTRACT.name} ${CONTRACT.version}`}
      openItems={[`${ACQ.review} addresses in the review queue`]}
    />
  );
}
