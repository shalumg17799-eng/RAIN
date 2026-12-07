import { TargetBar } from '@/components/kpi';
import { Canvas } from '@/components/tax-agency/campaign-stages/stageBits';
import { Pill } from '@/components/tax-agency/shared/taxAgencyUi';
import { GroupLabel, SystemChip } from '@/components/tax-agency/warehouse/warehouseBits';
import { ERP_READINESS } from '@/data/md-comptroller/_shared/warehouse';
import { READINESS_AREAS, TRANSITION, VENDOR_ISSUES } from '@/data/md-comptroller/revops/data';

/**
 * R4b "Ready for the new system" (spec v4): how ready the financial data is to
 * move from FMIS to the new statewide ERP, area by area with its issues and
 * owner, and a transition where FMIS ends, the ERP begins, and the warehouse
 * runs across both. Bespoke because the scorecard needs a target marker per
 * area beside issues and owners, and the transition band has no catalog type.
 *
 * A capability showcase (spec v4 positioning note): no ERP requirement,
 * vendor, migration approach or date. `view` lets the side turns reuse the
 * card: `vendors` breaks down the vendor records, `owners` lists who signs off.
 */
export interface ErpReadinessProps {
  view?: 'summary' | 'vendors' | 'owners';
}

const fmt = (n: number) => n.toLocaleString('en-US');
const tone = (pct: number) => (pct >= 90 ? 'success' : pct >= 75 ? 'neutral' : 'warning');
const KIT_STATUS = { success: 'good', neutral: 'neutral', warning: 'warn' } as const;

function Scorecard({ showOwners = true }: { showOwners?: boolean }) {
  return (
    <section>
      <GroupLabel>Readiness by data area · target {ERP_READINESS.targetPct}% before cutover</GroupLabel>
      <ul className="space-y-3">
        {READINESS_AREAS.map((a) => (
          <li key={a.id}>
            <div className="mb-1 flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
              <span className="text-[13px] font-semibold text-text">{a.label}</span>
              <Pill tone={tone(a.pct)}>{a.pct}%</Pill>
            </div>
            <TargetBar
              value={a.pct}
              target={ERP_READINESS.targetPct}
              percent
              status={KIT_STATUS[tone(a.pct)]}
              valueLabel={`${a.label}: ${a.pct}% ready against a ${ERP_READINESS.targetPct}% target`}
              compact
            />
            <p className="mt-1 text-[12px] text-text-muted">
              <span className="font-semibold tabular-nums text-text">{fmt(a.issues)}</span> {a.issue}
              {showOwners && <span className="text-text-subtle"> · Owner: {a.owner}</span>}
            </p>
          </li>
        ))}
      </ul>
      <p className="mt-2 text-[12px] text-text-subtle">Bar: readiness. Marker: the {ERP_READINESS.targetPct}% target. Overall {ERP_READINESS.overall}%, the five areas weighted equally.</p>
      <div className="mt-2 flex flex-wrap gap-1.5">
        <SystemChip name="Data catalog and quality rules" asOf="6:00 AM" />
        <SystemChip name="R*STARS and ADPICS" asOf="5:30 AM" />
        <SystemChip name="Vendor records" asOf="2:00 AM" />
      </div>
    </section>
  );
}

function Transition() {
  return (
    <section>
      <GroupLabel>The transition: FMIS ends, the new ERP begins</GroupLabel>
      <ol className="grid gap-2 sm:grid-cols-4">
        {TRANSITION.map((t, i) => (
          <li key={t.id} className={`rounded-lg border p-2.5 ${t.id === 'cleanup' ? 'border-brand/40 bg-brand/[0.05]' : 'border-border bg-surface'}`}>
            <p className="text-[11px] font-bold uppercase tracking-[0.08em] text-text-subtle">Step {i + 1}</p>
            <p className="text-[13px] font-semibold text-text">{t.label}</p>
            <p className="mt-0.5 text-[12px] leading-snug text-text-muted">{t.detail}</p>
          </li>
        ))}
      </ol>
      <div className="mt-2 rounded-lg border border-dashed border-brand/50 bg-brand/[0.06] px-3 py-2 text-[12.5px] text-text">
        <span className="font-semibold">Governed warehouse, across every step:</span> reporting stays steady through the cutover, the same way it bridges the legacy tax systems and Tax Connect today.
      </div>
      <div className="mt-2 flex flex-wrap gap-1.5">
        <SystemChip name="Warehouse finance mart" asOf="5:30 AM" />
      </div>
    </section>
  );
}

function VendorBreakdown() {
  const total = VENDOR_ISSUES.reduce((n, v) => n + v.count, 0);
  return (
    <section>
      <GroupLabel>
        {fmt(total)} of {fmt(ERP_READINESS.vendorRecords)} vendor records · about {ERP_READINESS.vendorIssueShare}
      </GroupLabel>
      <ul className="space-y-2">
        {VENDOR_ISSUES.map((v) => (
          <li key={v.id} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-3 gap-y-1 sm:grid-cols-[minmax(0,16rem)_1fr_auto]">
            <span className="text-[12.5px] text-text">{v.label}</span>
            <TargetBar
              className="order-3 col-span-2 sm:order-none sm:col-span-1"
              value={v.count}
              max={total}
              status="warn"
              valueLabel={`${v.label}: ${fmt(v.count)} of ${fmt(total)} records with issues`}
              compact
            />
            <span className="text-right text-[12.5px] font-semibold tabular-nums text-text">{fmt(v.count)}</span>
          </li>
        ))}
      </ul>
      <p className="mt-2 text-[12px] text-text-subtle">Cleaned in the warehouse before cutover, so the new system starts on records the office trusts.</p>
      <div className="mt-2 flex flex-wrap gap-1.5">
        <SystemChip name="Vendor records" asOf="2:00 AM" />
        <SystemChip name="ADPICS payments" asOf="5:30 AM" />
      </div>
    </section>
  );
}

function Owners() {
  return (
    <section>
      <GroupLabel>Who signs off each area&apos;s cleanup</GroupLabel>
      <div className="overflow-x-auto">
        <table className="w-full min-w-[26rem] text-left text-[12.5px]">
          <caption className="sr-only">Data owners for each area that moves to the new ERP</caption>
          <thead>
            <tr className="border-b border-border-subtle text-[11px] uppercase tracking-[0.06em] text-text-subtle">
              <th scope="col" className="py-1.5 pr-3 font-semibold">Data area</th>
              <th scope="col" className="py-1.5 pr-3 font-semibold">Owner</th>
              <th scope="col" className="py-1.5 text-right font-semibold">Ready</th>
            </tr>
          </thead>
          <tbody>
            {READINESS_AREAS.map((a) => (
              <tr key={a.id} className="border-b border-border-subtle last:border-0">
                <td className="py-1.5 pr-3 font-semibold text-text">{a.label}</td>
                <td className="py-1.5 pr-3 text-text-muted">{a.owner}</td>
                <td className="py-1.5 text-right"><Pill tone={tone(a.pct)}>{a.pct}%</Pill></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="mt-2 flex flex-wrap gap-1.5">
        <SystemChip name="Data catalog (owners)" asOf="6:00 AM" />
      </div>
    </section>
  );
}

export default function ErpReadiness({ view = 'summary' }: ErpReadinessProps) {
  return (
    <Canvas
      eyebrow="Ready for the new statewide ERP"
      title={view === 'vendors' ? `Vendor records: about ${ERP_READINESS.vendorIssueShare} need cleanup` : view === 'owners' ? 'An owner for every data area' : `${ERP_READINESS.overall}% ready overall`}
      illustrative
      illustrativeNote="Readiness scores, issue counts, and owners are illustrative."
    >
      <div className="space-y-5">
        {view === 'summary' && (
          <>
            <Scorecard />
            <Transition />
          </>
        )}
        {view === 'vendors' && <VendorBreakdown />}
        {view === 'owners' && <Owners />}
      </div>
    </Canvas>
  );
}
