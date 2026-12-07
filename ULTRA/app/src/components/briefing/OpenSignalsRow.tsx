import type { ComponentType } from 'react';
import { CheckCircle2, Zap } from 'lucide-react';
import TopInsightsRow from '@/components/chat/TopInsightsBar';

// The row takes the rest of the briefing's props (chip map, click handler) as given.
const TopInsightsBar = TopInsightsRow as unknown as ComponentType<Record<string, unknown>>;

/**
 * The briefing's Priority Signals row with the finished signals taken out.
 *
 * The greeting message is the only part of a briefing that knows about the
 * session's progress; without this, the prose can say "nothing needs you"
 * while the cards directly above it still show open items. A finished signal
 * is REMOVED rather than greyed: it is not a signal any more, and leaving it in
 * the row keeps asking the reader to decide whether it needs them.
 *
 * The window is the NARRATED set — the first three, which is what
 * TopInsightsBar renders and what the greeting enumerates — and finished items
 * are removed from inside it rather than replaced, so a fourth signal never
 * slides up into the gap. When all are done the row says so in `allDoneText`.
 * A persona binds it with its own session state (which ids are done).
 */
const NARRATED = 3;

interface Signal { id: string; [key: string]: unknown }

export interface OpenSignalsRowProps {
  signals?: Signal[];
  /** Ids of the signals the session has finished. */
  doneIds: Set<string>;
  visible?: boolean;
  /** The line shown when every narrated signal is done. */
  allDoneText: string;
  [rest: string]: unknown;
}

export default function OpenSignalsRow({ signals = [], doneIds, visible, allDoneText, ...rest }: OpenSignalsRowProps) {
  const open = signals.slice(0, NARRATED).filter((s) => !doneIds.has(s.id));

  if (open.length === 0) {
    if (!visible) return null;
    return (
      <div className="mb-3">
        <div className="mb-2 flex items-center gap-2">
          <div className="flex h-5 w-5 items-center justify-center rounded-md bg-brand/[0.08]">
            <Zap className="h-3 w-3 text-brand" aria-hidden="true" />
          </div>
          <span className="text-[11px] font-bold uppercase tracking-wider text-text-muted">
            Priority Signals
          </span>
          <div className="ml-1 h-px flex-1 bg-surface-2" />
        </div>
        <div className="flex items-center gap-2.5 rounded-xl border border-success/25 bg-success/[0.06] px-3.5 py-3">
          <CheckCircle2 className="h-4 w-4 flex-shrink-0 text-success" aria-hidden="true" />
          <p className="text-[12.5px] text-text">
            {allDoneText}
          </p>
        </div>
      </div>
    );
  }

  return <TopInsightsBar signals={open} visible={visible} {...rest} />;
}
