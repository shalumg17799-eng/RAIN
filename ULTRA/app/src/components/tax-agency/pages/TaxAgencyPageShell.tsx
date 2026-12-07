import type { ReactNode } from 'react';
import { Navigate } from 'react-router-dom';
import { usePersona } from '@/context/PersonaContext';

/**
 * Page frame for the Comptroller's pages, plus the guard.
 *
 * Routes in App.jsx are global, so another tenant could type /plan. Rather than
 * render one agency's records inside another tenant's chrome, the page sends
 * anyone who is not one of `allow` back to the briefing. Stella's stage pages
 * use the default; the v3 pages name the personas they serve.
 */
export interface PageShellProps {
  title: ReactNode;
  subtitle?: ReactNode;
  actions?: ReactNode;
  children?: ReactNode;
  /** The persona ids this page serves; anyone else goes back to the briefing. */
  allow?: string[];
}

export default function PageShell({ title, subtitle, actions, children, allow = ['md_comptroller_comms'] }: PageShellProps) {
  const persona = usePersona();
  if (!allow.includes(persona?.id)) return <Navigate to="/ask" replace />;
  return (
    <div className="scrollbar-sleek flex-1 overflow-y-auto px-4 py-6 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-6xl">
        <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2 className="text-lg font-semibold text-text">{title}</h2>
            {subtitle && <p className="mt-0.5 max-w-2xl text-sm text-text-muted">{subtitle}</p>}
          </div>
          {actions && <div className="flex flex-shrink-0 flex-wrap gap-2">{actions}</div>}
        </div>
        {children}
      </div>
    </div>
  );
}
