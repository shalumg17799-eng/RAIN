/**
 * /risk — the Risk Signals page.
 *
 * Every persona with a risk page declares it in its manifest's `pages.risk`
 * (the two-column risk overview bound to its own data, executive signal views,
 * governance signals, quality signals, disclosure calendars…); for everyone
 * else the route says the page is not available. No persona or client is named
 * here, and no tenant's data is read.
 */
import { usePersonaPage } from '@core/runtime/usePersonaPage';
import PageLoading from '@/components/common/PageLoading';

export default function RiskSignals() {
  const { ready, Page } = usePersonaPage('risk');
  if (!ready) return <PageLoading />;
  if (Page) return <Page />;
  return (
    <div className="flex items-center justify-center h-full text-text-muted text-sm">
      Risk Signals is not available for the active persona.
    </div>
  );
}
