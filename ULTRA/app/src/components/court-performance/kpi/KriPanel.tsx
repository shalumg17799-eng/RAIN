import { JOB_FAMILIES, JOB_FAMILY_PERIOD, TALENT_SEGMENTS } from '@/data/sclac/kpi/breakdowns';
import { krisFor } from '@/data/sclac/kpi/measures';
import { KriCard } from './MeasureCard';
import { DataTable } from './kpiParts';
import { usePersonaKey } from './helpers';
import SnapshotHeader from './viz/SnapshotHeader';

/**
 * KRI panel (screen 3). The KRIs apart from the KPIs, each with its band,
 * trend and tolerance line. Mina leads this side; Nancy's six are the same
 * panel Mina sees. Security KRIs are Court-wide counts only, with no
 * incident detail.
 */

/** Vacancy by job family and time vacant by segment: where the workforce KRIs point. */
export function VacancyContext() {
  return (
    <div className="grid gap-3 @3xl:grid-cols-2 [&>*]:min-w-0">
      <div>
        <h4 className="mb-1.5 text-[12.5px] font-semibold text-text">Vacancy rate by job family, {JOB_FAMILY_PERIOD}</h4>
        <DataTable
          caption={`Vacancy rate by job family, ${JOB_FAMILY_PERIOD}`}
          columns={['Job family', 'Vacancy rate', 'Vacant of authorized']}
          rows={JOB_FAMILIES.map((j) => [j.name, `${Math.round((j.vacant / j.authorized) * 100)}%`, `${j.vacant.toLocaleString('en-US')} of ${j.authorized.toLocaleString('en-US')}`])}
          dense
        />
      </div>
      <div>
        <h4 className="mb-1.5 text-[12.5px] font-semibold text-text">Average days a role is vacant, by critical talent segment</h4>
        <DataTable caption="Average days vacant by talent segment" columns={['Talent segment', 'Days vacant']} rows={TALENT_SEGMENTS.map((s) => [s.label, `${s.value} days`])} dense />
      </div>
    </div>
  );
}

export interface KriPanelViewProps {
  compact?: boolean;
  /** Measure ids to show, in place of every KRI. */
  only?: string[];
}

export default function KriPanelView({ compact = false, only }: KriPanelViewProps) {
  const p = usePersonaKey();
  const all = krisFor(p);
  const kris = only?.length ? all.filter((m) => only.includes(m.id)) : all;
  return (
    <div className="space-y-4">
      {!compact && (
        <>
          <SnapshotHeader
            measures={all}
            kind="KRI"
            exceptions={3}
            heroEyebrow="Outside tolerance first"
            summaryTitle={`${all.length} KRIs, Court-wide`}
            summaryFootnote={p === 'jeff' ? 'Mina, in Enterprise Risk Management, leads this side. Security KRIs show bands and Court-wide counts only.' : 'The same panel Mina sees. Every value is Court-wide and aggregate.'}
          />
          <h3 className="border-t border-border pt-3 text-[12px] font-bold uppercase tracking-wider text-text-muted">All {all.length} KRIs</h3>
        </>
      )}
      <div className={`grid gap-3 ${compact ? '@lg:grid-cols-2' : '@lg:grid-cols-2 @4xl:grid-cols-3'}`}>
        {kris.map((m) => (
          <KriCard key={m.id} m={m} />
        ))}
      </div>
      {p === 'nancy' && !only && <VacancyContext />}
    </div>
  );
}
