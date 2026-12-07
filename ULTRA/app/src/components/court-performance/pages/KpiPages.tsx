import type { ReactNode } from 'react';
import { Navigate, useParams } from 'react-router-dom';
import { usePersona } from '@/context/PersonaContext';
import { isMeasure, kpisFor, krisFor, measure } from '@/data/sclac/kpi/measures';
import { say } from '@/data/sclac/kpi/flows';
import ScorecardView from '@/components/court-performance/kpi/ScorecardView';
import KriPanelView from '@/components/court-performance/kpi/KriPanel';
import MeasureDetailView from '@/components/court-performance/kpi/MeasureDetail';
import DivisionSpacesView from '@/components/court-performance/kpi/DivisionSpacesView';
import CourthouseComparisonView from '@/components/court-performance/kpi/Courthouses';
import AskPanel from '@/components/court-performance/kpi/AskPanel';
import TrackerPage from '@/components/court-performance/transformation/TrackerPage';
import { personaKeyOf, usePersonaKey } from '@/components/court-performance/kpi/helpers';
import ExperienceIndexView from '@/components/court-performance/kpi/cx/ExperienceIndex';
import CxScorecard, { NotCollectedDetail } from '@/components/court-performance/kpi/cx/CxScorecard';
import { inputOf } from '@/data/sclac/kpi/experience';
import { SHOW_TRACKER } from '@/data/sclac/_shared/constants';

/**
 * The Ask AI pages (Oct 18 requirements, screens 2 to 6), each with the
 * Ask AI side panel beside it. Routes in App.tsx are global, so another
 * tenant typing /kri-panel is sent back to its own briefing.
 */

export interface ShellProps {
  title?: ReactNode;
  subtitle?: ReactNode;
  children?: ReactNode;
}

function Shell({ title, subtitle, children }: ShellProps) {
  return (
    <div className="flex h-full min-h-0 min-w-0 flex-1">
      <div className="scrollbar-sleek @container min-w-0 flex-1 overflow-y-auto px-4 pb-10 pt-6 sm:px-6 lg:px-8">
        {title && (
          <div className="mb-5">
            <h2 className="mb-1 text-lg font-semibold text-text">{title}</h2>
            {subtitle && <p className="max-w-3xl text-sm text-text-muted">{subtitle}</p>}
          </div>
        )}
        {children}
      </div>
      <AskPanel />
    </div>
  );
}

function MeasurePage() {
  // The kpi/:measureId route always supplies the id.
  const { measureId } = useParams() as { measureId: string };
  const p = usePersonaKey();
  // An index input not collected yet opens with its owner and source, and no value (Oct 30 requirements).
  const input = inputOf(measureId);
  if (p === 'cx' && input && !input.collected)
    return (
      <Shell>
        <NotCollectedDetail input={input} />
      </Shell>
    );
  // A measure outside this persona's view (after a persona switch) goes back to the scorecard.
  if (!isMeasure(measureId) || !measure(measureId).personas.includes(p)) return <Navigate to="/scorecard" replace />;
  return (
    <Shell>
      <MeasureDetailView key={measureId} m={measure(measureId)} />
    </Shell>
  );
}

export interface KpiPageProps {
  page: string;
}

export default function KpiPage({ page }: KpiPageProps) {
  const persona = usePersona();
  const p = usePersonaKey();
  if (!personaKeyOf(persona?.id)) return <Navigate to="/ask" replace />;
  if (page === 'kpi/:measureId') return <MeasurePage />;
  // The Experience Index is the CX Director's; the KRI panel and the tracker are not (Oct 30 requirements).
  if (page === 'cx-program')
    return p === 'cx' ? (
      <Shell title="Experience Index" subtitle="Is the experience getting better for court users and staff, where is it not, and which voice is moving it? The language switch applies to every band.">
        <ExperienceIndexView />
      </Shell>
    ) : (
      <Navigate to="/ask" replace />
    );
  if (p === 'cx' && (page === 'kri-panel' || page === 'transformation')) return <Navigate to="/ask" replace />;
  // The Strategy and Transformation tracker is Jeff's alone (Oct 21 demo spec), hidden for the next session (Oct 30 review).
  if (page === 'transformation')
    return p === 'jeff' && SHOW_TRACKER ? (
      <Shell>
        <TrackerPage />
      </Shell>
    ) : (
      <Navigate to="/ask" replace />
    );
  if (page === 'kri-panel')
    return (
      <Shell
        title="KRI panel"
        subtitle={p === 'jeff' ? `Your ${say(krisFor('jeff').length)} key risk indicators, apart from the KPIs, each with its band, trend and tolerance line.` : `The ${say(krisFor('nancy').length)} workforce key risk indicators, each with its band, trend and tolerance line.`}
      >
        <KriPanelView />
      </Shell>
    );
  if (page === 'divisions')
    return (
      <Shell
        title="Division spaces"
        subtitle={
          p === 'cx'
            ? "One space for each of the Court's six operations divisions, with the experience measures that report by division."
            : p === 'jeff'
              ? "One space for each of the Court's six operations divisions, with the same layout: case measures, workload beside them, and a courthouse filter."
              : "One space for each of the Court's six operations divisions: that division's workforce measures, at aggregate level."
        }
      >
        <DivisionSpacesView />
      </Shell>
    );
  if (page === 'courthouses')
    return (
      <Shell
        title="Courthouse comparison"
        subtitle={p === 'nancy' ? 'Work location risk and vacancies at all 36 courthouses, with site size as context.' : "All 36 courthouses in the Court's 12 districts, each beside the courthouses that hear the same case types."}
      >
        <CourthouseComparisonView />
      </Shell>
    );
  if (p === 'cx')
    return (
      <Shell title="Scorecard" subtitle="The 32 Court Experience Index measures by voice, each with the measure it is read with. Measures not collected yet show their owner and source.">
        <CxScorecard />
      </Shell>
    );
  return (
    <Shell
      title="Scorecard"
      subtitle={
        p === 'jeff'
          ? `Your ${kpisFor('jeff').length} KPIs by Strategic Plan goal, each beside the measure it is read with. The ${say(krisFor('jeff').length)} KRIs sit in their own panel.`
          : `Your ${kpisFor('nancy').length} KPIs by HR program, your six SET submissions first, each beside the measure it is read with.`
      }
    >
      <ScorecardView />
    </Shell>
  );
}
