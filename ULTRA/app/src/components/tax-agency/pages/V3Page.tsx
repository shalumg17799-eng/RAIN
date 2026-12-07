import type { ComponentType, ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { MessageSquare } from 'lucide-react';
import PageShell from './TaxAgencyPageShell';
import { FayeKpiStrip, RheaKpiStrip } from '@/components/tax-agency/warehouse/WarehouseChrome';
import type { KpiStripProps } from '@/components/tax-agency/warehouse/WarehouseChrome';
import { useWarehouseState } from '@/components/tax-agency/warehouse/warehouseState';
import { F_CHIPS, R_CHIPS, V3_PERSONAS } from '@/data/md-comptroller/_shared/warehouse';
import ExecPageBody from '@/components/tax-agency/revenue-operations/ExecPageBody';
import FraudPageBody from '@/components/tax-agency/refund-fraud/FraudPageBody';
import WarehousePageBody from '@/components/tax-agency/refund-fraud/WarehousePageBody';
import CasesPageBody from '@/components/tax-agency/refund-fraud/CasesPageBody';
import ArchitectureBody from '@/components/tax-agency/architecture/ArchitectureBody';

/**
 * The v3 routes (spec §12.2): /exec, /fraud, /warehouse, /cases and
 * /data-foundation (the spec's /architecture, which another tenant owns).
 * Each renders the same component the conversation does, from the same store,
 * so a page and its turn can never disagree. Before its beat is reached the
 * page says which chip fills it, rather than showing work that has not
 * happened yet — the v2 stage pages' rule.
 */

const ALL = Object.values(V3_PERSONAS);

/** The warehouse store, as the pages read it. */
type WarehouseState = ReturnType<typeof useWarehouseState>;

/** The v3 routes. */
export type V3PageId = 'exec' | 'fraud' | 'warehouse' | 'cases' | 'data-foundation';

interface V3PageDef {
  title: string;
  subtitle: string;
  /** The persona ids the page serves. */
  allow: string[];
  strip: ComponentType<KpiStripProps> | null;
  /** Who asks the chip that fills the page. */
  who: string | null;
  ready: (s: WarehouseState) => boolean;
  chip: string | null;
  render: (s: WarehouseState) => ReactNode;
}

const PAGES: Record<V3PageId, V3PageDef> = {
  exec: {
    title: 'Executive View',
    subtitle: 'Six divisions, one trusted view. Every number shows where it came from.',
    allow: [V3_PERSONAS.revops],
    strip: RheaKpiStrip,
    who: 'Rhea',
    ready: (s) => s.revops.collections || s.revops.reconciled || s.revops.spend || s.revops.readiness || s.revops.forecast,
    chip: R_CHIPS.collections,
    render: () => <ExecPageBody />,
  },
  fraud: {
    title: 'Fraud Workspace',
    subtitle: 'The queue, the rings in it, and which flags are likely legitimate.',
    allow: [V3_PERSONAS.fraud],
    strip: FayeKpiStrip,
    who: 'Faye',
    ready: (s) => s.fraud.ring || s.fraud.triaged,
    chip: F_CHIPS.ring,
    render: () => <FraudPageBody />,
  },
  warehouse: {
    title: 'Data Health and Lineage',
    subtitle: 'Every feed checked for freshness and completeness, and every score traced to its sources.',
    allow: [V3_PERSONAS.fraud, V3_PERSONAS.revops],
    strip: FayeKpiStrip,
    who: 'Faye',
    ready: (s) => s.fraud.loadDiagnosed,
    chip: F_CHIPS.whyLoad,
    render: () => <WarehousePageBody />,
  },
  cases: {
    title: 'Cases',
    subtitle: 'The referral package and the fast-review assignments. A person decides at every gate.',
    allow: [V3_PERSONAS.fraud],
    strip: FayeKpiStrip,
    who: 'Faye',
    ready: (s) => s.fraud.referred,
    chip: F_CHIPS.referral,
    render: () => <CasesPageBody />,
  },
  'data-foundation': {
    title: 'Architecture',
    subtitle: 'One governed warehouse between the sources and the people who decide from them.',
    allow: ALL,
    strip: null,
    ready: () => true,
    who: null,
    chip: null,
    render: () => <ArchitectureBody />,
  },
};

export interface V3PageProps {
  page: V3PageId;
}

export default function V3Page({ page }: V3PageProps) {
  const s = useWarehouseState();
  const p = PAGES[page];
  const Strip = p.strip;
  return (
    <PageShell title={p.title} subtitle={p.subtitle} allow={p.allow}>
      {Strip && (
        <div className="mb-1">
          <Strip />
        </div>
      )}
      {p.ready(s) ? (
        p.render(s)
      ) : (
        <div className="rounded-2xl border border-dashed border-border bg-surface p-8 text-center">
          <p className="text-[15px] font-semibold text-text">Not there yet</p>
          <p className="mx-auto mt-1 max-w-md text-[13px] text-text-muted">
            {p.chip ? `This page fills in when ${p.who} asks “${p.chip}” in the conversation.` : 'This page is being built.'}
          </p>
          <Link to="/ask" className="mt-4 inline-flex items-center gap-1.5 rounded-lg bg-brand px-4 py-2 text-[12.5px] font-semibold text-white hover:bg-brand-hover focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand">
            <MessageSquare className="h-3.5 w-3.5" aria-hidden="true" />
            Back to the conversation
          </Link>
        </div>
      )}
      <p className="mt-6 text-center text-[11.5px] text-text-subtle">Illustrative prototype. All data is synthetic. Public facts are cited.</p>
    </PageShell>
  );
}
