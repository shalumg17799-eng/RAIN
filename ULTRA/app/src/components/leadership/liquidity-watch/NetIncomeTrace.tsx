import LineageFlowCard, { type LineageFigure } from '@/components/presentation/LineageFlowCard';
import { BOARD_ACCENT } from './LiquidityLineageTraceModal';

/** "Trace net income back to source": the board's net income figure, source to report. */
export default function NetIncomeTrace({ lineage }: { lineage: { figures: LineageFigure[] } }) {
  return (
    <LineageFlowCard
      figures={lineage.figures}
      figureId="net_income"
      traceLabel="Trace to source"
      traceTitle="Trace this figure to source"
      traceableClassName="text-verified"
      accent={BOARD_ACCENT}
      scrim="rgba(6,24,43,0.55)"
    />
  );
}
