import { useEffect } from 'react';
import type { ReactNode } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { usePageAccess } from '@core/runtime/usePageAccess';
import type { NavKey } from '@core/types';
import { RenderSpec } from '@core/catalog/ComponentRenderer';
import { spec } from '@core/catalog/bespoke';
import { ACQ, CONTRACT } from '@/data/lyte-fiber/_shared/constants';
import { KPIS } from '@/data/lyte-fiber/_shared/kpis';
import { CURRENT_STATE, JOURNEY } from '@/data/lyte-fiber/_shared/process';
import { SUBSCRIBER_CONTRACT } from '@/data/lyte-fiber/_shared/platform';
import { KpiGrid } from '@/components/network-intelligence/shared/KpiRow';
import { ActionList } from '@/components/network-intelligence/shared/DraftActions';
import { GroupLabel, CardShell } from '@/components/network-intelligence/shared/kit';
import ChurnRiskPanel from '@/components/network-intelligence/churn/ChurnRiskPanel';
import NetworkChurn from '@/components/network-intelligence/churn/NetworkChurn';
import Reconciliation from '@/components/network-intelligence/churn/Reconciliation';
import OfferRoi from '@/components/network-intelligence/churn/OfferRoi';
import { CableResponse, FwaOverbuild, PricingPosition } from '@/components/network-intelligence/revenue/CompetitiveCards';
import { BuildVsBuy, CandidateRanking } from '@/components/network-intelligence/planning/PlanningCards';
import { ArchitectureLayers, ContractLineage, OnboardingPipeline, Portability, ReviewQueue, SourceFilteredChurn } from '@/components/network-intelligence/foundation/FoundationCards';

/**
 * The five Lyte routes (spec §12): Churn and Retention (/churn), Competitive
 * Dynamics (/competitive), Market and Expansion (/expansion), Data Foundation
 * and Acquisition Onboarding (/onboarding) and the Architecture deep-dive
 * (/platform). Each renders the same components the conversation does, from
 * the same data, so a page and its turn can never disagree; they are always
 * populated, because the CTO's team may open any of them first (plan D6).
 *
 * Every Lyte persona may open every Lyte page (client `pageSlots`). Anyone
 * else who types the address goes back to the briefing.
 */

type Page = 'churn' | 'competitive' | 'expansion' | 'onboarding' | 'platform';

const SLOT: Record<Page, NavKey> = {
  churn: 'churnRetention',
  competitive: 'competitiveDynamics',
  expansion: 'marketExpansion',
  onboarding: 'acquisitionOnboarding',
  platform: 'platformArchitecture',
};

const PAGES: Record<Page, { title: string; subtitle: string; render: () => ReactNode }> = {
  churn: {
    title: 'Churn and Retention',
    subtitle: "Cora's view: who is likely to cancel and why, where the network is driving it, the reconciled figure, and the save campaign.",
    render: () => (
      <>
        <KpiGrid kpis={KPIS.cx} />
        <ChurnRiskPanel />
        <NetworkChurn />
        <Reconciliation />
        <OfferRoi />
      </>
    ),
  },
  competitive: {
    title: 'Competitive Dynamics',
    subtitle: "Rowan's view: what competitors offer at the addresses Lyte passes, and where they are taking share.",
    render: () => (
      <>
        <KpiGrid kpis={KPIS.revenue} />
        <CableResponse />
        <FwaOverbuild />
        <PricingPosition />
        <CardShell eyebrow="Drafted actions" title="Competitive responses awaiting approval">
          <ActionList ids={['beeville_counter', 'uvalde_entry_tier']} />
        </CardShell>
      </>
    ),
  },
  expansion: {
    title: 'Market and Expansion',
    subtitle: "Parker's view: where the next construction dollar earns the best return, on take rates that learn from churn and competition.",
    render: () => (
      <>
        <KpiGrid kpis={KPIS.planning} />
        <CandidateRanking />
        <BuildVsBuy />
      </>
    ),
  },
  onboarding: {
    title: 'Data Foundation and Acquisition Onboarding',
    subtitle: `${ACQ.name}'s customers in the same views as Lyte's, on the same data contract, with every gap flagged rather than hidden.`,
    render: () => (
      <>
        <OnboardingPipeline />
        <CardShell eyebrow="Review queue" title={`${ACQ.review} addresses, grouped by why they did not match`}>
          <ReviewQueue />
        </CardShell>
        <SourceFilteredChurn />
        <CardShell eyebrow="Data contract" title={`${CONTRACT.name} ${CONTRACT.version}`} illustrative={false}>
          <ContractLineage />
          <div className="mt-3">
            <RenderSpec
              spec={spec('data_table', {
                caption: 'The fields every view reads',
                columns: [
                  { key: 'field', label: 'Field' },
                  { key: 'type', label: 'Type' },
                  { key: 'source', label: 'Filled from' },
                  { key: 'owner', label: 'Owner' },
                ],
                rows: SUBSCRIBER_CONTRACT,
              })}
            />
          </div>
        </CardShell>
      </>
    ),
  },
  platform: {
    title: 'Architecture',
    subtitle: "Corporate Intelligence on Lyte's own Azure data platform, layer by layer, and what Lyte keeps.",
    render: () => (
      <>
        <CardShell eyebrow="Target-state architecture" title="Six layers, from Lyte's systems to the leaders' views" illustrative={false}>
          <ArchitectureLayers />
        </CardShell>
        <CardShell eyebrow="Portability (Lot 3.1)" title="What Lyte keeps, and where each lives" illustrative={false}>
          <Portability />
        </CardShell>
        <div>
          <GroupLabel>How it works today</GroupLabel>
          <RenderSpec spec={spec('current_state_diagram', { data: CURRENT_STATE, productName: 'Corporate Intelligence' })} />
        </div>
        <div>
          <GroupLabel>The journey across the three leaders</GroupLabel>
          <RenderSpec spec={spec('journey_map', { data: JOURNEY, title: 'From a market signal to the next market decision' })} />
        </div>
      </>
    ),
  },
};

export default function IntelligenceRoutePage({ page }: { page: Page }) {
  const { ready, allowed } = usePageAccess(SLOT[page], { scope: 'client' });
  const { hash } = useLocation();
  // A capability tag can link to a layer (#layer-<id>); bring it into view once drawn.
  useEffect(() => {
    if (!hash) return;
    const el = document.getElementById(hash.slice(1));
    el?.scrollIntoView({ block: 'start' });
  }, [hash, ready]);
  if (!ready) return null;
  if (!allowed) return <Navigate to="/ask" replace />;
  const p = PAGES[page];
  return (
    <div className="scrollbar-sleek flex-1 overflow-y-auto px-4 py-6 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-6xl space-y-4">
        <div>
          <h2 className="text-lg font-semibold text-text">{p.title}</h2>
          <p className="mt-0.5 max-w-3xl text-sm text-text-muted">{p.subtitle}</p>
        </div>
        {p.render()}
        <p className="pt-2 text-center text-[11.5px] text-text-subtle">Demo concept. All subscriber, competitor, market and financial figures are illustrative, not Lyte data.</p>
      </div>
    </div>
  );
}
