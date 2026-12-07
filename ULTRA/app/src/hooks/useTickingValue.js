import { useEffect, useState, useRef } from 'react';
import { random } from '@core/clock';

export default function useTickingValue(initial, jitter = 0.1, intervalMs = 4000) {
  const [value, setValue] = useState(initial);
  const baseRef = useRef(initial);
  // A new baseline shows at once, in the same render (not one effect later).
  const [shownInitial, setShownInitial] = useState(initial);
  if (initial !== shownInitial) {
    setShownInitial(initial);
    setValue(initial);
  }

  useEffect(() => {
    baseRef.current = initial;
    const id = setInterval(() => {
      const drift = (random() * 2 - 1) * jitter;
      const next = +(baseRef.current + drift).toFixed(2);
      setValue(next);
    }, intervalMs);
    return () => clearInterval(id);
  }, [initial, jitter, intervalMs]);

  return value;
}

export function useRelativeTimer(seconds = 12, intervalMs = 1000) {
  const [s, setS] = useState(seconds);
  // Restart the count when its inputs change, in the same render.
  const [shownKey, setShownKey] = useState(`${seconds}/${intervalMs}`);
  if (`${seconds}/${intervalMs}` !== shownKey) {
    setShownKey(`${seconds}/${intervalMs}`);
    setS(seconds);
  }
  useEffect(() => {
    const id = setInterval(() => {
      setS((prev) => (prev >= 30 ? 1 : prev + 1));
    }, intervalMs);
    return () => clearInterval(id);
  }, [seconds, intervalMs]);
  return s;
}
