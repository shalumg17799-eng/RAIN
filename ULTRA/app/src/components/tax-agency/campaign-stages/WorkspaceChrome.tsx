import { AnimatePresence, motion } from 'framer-motion';
import { Smartphone, CheckCircle2, X, Search, PenLine, Clock3, CalendarClock, Send } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import DataOverviewBar from '@/components/cards/DataOverviewBar';
import type { IconTone } from '@core/contract/tone';
import { V3Footer } from '@/components/tax-agency/warehouse/WarehouseChrome';
import { pipelineCards } from '@/data/md-comptroller/_shared/story';
import type { PhaseId } from '@/data/md-comptroller/_shared/story';
import { useDemoState, dismissToast } from '@/components/tax-agency/shared/demoState';

/**
 * The Comptroller's always-present furniture, now that the stage rail is gone:
 * the content-pipeline cards (below the priority signals), the live toasts,
 * and the footer with the illustrative notice and Reset.
 */

const PHASE_ICON: Record<PhaseId, LucideIcon> = { gather: Search, create: PenLine, approve: Clock3, scheduled: CalendarClock, published: Send };
/** Phase → icon tone; the tile colours come from the shared tone map. */
const PHASE_TONE: Record<PhaseId, IconTone> = { gather: 'warning', create: 'info', approve: 'warning', scheduled: 'category1', published: 'good' };

/**
 * How many items sit in each phase right now. Counts, not a progress bar: work
 * moves back and forth between phases. Same card design every tenant's
 * briefing uses (the shared DataOverviewBar), fed live from the demo store.
 */
export interface PipelineCardsProps {
  visible?: boolean;
  onStatClick?: (chip: string) => void;
}

export function PipelineCards({ visible = true, onStatClick = undefined }: PipelineCardsProps) {
  const s = useDemoState();
  const stats = pipelineCards(s).map((c) => ({
    id: c.id,
    label: c.label,
    value: String(c.value),
    trend: c.note,
    positive: c.good,
    icon: PHASE_ICON[c.id],
    iconTone: PHASE_TONE[c.id],
    chipText: null,
  }));
  return <DataOverviewBar visible={visible} onStatClick={onStatClick} stats={stats} />;
}

/** Live toasts: the reminder receipt, and Marcus approving from his phone. */
function Toasts() {
  const { toast } = useDemoState();
  return (
    <div aria-live="polite" className="pointer-events-none fixed bottom-24 right-4 z-[60] flex max-w-[calc(100vw-2rem)] flex-col items-end gap-2 sm:right-6">
      <AnimatePresence>
        {toast && (
          <motion.div
            key={toast.text}
            initial={{ opacity: 0, y: 16, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10 }}
            transition={{ duration: 0.3 }}
            className="pointer-events-auto"
          >
            {toast.kind === 'phone' ? (
              <div className="flex items-center gap-3 rounded-[22px] border-[3px] border-text bg-surface py-2.5 pl-3 pr-2 shadow-[0_18px_40px_-12px_rgba(0,0,0,0.45)]">
                <span className="flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-full bg-success text-white">
                  <Smartphone className="h-4.5 w-4.5" aria-hidden="true" />
                </span>
                <span className="min-w-0">
                  <span className="block text-[11px] font-semibold uppercase tracking-wider text-success">Live update · approved from phone</span>
                  <span className="block text-[13px] font-semibold text-text">{toast.text}</span>
                  <span className="block text-[11.5px] text-text-subtle">Same audit record as an approval in Ultra · simulated</span>
                </span>
                <button type="button" onClick={dismissToast} aria-label="Dismiss" className="rounded-md p-1 text-text-subtle hover:bg-surface-2">
                  <X className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-2 rounded-xl border border-success/30 bg-surface px-3 py-2.5 shadow-lg">
                <CheckCircle2 className="h-4 w-4 text-success" aria-hidden="true" />
                <span className="text-[13px] font-semibold text-text">{toast.text}</span>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

/**
 * Beneath the chat input: the v3 footer every Comptroller persona shares (the
 * data foundation strip, the illustrative notice, and the one Reset that
 * returns all three personas to the morning), plus Stella's toasts.
 */
export interface IllustrativeFooterProps {
  onRestart: () => void;
}

export function IllustrativeFooter({ onRestart }: IllustrativeFooterProps) {
  return (
    <V3Footer onRestart={onRestart}>
      <Toasts />
    </V3Footer>
  );
}
