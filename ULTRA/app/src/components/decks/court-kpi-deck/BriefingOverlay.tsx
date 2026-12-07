import { useMemo } from 'react';
import { executiveBriefing } from '@/data/sclac/kpi/briefing';
import { usePersonaKey } from '@/components/court-performance/kpi/helpers';
import PresentationMode from './CourtDeckPresentationMode';
import { SLIDES } from './slides';

/**
 * The manifest's `overlayComponent` for Jeff and Nancy: the active persona's
 * Executive Briefing, built from the same data as the screens.
 */
export interface BriefingOverlayProps {
  onClose: () => void;
}

export default function BriefingOverlay({ onClose }: BriefingOverlayProps) {
  const p = usePersonaKey();
  const briefing = useMemo(() => executiveBriefing(p), [p]);
  return <PresentationMode onClose={onClose} slides={SLIDES} briefing={briefing} persona={p} />;
}
