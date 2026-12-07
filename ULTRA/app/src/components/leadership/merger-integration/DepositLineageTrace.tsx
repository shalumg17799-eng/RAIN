import LineageFlowCard, { type LineageFigure } from '@/components/presentation/LineageFlowCard';
import { ACCENT_SOFT } from '@/components/leadership/briefing-shared/tokens';

/**
 * "Trace the enterprise deposit figure to source": the enterprise share
 * balance is the figure that IS safe to cite; the modal is where the
 * consolidated figure's broken chain can be inspected alongside it.
 */
export default function DepositLineageTrace({ lineage }: { lineage: { figures: LineageFigure[] } }) {
  return (
    <LineageFlowCard
      figures={lineage.figures}
      figureId="enterprise_deposits"
      traceLabel="Trace another figure"
      traceTitle="Trace any figure to source"
      traceableClassName="text-verified"
      accent={ACCENT_SOFT}
      scrim="rgba(0,26,50,0.55)"
      wrapActions
    />
  );
}
