import { useId, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { CalendarDays, FileText, Mail, MessageSquare, Presentation, Ticket, type LucideIcon } from 'lucide-react';
import ActionCard from '@/components/cards/ActionCard';
import { TRACKER_ACTIONS, type TrackerAction, type TrackerFlow, type TrackerPoint } from '@/data/sclac/transformation/flows';
import { DATA_MONTH } from '@/data/sclac/transformation/tables';
import { tiles } from '@/data/sclac/transformation/selectors';
import { OpenView } from '@/components/court-performance/kpi/inline';
import { StatusBadge } from './transformationParts';
import { approveAction, dismissAction, openDrawer, saveActionEdit, toggleActionEdit, useTrackerState } from './store';
import type { TrackerDrawer } from './RecordsDrawer';

/**
 * What a tracker answer shows under it: the banner, the records it cites
 * (each opens the records drawer on the tab), and its suggested action as a
 * draft that runs only once approved (spec §6).
 */

/** store.js is untyped JS: the part of its state an action draft reads. */
interface ActionState {
  actions: Record<string, 'Draft' | 'Approved' | 'Dismissed' | undefined>;
  edits: Record<string, string | undefined>;
  editing: Record<string, boolean | undefined>;
  log: { id: string; at: string; what: string; edited: boolean }[];
}

const ICONS: Record<TrackerAction['system'], LucideIcon> = { PowerPoint: Presentation, Outlook: Mail, Calendar: CalendarDays, Teams: MessageSquare, ServiceNow: Ticket, Word: FileText };
const SENT_BY: Record<TrackerAction['system'], string> = {
  PowerPoint: 'On approval: added to the SET deck as a draft slide.',
  Outlook: 'On approval: sent from Outlook.',
  Calendar: 'On approval: the invitation is sent from Outlook with its agenda.',
  Teams: 'On approval: posted in Teams.',
  ServiceNow: 'On approval: a ServiceNow item is created (mock-up).',
  Word: 'On approval: saved and shared with the owners.',
};

function Slide() {
  return (
    <div className="overflow-hidden rounded-lg border border-border">
      <div className="bg-[#1F303E] px-3 py-2 text-white">
        <p className="text-[13px] font-bold">Strategy and Transformation KPIs, {DATA_MONTH}</p>
      </div>
      <ul className="divide-y divide-border-subtle bg-surface">
        {tiles().map((t) => (
          <li key={t.meta.id} className="flex items-center gap-2 px-3 py-1 text-[11.5px]">
            <span className="min-w-0 flex-1 truncate text-text">{t.meta.name}</span>
            <span className="w-12 text-right font-bold tabular-nums text-text">{t.display}</span>
            <span className="w-20 text-right text-text-muted">tgt {t.meta.targetLabel.replace(' of 5', '')}</span>
            <StatusBadge status={t.status} />
          </li>
        ))}
      </ul>
    </div>
  );
}

export interface ActionDraftProps {
  id: string;
}

export function ActionDraft({ id }: ActionDraftProps) {
  const a = TRACKER_ACTIONS[id];
  const s = useTrackerState() as ActionState;
  const status = s.actions[id] ?? 'Draft';
  const editing = !!s.editing[id];
  const body = s.edits[id] ?? a.body;
  const [text, setText] = useState(body);
  const fieldId = useId();
  const entry = s.log.find((e) => e.id === id);
  return (
    <ActionCard
      action={{ id, title: a.title, system: a.system, description: SENT_BY[a.system] }}
      icon={ICONS[a.system]}
      isConfirmed={status === 'Approved'}
      isDismissed={status === 'Dismissed'}
      confirmLabel="Approve"
      editLabel={editing ? 'Cancel edit' : 'Edit'}
      confirmedText={`Approved${entry ? ` at ${entry.at}` : ''}. ${a.done}.`}
      confirmedNote="Logged with the records it cites."
      confirmedTextClassName="text-success"
      onConfirm={() => {
        if (editing) saveActionEdit(id, text);
        approveAction(id, a.done);
      }}
      onEdit={() => toggleActionEdit(id)}
      onDismiss={() => dismissAction(id)}
    >
      <div className="space-y-2">
        <p className="text-[11px] font-semibold text-warning">Draft: nothing is sent until you approve.</p>
        {a.slide && <Slide />}
        {editing ? (
          <div>
            <label htmlFor={fieldId} className="mb-1 block text-[11px] font-semibold text-text-muted">
              Edit the draft
            </label>
            <textarea id={fieldId} value={text} onChange={(e) => setText(e.target.value)} rows={6} className="w-full rounded-lg border border-border p-2.5 text-xs text-text focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/20" />
            <button type="button" onClick={() => saveActionEdit(id, text)} className="mt-1.5 rounded-lg bg-surface-2 px-3 py-1 text-[11px] font-semibold text-text hover:bg-border">
              Save changes
            </button>
          </div>
        ) : (
          <div className="rounded-lg border border-border-subtle bg-surface p-3">
            <p className="text-[11px] text-text-muted">To: {a.to}</p>
            <p className="text-[11px] text-text-muted">Subject: {a.subject}</p>
            <p className="mt-1.5 whitespace-pre-line text-xs leading-relaxed text-text">{body}</p>
          </div>
        )}
      </div>
    </ActionCard>
  );
}

/** The answer's key points: the detail behind its one-sentence lead, as scannable bullets. */
export interface KeyPointsProps {
  points?: TrackerPoint[];
}

function KeyPoints({ points }: KeyPointsProps) {
  if (!points?.length) return null;
  return (
    <ul className="space-y-1.5" aria-label="Key points">
      {points.map((p) => (
        <li key={typeof p === 'string' ? p : p.label} className="flex gap-2 text-[12px] leading-snug text-text">
          <span className="mt-[6px] h-1.5 w-1.5 flex-shrink-0 rounded-full bg-brand" aria-hidden="true" />
          {typeof p === 'string' ? (
            <span className="min-w-0">{p}</span>
          ) : (
            <span className="min-w-0">
              <span className="font-semibold">{p.label}:</span>
              <span className="mt-1 flex flex-wrap gap-1">
                {p.items.map((it) => (
                  <span key={it} className="rounded-md border border-border-subtle bg-surface-2 px-1.5 py-0.5 text-[11.5px] tabular-nums">
                    {it}
                  </span>
                ))}
              </span>
            </span>
          )}
        </li>
      ))}
    </ul>
  );
}

/** Key points, cited records and tables, then the draft. */
export interface TrackerAnswerCardProps {
  flow: TrackerFlow;
  inPanel?: boolean;
}

export default function TrackerAnswerCard({ flow, inPanel }: TrackerAnswerCardProps) {
  const t = flow.tracker;
  const navigate = useNavigate();
  const location = useLocation();
  const open = (drawer: TrackerDrawer) => {
    if (location.pathname !== '/transformation') navigate('/transformation');
    openDrawer(drawer);
  };
  return (
    <div className="@container space-y-2.5">
      <div className="space-y-2 rounded-lg border border-border-subtle bg-surface p-2.5">
        <KeyPoints points={flow.points} />
        {t.cites.length > 0 && (
          <div className="flex flex-wrap items-center gap-1.5 text-[11.5px]">
            <span className="font-semibold text-text-muted">Records cited:</span>
            {t.cites.map((c) => (
              <button key={c} type="button" onClick={() => open({ kind: 'records', ids: [c], title: `Cited record: ${c}` })} className="rounded-full border border-brand/30 bg-brand/[0.05] px-2 py-0.5 font-semibold text-brand hover:bg-brand/10 focus-visible:outline focus-visible:outline-2 focus-visible:outline-brand">
                {c}
              </button>
            ))}
            {t.cites.length > 1 && (
              <button type="button" onClick={() => open({ kind: 'records', ids: t.cites, title: 'Cited records' })} className="font-semibold text-brand underline-offset-2 hover:underline">
                Open all
              </button>
            )}
          </div>
        )}
        <p className="text-[11.5px] text-text-muted">
          <span className="font-semibold">From:</span> {t.tables.join('; ')}
        </p>
      </div>
      {t.action && <ActionDraft id={t.action} />}
      <OpenView view={flow.view} quiet={inPanel} />
    </div>
  );
}
