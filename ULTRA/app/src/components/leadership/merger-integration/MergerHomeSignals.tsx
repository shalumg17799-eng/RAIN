import { TrendingDown } from 'lucide-react';
import HomeSignals, { type HomeSignalsProps } from '@/components/leadership/briefing-shared/HomeSignals';

/**
 * The CEO's home signals: the shared hero bound to his beat. His primary signal
 * is the funding and liquidity watch. The binding lives in a wrapper because
 * the manifest's `signalsComponent` slot takes a component and PersonaWorkspace
 * decides its props.
 */
export default function CeoHomeSignals(props: HomeSignalsProps) {
  return <HomeSignals {...props} eyebrow="Watch · Funding & liquidity" eyebrowIcon={TrendingDown} />;
}
