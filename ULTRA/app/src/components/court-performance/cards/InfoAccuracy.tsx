import { COURTHOUSES } from '@/data/sclac/_shared/constants';
import { FEEDBACK, courtWide, fmt, rankCourthouses, valueAt, type FeedbackSignal } from '@/data/sclac/_shared/selectors';
import { Label, Quote, SCard } from '@/components/court-performance/shared/courtUi';
import { DataTypeBadge } from '@/components/court-performance/shared/labels';

/**
 * Scene 5: posted vs observed. Field audits (K19, quarterly) by courthouse,
 * reconciled against what people told the Court about the same two mismatch
 * types: posted hours, and room listings on the directory screen.
 */

const MISMATCHES: Array<{ type: string; test: (s: FeedbackSignal) => boolean }> = [
  { type: 'Posted hours', test: (s) => s.theme === 'Posted information accuracy' },
  { type: 'Room listings', test: (s) => /room on my notice/i.test(s.text) },
];

export function PostedVsObservedCard() {
  const ranked = rankCourthouses('K19');
  const linked = MISMATCHES.map((m) => ({ ...m, signals: FEEDBACK.filter(m.test) }));

  return (
    <SCard
      title="Posted information against what people find"
      subtitle={`Preview: ${fmt('K19', courtWide('K19'))} of audited items accurate across the four sample courthouses in the latest quarter. In field observation, restroom signage contradicted itself and one room answered to five different service names.`}
      right={<DataTypeBadge type="illustrative" />}
      evidence={{ title: 'Field audits and matching feedback', kpiIds: ['K19'], sourceIds: ['S15', 'S04', 'S05', 'S16'], signalIds: linked.flatMap((m) => m.signals.map((s) => s.signalId)) }}
    >
      <div className="grid gap-4 lg:grid-cols-2">
        <div className="min-w-0 overflow-x-auto">
          <table className="w-full text-left text-xs">
            <caption className="sr-only">Public information accuracy by courthouse, latest quarter</caption>
            <thead>
              <tr className="border-b border-border-subtle">
                <th scope="col" className="py-2 pr-3 font-semibold text-text-muted">Courthouse</th>
                <th scope="col" className="py-2 pr-3 text-right font-semibold text-text-muted">Accurate</th>
                <th scope="col" className="py-2 text-right font-semibold text-text-muted">Rank in sample</th>
              </tr>
            </thead>
            <tbody>
              {COURTHOUSES.map((c) => (
                <tr key={c} className="border-b border-border-subtle/60 last:border-0">
                  <td className="py-2 pr-3 font-medium text-text">{c}</td>
                  <td className="py-2 pr-3 text-right font-bold tabular-nums text-text">{fmt('K19', valueAt('K19', c)?.value)}</td>
                  <td className="py-2 text-right tabular-nums text-text-muted">#{ranked.length - ranked.findIndex((r) => r.courthouse === c)} of {ranked.length}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="min-w-0 space-y-3">
          {linked.map((m) => (
            <div key={m.type}>
              <Label>
                {m.type} · {m.signals.length} matching comments
              </Label>
              <div className="space-y-1.5">
                {m.signals.map((s) => (
                  <Quote key={s.signalId} signal={s} />
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </SCard>
  );
}

/** "Which items failed most?" — the two item types the comments point at. */
export function FailedItemsCard() {
  const linked = MISMATCHES.map((m) => ({ ...m, signals: FEEDBACK.filter(m.test) }));
  return (
    <SCard title="Mismatches people reported, by item type" evidence={{ title: 'Mismatch comments', sourceIds: ['S15', 'S04', 'S05', 'S16'], signalIds: linked.flatMap((m) => m.signals.map((s) => s.signalId)) }}>
      <ul className="space-y-1.5 text-xs text-text">
        {linked.map((m) => (
          <li key={m.type} className="flex items-center justify-between gap-3 rounded-lg border border-border-subtle px-3 py-2">
            <span className="font-medium">{m.type}</span>
            <span className="text-text-muted">
              {m.signals.length} comments · {[...new Set(m.signals.map((s) => s.courthouse))].join(', ')}
            </span>
          </li>
        ))}
      </ul>
    </SCard>
  );
}
