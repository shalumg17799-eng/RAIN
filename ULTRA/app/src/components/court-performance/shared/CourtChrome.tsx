import TopInsightsBar, { type TopInsightsBarProps } from '@/components/chat/TopInsightsBar';
import PrototypeFooter from '@/components/common/PrototypeFooter';
import { EvidenceDrawer } from './courtUi';
import { DataLegend } from './labels';
import { MeasureDrawer } from './MeasureDrawer';

/** The prototype notice, worded for the Court; the platform's footer line carries it. */
const SCLAC_NOTICE =
  'Illustrative prototype. Values are illustrative unless labelled Court data. Courthouse names, the Strategic Plan and public facts are real.';

/** The four priority signals the spec gives each persona, in the platform's signal bar. */
export type PrioritySignalsBarProps = TopInsightsBarProps;

export function PrioritySignalsBar(props: PrioritySignalsBarProps) {
  return <TopInsightsBar {...props} limit={4} />;
}

export interface ChatFooterProps {
  onRestart?: () => void;
}

/**
 * Under the chat input: the prototype notice and Reset, as the Comptroller
 * shows it, plus the data-label legend and its "Court data only" toggle, which
 * sit here because this line never scrolls away. Also mounts the evidence drawer.
 */
export function ChatFooter({ onRestart }: ChatFooterProps) {
  return (
    <PrototypeFooter text={SCLAC_NOTICE} onRestart={onRestart} restartTitle="Reset the demo to the briefing">
      <DataLegend compact />
      <EvidenceDrawer />
      <MeasureDrawer />
    </PrototypeFooter>
  );
}
