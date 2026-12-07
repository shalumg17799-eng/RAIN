/**
 * USSFCU CFO (Sylvia Reyes) — her versions of the shared pages, declared in
 * her manifest's `pages`, which binds her data. The journey page is Data Flow & Lineage; the risk
 * page is the governance-signal view.
 */
import AskablePage from '@/components/layout/AskablePage';
import SignalsColumnsPage from '@/components/layout/SignalsColumnsPage';
import DataFlowLineageMap, { type DataFlowLineageMapProps } from '@/components/finance/reconciliation-close/DataFlowLineageMap';
import GovernanceSignalsTable, { type GovernanceSignalsTableProps } from '@/components/finance/reconciliation-close/GovernanceSignalsTable';
import GovernanceKpiCards from '@/components/finance/reconciliation-close/GovernanceKpiCards';
import { usePersona } from '@/context/PersonaContext';

const lineageChips = [
  "Show me the data flow from the core to Tableau",
  "Which board figures have no lineage?",
  "What would full lineage do for the audit?",
];

const governanceChips = [
  "Show me where the numbers break",
  "Show me the CFO and Lending parity gap",
  "Which board figures have no lineage?",
  "Generate the audit evidence package",
  "Draft the data-governance remediation plan",
];

/**
 * How figures move from the Jack Henry core and Thought Machine ledger into the
 * GL, the warehouse and Tableau, with the undocumented transform points and
 * lineage-gap figures highlighted.
 */
export type CfoLineagePageProps = DataFlowLineageMapProps;

export function CfoLineagePage({ lineage }: CfoLineagePageProps) {
  const persona = usePersona();
  return (
    <AskablePage chips={lineageChips} placeholder="Ask about lineage, transformations, or untraced figures…" personaId={persona.id}>
      <div className="flex-1 overflow-y-auto scrollbar-sleek px-6 pt-6 pb-28">
        <h2 className="text-sm font-semibold text-text-muted uppercase tracking-wider mb-1">Data Flow &amp; Lineage</h2>
        <p className="text-[12px] text-text-muted mb-4 max-w-2xl">
          How every reported figure moves from the Jack Henry core and the Thought Machine ledger into the GL,
          Snowflake, and Tableau — with the undocumented transformation points and untraced figures the audit flagged.
        </p>
        <div className="max-w-4xl">
          <DataFlowLineageMap lineage={lineage} />
        </div>
      </div>
    </AskablePage>
  );
}

/** The governance-signal view over `signals`. */
export type CfoGovernanceSignalsPageProps = GovernanceSignalsTableProps;

export function CfoGovernanceSignalsPage({ signals }: CfoGovernanceSignalsPageProps) {
  const persona = usePersona();
  return (
    <SignalsColumnsPage
      leftLabel="Active Governance Signals"
      rightLabel="Governance Posture"
      left={<GovernanceSignalsTable signals={signals} />}
      right={<GovernanceKpiCards />}
      chips={governanceChips}
      placeholder="Ask about reconciliation breaks, parity, or lineage…"
      personaId={persona.id}
    />
  );
}
