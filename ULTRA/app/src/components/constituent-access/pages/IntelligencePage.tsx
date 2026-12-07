/**
 * An MDH intelligence page: a heading and sections of contract specs, drawn by
 * the one renderer (the same specs the conversation draws, so a page and its
 * turn can never disagree). Used for "LTSS & Medicaid Intelligence" and
 * "Compliance & Program Integrity Signals"; each persona's manifest binds it to
 * its sections in `pages.journey` / `pages.risk`.
 *
 * Provides MDH's own bespoke catalog (the enrollment funnel), since a routed
 * page sits outside the conversation workspace that provides it there.
 */
import { RenderSpec } from '@core/catalog/ComponentRenderer';
import { BespokeContext, indexBespoke } from '@core/catalog/bespokeContext';
import { bespoke, spec } from '@core/catalog/bespoke';
import type { ContractSpec } from '@core/contract/spec';
import EnrollmentFunnel from '@/components/constituent-access/enrollment/EnrollmentFunnel';

export interface IntelligencePageSection {
  eyebrow: string;
  title: string;
  specs: ContractSpec[];
}

export interface IntelligencePageProps {
  title: string;
  subtitle: string;
  sections: IntelligencePageSection[];
}

const MDH_BESPOKE = indexBespoke([bespoke({ type: 'mdh.enrollment_funnel', component: EnrollmentFunnel })]);

export default function IntelligencePage({ title, subtitle, sections }: IntelligencePageProps) {
  return (
    <BespokeContext.Provider value={MDH_BESPOKE}>
      <div className="mx-auto w-full max-w-6xl px-4 py-6 sm:px-6 lg:px-8">
        <header className="mb-6">
          <h1 className="text-xl font-semibold text-text">{title}</h1>
          <p className="mt-1 text-sm text-text-muted">{subtitle}</p>
        </header>
        <div className="space-y-8">
          {sections.map((s) => (
            <RenderSpec key={s.title} spec={spec('stack', { gap: 'md', eyebrow: s.eyebrow, title: s.title, children: s.specs })} />
          ))}
        </div>
      </div>
    </BespokeContext.Provider>
  );
}
