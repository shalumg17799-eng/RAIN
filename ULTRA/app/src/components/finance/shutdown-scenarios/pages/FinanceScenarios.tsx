import FinancePageShell from './FinancePageShell';
import ScenarioImpactTable from '@/components/finance/shutdown-scenarios/ScenarioImpactTable';
import CapitalLiquidityGauges from '@/components/finance/shutdown-scenarios/CapitalLiquidityGauges';
import PlaybookActionTable from '@/components/finance/shutdown-scenarios/PlaybookActionTable';

/**
 * Spec §12 route /scenarios — "Scenarios and Modeling": ScenarioImpactTable,
 * CapitalLiquidityGauges, PlaybookActionTable. The same components the
 * conversation renders at Steps 4, 5 and 6.
 */
export default function FinanceScenarios() {
  return (
    <FinancePageShell
      title="Scenarios and Modeling"
      subtitle="The 30-day government shutdown, modeled as an employment shock on our own members: the impact, the capital and liquidity cushion, and the board playbook."
    >
      <ScenarioImpactTable />
      <CapitalLiquidityGauges />
      <PlaybookActionTable />
    </FinancePageShell>
  );
}
