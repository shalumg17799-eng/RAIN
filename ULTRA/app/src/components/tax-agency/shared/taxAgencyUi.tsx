import { useEffect, useId, useRef } from 'react';
import type { MouseEventHandler, ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { X } from 'lucide-react';

/**
 * The Comptroller tenant's furniture: a pill, a dialog, and two buttons. Ultra
 * has no generic card or modal — the convention is one per client — so this is
 * this tenant's, kept in one file because each piece is small.
 */

export type PillTone = 'neutral' | 'brand' | 'info' | 'success' | 'warning' | 'critical';

export interface PillProps {
  tone?: PillTone;
  children?: ReactNode;
  className?: string;
  title?: string;
}

/** Small status pill for checklists and records. */
export function Pill({ tone = 'neutral', children, className = '', title = undefined }: PillProps) {
  const tones: Record<PillTone, string> = {
    neutral: 'border-border bg-surface-2 text-text-muted',
    brand: 'border-brand/25 bg-brand/[0.06] text-brand',
    info: 'border-info/30 bg-info/[0.08] text-info',
    success: 'border-success/30 bg-success/[0.08] text-success',
    warning: 'border-warning/30 bg-warning/[0.08] text-warning',
    critical: 'border-critical/25 bg-critical/[0.06] text-critical',
  };
  return (
    <span title={title} className={`inline-flex items-center gap-1 whitespace-nowrap rounded-full border px-2 py-0.5 text-[11.5px] font-semibold ${tones[tone]} ${className}`}>
      {children}
    </span>
  );
}

/**
 * Dialog shell — copied from DoIT's rather than imported, so a change to the
 * VOCE dialogs can never alter this tenant's mid-demo. Portals to body, closes
 * on Escape and backdrop click, restores focus and locks scroll. Centred with
 * `my-auto` rather than `items-center`: a flex-centred panel taller than the
 * screen overflows upward, and its top can never be scrolled to.
 */
export interface CmModalProps {
  eyebrow?: ReactNode;
  title?: ReactNode;
  children?: ReactNode;
  actions?: ReactNode;
  onClose?: () => void;
  /** `true` for a wide panel, `'xl'` for the widest. */
  wide?: boolean | 'xl';
}

export function CmModal({ eyebrow, title, children, actions, onClose, wide = false }: CmModalProps) {
  const titleId = useId();
  const panelRef = useRef<HTMLDivElement>(null);
  const restoreTo = useRef<Element | null>(null);
  // Callers pass an inline `onClose`, which is a new function every render.
  // Depending on it would re-run the effect on every render — and a playing
  // video re-renders every frame — yanking focus back to the panel and
  // re-binding Escape each time. Read it through a ref and mount once.
  const onCloseRef = useRef(onClose);
  useEffect(() => {
    onCloseRef.current = onClose;
  });

  useEffect(() => {
    restoreTo.current = document.activeElement;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        onCloseRef.current?.();
      }
    };
    window.addEventListener('keydown', onKey);
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    // A child can name the first focus target with `data-autofocus` (a text box
    // to type into, a confirm button). This runs after the children mount, so
    // focusing here is the last word — a child's own focus call would be undone.
    const first = panelRef.current?.querySelector<HTMLElement>('[data-autofocus]');
    (first || panelRef.current)?.focus({ preventScroll: true });
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = previousOverflow;
      if (restoreTo.current instanceof HTMLElement) restoreTo.current.focus({ preventScroll: true });
    };
  }, []);

  return createPortal(
    <div
      role="presentation"
      onClick={(e) => {
        if (e.target === e.currentTarget) onCloseRef.current?.();
      }}
      className="fixed inset-0 z-[2147483100] flex items-start justify-center overflow-y-auto bg-[rgba(6,30,36,0.62)] p-3 sm:p-6"
    >
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        tabIndex={-1}
        className={`relative my-auto w-full ${wide === 'xl' ? 'max-w-7xl' : wide ? 'max-w-5xl' : 'max-w-lg'} overflow-hidden rounded-2xl border border-border bg-surface shadow-[0_24px_60px_-18px_rgba(0,0,0,0.55)] outline-none`}
      >
        {/* Every dialog can be dismissed from the corner, as well as by Escape,
            the backdrop or its own Cancel. aria-label, not text, so fireChip
            can never mistake it for a chip. */}
        <button
          type="button"
          onClick={() => onCloseRef.current?.()}
          aria-label="Close dialog"
          className="absolute right-3 top-3 z-10 inline-flex h-8 w-8 items-center justify-center rounded-lg text-text-muted transition-colors hover:bg-surface-2 hover:text-text focus-visible:outline focus-visible:outline-2 focus-visible:outline-brand"
        >
          <X className="h-4 w-4" aria-hidden="true" />
        </button>
        <div className="p-5 sm:p-6">
          {eyebrow && <p className="mb-1.5 pr-10 text-[11.5px] font-semibold uppercase tracking-[0.1em] text-brand">{eyebrow}</p>}
          <h2 id={titleId} className="mb-2 pr-10 text-[17px] font-semibold leading-snug text-text">
            {title}
          </h2>
          {children}
          {actions && <div className="mt-5 flex flex-wrap gap-2 border-t border-border-subtle pt-4">{actions}</div>}
        </div>
      </div>
    </div>,
    document.body,
  );
}

export interface PrimaryButtonProps {
  children?: ReactNode;
  onClick?: MouseEventHandler<HTMLButtonElement>;
  disabled?: boolean;
  focusOnMount?: boolean;
  className?: string;
  type?: 'button' | 'submit' | 'reset';
}

export function PrimaryButton({ children, onClick, disabled, focusOnMount, className = '', type = 'button' }: PrimaryButtonProps) {
  const ref = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (focusOnMount) ref.current?.focus({ preventScroll: true });
  }, [focusOnMount]);
  return (
    <button
      ref={ref}
      type={type}
      onClick={onClick}
      disabled={disabled}
      data-autofocus={focusOnMount ? '' : undefined}
      className={`inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-lg bg-brand px-4 text-[12.5px] font-semibold text-white transition-colors enabled:hover:bg-brand-hover disabled:opacity-45 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand ${className}`}
    >
      {children}
    </button>
  );
}

export interface SecondaryButtonProps {
  children?: ReactNode;
  onClick?: MouseEventHandler<HTMLButtonElement>;
  className?: string;
  type?: 'button' | 'submit' | 'reset';
  disabled?: boolean;
}

export function SecondaryButton({ children, onClick, className = '', type = 'button', disabled }: SecondaryButtonProps) {
  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      className={`inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-lg border border-border bg-surface px-4 text-[12.5px] font-semibold text-text-muted transition-colors hover:bg-surface-2 hover:text-text disabled:opacity-45 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand ${className}`}
    >
      {children}
    </button>
  );
}
