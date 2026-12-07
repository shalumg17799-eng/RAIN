/**
 * Dashboard — the traditional metrics view.
 *
 * Spec §15 calls this the visual centrepiece, but its real job in the demo is
 * to be the counter-argument: the conversation collapses a cycle into six
 * decisions, and an operator who wants to check that collapse comes here to see
 * the raw counts, the distribution and the individual rows with their source
 * systems named.
 *
 * The pipeline rail sits at the top for the same reason — it shows what
 * produced the numbers below it before any of them are read.
 */
import { usePageAccess } from '@core/runtime/usePageAccess';
import useAsyncData from '@/hooks/useAsyncData';
import { getDashboard, getAnomalyExplorer, getCycle, getSla } from '@/data/att/billing-operator';
import WorkbenchPageHeader from '@/components/billing-operations/WorkbenchPageHeader';
import type { WorkbenchCycle } from '@/components/billing-operations/WorkbenchPageHeader';
import type { SlaState } from '@/components/billing-operations/SlaCountdown';
import PipelineRail from '@/components/billing-operations/PipelineRail';
import SlaCountdown from '@/components/billing-operations/SlaCountdown';
import DashboardKpiTiles from '@/components/billing-operations/DashboardKpiTiles';
import { AnomalyTrendChart, ConfidenceDistributionPanel, ChargeTypeDonut } from '@/components/billing-operations/DashboardCharts';
import RiskHeatmap from '@/components/billing-operations/RiskHeatmap';
import MicroAgentTable from '@/components/billing-operations/MicroAgentTable';
import AnomalyExplorer from '@/components/billing-operations/AnomalyExplorer';

type Dashboard = Awaited<ReturnType<typeof getDashboard>>;
type ExplorerRows = Awaited<ReturnType<typeof getAnomalyExplorer>>;

export default function BillingDashboard() {
  const access = usePageAccess('dashboard');
  const dashboard = useAsyncData(getDashboard) as Dashboard | null;
  const explorer = useAsyncData(getAnomalyExplorer) as ExplorerRows | null;
  const cycle = useAsyncData(getCycle) as WorkbenchCycle | null;
  const sla = useAsyncData(getSla) as SlaState | null;

  if (!access.ready) return null;
  if (!access.allowed) {
    return (
      <div className="flex-1 py-8 px-6 lg:px-8 overflow-y-auto">
        <p className="text-sm text-text-muted">This view is not available for the active persona.</p>
      </div>
    );
  }

  if (!dashboard) return <div className="flex-1 bg-bg" />;

  return (
    <div className="flex-1 py-6 px-4 sm:px-6 lg:px-8 overflow-y-auto scrollbar-sleek">
      <WorkbenchPageHeader
        title="Dashboard"
        subtitle="Cycle-wide counts, the detection pipeline that produced them, and the individual rows behind the six patterns. This is where the conversation's grouping can be checked against the raw data."
        cycle={cycle}
        asOf="8 minutes ago"
      >
        <SlaCountdown sla={sla} />
      </WorkbenchPageHeader>

      <div className="space-y-4">
        <PipelineRail />

        <DashboardKpiTiles kpis={dashboard.kpis} />

        <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
          <AnomalyTrendChart data={dashboard.anomalyTrend} />
          <ConfidenceDistributionPanel data={dashboard.confidenceDistribution} />
        </div>

        <div className="grid grid-cols-1 xl:grid-cols-3 gap-4">
          <ChargeTypeDonut data={dashboard.byChargeType} />
          <div className="xl:col-span-2 min-w-0">
            <RiskHeatmap rows={dashboard.riskHeatmap} />
          </div>
        </div>

        <MicroAgentTable agents={dashboard.microAgents} />

        <AnomalyExplorer rows={explorer || []} />
      </div>
    </div>
  );
}
