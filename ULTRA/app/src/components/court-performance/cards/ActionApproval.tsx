import { useEffect, useId, useState, type ReactNode } from 'react';
import { CalendarDays, ClipboardCheck, FileText, GitBranch, History, Mail, Map as MapIcon, MessageSquare, Presentation, ShieldAlert, Ticket, type LucideIcon } from 'lucide-react';
import ActionCard from '@/components/cards/ActionCard';
import { ACTIONS, type ActionDef, type ActionType } from '@/data/sclac/_shared/actions';
import { signal, type Source } from '@/data/sclac/_shared/selectors';
import { approveAction, approverFor, dismissAction, draftAction, saveEdit, toggleEdit, useSclacState } from '@/components/court-performance/shared/store';
import { DataStatusPill, RowsButton, SCard } from '@/components/court-performance/shared/courtUi';

/**
 * An approval-gated action (spec §1.13), drawn with the platform's ActionCard:
 * the draft sits inside the card with its evidence, and Approve / Edit /
 * Dismiss decide it. Nothing runs until Approve (criterion 7); approval writes
 * the audit trail (criterion 8).
 */

const ICON: Record<ActionType, LucideIcon> = {
  slide: Presentation,
  email: Mail,
  meeting: CalendarDays,
  servicenow_ticket: Ticket,
  note: FileText,
  field_audit: ClipboardCheck,
  report: Mail,
  risk_review: ShieldAlert,
  roadmap: MapIcon,
  charter: FileText,
  teams: MessageSquare,
  routing: GitBranch,
};

/** The fields the previews read from an action's draft; each type's draft carries its own (actions.ts). */
interface ActionDraft {
  headline?: string;
  bullets?: string[];
  footer?: string;
  to?: string;
  subject?: string;
  body?: string;
  attachments?: string[];
  with?: string;
  duration?: string;
  agenda?: string[];
  number?: string;
  shortDescription?: string;
  assignmentGroup?: string;
  assignedTo?: string;
  priority?: string;
  kpi?: string;
  youSaid?: string;
  weDid?: string;
  item?: string;
  site?: string;
  due?: string;
  checklist?: string[];
  points?: string[];
  sources?: Array<Pick<Source, 'sourceId' | 'name' | 'status' | 'owner'>>;
  sections?: Array<[string, string]>;
  rules?: Array<[string, string]>;
}

export interface RowProps {
  label: ReactNode;
  children?: ReactNode;
}

const Row = ({ label, children }: RowProps) => (
  <div className="grid grid-cols-[110px_1fr] gap-2 py-0.5 text-xs">
    <span className="text-text-subtle">{label}</span>
    <span className="min-w-0 text-text">{children}</span>
  </div>
);

export interface BoxProps {
  children?: ReactNode;
}

const Box = ({ children }: BoxProps) => <div className="rounded-lg border border-border-subtle bg-surface p-3">{children}</div>;

export interface PreviewProps {
  action: ActionDef;
  edited?: string;
  status?: 'Draft' | 'Approved' | 'Dismissed';
  approver: string;
}

// The lists below (`d.bullets!` and the rest) are read only under the type whose draft carries them.
function Preview({ action, edited, status, approver }: PreviewProps) {
  const d = action.draft as ActionDraft;
  switch (action.type) {
    case 'slide':
      return (
        <div className="max-w-lg overflow-hidden rounded-lg border border-border-subtle">
          <div className="bg-brand px-4 pb-5 pt-4 text-white">
            <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-white/70">Strategic Plan · SET update</p>
            <p className="mt-1 text-[14px] font-semibold leading-snug">{edited ?? d.headline}</p>
            <ul className="mt-2 space-y-0.5 text-[11px] text-white/90">
              {d.bullets!.map((b) => (
                <li key={b}>• {b}</li>
              ))}
            </ul>
          </div>
          <p className="bg-surface-2 px-3 py-1 text-[10px] text-text-muted">{d.footer}</p>
        </div>
      );
    case 'email':
    case 'report':
      return (
        <Box>
          <Row label="To">{d.to}</Row>
          <Row label="Subject">{d.subject}</Row>
          <p className="mt-2 whitespace-pre-line border-t border-border-subtle pt-2 text-xs leading-relaxed text-text">{edited ?? d.body}</p>
          {d.attachments && <p className="mt-2 text-[11px] text-text-muted">Attached: {d.attachments.join(' · ')}</p>}
        </Box>
      );
    case 'teams':
      return (
        <Box>
          <Row label="To">{d.to}</Row>
          <p className="mt-2 border-t border-border-subtle pt-2 text-xs leading-relaxed text-text">{edited ?? d.body}</p>
        </Box>
      );
    case 'meeting':
      return (
        <Box>
          <Row label="With">{d.with}</Row>
          <Row label="When">{d.duration}</Row>
          {edited ? (
            <p className="mt-2 whitespace-pre-line text-xs text-text">{edited}</p>
          ) : (
            <ol className="mt-2 list-decimal space-y-0.5 pl-5 text-xs text-text">
              {d.agenda!.map((a) => (
                <li key={a}>{a}</li>
              ))}
            </ol>
          )}
        </Box>
      );
    case 'servicenow_ticket': {
      const signals = action.evidence.signalIds.map(signal);
      const state = status === 'Approved' ? 'New · assigned' : status === 'Dismissed' ? 'Not opened' : 'Draft';
      return (
        <div className="overflow-hidden rounded-lg border border-border-subtle bg-surface">
          <div className="flex items-center justify-between bg-[#293E40] px-3 py-1.5 text-white">
            <span className="text-[11px] font-semibold">ServiceNow · {d.number}</span>
            <span className="text-[10px] text-white/75">{state}</span>
          </div>
          <div className="p-3">
            <Row label="Short description">{edited ?? d.shortDescription}</Row>
            <Row label="Assignment group">{d.assignmentGroup}</Row>
            <Row label="Assigned to">{d.assignedTo}</Row>
            <Row label="Priority">{d.priority}</Row>
            <Row label="KPI affected">{d.kpi}</Row>
            <Row label="Approver">{approver}</Row>
            <p className="mt-2 text-[10px] font-bold uppercase tracking-wider text-text-subtle">Linked signals · {signals.length}</p>
            <ul className="mt-1 space-y-0.5">
              {signals.map((s) => (
                <li key={s.signalId} className="text-[11px] text-text-muted">
                  #{s.signalId} · {s.courthouse} · {s.channel}: “{s.text}”
                </li>
              ))}
            </ul>
          </div>
        </div>
      );
    }
    case 'note':
      return (
        <Box>
          <Row label="You said">{d.youSaid}</Row>
          <Row label="We did">
            <span className="rounded bg-warning/10 px-1 font-medium text-warning">{edited ?? d.weDid}</span>
          </Row>
        </Box>
      );
    case 'field_audit':
      return (
        <Box>
          <Row label="Site">{d.site}</Row>
          <Row label="Due">{d.due}</Row>
          {edited ? (
            <p className="mt-2 whitespace-pre-line text-xs text-text">{edited}</p>
          ) : (
            <ul className="mt-2 space-y-0.5 text-xs text-text">
              {d.checklist!.map((c) => (
                <li key={c}>☐ {c}</li>
              ))}
            </ul>
          )}
        </Box>
      );
    case 'risk_review':
      return (
        <Box>
          <Row label="Agenda item">{edited ?? d.item}</Row>
          <ul className="mt-1 space-y-0.5 text-xs text-text">
            {d.points!.map((p) => (
              <li key={p}>• {p}</li>
            ))}
          </ul>
        </Box>
      );
    case 'roadmap':
      return (
        <Box>
          <ul className="space-y-1">
            {d.sources!.map((s) => (
              <li key={s.sourceId} className="flex flex-wrap items-center justify-between gap-2 text-xs">
                <span className="text-text">
                  {s.sourceId} {s.name} <span className="text-text-subtle">· {s.owner}</span>
                </span>
                <DataStatusPill status={s.status} />
              </li>
            ))}
          </ul>
          {edited && <p className="mt-2 border-t border-border-subtle pt-2 text-xs text-text">{edited}</p>}
        </Box>
      );
    case 'charter':
      return (
        <Box>
          <dl className="space-y-1">
            {d.sections!.map(([k, v]) => (
              <Row key={k} label={k}>
                {v}
              </Row>
            ))}
          </dl>
          {edited && <p className="mt-2 border-t border-border-subtle pt-2 text-xs text-text">{edited}</p>}
        </Box>
      );
    case 'routing':
      return (
        <Box>
          {d.rules!.map(([k, v]) => (
            <Row key={k} label={k}>
              {v}
            </Row>
          ))}
          {edited && <p className="mt-2 border-t border-border-subtle pt-2 text-xs text-text">{edited}</p>}
        </Box>
      );
    default:
      return null;
  }
}

const editableText = (a: ActionDef) => {
  const d = a.draft as ActionDraft;
  return d.body ?? d.headline ?? d.shortDescription ?? d.weDid ?? d.item ?? (d.agenda || d.checklist || []).join('\n');
};

export interface ApprovalActionCardProps {
  actionId: string;
}

export function ApprovalActionCard({ actionId }: ApprovalActionCardProps) {
  const action = ACTIONS[actionId];
  const s = useSclacState();
  const status = s.actions[actionId];
  const editing = s.editing[actionId];
  const edited = s.edits[actionId];
  const [text, setText] = useState(edited ?? editableText(action) ?? '');
  const fieldId = useId();
  useEffect(() => {
    draftAction(actionId);
  }, [actionId]);
  const entry = s.audit.find((e) => e.actionId === actionId);
  const approver = approverFor(actionId);

  return (
    <ActionCard
      action={{ id: actionId, title: action.title, system: action.system, description: `On approval: ${action.lands}.` }}
      icon={ICON[action.type]}
      isConfirmed={status === 'Approved'}
      isDismissed={status === 'Dismissed'}
      confirmLabel="Approve"
      editLabel={editing ? 'Cancel edit' : 'Edit'}
      confirmedText={`Approved by ${approver}${entry ? ` at ${entry.at}` : ''}`}
      confirmedNote="Logged to the audit trail with its evidence."
      onConfirm={() => {
        if (editing) saveEdit(actionId, text);
        approveAction(actionId);
      }}
      onEdit={() => toggleEdit(actionId)}
      onDismiss={() => dismissAction(actionId)}
    >
      {editing ? (
        <div>
          <label htmlFor={fieldId} className="mb-1 block text-[11px] font-semibold text-text-subtle">
            Edit the draft
          </label>
          <textarea
            id={fieldId}
            value={text}
            onChange={(e) => setText(e.target.value)}
            rows={5}
            className="w-full rounded-lg border border-border p-2.5 text-xs text-text focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/20"
          />
          <button type="button" onClick={() => saveEdit(actionId, text)} className="mt-1.5 rounded-lg bg-surface-2 px-3 py-1 text-[11px] font-semibold text-text hover:bg-border">
            Save changes
          </button>
        </div>
      ) : (
        <Preview action={action} edited={edited} status={status} approver={approver} />
      )}
      {action.guard && <p className="mt-2 text-[11px] font-medium text-warning">{action.guard}</p>}
      <div className="mt-1.5 flex justify-end">
        <RowsButton title={action.title} kpiIds={action.evidence.kpiIds} sourceIds={action.evidence.sourceIds} signalIds={action.evidence.signalIds} />
      </div>
    </ActionCard>
  );
}

/** The audit trail: every approval, from signal to action, tied to a KPI. */
export function AuditTrail() {
  const { audit } = useSclacState();
  return (
    <SCard title="Audit trail" subtitle="Every approved action, with the evidence behind it." right={<History className="h-4 w-4 text-brand" aria-hidden="true" />}>
      {audit.length === 0 ? (
        <p className="text-xs text-text-muted">No actions approved yet.</p>
      ) : (
        <ol className="space-y-2">
          {audit.map((e) => (
            <li key={e.id} className="rounded-lg border border-border-subtle p-2.5">
              <p className="text-xs text-text">
                <span className="font-semibold tabular-nums">{e.at}</span> · {e.what}
                {e.edited && <span className="text-text-muted"> (edited before approval)</span>}
              </p>
              <p className="mt-0.5 text-[10.5px] text-text-subtle">
                {e.who} · {e.lands}
              </p>
              <p className="mt-0.5 text-[10.5px] text-text-subtle">
                Evidence: {[...e.evidence.sourceIds, ...e.evidence.kpiIds, ...e.evidence.signalIds.map((id) => `#${id}`)].join(' · ') || '—'}
              </p>
            </li>
          ))}
        </ol>
      )}
    </SCard>
  );
}
