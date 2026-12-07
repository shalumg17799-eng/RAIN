import type { ComponentProps } from 'react';
import RiskSignalsTable from '@/components/tables/RiskSignalsTable';
import { AMLClustersCard, CreditRiskCard, RegulatoryReadinessCard } from '@/components/cards/RiskSignalCard';
import ComplaintTrajectory from '@/components/charts/ComplaintTrajectory';
import SignalsColumnsPage from '@/components/layout/SignalsColumnsPage';

/** The fixtures the risk overview draws: the signal table and the forward-looking extras. */
export interface RiskOverviewPageProps {
  /** What the signal table and the AML card each read. */
  riskSignals: ComponentProps<typeof RiskSignalsTable>['riskSignals'] & ComponentProps<typeof AMLClustersCard>['riskSignals'];
  /** What the right-hand cards read, plus the starter questions. */
  riskExtras: { riskScreenChips: string[] }
    & ComponentProps<typeof CreditRiskCard>['riskExtras']
    & ComponentProps<typeof RegulatoryReadinessCard>['riskExtras']
    & ComponentProps<typeof ComplaintTrajectory>['riskExtras'];
}

/**
 * The two-column risk overview: active risk signals and AML clusters on the
 * left; credit risk, regulatory readiness and complaint trajectory on the
 * right. Props only; a persona binds its own data in its manifest's
 * `pages.risk`.
 */
export default function RiskOverviewPage({ riskSignals, riskExtras }: RiskOverviewPageProps) {
  return (
    <SignalsColumnsPage
      leftLabel="Active Risk Signals"
      rightLabel="Forward-Looking Summary"
      left={(
        <>
          <RiskSignalsTable riskSignals={riskSignals} />
          <AMLClustersCard riskSignals={riskSignals} />
        </>
      )}
      right={(
        <>
          <CreditRiskCard riskExtras={riskExtras} />
          <RegulatoryReadinessCard riskExtras={riskExtras} />
          <ComplaintTrajectory riskExtras={riskExtras} />
        </>
      )}
      chips={riskExtras.riskScreenChips}
      placeholder="Ask about risk signals..."
      personaId={undefined /* optional in the JS component: the drawer uses the active persona */}
    />
  );
}
