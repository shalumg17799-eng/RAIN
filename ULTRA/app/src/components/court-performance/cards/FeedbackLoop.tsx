import { useState } from 'react';
import { COURTHOUSES } from '@/data/sclac/_shared/constants';
import { FEEDBACK, courtWide, dayLabel, fmt, loopFunnel, loopStatusCounts, newSignals, valueAt, type FeedbackSignal } from '@/data/sclac/_shared/selectors';
import { SCard, SrTable } from '@/components/court-performance/shared/courtUi';

/**
 * The feedback loop (Mina scene 4, Nancy steps 1 and 3, /feedback-loop):
 * where feedback stalls between received and closed, and which signals nobody
 * has looked at.
 */

/** Loop states. No red: an unread signal is a gap to close, not an alarm. Every state is also written in words. */
const LOOP_TONE: Record<string, string> = { New: 'bg-warning', Reviewed: 'bg-info', Assigned: 'bg-brand', Closed: 'bg-success' };

export function LoopFunnel() {
  const f = loopFunnel();
  const steps = [
    { label: 'Received', value: f.received },
    { label: 'Reviewed or beyond', value: f.reviewed },
    { label: 'Assigned or beyond', value: f.assigned },
    { label: 'Closed', value: f.closed },
  ];
  return (
    <figure aria-label={`Feedback loop funnel: ${steps.map((s) => `${s.label} ${s.value}`).join(', ')}`}>
      <div className="space-y-1.5">
        {steps.map((s, i) => {
          const drop = i > 0 ? steps[i - 1].value - s.value : 0;
          return (
            <div key={s.label} className="flex items-center gap-3">
              <span className="w-32 flex-shrink-0 text-xs text-text-muted">{s.label}</span>
              <div className="h-6 flex-1 rounded-md bg-surface-2">
                <div className={`flex h-6 items-center rounded-md px-2 text-xs font-bold text-white ${i === 3 ? 'bg-success' : 'bg-brand'}`} style={{ width: `${(s.value / f.received) * 100}%` }}>
                  {s.value}
                </div>
              </div>
              <span className={`w-24 flex-shrink-0 text-right text-[11px] ${i === 1 ? 'font-semibold text-warning' : 'text-text-subtle'}`}>
                {i > 0 ? `−${drop}${i === 1 ? ' never read' : ''}` : ''}
              </span>
            </div>
          );
        })}
      </div>
      <SrTable caption="Feedback loop funnel" columns={['Stage', 'Signals']} rows={steps.map((s) => [s.label, s.value])} />
    </figure>
  );
}

/** Nancy's four-state bar: New, Reviewed, Assigned, Closed. */
export function LoopStatusBar() {
  const c = loopStatusCounts();
  const total = FEEDBACK.length;
  return (
    <SCard
      dataType="illustrative"
      title="Feedback loop status"
      subtitle={`${total} illustrative Family Law signals across three proposed channels: kiosk, a post-visit text survey and public reviews.`}
      evidence={{ title: 'Feedback loop status', sourceIds: ['S04', 'S05', 'S16'], signalIds: FEEDBACK.map((s) => s.signalId) }}
    >
      <figure aria-label={`Loop status: ${Object.entries(c).map(([k, v]) => `${k} ${v}`).join(', ')}`}>
        <div className="flex h-3 overflow-hidden rounded-full">
          {Object.entries(c).map(([k, v]) => (
            <div key={k} className={LOOP_TONE[k]} style={{ width: `${(v / total) * 100}%` }} />
          ))}
        </div>
        <figcaption className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-4">
          {Object.entries(c).map(([k, v]) => (
            <div key={k} className="rounded-lg border border-border-subtle px-2.5 py-1.5">
              <p className="flex items-center gap-1.5 text-[10.5px] text-text-subtle">
                <span className={`h-2 w-2 rounded-full ${LOOP_TONE[k]}`} aria-hidden="true" />
                {k}
              </p>
              <p className="text-base font-bold tabular-nums text-text">{v}</p>
            </div>
          ))}
        </figcaption>
      </figure>
    </SCard>
  );
}

export interface SignalTableProps {
  signals: FeedbackSignal[];
  caption: string;
}

export function SignalTable({ signals, caption }: SignalTableProps) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-left text-xs">
        <caption className="sr-only">{caption}</caption>
        <thead>
          <tr className="border-b border-border-subtle">
            <th scope="col" className="py-2 pr-2 font-semibold text-text-muted">Theme</th>
            <th scope="col" className="px-2 py-2 font-semibold text-text-muted">Courthouse</th>
            <th scope="col" className="px-2 py-2 font-semibold text-text-muted">Channel</th>
            <th scope="col" className="px-2 py-2 font-semibold text-text-muted">Received</th>
            <th scope="col" className="py-2 pl-2 text-right font-semibold text-text-muted">Status</th>
          </tr>
        </thead>
        <tbody>
          {signals.map((s) => (
            <tr key={s.signalId} className="border-b border-border-subtle align-top last:border-0">
              <td className="py-2 pr-2">
                <div className="font-medium text-text">{s.theme}</div>
                <div className="mt-0.5 text-[10.5px] text-text-subtle">“{s.text}”</div>
              </td>
              <td className="px-2 py-2 text-text-muted">{s.courthouse}</td>
              <td className="px-2 py-2 text-text-muted">{s.channel}</td>
              <td className="px-2 py-2 text-text-muted">{dayLabel(s.receivedAt)}</td>
              <td className={`py-2 pl-2 text-right font-semibold ${s.loopStatus === 'New' ? 'text-warning' : 'text-text-muted'}`}>{s.loopStatus}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function NoOwnerCard() {
  const fresh = [...newSignals()].sort((a, b) => a.theme.localeCompare(b.theme) || a.courthouse.localeCompare(b.courthouse));
  return (
    <SCard
      dataType="illustrative"
      title={`${fresh.length} of ${FEEDBACK.length} signals have no owner`}
      subtitle={`Feedback review rate ${fmt('K32', courtWide('K32'))} against a 90% target. All four wait-time signals are still New.`}
      evidence={{ title: 'Unowned feedback signals', kpiIds: ['K32'], sourceIds: ['S04', 'S05', 'S16'], signalIds: fresh.map((s) => s.signalId) }}
    >
      <div className="grid gap-4 lg:grid-cols-[1fr_1.3fr]">
        <LoopFunnel />
        <SignalTable signals={fresh} caption="The feedback signals with loop status New" />
      </div>
    </SCard>
  );
}

export interface SignalListCardProps {
  title: string;
  subtitle?: string;
  signals: FeedbackSignal[];
}

/** "Show the 11 New signals" / the wait-time complaints: a filtered table. */
export function SignalListCard({ title, subtitle, signals }: SignalListCardProps) {
  return (
    <SCard dataType="illustrative" title={title} subtitle={subtitle} evidence={{ title, sourceIds: [...new Set(signals.map((s) => s.sourceId))], signalIds: signals.map((s) => s.signalId) }}>
      <SignalTable signals={signals} caption={title} />
    </SCard>
  );
}

/** K33 loop closure by sample courthouse (Nancy step 3, /feedback-loop): one neutral tone, rank written beside it. */
export function ClosureByCourthouse() {
  const max = Math.max(...COURTHOUSES.map((c) => valueAt('K33', c)?.value ?? 0));
  const order = [...COURTHOUSES].sort((a, b) => (valueAt('K33', b)?.value ?? 0) - (valueAt('K33', a)?.value ?? 0));
  return (
    <figure aria-label={`Loop closure by courthouse: ${COURTHOUSES.map((c) => `${c} ${fmt('K33', valueAt('K33', c)?.value)}`).join(', ')}`}>
      <ul className="space-y-1.5">
        {COURTHOUSES.map((c) => {
          const v = valueAt('K33', c)?.value ?? 0;
          return (
            <li key={c} className="flex items-center gap-3">
              <span className="w-24 text-xs text-text-muted">{c}</span>
              <div className="h-4 flex-1 rounded bg-surface-2">
                <div className="h-4 rounded bg-text-subtle/60" style={{ width: `${(v / max) * 100}%` }} />
              </div>
              <span className="w-12 text-right text-xs font-semibold tabular-nums text-text">{fmt('K33', v)}</span>
              <span className="w-8 text-right text-[10.5px] tabular-nums text-text-subtle">#{order.indexOf(c) + 1}</span>
            </li>
          );
        })}
      </ul>
    </figure>
  );
}

export function StallCard() {
  return (
    <SCard
      dataType="illustrative"
      title="Where the loop stalls"
      subtitle={`Loop closure at the theme level is ${fmt('K33', courtWide('K33'))}.`}
      evidence={{ title: 'Loop funnel and closure', kpiIds: ['K33'], sourceIds: ['S04', 'S05', 'S16', 'S15'], signalIds: FEEDBACK.map((s) => s.signalId) }}
    >
      <div className="grid gap-5 lg:grid-cols-2">
        <LoopFunnel />
        <ClosureByCourthouse />
      </div>
    </SCard>
  );
}

/** /feedback-loop page body: funnel, closure by courthouse, every signal with a status filter. */
export function FeedbackLoopPanel() {
  const [status, setStatus] = useState('All');
  const shown = FEEDBACK.filter((s) => status === 'All' || s.loopStatus === status);
  return (
    <div className="space-y-4">
      <StallCard />
      <SCard
        dataType="illustrative"
        title="Family Law feedback signals"
        subtitle={`${shown.length} of ${FEEDBACK.length} shown.`}
        right={
          <div className="flex flex-wrap gap-1" role="group" aria-label="Filter by loop status">
            {['All', 'New', 'Reviewed', 'Assigned', 'Closed'].map((s) => (
              <button
                key={s}
                type="button"
                aria-pressed={status === s}
                onClick={() => setStatus(s)}
                className={`rounded-full border px-2.5 py-0.5 text-[11px] font-medium focus-visible:outline focus-visible:outline-2 focus-visible:outline-brand ${
                  status === s ? 'border-brand bg-brand text-white' : 'border-border bg-surface text-text-muted hover:text-brand'
                }`}
              >
                {s}
              </button>
            ))}
          </div>
        }
        evidence={{ title: 'Feedback signals', sourceIds: ['S04', 'S05', 'S16'], signalIds: shown.map((s) => s.signalId) }}
      >
        <SignalTable signals={shown} caption="Family Law feedback signals" />
      </SCard>
    </div>
  );
}
