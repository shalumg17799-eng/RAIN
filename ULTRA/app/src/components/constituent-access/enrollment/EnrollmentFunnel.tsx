/**
 * Enrollment funnel: bespoke type `mdh.enrollment_funnel` (tier 4).
 *
 * The invited-to-enrolled funnel across systems. Each stage is a label, a count
 * and one bar; between two stages, one plain line says how many were lost and
 * which system boundary they crossed. Nothing else, so it reads at a glance.
 *
 * Why not a catalog type: no catalog type draws ordered stages whose bars narrow
 * by count with the system boundary marked at each drop; chart draws series,
 * status_summary draws one bar of statuses, and current_state_diagram has no
 * counts.
 *
 * Props only: the persona's `answers()` passes JSON data. Colours from tokens.
 * Bars use a square-root scale so the last stage stays visible beside the first.
 */
import { ArrowDown } from 'lucide-react';
import type { Status } from '@core/contract/status';

export interface EnrollmentFunnelStage {
  id: string;
  label: string;
  count: number;
  /** Lost between the previous stage and this one. */
  lost?: number;
  /** What the loss was, in a few words ("lost before services"). */
  lostNote?: string;
  /** The system boundary the drop crosses ("E&E → LTSSMaryland"). */
  boundary?: string;
  /** How bad the drop is, in the status vocabulary. Only critical is coloured. */
  lossStatus?: Status;
}

export interface EnrollmentFunnelProps {
  title: string;
  subtitle?: string;
  stages: EnrollmentFunnelStage[];
  /** One closing line under the funnel. */
  footnote?: string;
}

const fmt = (n: number) => n.toLocaleString('en-US');

export default function EnrollmentFunnel({ title, subtitle, stages, footnote }: EnrollmentFunnelProps) {
  const top = stages[0]?.count || 1;
  return (
    <section className="rounded-xl border border-border bg-surface p-4" aria-label={title}>
      <h4 className="text-sm font-semibold text-text">{title}</h4>
      {subtitle ? <p className="mt-0.5 text-xs text-text-muted">{subtitle}</p> : null}

      <ol className="mt-4">
        {stages.map((stage, i) => {
          const width = Math.max(3, Math.sqrt(stage.count / top) * 100);
          const last = i === stages.length - 1;
          const critical = stage.lossStatus === 'critical';
          return (
            <li key={stage.id}>
              {i > 0 && stage.lost != null ? (
                <p className={`my-2 flex items-center gap-1.5 text-xs ${critical ? 'font-semibold text-critical-700' : 'text-text-muted'}`}>
                  <ArrowDown className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <span>
                    {fmt(stage.lost)} {stage.lostNote ?? 'lost'}
                    {stage.boundary ? <span className="font-normal text-text-subtle"> · {stage.boundary}</span> : null}
                  </span>
                </p>
              ) : null}
              <div className="flex items-baseline justify-between gap-3">
                <span className="text-xs font-semibold text-text">{stage.label}</span>
                <span className="text-sm font-bold tabular-nums text-text">{fmt(stage.count)}</span>
              </div>
              {/* An SVG rect takes a percentage width without an inline style. */}
              <svg className="mt-1 block h-5 w-full" aria-hidden="true">
                <rect width={`${width}%`} height="100%" rx="5" className={last ? 'fill-brand' : 'fill-brand/60'} />
              </svg>
            </li>
          );
        })}
      </ol>

      {footnote ? <p className="mt-3 text-[11px] text-text-subtle">{footnote}</p> : null}
    </section>
  );
}
