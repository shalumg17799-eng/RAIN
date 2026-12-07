import { ArrowRight, CheckCircle2, CircleAlert, PauseCircle, RotateCcw } from 'lucide-react';
import { Canvas } from '@/components/tax-agency/campaign-stages/stageBits';
import { Pill, PrimaryButton } from '@/components/tax-agency/shared/taxAgencyUi';
import { GroupLabel, Masked, SystemChip } from '@/components/tax-agency/warehouse/warehouseBits';
import { reach, useWarehouseState } from '@/components/tax-agency/warehouse/warehouseState';
import { askOrDo } from '@/components/tax-agency/warehouse/handoff';
import { DEATH_MATCH, FEEDS, FEEDS_TOTAL, F_CHIPS } from '@/data/md-comptroller/_shared/warehouse';
import type { Feed } from '@/data/md-comptroller/_shared/warehouse';
import { LAYOUT_DIFF, PAUSED_REFUNDS, VALIDATION } from '@/data/md-comptroller/fraud/data';

/**
 * F4 and F4a: the data you depend on. The load monitor shows all 23 feeds
 * with the one that failed, the file's changed layout, the checks it now
 * passes, and the 14 refunds paused behind it. "Rerun load" fires the turn's
 * own chip, so clicking the card and clicking the chip are the same decision.
 */

const fmt = (n: number) => n.toLocaleString('en-US');

interface FeedTileProps {
  feed: Feed;
  failed?: boolean;
}

function FeedTile({ feed, failed }: FeedTileProps) {
  return (
    <div
      title={`${feed.name} · ${feed.source} · ${feed.schedule} · owner: ${feed.owner}`}
      className={`flex min-w-0 items-center gap-1.5 rounded-lg border px-2 py-1.5 ${failed ? 'border-critical/40 bg-critical/[0.06]' : 'border-border-subtle bg-surface'}`}
    >
      <span className={`h-2 w-2 flex-shrink-0 rounded-full ${failed ? 'bg-critical' : 'bg-success'}`} aria-hidden="true" />
      <span className="min-w-0 flex-1">
        <span className="block text-[11.5px] font-medium leading-tight text-text">{feed.name}</span>
        <span className={`block text-[11px] leading-tight ${failed ? 'font-semibold text-critical' : 'text-text-subtle'}`}>{failed ? 'Failed · new column order' : feed.freshness}</span>
      </span>
    </div>
  );
}

export function LoadMonitor() {
  const { fraud } = useWarehouseState();
  const rerun = fraud.loadRerun;
  const healthy = rerun ? FEEDS_TOTAL : FEEDS_TOTAL - 1;
  return (
    <Canvas
      eyebrow="Load monitor"
      title={`${healthy} of ${FEEDS_TOTAL} feeds healthy`}
      illustrative
      aside={<SystemChip name="Load monitor" asOf="Live" />}
    >
      <div className="grid grid-cols-2 gap-1.5 md:grid-cols-3 xl:grid-cols-4">
        {FEEDS.map((f) => (
          <FeedTile key={f.id} feed={f} failed={f.failsUntilRerun && !rerun} />
        ))}
      </div>

      <div className="mt-3 grid grid-cols-1 gap-3 md:grid-cols-2">
        <div className="rounded-xl border border-border-subtle p-3">
          <GroupLabel>The file's layout changed</GroupLabel>
          <div className="grid grid-cols-[1fr_auto_1fr] items-start gap-2">
            <ol className="space-y-1">
              <li className="text-[11px] font-semibold text-text-subtle">Last month</li>
              {LAYOUT_DIFF.before.map((c, i) => (
                <li key={c} className={`rounded px-1.5 py-0.5 font-mono text-[11.5px] ${LAYOUT_DIFF.after[i] !== c ? 'bg-warning/10 text-warning' : 'text-text-muted'}`}>
                  {i + 1}. {c}
                  {LAYOUT_DIFF.after[i] !== c && <span aria-hidden="true"> ↕</span>}
                  {LAYOUT_DIFF.after[i] !== c && <span className="sr-only"> (moved)</span>}
                </li>
              ))}
            </ol>
            <ArrowRight className="mt-6 h-4 w-4 text-text-subtle" aria-hidden="true" />
            <ol className="space-y-1">
              <li className="text-[11px] font-semibold text-text-subtle">Arrived {DEATH_MATCH.arrived}</li>
              {LAYOUT_DIFF.after.map((c, i) => (
                <li key={c} className={`rounded px-1.5 py-0.5 font-mono text-[11.5px] ${LAYOUT_DIFF.before[i] !== c ? 'bg-warning/10 text-warning' : 'text-text-muted'}`}>
                  {i + 1}. {c}
                  {LAYOUT_DIFF.before[i] !== c && <span aria-hidden="true"> ↕</span>}
                  {LAYOUT_DIFF.before[i] !== c && <span className="sr-only"> (moved)</span>}
                </li>
              ))}
            </ol>
          </div>
          <p className="mt-2 text-[12px] text-text-muted">Mapped by column name and validated against last month.</p>
        </div>

        <div className="rounded-xl border border-border-subtle p-3">
          <GroupLabel>Validation before the rerun</GroupLabel>
          <ul className="space-y-1.5">
            {VALIDATION.map((v) => (
              <li key={v.id} className="flex items-start gap-1.5 text-[12.5px]">
                <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 flex-shrink-0 text-success" aria-hidden="true" />
                <span>
                  <span className="font-semibold text-text">{v.label}</span>
                  <span className="text-text-muted"> · {v.detail}</span>
                </span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="mt-3 rounded-xl border border-border-subtle p-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <GroupLabel className="mb-0">{rerun ? `The ${DEATH_MATCH.paused} refunds, rescored` : `${DEATH_MATCH.paused} refunds paused, pending your review`}</GroupLabel>
          {rerun ? (
            <Pill tone="success">
              <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
              Load complete
            </Pill>
          ) : (
            <PrimaryButton onClick={() => askOrDo(F_CHIPS.rerun, () => reach('fraud', 'loadRerun'))}>
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              Rerun load
            </PrimaryButton>
          )}
        </div>
        <PausedList rerun={rerun} />
      </div>
    </Canvas>
  );
}

interface PausedListProps {
  rerun?: boolean;
}

function PausedList({ rerun }: PausedListProps) {
  return (
    <ul className="mt-2 grid grid-cols-1 gap-1 sm:grid-cols-2 xl:grid-cols-3">
      {PAUSED_REFUNDS.map((p) => {
        const held = rerun && p.matched;
        const released = rerun && !p.matched;
        return (
          <li key={p.id} className="flex items-center justify-between gap-2 rounded-md bg-surface-2/60 px-2 py-1">
            <Masked>{p.id}</Masked>
            <span className="flex items-center gap-1.5 text-[11.5px]">
              <span className="text-text-muted">${fmt(p.amount)}</span>
              {held && <span className="inline-flex items-center gap-0.5 font-semibold text-critical"><CircleAlert className="h-3 w-3" aria-hidden="true" />Held</span>}
              {released && <span className="font-semibold text-success" title="Returned to normal processing">Released</span>}
              {!rerun && <span className="inline-flex items-center gap-0.5 text-warning"><PauseCircle className="h-3 w-3" aria-hidden="true" />Paused</span>}
            </span>
          </li>
        );
      })}
    </ul>
  );
}

/** F4a: the rerun's result, compact. */
export function RerunResult() {
  return (
    <Canvas eyebrow="Rerun" title={`${FEEDS_TOTAL} of ${FEEDS_TOTAL} feeds healthy`} illustrative aside={<SystemChip name="Load monitor" asOf="6:31 AM" />}>
      <div className="flex flex-wrap gap-2">
        <Pill tone="critical">{DEATH_MATCH.matched} matched a death record · stay held</Pill>
        <Pill tone="success">{DEATH_MATCH.released} return to normal processing</Pill>
        <Pill tone="neutral">Owner notified · contract now matches by name</Pill>
      </div>
      <PausedList rerun />
    </Canvas>
  );
}
