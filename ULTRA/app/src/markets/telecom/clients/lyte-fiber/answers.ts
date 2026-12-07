/**
 * What each Lyte turn draws, for all three leaders: contract specs, catalog
 * types first (data_table, chart, gauge, stat, grid, callout,
 * current_state_diagram), then Lyte's own bespoke types where the catalog
 * cannot carry the answer. Each turn's spec text `points` go to its card.
 */
import { bespoke, spec } from '@core/catalog/bespoke';
import type { BespokeEntry } from '@core/catalog/bespoke';
import type { ContractSpec } from '@core/contract/spec';
import type { LyteFlow } from '@/data/lyte-fiber/_shared/script';
import { ACQ, BUILD_VS_BUY, C03, DRIVERS, E07, ILLUSTRATIVE, MARSHALL_COHORT, MODEL, OFFERS, PRICE_PER_MBPS, REFRESH, RISK, num } from '@/data/lyte-fiber/_shared/constants';
import { CANDIDATES, CHURN_MIX, MARSHALL_AUDIENCE, REVIEW_QUEUE, WINNING_MESSAGES } from '@/data/lyte-fiber/_shared/datasets';
import { SUBSCRIBER_CONTRACT } from '@/data/lyte-fiber/_shared/platform';
import { CURRENT_STATE } from '@/data/lyte-fiber/_shared/process';
import ChurnRiskPanel from '@/components/network-intelligence/churn/ChurnRiskPanel';
import NetworkChurn from '@/components/network-intelligence/churn/NetworkChurn';
import Reconciliation from '@/components/network-intelligence/churn/Reconciliation';
import OfferRoi from '@/components/network-intelligence/churn/OfferRoi';
import DraftActions from '@/components/network-intelligence/shared/DraftActions';
import { CableResponse, FwaOverbuild, OverbuildFiling } from '@/components/network-intelligence/revenue/CompetitiveCards';
import { BuildVsBuy, CandidateRanking, Recalibration } from '@/components/network-intelligence/planning/PlanningCards';
import { ArchitectureSummary, OnboardingPipeline, SourceFilteredChurn } from '@/components/network-intelligence/foundation/FoundationCards';

// Each type's title, description and why no catalog type fits are its
// contract's (./contracts.ts); a binding names only the component.
export const LYTE_CATALOG: BespokeEntry[] = [
  bespoke({ type: 'lyte.churn_risk_panel', component: ChurnRiskPanel, frame: true }),
  bespoke({ type: 'lyte.network_churn', component: NetworkChurn, frame: true }),
  bespoke({ type: 'lyte.reconciliation', component: Reconciliation, frame: true }),
  bespoke({ type: 'lyte.offer_return', component: OfferRoi, frame: true }),
  bespoke({ type: 'lyte.draft_actions', component: DraftActions, frame: true }),
  bespoke({ type: 'lyte.cable_response', component: CableResponse, frame: true }),
  bespoke({ type: 'lyte.fwa_overbuild', component: FwaOverbuild, frame: true }),
  bespoke({ type: 'lyte.overbuild_filing', component: OverbuildFiling, frame: true }),
  bespoke({ type: 'lyte.candidate_ranking', component: CandidateRanking, frame: true }),
  bespoke({ type: 'lyte.take_rate_recalibration', component: Recalibration, frame: true }),
  bespoke({ type: 'lyte.build_vs_buy', component: BuildVsBuy, frame: true }),
  bespoke({ type: 'lyte.onboarding_pipeline', component: OnboardingPipeline, frame: true }),
  bespoke({ type: 'lyte.source_filtered_churn', component: SourceFilteredChurn, frame: true }),
  bespoke({ type: 'lyte.architecture_summary', component: ArchitectureSummary, frame: true }),
];

const card = (type: string, props: Record<string, unknown> = {}): ContractSpec[] => [spec(type, props)];

const promo = DRIVERS[0];

const illustrative = spec('illustrative_note', { note: ILLUSTRATIVE });
const sources = (list: Array<[string, string]>) => spec('text', { tone: 'muted', size: 'sm', text: `Sources: ${list.map(([name, asOf]) => `${name} · ${asOf}`).join('; ')}` });

/** Lyte against cable by tier. A tier without a promo gets no point, so its bar is absent rather than zero (1 Gig is the last tier). */
const priceSeries = (perHousehold: boolean) => [
  { name: 'Lyte', points: PRICE_PER_MBPS.map((t) => ({ label: t.tier, value: perHousehold ? t.lytePrice : t.lyte })) },
  { name: 'Cable standard', points: PRICE_PER_MBPS.map((t) => ({ label: t.tier, value: perHousehold ? t.cableStandardPrice : t.cableStandard })) },
  {
    name: 'Cable 12-month promo',
    points: PRICE_PER_MBPS.flatMap((t) => {
      const v = perHousehold ? t.cablePromoPrice : t.cablePromo;
      return v == null ? [] : [{ label: t.tier, value: v }];
    }),
  },
];

/** Where Lyte's pricing sits: per Mbps and per household, side by side. */
const pricingPosition = (): ContractSpec[] => [
  spec('stack', {
    eyebrow: 'Converged conversation · pricing',
    title: "Where Lyte's pricing sits, per Mbps and per household",
    gap: 'sm',
    children: [
      spec('grid', {
        columns: 2,
        children: [
          spec('chart', { kind: 'bar', title: 'Per Mbps ($)', height: 192, colors: ['chart-1', 'chart-6', 'critical'], series: priceSeries(false) }),
          spec('chart', { kind: 'bar', title: 'Per household, monthly ($)', height: 192, colors: ['chart-1', 'chart-6', 'critical'], series: priceSeries(true) }),
        ],
      }),
      spec('text', { tone: 'muted', size: 'sm', text: '500 Mbps standard prices are illustrative; no cable promo at 1 Gig.' }),
      sources([['Offer tracker', REFRESH.competitor], ['Billing', REFRESH.billing]]),
    ],
  }),
  illustrative,
];

/** The components for one turn. `turns` supplies each turn's `points`. */
export function lyteAnswers(flowKey: string | undefined, turns: Record<string, LyteFlow>): ContractSpec[] | undefined {
  if (!flowKey) return undefined;
  const points = turns[flowKey]?.points;
  switch (flowKey) {
    // ── Cora ──
    case 'lc_risk':
      return card('lyte.churn_risk_panel', { points });
    case 'lc_cohort':
      return card('lyte.churn_risk_panel', { focus: 'marshall' });
    case 'lc_promo':
      return [
        spec('chart', { kind: 'bar', title: `High-risk subscribers by driver, next ${RISK.horizonDays} days`, series: [{ name: 'High risk', points: DRIVERS.map((d) => ({ label: d.short, value: d.count })) }] }),
        spec('callout', { title: `${promo.share}% of high-risk subscribers are promo roll-offs`, body: `Marshall's Q4 2025 cohort alone is ${MARSHALL_COHORT.highRisk} of them: ${num(MARSHALL_COHORT.rollingOff)} customers roll off 12-month pricing in the next ${MARSHALL_COHORT.windowDays} days.`, status: 'warning' }),
        spec('illustrative_note', { note: 'Illustrative sample data, not Lyte data.' }),
      ];
    case 'lc_network':
      return card('lyte.network_churn', { points });
    case 'lc_trust':
      return card('lyte.reconciliation', { points });
    case 'lc_lineage':
      return card('lyte.reconciliation', { view: 'lineage' });
    case 'lc_export':
      return card('lyte.reconciliation', { view: 'export' });
    case 'lc_action':
      return card('lyte.offer_return', { points });
    case 'lc_ticket':
      return card('lyte.draft_actions', { ids: ['kgv07_ticket', 'kingsville_credit'], title: 'Drafted for cabinet KGV-07' });
    case 'lc_audience':
      return [
        spec('grid', {
          columns: 3,
          children: [
            spec('stat', { label: 'High-risk audience', value: num(MARSHALL_COHORT.highRisk), caption: `of ${num(MARSHALL_COHORT.rollingOff)} rolling off`, status: 'warning' }),
            spec('stat', { label: 'Personal calls', value: num(MARSHALL_COHORT.personalCall), caption: 'Highest-value accounts, Marshall regional team', status: 'info' }),
            spec('stat', { label: 'Expected save rate', value: `${OFFERS[0].saveRate}%`, caption: OFFERS[0].offer, status: 'good' }),
          ],
        }),
        spec('data_table', {
          caption: 'Marshall save audience by days to promo end',
          columns: [
            { key: 'window', label: 'Promo end' },
            { key: 'count', label: 'Customers', align: 'right', kind: 'number' },
            { key: 'sendBy', label: 'Send' },
          ],
          rows: MARSHALL_AUDIENCE.map((a) => ({ window: a.window, count: a.count, sendBy: a.sendBy })),
        }),
        spec('illustrative_note', { note: 'Illustrative sample data, not Lyte data.' }),
      ];
    case 'lc_track':
      return [
        spec('grid', {
          columns: 4,
          children: [
            spec('stat', { label: 'Offers sent', value: `0 of ${MARSHALL_COHORT.highRisk}`, caption: 'First wave sends once the campaign is approved', status: 'neutral' }),
            spec('stat', { label: 'Saves', value: '0', caption: `Expected about ${Math.round((MARSHALL_COHORT.highRisk * OFFERS[0].saveRate) / 100)}`, status: 'neutral' }),
            spec('stat', { label: 'Held 90 days', value: 'Pending', caption: 'Measured 90 days after each save', status: 'neutral' }),
            spec('stat', { label: 'Personal calls made', value: `0 of ${MARSHALL_COHORT.personalCall}`, caption: 'Marshall regional team', status: 'neutral' }),
          ],
        }),
        spec('callout', { title: 'In your Monday briefing, every week', body: 'Any wave running behind its expected saves is flagged, with the accounts behind it.', status: 'info' }),
      ];
    // ── Rowan ──
    case 'lr_cable':
      return card('lyte.cable_response', { points });
    case 'lr_fwa':
      return card('lyte.fwa_overbuild', { points });
    case 'lr_counter':
      return card('lyte.draft_actions', { ids: ['beeville_counter'], title: 'Modeled and drafted for Beeville' });
    case 'lr_entry':
      return card('lyte.draft_actions', { ids: ['uvalde_entry_tier'], title: 'Drafted for Uvalde' });
    case 'lr_overbuild':
      return card('lyte.overbuild_filing');
    case 'lr_pricing':
      return pricingPosition();
    case 'lr_messages':
      return [
        spec('chart', { kind: 'bar', unit: '%', title: 'Share of Beeville wins from cable, by the message that closed them', series: [{ name: 'Share of wins', points: WINNING_MESSAGES.map((m) => ({ label: m.short, value: m.winRate })) }] }),
        spec('illustrative_note', { note: 'Illustrative sample data, from field sales win notes.' }),
      ];
    case 'lr_mix':
      return [
        spec('chart', { kind: 'bar', unit: '%', title: `Share of the ${num(RISK.highRisk)} high-risk subscribers, by churn driver`, series: [{ name: 'Share', points: CHURN_MIX.map((c) => ({ label: c.reason, value: c.sharePct })) }] }),
        spec('illustrative_note', { note: 'Illustrative sample data, not Lyte data.' }),
      ];
    // ── Parker ──
    case 'lp_rank':
      return card('lyte.candidate_ranking', { points });
    case 'lp_grant':
      return [
        spec('grid', {
          columns: 3,
          children: [
            spec('stat', { label: `${C03.id} locations`, value: num(C03.locations), status: 'neutral' }),
            spec('stat', { label: 'Committed through BEAD', value: num(C03.committed), caption: `${Math.round((C03.committed / C03.locations) * 100)}% of the area`, status: 'warning' }),
            spec('stat', { label: 'Other candidates affected', value: '0', status: 'good' }),
          ],
        }),
        spec('callout', { title: `${C03.id} is removed from the ranking`, body: 'Rescoping to the uncommitted locations is the alternative; the top three are unchanged either way.', status: 'info' }),
      ];
    case 'lp_hubs':
      return [
        spec('data_table', {
          caption: 'Candidates within 50 miles of a hub, cheapest to build first',
          columns: [
            { key: 'id', label: 'Candidate' },
            { key: 'hub', label: 'Hub' },
            { key: 'miles', label: 'Miles', align: 'right', kind: 'number' },
            { key: 'cost', label: 'Per passing', align: 'right' },
            { key: 'irr', label: 'IRR', align: 'right' },
          ],
          rows: [...CANDIDATES]
            .filter((c) => !c.removed && c.hubDistanceMi <= 50)
            .sort((a, b) => a.costPerPassing - b.costPerPassing)
            .slice(0, 6)
            .map((c) => ({ id: c.id, hub: c.hub, miles: c.hubDistanceMi, cost: `$${num(c.costPerPassing)}`, irr: `${c.irr}%` })),
        }),
        spec('illustrative_note', { note: 'Illustrative sample data, not Lyte data.' }),
      ];
    case 'lp_recal':
      return card('lyte.take_rate_recalibration');
    case 'lp_buy':
      return card('lyte.build_vs_buy', { points });
    case 'lp_assumptions':
      return [
        spec('data_table', {
          caption: 'Assumptions behind the E-07 memo',
          columns: [
            { key: 'assumption', label: 'Assumption' },
            { key: 'build', label: 'Build' },
            { key: 'buy', label: 'Buy and upgrade' },
          ],
          rows: [
            { assumption: 'Cost per passing', build: `$${num(BUILD_VS_BUY.buildCostPerPassing)} (${E07.aerialShare}% aerial)`, buy: `$${num(BUILD_VS_BUY.buyCostPerPassing)} (${BUILD_VS_BUY.upgradeSharePct}% of plant upgraded to XGS-PON)` },
            { assumption: 'Terminal penetration', build: `${MODEL.terminalBefore}% (moderate cable)`, buy: `${MODEL.terminalBefore}% (moderate cable)` },
            { assumption: 'Customers on day one', build: 'None', buy: `About ${num(BUILD_VS_BUY.localSubs)}` },
            { assumption: 'Ramp to target', build: `${BUILD_VS_BUY.buildMonthsToTarget} months`, buy: `About ${BUILD_VS_BUY.rampBackMonths} months sooner` },
            { assumption: 'Year-one churn, acquired subscribers', build: 'Not applicable', buy: `12% base case; building wins above ${BUILD_VS_BUY.crossoverChurnPct}%` },
            { assumption: 'Horizon and hurdle', build: `10 years, ${MODEL.hurdlePct}% IRR hurdle`, buy: `10 years, ${MODEL.hurdlePct}% IRR hurdle` },
          ],
        }),
        spec('illustrative_note', { note: 'Illustrative sample data, not Lyte data.' }),
      ];
    case 'lp_send':
      return [
        spec('callout', { title: 'Approved and routed to the CFO', body: 'The memo carries both cases, the six assumptions and the churn sensitivity. Nothing is sent outside this demo.', status: 'good' }),
        ...card('lyte.draft_actions', { ids: ['ic_memo'], title: 'Investment committee memo' }),
      ];
    // ── Shared ──
    case 'x_onboard':
      return [
        spec('lyte.onboarding_pipeline', { points }),
        spec('data_table', {
          caption: `${ACQ.review} addresses held for review, by reason`,
          columns: [
            { key: 'reason', label: 'Why it did not match' },
            { key: 'count', label: 'Addresses', align: 'right', kind: 'number' },
            { key: 'action', label: 'Next step' },
          ],
          rows: REVIEW_QUEUE.map((r) => ({ reason: r.reason, count: r.count, action: r.action })),
        }),
        spec('lyte.source_filtered_churn'),
      ];
    case 'x_contract':
      return [
        spec('data_table', {
          caption: 'Subscriber data contract v1.4: the fields every view reads',
          columns: [
            { key: 'field', label: 'Field' },
            { key: 'type', label: 'Type' },
            { key: 'source', label: 'Filled from' },
            { key: 'owner', label: 'Owner' },
          ],
          rows: SUBSCRIBER_CONTRACT,
        }),
      ];
    case 'x_arch':
      return card('lyte.architecture_summary');
    case 'x_playbook':
      return card('lyte.draft_actions', { ids: ['acq_playbook'], title: `Drafted for ${ACQ.name}` });
    case 'x_today':
      return [spec('current_state_diagram', { data: CURRENT_STATE, productName: 'Corporate Intelligence' })];
    default:
      return undefined;
  }
}
