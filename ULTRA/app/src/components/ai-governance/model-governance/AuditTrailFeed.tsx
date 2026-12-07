import { useEffect, useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Shield, ArrowRight, History, CheckCircle2, AlertTriangle, type LucideIcon } from 'lucide-react';
import { loadAuditTrail } from '@/lib/confidence';
import { EVENTS } from '@core/contract/events';
import { now } from '@core/clock';

/** One audit event: a governance fixture entry, or a live escalation from this session. */
export interface AuditEntry {
  auditId: string;
  timestamp?: string;
  /** `auto-escalation`, `watch-list` or `scheduled-validation`; anything else draws as an escalation. */
  kind?: string;
  persona?: string;
  personaName?: string | null;
  score?: number;
  reason?: string | null;
  route_to?: string | null;
  outcome?: string | null;
}

function dedupe(list: ReadonlyArray<AuditEntry | null | undefined>): AuditEntry[] {
  const seen = new Set<string>();
  const out: AuditEntry[] = [];
  for (const e of list) {
    if (e?.auditId && !seen.has(e.auditId)) {
      seen.add(e.auditId);
      out.push(e);
    }
  }
  return out;
}

function relativeTime(iso: string | undefined) {
  if (!iso) return '';
  const t = new Date(iso).getTime();
  const nowMs = now();
  const diff = Math.max(0, nowMs - t);
  const m = Math.floor(diff / 60000);
  if (m < 1) return 'just now';
  if (m < 60) return `${m}m ago`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h}h ago`;
  const d = Math.floor(h / 24);
  return `${d}d ago`;
}

const kindConfig: Record<string, { Icon: LucideIcon; color: string; bg: string; label: string }> = {
  'auto-escalation': { Icon: AlertTriangle, color: 'text-critical-800', bg: 'bg-critical-50', label: 'Escalation' },
  'watch-list': { Icon: History, color: 'text-warning-800', bg: 'bg-warning-50', label: 'Watch' },
  'scheduled-validation': { Icon: CheckCircle2, color: 'text-success-800', bg: 'bg-success-50', label: 'Validation' },
};

export interface AuditTrailFeedProps {
  /** The persona's recorded audit events, merged under this session's live escalations. */
  baseEntries?: AuditEntry[];
}

export default function AuditTrailFeed({ baseEntries = [] }: AuditTrailFeedProps) {
  const [live, setLive] = useState<AuditEntry[]>(() => loadAuditTrail());

  useEffect(() => {
    const onEsc = (e: Event) => {
      setLive((prev) => dedupe([(e as CustomEvent<AuditEntry | undefined>).detail, ...prev]));
    };
    window.addEventListener(EVENTS.nfcuEscalation, onEsc);
    return () => window.removeEventListener(EVENTS.nfcuEscalation, onEsc);
  }, []);

  const merged = useMemo(() => {
    return dedupe([...live, ...baseEntries]).slice(0, 12);
  }, [live, baseEntries]);

  return (
    <div className="rounded-xl bg-surface border border-border-subtle p-4 shadow-[0_1px_3px_rgba(0,0,0,0.04)]">
      <div className="flex items-center gap-1.5 mb-3">
        <Shield className="w-3.5 h-3.5 text-text-subtle" />
        <div className="text-[9px] uppercase tracking-wider font-bold text-text-subtle">Audit Trail · Last 12 Events</div>
      </div>

      <ul className="space-y-2.5 max-h-[360px] overflow-y-auto pr-1 scrollbar-sleek">
        <AnimatePresence initial={false}>
          {merged.map((entry) => {
            const kind = kindConfig[entry.kind ?? ''] || kindConfig['auto-escalation'];
            const Icon = kind.Icon;
            return (
              <motion.li
                key={entry.auditId}
                initial={{ opacity: 0, y: -6 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.25, ease: 'easeOut' }}
                className="rounded-lg border border-border-subtle px-3 py-2.5 hover:border-border"
              >
                <div className="flex items-start gap-2.5">
                  <div className={`w-6 h-6 rounded-md flex items-center justify-center flex-shrink-0 ${kind.bg}`}>
                    <Icon className={`w-3.5 h-3.5 ${kind.color}`} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-[11px] font-mono text-brand">{entry.auditId}</p>
                      <span className="text-[10px] text-text-subtle">{relativeTime(entry.timestamp)}</span>
                    </div>
                    <div className="flex items-center gap-2 mt-1">
                      <span className={`text-[9px] uppercase font-bold px-1.5 py-0.5 rounded ${kind.color} ${kind.bg}`}>
                        {kind.label}
                      </span>
                      <span className="text-[11px] font-semibold text-text truncate">
                        {entry.personaName || entry.persona} · {entry.score}% confidence
                      </span>
                    </div>
                    {entry.reason && (
                      <p className="text-[11px] text-text-muted mt-1 leading-relaxed">{entry.reason}</p>
                    )}
                    {entry.route_to && (
                      <p className="text-[11px] text-text-muted mt-1 inline-flex items-center gap-1">
                        <ArrowRight className="w-3 h-3 text-text-subtle" />
                        Routed to <span className="font-medium text-text-muted">{entry.route_to}</span>
                      </p>
                    )}
                    {entry.outcome && (
                      <p className="text-[11px] text-success-700 mt-1 leading-relaxed">
                        <span className="font-semibold">Outcome:</span> {entry.outcome}
                      </p>
                    )}
                  </div>
                </div>
              </motion.li>
            );
          })}
        </AnimatePresence>

        {merged.length === 0 && (
          <li className="text-[11px] text-text-subtle text-center py-4">No audit events recorded yet.</li>
        )}
      </ul>
    </div>
  );
}
