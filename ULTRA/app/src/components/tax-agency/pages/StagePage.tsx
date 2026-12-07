import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { MessageSquare } from 'lucide-react';
import PageShell from './TaxAgencyPageShell';
import { PipelineCards } from '@/components/tax-agency/campaign-stages/WorkspaceChrome';
import { AudiencePlan, PlanBrief } from '@/components/tax-agency/campaign-stages/PlanCards';
import { PackageByAudience } from '@/components/tax-agency/campaign-stages/PackageCards';
import { ApprovalBoard } from '@/components/tax-agency/campaign-stages/ApprovalBoard';
import { ChannelSchedule, ResultsByAudience } from '@/components/tax-agency/campaign-stages/PublishMeasureCards';
import { useDemoState } from '@/components/tax-agency/shared/demoState';
import { CHIPS } from '@/data/md-comptroller/_shared/story';

/**
 * The spec's stage routes (§13): /plan, /package, /approve, /publish,
 * /measure. Each renders the same component the conversation does, from the
 * same store, so a page and its turn can never disagree. Before the stage is
 * reached the page says which chip fills it, rather than showing work that
 * has not happened yet.
 */
/** The demo store: one flag per beat. */
type DemoFlags = Record<string, boolean>;

/** Stella's stage routes. */
export type StageId = 'plan' | 'package' | 'approve' | 'publish' | 'measure';

interface StagePageDef {
  title: string;
  subtitle: string;
  /** Whether the stage's beat has been reached. */
  ready: (s: DemoFlags) => boolean;
  /** The chip that fills the page. */
  chip: string;
  render: (s: DemoFlags) => ReactNode;
}

const PAGES: Record<StageId, StagePageDef> = {
  plan: {
    title: 'Audience Plan',
    subtitle: 'Who needs to hear about Tax Connect, what each audience cares about, and where to reach them.',
    ready: (s) => s.audiences,
    chip: CHIPS.audiences,
    render: (s) => (
      <div className="space-y-3">
        <AudiencePlan />
        {s.planBuilt && <PlanBrief />}
      </div>
    ),
  },
  package: {
    title: 'Package',
    subtitle: 'Seven pieces for four audiences, built from one record. Each tile opens the real file.',
    ready: (s) => s.packaged,
    chip: CHIPS.generate,
    render: () => <PackageByAudience />,
  },
  approve: {
    title: 'Approval Board',
    subtitle: 'Who approves what, where each piece stands, and what AI is doing to move it along.',
    ready: (s) => s.routed,
    chip: CHIPS.route,
    render: () => <ApprovalBoard />,
  },
  publish: {
    title: 'Channel Schedule',
    subtitle: 'Each audience on its own schedule. A person releases every piece.',
    ready: (s) => s.scheduled,
    chip: CHIPS.schedule,
    render: () => <ChannelSchedule />,
  },
  measure: {
    title: 'Results',
    subtitle: 'What reached each audience, and what to change for the next story.',
    ready: (s) => s.measured,
    chip: CHIPS.results,
    render: () => <ResultsByAudience />,
  },
};

export interface StagePageProps {
  stage: StageId;
}

export default function StagePage({ stage }: StagePageProps) {
  const s = useDemoState();
  const page = PAGES[stage];
  return (
    <PageShell title={page.title} subtitle={page.subtitle}>
      <div className="mb-1">
        <PipelineCards />
      </div>
      {page.ready(s) ? (
        page.render(s)
      ) : (
        <div className="rounded-2xl border border-dashed border-border bg-surface p-8 text-center">
          <p className="text-[15px] font-semibold text-text">Not there yet</p>
          <p className="mx-auto mt-1 max-w-md text-[13px] text-text-muted">
            This page fills in when Stella asks “{page.chip}” in the conversation.
          </p>
          <Link to="/ask" className="mt-4 inline-flex items-center gap-1.5 rounded-lg bg-brand px-4 py-2 text-[12.5px] font-semibold text-white hover:bg-brand-hover">
            <MessageSquare className="h-3.5 w-3.5" aria-hidden="true" />
            Back to the conversation
          </Link>
        </div>
      )}
    </PageShell>
  );
}
