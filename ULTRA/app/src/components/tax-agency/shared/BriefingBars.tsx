import TopInsightsBar from '@/components/chat/TopInsightsBar';
import type { TopInsightsBarProps } from '@/components/chat/TopInsightsBar';
import { useDemoState } from './demoState';
import { useWarehouseState } from '@/components/tax-agency/warehouse/warehouseState';

/**
 * The briefing's signal row, told what Stella has already done: once the
 * record is updated, the mismatch signal is gone; once the package is in
 * review, the approval-wait signal has been acted on; once the taxpayer
 * protection package is built (v3), the untold-protection signal is too.
 *
 * Four cards, not the default three: v3 adds the protection signal in front
 * of v2's three, and the v2 talk track still points at all three of those.
 */
/** The signal row's props; the rest of the briefing's props pass through. */
export interface CommsSignalsBarProps {
  signals?: NonNullable<TopInsightsBarProps['signals']>;
  [rest: string]: unknown;
}

export function CommsSignalsBar({ signals = [], ...rest }: CommsSignalsBarProps) {
  const { recordUpdated, routed } = useDemoState();
  const { comms } = useWarehouseState();
  const open = signals
    .filter((s) => !(s.id === 'SIG-MDC-004' && comms.protectionPackage))
    .filter((s) => !(s.id === 'SIG-MDC-002' && recordUpdated))
    .filter((s) => !(s.id === 'SIG-MDC-003' && routed));
  return <TopInsightsBar signals={open} limit={4} {...rest} />;
}
