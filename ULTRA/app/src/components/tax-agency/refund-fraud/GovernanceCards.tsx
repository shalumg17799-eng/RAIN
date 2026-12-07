import { ArrowDown, ArrowRight, BarChart3, Briefcase, CheckCircle2, EyeOff, FileSearch, Lock, Megaphone, ShieldCheck } from 'lucide-react';
import { Canvas } from '@/components/tax-agency/campaign-stages/stageBits';
import { Pill } from '@/components/tax-agency/shared/taxAgencyUi';
import { GroupLabel, Masked, SystemChip } from '@/components/tax-agency/warehouse/warehouseBits';
import { useWarehouseState } from '@/components/tax-agency/warehouse/warehouseState';
import { LINEAGE, QUEUE, RING, SHARED_SUMMARY } from '@/data/md-comptroller/_shared/warehouse';
import {
  ACCESS_ROLES,
  ANALYSTS,
  AUDIT_LOG,
  LINEAGE_LAYERS,
  LINEAGE_SOURCES,
  QUALITY_RULES,
  REASON_CARD,
  REFERRAL_CONTENTS,
  RING_ACCOUNT_SUFFIXES,
  RING_CLUSTER,
  RING_RETURNS,
} from '@/data/md-comptroller/fraud/data';

/**
 * F5 and F6: where a score comes from, who can see it, and what happens next.
 * Federal tax information appears only as an access tag; identifiers are
 * masked; nothing is sent from the demo.
 */

/** An audit entry; the rerun's entry is marked `afterRerun`. */
type AuditEntry = (typeof AUDIT_LOG)[number] & { afterRerun?: boolean };

const fmt = (n: number) => n.toLocaleString('en-US');

interface TagProps {
  /** An access tag: 'FTI', or a masking label. */
  tag: string;
}

function Tag({ tag }: TagProps) {
  if (tag === 'FTI') {
    return (
      <span title="Federal tax information: visible only to staff with that clearance" className="inline-flex items-center gap-0.5 rounded border border-critical/30 bg-critical/[0.06] px-1 text-[11px] font-semibold text-critical">
        <Lock className="h-2.5 w-2.5" aria-hidden="true" />
        FTI
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-0.5 rounded border border-border bg-surface-2 px-1 text-[11px] font-semibold text-text-muted">
      <EyeOff className="h-2.5 w-2.5" aria-hidden="true" />
      {tag}
    </span>
  );
}

/** F5: sources → warehouse layers → the score, with owners, freshness and tags. */
export function LineageView() {
  // The lineage can be opened before the failed load is rerun; it must not show the rerun early.
  const { fraud } = useWarehouseState();
  const audit = AUDIT_LOG.filter((a: AuditEntry) => fraud.loadRerun || !a.afterRerun);
  return (
    <Canvas
      eyebrow="Lineage and governance"
      title={`${LINEAGE.inputs} inputs from ${LINEAGE.sources} sources, for one score`}
      illustrative
      aside={<SystemChip name="Data catalog" asOf="Live" />}
    >
      <div className="grid grid-cols-1 items-stretch gap-2 lg:grid-cols-[1.5fr_auto_1fr_auto_0.8fr]">
        <div className="space-y-1.5">
          <GroupLabel>Sources</GroupLabel>
          {LINEAGE_SOURCES.map((s) => (
            <div key={s.id} className="rounded-lg border border-border-subtle p-2">
              <div className="flex flex-wrap items-center justify-between gap-1">
                <span className="text-[12.5px] font-semibold text-text">{s.label}</span>
                <span className="flex gap-1">{s.tags.map((t) => <Tag key={t} tag={t} />)}</span>
              </div>
              <p className="text-[11.5px] text-text-muted">{s.inputs.join(' · ')}</p>
              <p className="text-[11px] text-text-subtle">Owner: {s.owner} · {s.freshnessAfterRerun ? (fraud.loadRerun ? s.freshnessAfterRerun : s.freshness) : `loaded ${s.freshness}`}</p>
            </div>
          ))}
        </div>
        <Arrow />
        <div className="space-y-1.5">
          <GroupLabel>Warehouse</GroupLabel>
          {LINEAGE_LAYERS.map((l) => (
            <div key={l.id} className="rounded-lg border border-brand/25 bg-brand/[0.04] p-2">
              <div className="flex items-center justify-between gap-1">
                <span className="text-[12.5px] font-semibold text-brand">{l.label}</span>
                <span className="inline-flex items-center gap-0.5 text-[11px] font-semibold text-success">
                  <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
                  {l.quality}
                </span>
              </div>
              <p className="text-[11.5px] text-text-muted">{l.detail}</p>
            </div>
          ))}
        </div>
        <Arrow />
        <div className="flex flex-col">
          <GroupLabel>The score</GroupLabel>
          <div className="flex flex-1 flex-col justify-center rounded-lg border border-border bg-surface-2/60 p-3 text-center">
            <Masked className="self-center">{REASON_CARD.id}</Masked>
            <p className="mt-1 text-[28px] font-bold leading-none text-text">{REASON_CARD.score}</p>
            <p className="mt-1 text-[11.5px] text-text-muted">Triage score · fast lane</p>
            <p className="mt-1 text-[11px] text-text-subtle">{LINEAGE.inputs} inputs · {LINEAGE.documentedPct}% of tables documented</p>
          </div>
        </div>
      </div>

      <div className="mt-3 grid grid-cols-1 gap-3 md:grid-cols-2">
        <div className="rounded-xl border border-border-subtle p-3">
          <GroupLabel>Who can see what</GroupLabel>
          <ul className="space-y-1.5">
            {ACCESS_ROLES.map((r) => (
              <li key={r.role} className="text-[12px]">
                <span className="font-semibold text-text">{r.role}</span>
                {r.fti && <span className="ml-1 align-middle"><Tag tag="FTI" /></span>}
                <span className="block text-text-muted">{r.sees}</span>
              </li>
            ))}
          </ul>
        </div>
        <div className="rounded-xl border border-border-subtle p-3">
          <GroupLabel>Audit log</GroupLabel>
          <ul className="space-y-1.5">
            {audit.map((a) => (
              <li key={a.at + a.what} className="grid grid-cols-[4.5rem_1fr] gap-2 text-[12px]">
                <span className="text-text-subtle">{a.at}</span>
                <span className="text-text-muted">
                  <span className="font-medium text-text">{a.who}:</span> {a.what}
                </span>
              </li>
            ))}
          </ul>
        </div>
      </div>
      <p className="mt-2 flex items-center gap-1.5 text-[11.5px] text-text-subtle">
        <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
        Personal identifiers are masked in this view. Every view and change is logged.
      </p>
    </Canvas>
  );
}

function Arrow() {
  return (
    <div className="flex items-center justify-center text-text-subtle" aria-hidden="true">
      <ArrowDown className="h-4 w-4 lg:hidden" />
      <ArrowRight className="hidden h-4 w-4 lg:block" />
    </div>
  );
}

/** Side question: the data quality rules on every feed. */
export function QualityRules() {
  return (
    <Canvas eyebrow="Data quality rules" illustrative>
      <ul className="grid grid-cols-1 gap-2 sm:grid-cols-2">
        {QUALITY_RULES.map((q) => (
          <li key={q.id} className="rounded-lg border border-border-subtle p-2 text-[12px]">
            <span className="font-semibold text-text">{q.label}</span>
            <span className="block text-text-muted">{q.rule}</span>
          </li>
        ))}
      </ul>
    </Canvas>
  );
}

/** F6: the referral package, the fast-review assignments, and the shared summary. */
export function ReferralPackage() {
  const { fraud } = useWarehouseState();
  const max = Math.max(...ANALYSTS.map((a) => a.count));
  return (
    <Canvas
      eyebrow="Act"
      title="Referral package, assignments, and the season summary"
      intro="Built and waiting in review. Nothing is referred, released, or published until a person signs off."
      illustrative
    >
      <div className="grid grid-cols-1 gap-3 lg:grid-cols-[1.3fr_1fr]">
        <div className="rounded-xl border border-border p-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-text">
              <FileSearch className="h-4 w-4 text-brand" aria-hidden="true" />
              Referral package · Cluster {RING_CLUSTER}
            </span>
            <Pill tone={fraud.referred ? 'info' : 'neutral'}>Draft · in your review queue</Pill>
          </div>
          <p className="mt-1 text-[12px] text-text-muted">
            {RING.returns} returns · ${fmt(RING.refundsRequested)} requested · {RING.bankAccounts} accounts · {RING.devices} devices · {RING.preparers} preparer ID
          </p>
          <ul className="mt-2 space-y-1">
            {REFERRAL_CONTENTS.map((c) => (
              <li key={c} className="flex items-start gap-1.5 text-[12px] text-text-muted">
                <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 flex-shrink-0 text-success" aria-hidden="true" />
                {c}
              </li>
            ))}
          </ul>
          <GroupLabel className="mt-3">Evidence, first 5 of {RING.returns}</GroupLabel>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[22rem] text-left text-[11.5px]">
              <caption className="sr-only">First 5 of the cluster's returns, with filing path, account, device, and refund</caption>
              <thead>
                <tr className="text-text-subtle">
                  <th scope="col" className="py-1 pr-2 font-semibold">Return</th>
                  <th scope="col" className="py-1 pr-2 font-semibold">Path</th>
                  <th scope="col" className="py-1 pr-2 font-semibold">Account</th>
                  <th scope="col" className="py-1 pr-2 font-semibold">Device</th>
                  <th scope="col" className="py-1 text-right font-semibold">Refund</th>
                </tr>
              </thead>
              <tbody>
                {RING_RETURNS.slice(0, 5).map((r) => (
                  <tr key={r.id} className="border-t border-border-subtle text-text-muted">
                    <td className="py-1 pr-2"><Masked>{r.id}</Masked></td>
                    <td className="py-1 pr-2">{r.path === 'legacy' ? 'Legacy-era' : 'Tax Connect'}</td>
                    <td className="py-1 pr-2">••{RING_ACCOUNT_SUFFIXES[r.bank]}</td>
                    <td className="py-1 pr-2">{r.device === null ? '—' : `Device ${'AB'[r.device]}`}</td>
                    <td className="py-1 text-right">${fmt(r.refund)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="space-y-3">
          <div className="rounded-xl border border-border p-3">
            <span className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-text">
              <Briefcase className="h-4 w-4 text-brand" aria-hidden="true" />
              Fast-review lane · {fmt(QUEUE.lanes.fast)} returns
            </span>
            <p className="text-[11.5px] text-text-muted">Target: clear by {QUEUE.clearBy}</p>
            <ul className="mt-2 space-y-1.5">
              {ANALYSTS.map((a) => (
                <li key={a.name} className="grid grid-cols-[5.5rem_1fr_2.5rem] items-center gap-2 text-[12px]">
                  <span className="truncate text-text">{a.name}</span>
                  <span className="h-1.5 overflow-hidden rounded-full bg-border-subtle">
                    <span className="block h-full bg-success/70" style={{ width: `${(a.count / max) * 100}%` }} />
                  </span>
                  <span className="text-right text-text-muted">{a.count}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="rounded-xl border border-border p-3">
            <GroupLabel>Share the season summary</GroupLabel>
            <ul className="space-y-2">
              <li className="flex items-start gap-2 text-[12px]">
                <BarChart3 className="mt-0.5 h-4 w-4 flex-shrink-0 text-brand" aria-hidden="true" />
                <span>
                  <span className="font-semibold text-text">Executive dashboard</span>
                  <span className="block text-text-muted">Season results, the ring held, the load rerun</span>
                </span>
              </li>
              <li className="flex items-start gap-2 text-[12px]">
                <Megaphone className="mt-0.5 h-4 w-4 flex-shrink-0 text-brand" aria-hidden="true" />
                <span>
                  <span className="font-semibold text-text">Communications</span>
                  <span className="block text-text-muted">
                    Aggregate only: {SHARED_SUMMARY.fraudStopped} stopped this {SHARED_SUMMARY.season}. No case details.
                  </span>
                </span>
              </li>
            </ul>
            <Pill tone="success" className="mt-2">
              <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
              Privacy check passed
            </Pill>
          </div>
        </div>
      </div>
    </Canvas>
  );
}
