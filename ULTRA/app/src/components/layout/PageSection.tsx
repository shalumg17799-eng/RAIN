import type { ComponentType, ReactNode } from 'react';

export interface PageSectionProps {
  /** The section's icon (a lucide component), drawn in a brand-tinted square. */
  icon: ComponentType<{ className?: string }>;
  title: ReactNode;
  subtitle?: ReactNode;
  children?: ReactNode;
}

/**
 * A titled section of a module page: icon, heading and one-line subtitle,
 * then the section's content. Three tenant module pages (governance,
 * workforce, quality) each carried an identical private copy; this is that copy.
 */
export default function PageSection({ icon: Icon, title, subtitle, children }: PageSectionProps) {
  return (
    <section className="space-y-3">
      <div className="flex items-center gap-2">
        <span className="w-6 h-6 rounded-lg bg-brand/10 flex items-center justify-center flex-shrink-0">
          <Icon className="w-3.5 h-3.5 text-brand" />
        </span>
        <div className="min-w-0">
          <h2 className="text-sm font-bold text-text leading-tight">{title}</h2>
          <p className="text-[11px] text-text-muted">{subtitle}</p>
        </div>
      </div>
      {children}
    </section>
  );
}
