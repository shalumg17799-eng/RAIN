import { useState } from 'react';
import { CheckCircle2, FileSearch, PencilLine, Send } from 'lucide-react';
import { ACTIONS } from '@/data/lyte-fiber/_shared/actions';
import type { DraftAction } from '@/data/lyte-fiber/_shared/actions';
import { approve, useLyteState } from './store';
import { GroupLabel, CardShell, Pill } from './kit';

/**
 * Drafted actions with Approve, Edit and View evidence (spec Steps 5 and 9).
 * Approve records the decision in the Lyte store, so the Churn page and the
 * other leaders' views show it too. Edit opens the draft's fields for a change
 * of wording; View evidence shows what the draft rests on. Nothing is sent
 * anywhere: the demo stops at the approval (plan D11).
 */
export interface DraftActionsProps {
  ids: string[];
  points?: string[];
  title?: string;
}

function ActionCard({ action }: { action: DraftAction }) {
  const { approved } = useLyteState();
  const [panel, setPanel] = useState<'none' | 'edit' | 'evidence'>('none');
  const [details, setDetails] = useState(action.details);
  const done = Boolean(approved[action.id]);
  const toggle = (p: 'edit' | 'evidence') => setPanel((cur) => (cur === p ? 'none' : p));

  return (
    <li className={`flex flex-col rounded-xl border p-3 ${done ? 'border-success/35 bg-success-subtle/50' : 'border-border bg-surface'}`}>
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div className="min-w-0">
          <p className="text-[10.5px] font-bold uppercase tracking-[0.08em] text-text-subtle">{action.kind}</p>
          <p className="text-[13.5px] font-semibold leading-snug text-text">{action.title}</p>
        </div>
        {done ? <Pill tone="good">Approved</Pill> : <Pill tone="info">Draft, awaiting approval</Pill>}
      </div>
      <p className="mt-1 text-[12.5px] leading-snug text-text-muted">{action.summary}</p>
      <p className="mt-1 inline-flex items-center gap-1 text-[11.5px] text-text-subtle">
        <Send className="h-3 w-3" aria-hidden="true" />
        {action.system}
      </p>
      {action.modeled && <p className="mt-1 text-[11.5px] italic text-text-subtle">{action.modeled}</p>}

      {panel === 'edit' && (
        <div className="mt-2 space-y-2 rounded-lg border border-border-subtle bg-surface-2/60 p-2.5">
          {details.map((d, i) => (
            <label key={d.label} className="block text-[11px] font-semibold text-text-subtle">
              {d.label}
              <input
                value={d.value}
                disabled={done}
                onChange={(e) => setDetails((cur) => cur.map((x, j) => (j === i ? { ...x, value: e.target.value } : x)))}
                className="mt-0.5 block w-full rounded-md border border-border bg-surface px-2 py-1 text-[12.5px] font-normal text-text disabled:opacity-70"
              />
            </label>
          ))}
          <p className="text-[11px] text-text-subtle">{done ? 'Approved drafts are locked.' : 'Changes stay with this draft until you approve it.'}</p>
        </div>
      )}
      {panel === 'evidence' && (
        <div className="mt-2 rounded-lg border border-border-subtle bg-surface-2/60 p-2.5">
          <GroupLabel>Evidence</GroupLabel>
          <ul className="space-y-1 text-[12px] text-text-muted">
            {action.evidence.map((e) => (
              <li key={e} className="flex gap-1.5">
                <span aria-hidden="true" className="mt-[6px] h-1 w-1 flex-shrink-0 rounded-full bg-text-subtle" />
                {e}
              </li>
            ))}
          </ul>
        </div>
      )}
      <div className="mt-auto flex flex-wrap gap-1.5 pt-2.5">
        <button
          type="button"
          disabled={done}
          onClick={() => approve(action.id)}
          className="inline-flex items-center gap-1 rounded-lg bg-brand px-2.5 py-1 text-[12px] font-semibold text-brand-fg hover:opacity-90 disabled:cursor-default disabled:bg-success-700"
        >
          <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
          {done ? 'Approved' : 'Approve'}
        </button>
        <button
          type="button"
          aria-expanded={panel === 'edit'}
          onClick={() => toggle('edit')}
          className="inline-flex items-center gap-1 rounded-lg border border-border px-2.5 py-1 text-[12px] font-semibold text-text hover:bg-surface-2"
        >
          <PencilLine className="h-3.5 w-3.5" aria-hidden="true" />
          Edit
        </button>
        <button
          type="button"
          aria-expanded={panel === 'evidence'}
          onClick={() => toggle('evidence')}
          className="inline-flex items-center gap-1 rounded-lg border border-border px-2.5 py-1 text-[12px] font-semibold text-text hover:bg-surface-2"
        >
          <FileSearch className="h-3.5 w-3.5" aria-hidden="true" />
          View evidence
        </button>
      </div>
    </li>
  );
}

export function ActionList({ ids }: { ids: string[] }) {
  const actions = ids.map((id) => ACTIONS[id]).filter(Boolean);
  return (
    <ul className={`grid gap-2.5 ${actions.length > 1 ? 'md:grid-cols-2' : ''} ${actions.length > 2 ? 'xl:grid-cols-3' : ''}`}>
      {actions.map((a) => (
        <ActionCard key={a.id} action={a} />
      ))}
    </ul>
  );
}

export default function DraftActions({ ids, points, title = 'Ready for your approval' }: DraftActionsProps) {
  return (
    <CardShell eyebrow="Drafted actions" title={title} points={points}>
      <ActionList ids={ids} />
    </CardShell>
  );
}
