import { AlertTriangle, ShieldCheck } from 'lucide-react';
import CurrentStateDiagram from '@/components/process/CurrentStateDiagram';
import { usePersona } from '@/context/PersonaContext';
import { PRODUCT_NAME } from '@/data/sclac/_shared/constants';
import { currentStateGetter, personaKey } from '@/data/sclac/_shared/process';
import { SOURCES, gapSources } from '@/data/sclac/_shared/selectors';
import { DataLegend } from '@/components/court-performance/shared/labels';
import { HonestLimitsCard } from '@/components/court-performance/cards/SourceRegistry';
import { EvidenceDrawer } from '@/components/court-performance/shared/courtUi';

/**
 * SCLAC's panels on the platform's Data Sources screen, above the standard
 * source grid: the real public backdrop and the data posture (the same two
 * panels the other SLED tenants show),
 * the honest-limits registry (spec §1.12 /data-sources), and the active
 * persona's current-state process with its interventions (§1.8, §2.8, §3.8).
 */

const BACKDROP = [
  ['Scale', 'The largest single unified trial court in the United States'],
  ['Footprint', '36 courthouses across 12 judicial districts'],
  ['Workforce', 'About 5,000 full-time employees and more than 580 judicial officers'],
  ['Strategic Plan', '2025 to 2028, the first multi-year plan since 2012, five focus areas'],
  ['Public trust (national)', '62% of voters have confidence in state courts; 51% expect AI to hurt them'],
];

const DISCLOSURES = [
  'The Court\'s seal is shown as published on lacourt.ca.gov; no Court template is used, and nothing here is an official Court product. Mina, Jeff Rinard and Nancy Griffin are real stakeholders; Dana is a fictional court user.',
  'Every KPI value, feedback comment, count and courthouse figure is illustrative, generated from the seed tabs of the KPI data model workbook, and each carries its label: Court data, Mixed or Illustrative. Courthouse names and the divisions each one hears (the Court\'s public directory), the five Strategic Plan focus areas and the public facts above are real.',
  'Nothing connects to Court systems. Outlook, Teams, PowerPoint and ServiceNow actions are drafts that land nowhere; people and cases appear only as hashed keys, and groups under 30 responses are suppressed.',
];

export default function DataPanels() {
  const persona = usePersona();
  const key = personaKey(persona?.id);
  return (
    <>
      <div className="mb-4">
        <DataLegend />
      </div>
      <div className="mb-6 rounded-2xl border border-border-subtle bg-surface p-5">
        <p className="mb-3 flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.12em] text-brand">
          <ShieldCheck className="h-3.5 w-3.5" />
          Real public backdrop
        </p>
        <dl className="grid grid-cols-1 gap-x-6 gap-y-2 lg:grid-cols-2">
          {BACKDROP.map(([label, value]) => (
            <div key={label} className="flex flex-col gap-0.5 border-b border-border-subtle pb-2 last:border-0">
              <dt className="text-[10px] font-semibold uppercase tracking-wide text-text-subtle">{label}</dt>
              <dd className="text-[12.5px] leading-relaxed text-text-muted">{value}</dd>
            </div>
          ))}
        </dl>
        <p className="mt-3 text-[11px] text-text-subtle">
          Sources: Daily Journal (Sept 22, 2025) · NCSC 2025 State of the State Courts · the Court's courthouse directory · the Court's Sept 17, 2025 news release
        </p>
      </div>

      <div className="mb-6 rounded-2xl border border-warning-200 bg-warning-50/60 p-5">
        <p className="mb-3 flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.12em] text-warning-800">
          <AlertTriangle className="h-3.5 w-3.5" />
          Data posture — read before demoing
        </p>
        <ul className="space-y-2">
          {DISCLOSURES.map((line) => (
            <li key={line} className="flex items-start gap-2 text-[12.5px] leading-relaxed text-warning-900">
              <span className="mt-1.5 h-1.5 w-1.5 flex-shrink-0 rounded-full bg-warning-600" />
              {line}
            </li>
          ))}
        </ul>
      </div>

      <div className="mb-6 space-y-6">
        <HonestLimitsCard />
        <CurrentStateDiagram getter={currentStateGetter(key)} productName={PRODUCT_NAME} gapLegend="Outside any system" />
      </div>

      <h3 className="mb-3 text-sm font-semibold text-text">
        All {SOURCES.length} sources in the registry <span className="font-normal text-text-subtle">· {gapSources().length} with no source yet, to be confirmed, or waiting on access</span>
      </h3>
      <EvidenceDrawer />
    </>
  );
}
