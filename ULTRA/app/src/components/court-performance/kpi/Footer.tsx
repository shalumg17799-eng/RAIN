import { RotateCcw } from 'lucide-react';
import { useResetDemo } from './story';

/**
 * Under the input: Reset only. The demo carries no notice line (requirements:
 * values read as Court data). Reset demo opens on the CX Director, Family Law
 * selected, with the notes cleared (Oct 30 requirements).
 */
export interface KpiFooterProps {
  onRestart: () => void;
}

export function KpiFooter({ onRestart }: KpiFooterProps) {
  const reset = useResetDemo(onRestart);
  return (
    <div className="mt-2 flex justify-center">
      <button
        type="button"
        onClick={reset}
        title="Reset the demo to the CX Director's briefing"
        className="inline-flex items-center gap-1 rounded-md px-1.5 py-0.5 text-[11px] font-semibold text-text-muted hover:bg-surface-2 hover:text-text"
      >
        <RotateCcw className="h-3 w-3" aria-hidden="true" />
        Reset demo
      </button>
    </div>
  );
}

/** The signal bar and KPI tile row give way to Today's briefing. */
export function Nothing() {
  return null;
}
