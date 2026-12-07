import { BASELINE_PERIOD } from '@/data/sclac/_shared/constants';
import { KPIS, courtWide, fmt, isSeeded, kpisForKri } from '@/data/sclac/_shared/selectors';
import { DataStatusPill, SCard, SrTable } from '@/components/court-performance/shared/courtUi';

/**
 * Scene 7: which KPIs are early warnings for a risk Mina already manages. The
 * risk sits at the centre; its paired KPIs around it, solid when the KPI has
 * values today and dashed when it is in the model but not yet in the data.
 */

const KRI = 'Case delay risk';
const W = 640;
const H = 280;
const CX = W / 2;
const CY = H / 2;
const POS = [
  [125, 62],
  [515, 62],
  [125, 218],
  [515, 218],
];

function nodeText(kpiId: string) {
  if (!isSeeded(kpiId)) return 'Not yet in the data';
  return `${fmt(kpiId, courtWide(kpiId))} · from ${fmt(kpiId, courtWide(kpiId, BASELINE_PERIOD))}`;
}

export interface KpiKriGraphProps {
  kri?: string;
}

export function KpiKriGraph({ kri = KRI }: KpiKriGraphProps) {
  const paired = kpisForKri(kri);
  return (
    <figure aria-label={`${kri} paired with ${paired.length} KPIs: ${paired.map((k) => `${k.name} (${nodeText(k.kpiId)})`).join('; ')}`}>
      <svg viewBox={`0 0 ${W} ${H}`} className="mx-auto h-auto w-full max-w-2xl" aria-hidden="true">
        {paired.map((k, i) => {
          const [x, y] = POS[i % POS.length];
          const seeded = isSeeded(k.kpiId);
          return (
            <line key={`l-${k.kpiId}`} x1={CX} y1={CY} x2={x} y2={y} stroke={seeded ? 'var(--color-brand)' : 'var(--color-text-subtle)'} strokeWidth={seeded ? 2.2 : 1.4} strokeDasharray={seeded ? undefined : '6 5'} />
          );
        })}
        <rect x={CX - 90} y={CY - 26} width="180" height="52" rx="12" fill="var(--color-brand)" />
        <text x={CX} y={CY - 3} textAnchor="middle" fontSize="14" fontWeight="700" fill="var(--color-text-inverse)">
          {kri}
        </text>
        <text x={CX} y={CY + 15} textAnchor="middle" fontSize="10.5" fill="var(--color-text-inverse)" opacity="0.9">
          Enterprise risk register
        </text>
        {paired.map((k, i) => {
          const [x, y] = POS[i % POS.length];
          const seeded = isSeeded(k.kpiId);
          return (
            <g key={k.kpiId}>
              <rect x={x - 108} y={y - 26} width="216" height="52" rx="10" fill="var(--color-surface)" stroke={seeded ? 'var(--color-brand)' : 'var(--color-text-subtle)'} strokeWidth={seeded ? 1.8 : 1.2} strokeDasharray={seeded ? undefined : '6 5'} />
              <text x={x} y={y - 5} textAnchor="middle" fontSize="12.5" fontWeight="600" fill="var(--color-text)">
                {k.name}
              </text>
              <text x={x} y={y + 14} textAnchor="middle" fontSize="11" fill={seeded ? 'var(--color-brand)' : 'var(--color-text-subtle)'}>
                {nodeText(k.kpiId)}
              </text>
            </g>
          );
        })}
      </svg>
      <SrTable caption={`KPIs paired with ${kri}`} columns={['KPI', 'Latest', "In today's data"]} rows={paired.map((k) => [`${k.kpiId} ${k.name}`, nodeText(k.kpiId), isSeeded(k.kpiId) ? 'Yes' : 'No'])} />
    </figure>
  );
}

export function RiskLinkCard() {
  const paired = kpisForKri(KRI);
  return (
    <SCard
      dataType="illustrative"
      title="Early warnings for case delay risk"
      subtitle="Solid: in today's data. Dashed: in the model, not yet collected."
      evidence={{ title: 'Case delay risk pairings', kpiIds: paired.map((k) => k.kpiId).filter(isSeeded), sourceIds: ['S18', 'S05', 'S08', 'S10'] }}
    >
      <KpiKriGraph />
    </SCard>
  );
}

/** "Show all KPI to KRI pairings": every risk indicator in the dictionary and its KPIs. */
export function AllPairingsCard() {
  const kris = [...new Set(KPIS.map((k) => k.kri).filter((k): k is string => Boolean(k)))].sort();
  return (
    <SCard dataType="illustrative" title={`${kris.length} risk indicators paired with KPIs`} evidence={{ title: 'KPI to KRI pairings', sourceIds: ['S18'] }}>
      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs">
          <caption className="sr-only">Every key risk indicator and its paired KPIs</caption>
          <thead>
            <tr className="border-b border-border-subtle">
              <th scope="col" className="py-2 pr-3 font-semibold text-text-muted">Risk indicator</th>
              <th scope="col" className="py-2 font-semibold text-text-muted">Paired KPIs</th>
            </tr>
          </thead>
          <tbody>
            {kris.map((kri) => (
              <tr key={kri} className="border-b border-border-subtle align-top last:border-0">
                <td className="py-2 pr-3 font-medium text-text">{kri}</td>
                <td className="py-2">
                  <ul className="flex flex-wrap gap-1.5">
                    {kpisForKri(kri).map((k) => (
                      <li key={k.kpiId} className="inline-flex items-center gap-1.5 rounded-md bg-surface-2 px-2 py-0.5 text-[11px] text-text">
                        {k.name}
                        <DataStatusPill status={k.dataStatus} />
                      </li>
                    ))}
                  </ul>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </SCard>
  );
}
