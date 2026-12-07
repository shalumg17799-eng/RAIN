import type { ComponentType, ReactNode } from 'react';
import { FileLock2, GraduationCap, MessageSquare, MonitorPlay, Smartphone } from 'lucide-react';
import { pctWidth } from './widths';

/**
 * Small pieces several workforce-training cards share. Components rather than
 * strings so the same fact reads identically on every card that shows it.
 */

type IconLike = ComponentType<{ className?: string; 'aria-hidden'?: boolean | 'true' }>;

export type MetaTone = 'default' | 'good' | 'bad';

/** A labelled value tile — "Goes to · 289 people". */
export function Meta({ icon: Icon, label, value, tone = 'default' }: { icon?: IconLike; label: ReactNode; value: ReactNode; tone?: MetaTone }) {
  const valueTone = tone === 'good' ? 'text-success' : tone === 'bad' ? 'text-critical' : 'text-text';
  return (
    <div className="min-w-0 rounded-lg border border-border-subtle bg-surface-2 px-3 py-2">
      <div className="flex items-center gap-1.5">
        {Icon && <Icon className="h-3.5 w-3.5 flex-shrink-0 text-text-subtle" aria-hidden="true" />}
        <span className="truncate text-[10.5px] font-medium uppercase tracking-[0.06em] text-text-muted">{label}</span>
      </div>
      <p className={`mt-0.5 text-[13px] font-semibold leading-snug ${valueTone}`}>{value}</p>
    </div>
  );
}

export type PillTone = 'good' | 'warn' | 'bad' | 'info' | 'muted';

const PILL_TONES: Record<PillTone, string> = {
  good: 'border-success/30 bg-success/[0.08] text-success',
  warn: 'border-warning/35 bg-warning/[0.09] text-warning',
  bad: 'border-critical/30 bg-critical/[0.07] text-critical',
  info: 'border-brand/25 bg-brand/[0.07] text-brand',
  muted: 'border-border bg-surface-2 text-text-muted',
};

/** A status pill. */
export function Pill({ tone = 'muted', children }: { tone?: PillTone; children?: ReactNode }) {
  return (
    <span
      className={`inline-flex items-center whitespace-nowrap rounded-full border px-2 py-0.5 text-[10.5px] font-semibold ${PILL_TONES[tone]}`}
    >
      {children}
    </span>
  );
}

export type Channel = 'conversation' | 'course-player' | 'phone' | 'lms-scorm';

const CHANNEL_ICONS: Record<Channel, IconLike> = {
  conversation: MessageSquare,
  'course-player': MonitorPlay,
  phone: Smartphone,
  'lms-scorm': GraduationCap,
};

/**
 * Delivery badges: the channels a piece of training can reach someone by.
 * Labels come from the caller (`CHANNEL_LABELS`), so the dashboard, the phone
 * and the LMS name a channel the same way.
 */
export function ChannelBadges({
  channels,
  labels,
  className = '',
}: {
  channels: ReadonlyArray<Channel>;
  labels: Readonly<Record<Channel, string>>;
  className?: string;
}) {
  return (
    <ul className={`flex flex-wrap items-center gap-1 ${className}`} aria-label="Available in">
      {channels.map((c) => {
        const Icon = CHANNEL_ICONS[c];
        return (
          <li
            key={c}
            className="inline-flex items-center gap-1 rounded-md border border-border bg-surface px-1.5 py-0.5 text-[10.5px] font-medium text-text-muted"
          >
            {Icon && <Icon className="h-3 w-3 text-text-subtle" aria-hidden="true" />}
            {labels[c]}
          </li>
        );
      })}
    </ul>
  );
}

export type BarTone = 'brand' | 'good' | 'warn' | 'bad';

const BAR_FILL: Record<BarTone, string> = { brand: 'bg-brand', good: 'bg-success', warn: 'bg-warning', bad: 'bg-critical' };

/** A horizontal bar for a 0–100 value. */
export function Bar({ pct, tone = 'brand', className = '' }: { pct: number; tone?: BarTone; className?: string }) {
  return (
    <div className={`h-2 w-full overflow-hidden rounded-full bg-surface-2 ring-1 ring-inset ring-border-subtle ${className}`}>
      <div className={`h-full rounded-full ${BAR_FILL[tone]}`} style={pctWidth(pct)} />
    </div>
  );
}

/**
 * "Approved by … · timestamp · Audit trail recorded". The demo clock is fixed,
 * so the timestamp is a string. The AI generated; a named human decided.
 */
export function AppliedByRow({ who, action = 'Approved', at }: { who: ReactNode; action?: string; at: ReactNode }) {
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
