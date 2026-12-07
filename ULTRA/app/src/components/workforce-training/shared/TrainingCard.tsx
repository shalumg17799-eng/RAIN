import type { ReactNode } from 'react';
import IllustrativeDataChip, { ProvenanceLine } from '@/components/common/IllustrativeDataChip';

export interface TrainingCardProps {
  eyebrow?: ReactNode;
  title?: ReactNode;
  intro?: ReactNode;
  children?: ReactNode;
  footer?: ReactNode;
  illustrative?: boolean;
  illustrativeNote?: string;
  source?: string;
  freshness?: string;
  className?: string;
}

/**
 * The card shell every workforce-training card sits in.
 *
 * Same convention as AMISA's shell: Ultra has no generic card primitive, so each
 * client owns one, and the illustrative chip is part of the shell rather than
 * something each card remembers to add. Corven is a fictional composite, so
 * every figure on every card is invented: the chip says so beside the numbers,
 * not only on the Data Sources screen.
 */
export default function TrainingCard({
  eyebrow,
  title,
  intro,
  children,
  footer,
  illustrative = true,
  illustrativeNote = 'Illustrative — Corven Energy is a fictional composite and every figure is authored for this demo.',
  source,
  freshness,
  className = '',
}: TrainingCardProps) {
  return (
    <div className={`rounded-xl border border-border bg-surface p-4 ${className}`}>
      {(eyebrow || illustrative) && (
        <div className="mb-2 flex items-start justify-between gap-3">
          {eyebrow ? (
            <p className="text-[10.5px] font-semibold uppercase tracking-[0.08em] text-text-muted">{eyebrow}</p>
          ) : (
            <span />
          )}
          {illustrative && <IllustrativeDataChip size="sm" note={illustrativeNote} />}
        </div>
      )}
      {title && <h3 className="mb-1 text-[15px] font-semibold leading-snug text-text">{title}</h3>}
      {intro && <p className="mb-3 text-[13px] leading-relaxed text-text-muted">{intro}</p>}
      {children}
      {(footer || source || freshness) && (
        <div className="mt-3 space-y-1.5 border-t border-border-subtle pt-3">
          {footer}
          <ProvenanceLine source={source} freshness={freshness} />
        </div>
      )}
    </div>
  );
}
