import { useEffect, useRef, useState } from 'react';
import { STAGE_H, STAGE_W } from './courseStage';

/**
 * Scale the fixed stage to the space it has. A ResizeObserver, not a window
 * listener: opening the transcript changes the space without a resize event.
 */
export default function useStageFit() {
  const fitRef = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(0.5);
  useEffect(() => {
    const el = fitRef.current;
    if (!el) return undefined;
    const fit = () => {
      const f = Math.min(el.clientWidth / STAGE_W, el.clientHeight / STAGE_H);
      setScale(f > 0 ? f : 0.1);
    };
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  return { fitRef, scale };
}
