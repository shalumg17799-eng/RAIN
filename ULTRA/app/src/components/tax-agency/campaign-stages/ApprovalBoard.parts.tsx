/** Components split out of ApprovalBoard.jsx to keep it under 400 lines; behaviour unchanged. */
import { PIECES, ROUTING, BOARD_COLUMNS, APPROVAL_CLOCK, NUDGE, APPROVED_AT, cellState, pieceStatus, boardCounts, reviewer, assetUrl } from '@/data/md-comptroller/_shared/story';
import type { AssetId, BoardMoment, ReviewerId } from '@/data/md-comptroller/_shared/story';
import { CheckCircle2, AlertTriangle, Minus, Timer, Hourglass, Zap, ChevronRight, Info } from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import { AudienceTag, Avatar } from './stageBits';
import { CELL, ELAPSED, REVIEWER_TONE, AUDIENCE_SHORT } from './ApprovalBoard.lib';

export interface CellProps {
  asset: AssetId;
  who: ReviewerId;
  moment: BoardMoment;
  nudged?: boolean;
}

export function Cell({ asset, who, moment, nudged }: CellProps) {
  const state = cellState(asset, who, moment);
  const conf = CELL[state];
  const Icon = conf.icon;
  const reason = ROUTING[asset][who];
  const reminded = nudged && who === 'marcus' && state !== 'approved';
  let detail = '';
  if (state === 'approved') detail = APPROVED_AT[who] || '';
  else if (state === 'review') detail = ELAPSED[who];
  else if (state === 'risk') detail = '~1 day late';
  return (
    <td className="px-1 py-1 text-center align-middle">
      {state === 'none' ? (
        <span title="The routing rules skip this reviewer" className="inline-flex h-9 w-full items-center justify-center text-text-subtle/50">
          <Minus className="h-4 w-4" aria-hidden="true" />
          <span className="sr-only">Not required</span>
        </span>
      ) : (
        <span className="group relative inline-flex w-full">
          <motion.span
            key={state}
            initial={{ scale: 0.85, opacity: 0.4 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 0.35 }}
            tabIndex={0}
            className={`flex min-h-9 w-full flex-col items-center justify-center rounded-lg border px-1 py-1 outline-none focus-visible:ring-2 focus-visible:ring-brand/30 ${conf.cls}`}
          >
            <span className="inline-flex items-center gap-1 whitespace-nowrap text-[11.5px] font-semibold leading-none">
              <Icon className="h-3.5 w-3.5 flex-shrink-0" aria-hidden="true" />
              {detail}
              <span className="sr-only">{conf.label}</span>
            </span>
            {reminded && <span className="mt-0.5 rounded bg-warning/15 px-1 text-[10px] font-semibold leading-tight text-warning">Reminded {NUDGE.sentAt}</span>}
          </motion.span>
          <span
            role="tooltip"
            className="pointer-events-none absolute bottom-full left-1/2 z-30 mb-1.5 hidden w-56 -translate-x-1/2 rounded-lg bg-[#14284B] px-2.5 py-2 text-left text-[12px] leading-snug text-white shadow-lg group-hover:block group-focus-within:block"
          >
            <span className="block font-semibold">{reviewer(who).name} · {conf.label}</span>
            <span className="block text-white/85">{reason}</span>
          </span>
        </span>
      )}
    </td>
  );
}

export interface RowStatusProps {
  asset: AssetId;
  moment: BoardMoment;
}

export function RowStatus({ asset, moment }: RowStatusProps) {
  const routed = BOARD_COLUMNS.filter((r) => ROUTING[asset][r]);
  const approved = routed.filter((r) => cellState(asset, r, moment) === 'approved').length;
  const status = pieceStatus(asset, moment);
  if (status === 'approved')
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-success px-2 py-0.5 text-[11.5px] font-bold text-white">
        <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
        Approved
      </span>
    );
  if (status === 'risk')
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-warning/15 px-2 py-0.5 text-[11.5px] font-bold text-warning">
        <AlertTriangle className="h-3 w-3" aria-hidden="true" />
        At risk
      </span>
    );
  return (
    <span className="inline-flex items-center rounded-full bg-surface-2 px-2 py-0.5 text-[11.5px] font-bold tabular-nums text-text-muted">
      {approved}/{routed.length}
    </span>
  );
}

// ─── Header ─────────────────────────────────────────────────────────────────
export type CountChipTone = 'neutral' | 'success' | 'info' | 'warning';

export interface CountChipProps {
  value: number;
  label: string;
  tone: CountChipTone;
}

export function CountChip({ value, label, tone }: CountChipProps) {
  const tones: Record<CountChipTone, string> = {
    neutral: 'border-border bg-surface text-text',
    success: 'border-success/30 bg-success/[0.08] text-success',
    info: 'border-info/30 bg-info/[0.07] text-info',
    warning: 'border-warning/40 bg-warning/[0.1] text-warning',
  };
  return (
    <span className={`inline-flex items-baseline gap-1.5 rounded-lg border px-2.5 py-1.5 ${tones[tone]}`}>
      <AnimatePresence mode="popLayout" initial={false}>
        <motion.span key={value} initial={{ y: 8, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: -8, opacity: 0 }} className="text-[18px] font-bold leading-none tabular-nums">
          {value}
        </motion.span>
      </AnimatePresence>
      <span className="text-[12px] font-semibold">{label}</span>
    </span>
  );
}

export interface ApprovalHeaderProps {
  moment: BoardMoment;
}

export function ApprovalHeader({ moment }: ApprovalHeaderProps) {
  const c = boardCounts(moment);
  return (
    <div className="flex flex-wrap items-center justify-between gap-3">
      <div className="flex flex-wrap gap-1.5" aria-live="polite">
        <CountChip value={c.pieces} label="pieces" tone="neutral" />
        <CountChip value={c.approved} label="approved" tone="success" />
        <CountChip value={c.review} label="in review" tone="info" />
        <CountChip value={c.risk} label="at risk" tone={c.risk ? 'warning' : 'neutral'} />
      </div>
      <div className="flex flex-wrap items-center gap-3 text-[12.5px]">
        <span className="inline-flex items-center gap-1.5 text-text-muted">
          <Timer className="h-3.5 w-3.5" aria-hidden="true" />
          Clock started <span className="font-semibold text-text">{APPROVAL_CLOCK.started}</span>
        </span>
        <span className="group relative inline-flex">
          <button type="button" aria-label="Projected all clear: how it is calculated" className="inline-flex cursor-help items-center gap-1.5 rounded-lg border border-success/35 bg-success/[0.07] px-2.5 py-1.5 text-left outline-none focus-visible:ring-2 focus-visible:ring-brand/30">
            <Hourglass className="h-3.5 w-3.5 text-success" aria-hidden="true" />
            <span>
              <span className="block text-[11px] font-semibold uppercase tracking-wider text-text-subtle">Projected all clear</span>
              <span className="block text-[14px] font-bold leading-tight text-text">
                {APPROVAL_CLOCK.projected} <span className="text-[12px] font-medium text-text-muted">vs. typical {APPROVAL_CLOCK.typical} (illustrative)</span>
              </span>
            </span>
            <Info className="h-3.5 w-3.5 text-text-subtle" aria-hidden="true" />
          </button>
          <span role="tooltip" className="pointer-events-none absolute right-0 top-full z-30 mt-1.5 hidden w-72 rounded-lg bg-[#14284B] px-3 py-2.5 text-[12px] leading-snug text-white shadow-lg group-hover:block group-focus-within:block">
            <span className="mb-1 block font-semibold">How the projection is made</span>
            Each reviewer’s queue, usual review hours, and calendar availability:
            <span className="mt-1 block space-y-0.5">
              {APPROVAL_CLOCK.inputs.map((i) => (
                <span key={i} className="block text-white/85">
                  • {i}
                </span>
              ))}
            </span>
          </span>
        </span>
      </div>
    </div>
  );
}

// ─── Routing matrix ─────────────────────────────────────────────────────────
export interface RoutingMatrixProps {
  moment: BoardMoment;
  nudged?: boolean;
  selected?: AssetId | null;
  onSelect: (id: AssetId) => void;
}

export function RoutingMatrix({ moment, nudged, selected, onSelect }: RoutingMatrixProps) {
  const parallel = BOARD_COLUMNS.filter((c) => c !== 'stella');
  return (
    <div className="overflow-x-auto rounded-xl border border-border">
      <table className="w-full min-w-[640px] table-fixed border-separate border-spacing-0 text-left">
        <colgroup>
          <col className="w-[30%]" />
          {BOARD_COLUMNS.map((id) => (
            <col key={id} className="w-[15%]" />
          ))}
          <col className="w-[10%]" />
        </colgroup>
        <thead>
          <tr className="text-[11px] uppercase tracking-wider text-text-subtle">
            <th className="w-[34%] px-2.5 pb-0 pt-2" />
            <th colSpan={parallel.length} className="px-1 pb-0 pt-2 text-center">
              <span className="inline-flex items-center gap-1 rounded-full bg-info/[0.08] px-2 py-0.5 font-semibold text-info">
                <Zap className="h-3 w-3" aria-hidden="true" />
                Parallel
              </span>
            </th>
            <th className="px-1 pb-0 pt-2 text-center">
              <span className="inline-flex items-center rounded-full bg-[#14284B]/[0.08] px-2 py-0.5 font-semibold text-[#14284B]">Final sign-off</span>
            </th>
            <th className="px-2 pb-0 pt-2" />
          </tr>
          <tr>
            <th className="border-b border-border px-2.5 py-2 text-[11.5px] font-semibold uppercase tracking-wider text-text-subtle">Piece · audience · release</th>
            {BOARD_COLUMNS.map((id) => {
              const r = reviewer(id);
              return (
                <th key={id} className={`border-b border-border px-1 py-2 text-center ${id === 'stella' ? 'border-l border-l-border-subtle' : ''}`}>
                  <span className="flex flex-col items-center gap-0.5" title={`${r.name} (illustrative) · ${r.role}`}>
                    <Avatar initials={r.initials} tone={REVIEWER_TONE[id]} size="h-7 w-7 text-[10.5px]" />
                    <span className="text-[12px] font-semibold leading-tight text-text">{r.name}</span>
                    <span className="text-[10.5px] leading-tight text-text-subtle">{r.role}</span>
                    <span className="rounded-full bg-surface-2 px-1.5 text-[10.5px] font-semibold text-text-muted">{r.queue} in queue</span>
                  </span>
                </th>
              );
            })}
            <th className="border-b border-border px-2 py-2 text-center text-[11.5px] font-semibold uppercase tracking-wider text-text-subtle">Status</th>
          </tr>
        </thead>
        <tbody>
          {PIECES.map((p) => {
            const isSel = selected === p.id;
            const status = pieceStatus(p.id, moment);
            return (
              <tr
                key={p.id}
                onClick={() => onSelect(p.id)}
                className={`cursor-pointer transition-colors ${isSel ? 'bg-brand/[0.05]' : status === 'approved' ? 'bg-success/[0.03]' : 'hover:bg-surface-2/60'}`}
              >
                <td className="border-b border-border-subtle px-2.5 py-1.5">
                  <span className="flex items-center gap-2">
                    <img src={assetUrl(p.thumb)} alt="" className="hidden h-8 w-14 flex-shrink-0 rounded border border-border-subtle object-cover sm:block" onError={(e) => (e.currentTarget.style.visibility = 'hidden')} />
                    <span className="min-w-0">
                      <span className="flex items-center gap-1 text-[13px] font-semibold leading-tight text-text">
                        {p.short}
                        {isSel && <ChevronRight className="h-3 w-3 text-brand" aria-hidden="true" />}
                      </span>
                      <span className="mt-0.5 flex flex-wrap items-center gap-1">
                        <AudienceTag id={p.audience} label={AUDIENCE_SHORT[p.audience]} className="!text-[10.5px] !py-0" />
                        <span className="text-[11px] text-text-subtle">Releases {p.release.split(' · ')[0]}</span>
                      </span>
                    </span>
                  </span>
                </td>
                {BOARD_COLUMNS.map((id) => (
                  <Cell key={id} asset={p.id} who={id} moment={moment} nudged={nudged} />
                ))}
                <td className="border-b border-border-subtle px-2 py-1.5 text-center">
                  <RowStatus asset={p.id} moment={moment} />
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 border-t border-border-subtle bg-surface-2/50 px-2.5 py-1.5 text-[11.5px] text-text-muted">
        {Object.entries(CELL).map(([k, c]) => {
          const Icon = c.icon;
          return (
            <span key={k} className="inline-flex items-center gap-1">
              <Icon className={`h-3 w-3 ${c.cls.split(' ').find((x) => x.startsWith('text-'))}`} aria-hidden="true" />
              {c.label}
            </span>
          );
        })}
        <span className="ml-auto text-text-subtle">Hover any cell for why that reviewer is on it · rule-based routing</span>
      </div>
    </div>
  );
}
