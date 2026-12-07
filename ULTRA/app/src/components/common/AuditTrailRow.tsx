import { FileLock2 } from 'lucide-react';

export interface AuditTrailRowProps {
  /** What was done, e.g. "Approved" or "Submitted for approval". */
  action: string;
  /** Who did it. */
  who: string;
  /** When, as display text. */
  at: string;
}

/** One line of governance: who did what and when, with the audit trail noted. */
export default function AuditTrailRow({ action, who, at }: AuditTrailRowProps) {
  return (
    <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[11px] text-text-muted">
      <FileLock2 className="h-3.5 w-3.5 flex-shrink-0 text-text-subtle" aria-hidden="true" />
      <span>
        {action} by <span className="font-semibold text-text">{who}</span>
      </span>
      <span className="text-text-subtle" aria-hidden="true">·</span>
      <span>{at}</span>
      <span className="text-text-subtle" aria-hidden="true">·</span>
      <span>Audit trail recorded</span>
    </div>
  );
}
