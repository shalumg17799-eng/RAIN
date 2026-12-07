import { Navigate } from 'react-router-dom';
import PageShell from './CourtPageShell';
import KpiPage from './KpiPages';
import { KPI_PAGES } from '@/components/court-performance/kpi/helpers';
import { usePersona } from '@/context/PersonaContext';
import { SHOW_CX_BUILD } from '@/data/sclac/_shared/constants';
import { FocusAreaGrid } from '@/components/court-performance/cards/ScorecardCards';
import { KpiStatusBar, StatusLegend } from '@/components/court-performance/cards/SourceRegistry';
import { FeedbackLoopPanel } from '@/components/court-performance/cards/FeedbackLoop';
import { AuditTrail, ApprovalActionCard } from '@/components/court-performance/cards/ActionApproval';
import ArchitecturePage from './ArchitecturePage';
import CxProgramView from './CxProgramPage';
import { useSclacState } from '@/components/court-performance/shared/store';
import { SCard } from '@/components/court-performance/shared/courtUi';
import { MVP_KPIS, belowTarget } from '@/data/sclac/_shared/selectors';
import { DataTypeBadge } from '@/components/court-performance/shared/labels';

/**
 * The SCLAC routes. Jeff and Nancy's Ask AI pages (/scorecard, /kri-panel,
 * /divisions, /courthouses, /kpi/<measure>) render through KpiPages. The CX
 * build's pages (spec §1.12: /cx-program, /scorecard, /feedback-loop,
 * /architecture) are Mina's, and show only while SHOW_CX_BUILD is on.
 * Each renders the same components the conversation does, from the same seed
 * and store, so a page and its turn cannot disagree.
 */

function ScorecardPage() {
  return (
    <PageShell
      title="Strategic Plan Scorecard"
      subtitle={`The ${MVP_KPIS.length} first-scorecard KPIs by Strategic Plan focus area, as preview values across the four sample courthouses (the Court has 36), September 2026.`}
      actions={<DataTypeBadge type="illustrative" />}
    >
      <div className="space-y-4">
        <SCard title="Where the KPI data stands" right={<StatusLegend />}>
          <KpiStatusBar />
        </SCard>
        <FocusAreaGrid highlight={belowTarget()} showVoiceFilter ribbon />
      </div>
    </PageShell>
  );
}

function FeedbackLoopPage() {
  const { actions } = useSclacState();
  const drafted = ['wait_ticket', 'you_said_we_did', 'recognition', 'routing_rule'].filter((id) => actions[id]);
  return (
    <PageShell
      title="Feedback Loop"
      subtitle="Every illustrative Family Law feedback signal across three proposed channels (kiosk, a post-visit text survey and public reviews), where it stalls, and what has been actioned."
      actions={<DataTypeBadge type="illustrative" />}
    >
      <div className="space-y-4">
        <FeedbackLoopPanel />
        <div className="grid gap-4 lg:grid-cols-2">
          <div className="min-w-0 space-y-3">
            {drafted.length ? (
              drafted.map((id) => <ApprovalActionCard key={id} actionId={id} />)
            ) : (
              <SCard title="Actions on feedback" subtitle="Tickets, notes and recognition drafted in the conversation appear here for approval.">
                <p className="text-xs text-text-muted">None drafted yet.</p>
              </SCard>
            )}
          </div>
          <AuditTrail />
        </div>
      </div>
    </PageShell>
  );
}

export interface InsightsRoutePageProps {
  page: string;
}

export default function InsightsRoutePage({ page }: InsightsRoutePageProps) {
  const persona = usePersona();
  // Jeff and Nancy's Ask AI pages; the CX build's pages stay with Mina.
  if (KPI_PAGES.includes(page) && persona?.id !== 'sclac_mina') return <KpiPage page={page} />;
  if (!SHOW_CX_BUILD || !['cx-program', 'scorecard', 'feedback-loop', 'architecture'].includes(page)) return <Navigate to="/ask" replace />;
  if (page === 'cx-program')
    return (
      <PageShell title="CX Program" subtitle="Is the experience of court users and staff getting better across the Court, where is it not, and how much of the answer rests on real data?">
        <CxProgramView />
      </PageShell>
    );
  if (page === 'scorecard') return <ScorecardPage />;
  if (page === 'feedback-loop') return <FeedbackLoopPage />;
  return (
    <PageShell
      title="Architecture"
      subtitle="How Insights Factory runs inside the Court's Microsoft tenant, the agents that do the work, and where ServiceNow fits."
    >
      <ArchitecturePage />
    </PageShell>
  );
}
