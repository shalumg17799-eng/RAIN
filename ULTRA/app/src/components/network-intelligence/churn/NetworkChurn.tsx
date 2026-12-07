import { KGV07, REFRESH, num } from '@/data/lyte-fiber/_shared/constants';
import { KGV07_DISCONNECTS, KGV07_OUTAGES } from '@/data/lyte-fiber/_shared/datasets';
import CoverageMap from '@/components/network-intelligence/map/CoverageMap';
import { AddressRead, GroupLabel, CardShell, Pill, SourceRow } from '@/components/network-intelligence/shared/kit';

/**
 * Step 3, "Network-linked churn": Kingsville's cabinet serving areas shaded by
 * 60-day disconnect rate with KGV-07 in red, KGV-07's outage timeline with the
 * disconnect dates over it, and the "why flagged" panel (3.1× baseline).
 */
export interface NetworkChurnProps {
  points?: string[];
}

const DAYS = 60;

/** Outages (bars, last 30 days) and disconnects (dots, last 60), on one axis of days ago. */
export function OutageTimeline() {
  // Drawn for a half-width column, so the text stays readable at that size.
  const W = 520;
  const H = 118;
  const x = (daysAgo: number) => 34 + ((DAYS - daysAgo) / DAYS) * (W - 68);
  const reliability = KGV07_DISCONNECTS.filter((d) => d.reliability).length;
  return (
    <figure>
      <svg viewBox={`0 0 ${W} ${H}`} className="h-auto w-full" role="img" aria-label={`${KGV07.cabinet}: ${KGV07.outages30d} outages in the last 30 days totalling ${KGV07.outageHours} hours, and ${KGV07.disconnects60d} disconnects in 60 days, ${reliability} citing reliability, clustered after the outages.`}>
        <line x1="34" x2={W - 34} y1="84" y2="84" stroke="var(--color-border)" />
        {KGV07_OUTAGES.map((o) => (
          <g key={o.daysAgo}>
            <rect x={x(o.daysAgo) - 3} y={20} width={Math.max(6, o.durationHours * 2)} height={64} rx="2" fill="var(--color-critical)" fillOpacity="0.2" stroke="var(--color-critical)" />
            <text x={x(o.daysAgo)} y={13} fontSize="11" fontWeight="700" fill="var(--color-critical-700)" textAnchor="middle">
              {o.durationHours}h
            </text>
          </g>
        ))}
        {KGV07_DISCONNECTS.map((d, i) => (
          <circle key={`${d.daysAgo}-${i}`} cx={x(d.daysAgo)} cy={72 - (i % 3) * 10} r="4.5" fill={d.reliability ? 'var(--color-critical)' : 'var(--color-text-subtle)'} stroke="var(--color-surface)" strokeWidth="1" />
        ))}
        {[60, 30, 0].map((t) => (
          <text key={t} x={x(t)} y={104} fontSize="11" fill="var(--color-chart-axis)" textAnchor="middle">
            {t === 0 ? 'Today' : `${t} days ago`}
          </text>
        ))}
      </svg>
      <figcaption className="mt-1 flex flex-wrap gap-x-3 gap-y-0.5 text-[11px] text-text-muted">
        <span className="inline-flex items-center gap-1"><span aria-hidden="true" className="h-2.5 w-2.5 rounded-sm border border-critical bg-critical/20" />Outage (hours)</span>
        <span className="inline-flex items-center gap-1"><span aria-hidden="true" className="h-2.5 w-2.5 rounded-full bg-critical" />Left, citing reliability ({reliability})</span>
        <span className="inline-flex items-center gap-1"><span aria-hidden="true" className="h-2.5 w-2.5 rounded-full bg-text-subtle" />Left, other reason ({KGV07_DISCONNECTS.length - reliability})</span>
      </figcaption>
    </figure>
  );
}

export default function NetworkChurn({ points }: NetworkChurnProps) {
  return (
    <CardShell eyebrow="Anomaly · network-linked churn" title={`Kingsville cabinet ${KGV07.cabinet}`} points={points} aside={<Pill tone="critical">{KGV07.multiple}× baseline</Pill>}>
      <div className="grid items-start gap-4 lg:grid-cols-2">
        <CoverageMap layer="cabinets" size="md" />
        <section>
          <GroupLabel>{KGV07.cabinet} outages and disconnects, last 60 days</GroupLabel>
          <OutageTimeline />
        </section>
      </div>
      <div className="mt-3">
        <GroupLabel>Why flagged</GroupLabel>
        <AddressRead
          metric={`${KGV07.ratePct}% 60-day disconnect rate`}
          baseline={`${KGV07.baselinePct}% Kingsville`}
          deviation={`${KGV07.multiple}× baseline`}
          subscribers={num(KGV07.subscribers)}
          source={`SolarWinds, Vetro · ${REFRESH.solarwinds}`}
          tone="critical"
        />
      </div>
      <SourceRow
        sources={[
          { name: 'SolarWinds', asOf: REFRESH.solarwinds },
          { name: 'Vetro', asOf: REFRESH.vetro },
          { name: 'Address Database', asOf: REFRESH.addressDb },
          { name: 'Salesforce', asOf: REFRESH.salesforce },
        ]}
      />
    </CardShell>
  );
}
