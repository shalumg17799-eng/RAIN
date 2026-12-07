/**
 * /journey — the Member Journey page.
 *
 * Every persona with a journey page declares it in its manifest's
 * `pages.journey` (the journey map bound to its own data, USSFCU's CFO data
 * lineage, NFCU's workforce view, Newfold's workforce intelligence…); for
 * everyone else the route says the page is not available. No persona or client
 * is named here, and no tenant's data is read.
 */
import { usePersonaPage } from '@core/runtime/usePersonaPage';
import PageLoading from '@/components/common/PageLoading';

export default function MemberJourney() {
  const { ready, Page } = usePersonaPage('journey');
  if (!ready) return <PageLoading />;
  if (Page) return <Page />;
  return (
    <div className="flex items-center justify-center h-full text-text-muted text-sm">
      The journey map is not available for the active persona.
    </div>
  );
}
