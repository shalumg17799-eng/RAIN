import { CheckCircle2, AlertTriangle, XCircle, RefreshCw } from 'lucide-react';
import { now } from '@core/clock';

/**
 * Component state → styling, in one place so the fleet table, the detail header,
 * the state timeline and the health bars can never disagree about what
 * "degraded" looks like.
 *
 * These four states come from the observability API (ui_api_docs.md) and are
 * new to this codebase — SignalCard/InsightMiniCard speak severity
 * (critical/warning/review/healthy), which is a different vocabulary for a
 * different purpose. Deliberately kept separate rather than forced together.
 *
 * Raw Tailwind palette classes match every sibling component; the semantic
 * --color-success/warning/critical tokens exist but are unused repo-wide, and
 * this page isn't the place to start that migration.
 */
export const STATE_STYLES = {
  healthy: {
    label: 'Healthy',
    icon: CheckCircle2,
    text: 'text-success-700',
    pill: 'bg-success-50 text-success-800 border border-success-200',
    dot: 'bg-success-500',
    bar: 'bg-success-500',
    row: 'hover:bg-surface-2/50',
    gauge: 'green',
  },
  degraded: {
    label: 'Degraded',
    icon: AlertTriangle,
    text: 'text-warning-700',
    pill: 'bg-warning-50 text-warning-800 border border-warning-200',
    dot: 'bg-warning-500',
    bar: 'bg-warning-500',
    row: 'bg-warning-50/40 hover:bg-warning-50/70',
    gauge: 'amber',
  },
  failed: {
    label: 'Failed',
    icon: XCircle,
    text: 'text-critical-700',
    pill: 'bg-critical-50 text-critical-800 border border-critical-200',
    dot: 'bg-critical-500',
    bar: 'bg-critical-500',
    row: 'bg-critical-50/40 hover:bg-critical-50/70',
    gauge: 'red',
  },
  recovering: {
    label: 'Recovering',
    icon: RefreshCw,
    text: 'text-info-700',
    pill: 'bg-info-50 text-info-800 border border-info-200',
    dot: 'bg-info-500',
    bar: 'bg-info-500',
    row: 'bg-info-50/40 hover:bg-info-50/70',
    gauge: 'amber',
  },
};

/** Case-insensitive, defaulting to healthy — mirrors styleForSeverity's contract. */
export function styleForState(state) {
  return STATE_STYLES[String(state ?? '').toLowerCase()] || STATE_STYLES.healthy;
}

/** Non-healthy first, so an incident sorts to the top of its group. */
export const STATE_PRIORITY = { failed: 0, degraded: 1, recovering: 2, healthy: 3 };

/** Layer health % → gauge status band. Lives here, not in the gauge component,
 *  so that file only exports a component (react-refresh/only-export-components). */
export function statusForScore(score) {
  if (score >= 90) return 'green';
  if (score >= 75) return 'amber';
  return 'red';
}

/** Relative time for the event log. Same shape as AuditTrailFeed's helper. */
export function relativeTime(iso) {
  if (!iso) return '';
  const diff = Math.max(0, now() - new Date(iso).getTime());
  const s = Math.floor(diff / 1000);
  if (s < 60) return `${s}s ago`;
  const m = Math.floor(s / 60);
  if (m < 60) return `${m}m ago`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h}h ago`;
  return `${Math.floor(h / 24)}d ago`;
}

/** 14:32:08 — the log shows clock time; the header shows relative. */
export function clockTime(iso) {
  if (!iso) return '';
  return new Date(iso).toLocaleTimeString('en-US', { hour12: false });
}
