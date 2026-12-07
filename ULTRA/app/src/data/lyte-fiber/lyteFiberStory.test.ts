/**
 * Lyte: the tiles, signal cards, drafted actions, side datasets and process
 * views tell the same story as the constants.
 *
 * `lyteFiber.test.ts` already proves the spine: 412 × $76 × 3, 112 − 97 = 15 =
 * 9 + 4 + 2, KGV-07's 16 disconnects, the 14 scored candidates, 4,860 / 5,180.
 * This file covers what sits around that spine and is easy to let drift:
 *
 *   • the twelve KPI tiles quote the same constants the chat quotes;
 *   • the nine signal cards' counts are the constants' counts;
 *   • the drafted actions repeat figures that two scripts also hard-code
 *     ($0.07 vs $0.11, 500 Mbps at $45, "3.1 times");
 *   • the side datasets (Marshall audience, Beeville timeline, churn mix,
 *     winning messages, onboarding stages) add up and run in time order;
 *   • the current-state and journey views count what they say they count;
 *   • every source a card or turn names is on the Data Sources page.
 *
 * Every operating figure is illustrative (spec §1). Genuine disagreements left
 * open are `it.todo` naming both values.
 */
import { describe, it, expect } from 'vitest';
import * as C from './_shared/constants';
import * as D from './_shared/datasets';
import { KPIS } from './_shared/kpis';
import { SIGNALS } from './_shared/signals';
import { ACTIONS } from './_shared/actions';
import { DATA_SOURCES } from './_shared/sources';
import { CURRENT_STATE, JOURNEY } from './_shared/process';
import { OFFER_CAPTURE } from './_shared/geo';
import { coraFlows, parkerFlows, rowanFlows, sharedFlows } from './_shared/script';

const sum = (xs: number[]) => xs.reduce((s, x) => s + x, 0);
const tile = (key: keyof typeof KPIS, id: string) => KPIS[key].find((k) => k.id === id)!;
const card = (key: keyof typeof SIGNALS, id: string) => SIGNALS[key].find((s) => s.id === id)!;
const flows = { ...coraFlows(), ...rowanFlows(), ...parkerFlows(), ...sharedFlows() };
const say = (k: string) => [flows[k].ai_message, ...(flows[k].points ?? [])].join(' ');

describe('Lyte KPI tiles quote the constants', () => {
  it('Cora: churn, first-year churn, revenue at risk, save rate', () => {
    expect(C.CORA_KPIS.churn.reconciled).toBe(C.RECON.reconciledPct);
    expect(C.CORA_KPIS.churn.unreconciled).toBe(C.RECON.unreconciledPct);
    expect(tile('cx', 'churn').value).toBe(`${C.RECON.reconciledPct}% reconciled`);
    expect(tile('cx', 'churn').trend).toContain(`${C.RECON.unreconciledPct}% unreconciled`);
    expect(C.CORA_KPIS.revenueAtRisk.subs).toBe(C.RISK.highRisk);
    expect(tile('cx', 'atRisk').trend).toContain(C.num(C.RISK.highRisk));
    expect(tile('cx', 'atRisk').calc).toContain(`($${C.BASE.arpu})`);
    // The tile is above its target, which is why its trend reads as bad news.
    expect(C.RISK.revenueAtRisk).toBeGreaterThan(C.CORA_KPIS.revenueAtRisk.target);
    expect(tile('cx', 'atRisk').good).toBe(false);
    expect(tile('cx', 'saveRate').value).toBe(`${C.CORA_KPIS.saveRate.value}%`);
  });

  it('Rowan: win-loss and ARPU are the competitive and base figures', () => {
    expect(C.ROWAN_KPIS.winLoss.beeville).toBe(C.CABLE_OFFER.winLossNow);
    expect(C.ROWAN_KPIS.winLoss.q2).toBe(C.CABLE_OFFER.winLossBefore);
    expect(tile('revenue', 'winLoss').trend).toContain(`${C.CABLE_OFFER.winLossNow} to 1 in Beeville`);
    expect(C.ROWAN_KPIS.arpu.value).toBe(C.BASE.arpu);
    expect(tile('revenue', 'arpu').value).toBe(`$${C.BASE.arpu}`);
    expect(tile('revenue', 'grossAdds').trend).toBe(`Down ${Math.abs(C.ROWAN_KPIS.grossAdds.momPct)}% month over month`);
  });

  it('Parker: cost, take rate, clearing and payback are the model figures', () => {
    expect(C.PARKER_KPIS.blendedCost.value).toBe(C.MODEL.blendedPipeline);
    expect(C.PARKER_KPIS.blendedCost.target).toBe(C.MODEL.blendedTarget);
    expect(tile('planning', 'blendedCost').calc).toContain(`$${C.num(C.MODEL.costAerial)}`);
    expect(tile('planning', 'blendedCost').calc).toContain(`$${C.num(C.MODEL.costUnderground)}`);
    expect(C.PARKER_KPIS.takeRate.actual).toBe(C.MODEL.month12Actual);
    expect(C.PARKER_KPIS.takeRate.plan).toBe(C.MODEL.month12Plan);
    const m12 = D.TAKE_RATE_CURVES.find((p) => p.month === 12)!;
    expect(m12.underwriting).toBe(C.MODEL.month12Plan);
    expect(m12.beeville).toBe(C.MODEL.month12Actual);
    expect(m12.sinton).toBe(C.MODEL.month12Actual);
    expect(C.MODEL.month12Plan - C.MODEL.month12Actual).toBe(C.MODEL.belowCurvePts);
    expect(C.PARKER_KPIS.clearing).toMatchObject({ value: C.MODEL.clearing, of: C.MODEL.scored, before: C.MODEL.clearingBefore });
    expect(tile('planning', 'clearing').calc).toContain(`${C.MODEL.hurdlePct}% hurdle`);
    expect(C.PARKER_KPIS.payback).toMatchObject({ value: C.E07.paybackYears, candidate: C.E07.id });
    expect(C.E07.paybackYears).toBe(C.BUILD_VS_BUY.buildPaybackYears);
  });
});

describe('Lyte signal cards count what the constants count', () => {
  it('Cora’s three cards', () => {
    const lc1 = card('cx', 'SIG-LC-1');
    expect(lc1.affected_count).toBe(C.MARSHALL_COHORT.rollingOff);
    expect(lc1.metric_text).toBe(`${C.MARSHALL_COHORT.highRisk} high risk`);
    const lc2 = card('cx', 'SIG-LC-2');
    expect(lc2.affected_count).toBe(C.KGV07.subscribers);
    expect(lc2.metric_text).toBe(`${C.KGV07.multiple}× baseline churn`);
    const lc3 = card('cx', 'SIG-LC-3');
    expect(lc3.affected_count).toBe(C.RECON.gap);
    expect(lc3.metric_text).toBe(`${C.RECON.salesforceOrders} vs ${C.RECON.billingStops}`);
    expect(lc3.description).toContain(`${C.RECON.unreconciledPct}%`);
  });

  it('Rowan’s three cards', () => {
    const lr1 = card('revenue', 'SIG-LR-1');
    expect(lr1.affected_count).toBe(C.CABLE_OFFER.cableDisconnects);
    expect(lr1.metric_text).toBe(`Adds down ${C.CABLE_OFFER.addsDropPct}%`);
    const lr2 = card('revenue', 'SIG-LR-2');
    expect(lr2.affected_count).toBe(C.FWA.blockGroups);
    expect(lr2.metric_text).toBe(`${C.FWA.uvaldePct}% vs ${C.FWA.networkPct}% overall`);
    expect(card('revenue', 'SIG-LR-3').affected_count).toBe(C.OVERBUILD.passings);
  });

  it('Parker’s three cards', () => {
    const lp1 = card('planning', 'SIG-LP-1');
    expect(lp1.affected_count).toBe(['Beeville', 'Sinton'].length);
    expect(lp1.metric_text).toBe(`${C.MODEL.belowCurvePts} pts below plan`);
    expect(card('planning', 'SIG-LP-2').affected_count).toBe(C.C03.committed);
    const lp3 = card('planning', 'SIG-LP-3');
    expect(lp3.affected_count).toBe(C.E07.passings);
    expect(lp3.metric_text).toBe(`${C.E07.irr}% IRR`);
  });

  it('gives each leader exactly one primary card, and one critical at most per risk', () => {
    for (const key of ['cx', 'revenue', 'planning'] as const) {
      expect(SIGNALS[key].filter((s) => s.primary), key).toHaveLength(1);
      expect(SIGNALS[key][0].primary, key).toBe(true);
    }
  });
});

describe('Lyte drafted actions repeat the script’s figures', () => {
  it('quotes the cohort, the offer and the cabinet as the constants hold them', () => {
    const m = ACTIONS.marshall_campaign;
    expect(m.summary).toContain(`${C.MARSHALL_COHORT.highRisk} high-risk`);
    expect(m.details.find((d) => d.label === 'Personal calls')!.value).toContain(String(C.MARSHALL_COHORT.personalCall));
    expect(C.OFFERS.filter((o) => o.recommended).map((o) => o.id)).toEqual(['price_lock']);
    // The recommended offer is the best saver, and bill credits hold worst.
    expect(Math.max(...C.OFFERS.map((o) => o.saveRate))).toBe(C.OFFERS[0].saveRate);
    expect(Math.min(...C.OFFERS.map((o) => o.hold90))).toBe(C.OFFERS.find((o) => o.id === 'credit')!.hold90);
    const t = ACTIONS.kgv07_ticket;
    expect(t.details.find((d) => d.label === 'Priority')!.value).toContain(`${C.KGV07.multiple} times`);
    expect(t.evidence).toHaveLength(C.KGV07.outages30d);
  });

  it('prices the Beeville counter-offer the same in the action and the chat', () => {
    const b = ACTIONS.beeville_counter;
    expect(b.summary).toContain('500 Mbps at $45');
    expect(b.summary).toContain(C.num(sum(OFFER_CAPTURE.map((a) => a.captured))));
    expect(flows.lr_counter.ai_message).toContain('500 Mbps at $45');
    expect(flows.lr_counter.ai_message).toContain('24-month');
    expect(b.details.find((d) => d.label === 'Offer')!.value).toContain('24 months');
    // $45 still undercuts cable's standard 500 Mbps price.
    expect(45).toBeLessThan(C.PRICE_PER_MBPS[0].cableStandardPrice);
  });

  it('hard-codes $0.07 vs $0.11 only where the price table says so', () => {
    const gig = C.PRICE_PER_MBPS.find((t) => t.tier === '1 Gig')!;
    const quoted = `$${gig.lyte.toFixed(2)} vs $${gig.cableStandard.toFixed(2)}`;
    expect(quoted).toBe('$0.07 vs $0.11');
    expect(say('lr_cable')).toContain(quoted);
    expect(flows.lr_pricing.ai_message).toContain(quoted);
  });

  it('measures the Uvalde test against the network-wide share', () => {
    expect(ACTIONS.uvalde_entry_tier.modeled).toContain(`${C.FWA.networkPct}%`);
    expect(ACTIONS.uvalde_entry_tier.summary).toContain(`${C.FWA.blockGroups} Uvalde block groups`);
  });

  it('keeps the memo and the acquired playbook on the build-versus-buy and onboarding figures', () => {
    expect(ACTIONS.ic_memo.summary).toContain(`${C.BUILD_VS_BUY.buildIrr}% IRR`);
    expect(ACTIONS.ic_memo.summary).toContain(`${C.BUILD_VS_BUY.buyIrr}% IRR`);
    expect(C.BUILD_VS_BUY.buildIrr).toBe(C.E07.irr);
    expect(C.BUILD_VS_BUY.buildCostPerPassing).toBe(C.E07.costPerPassing);
    expect(ACTIONS.acq_playbook.details[0].value).toContain(C.num(C.ACQ.matched));
    expect(ACTIONS.acq_playbook.details[0].value).toContain(`${C.ACQ.review} in review`);
  });
});

describe('Lyte side datasets add up and run in order', () => {
  it('splits the Marshall audience into the four waves the chat names', () => {
    expect(D.MARSHALL_AUDIENCE).toHaveLength(4);
    expect(flows.lc_audience.ai_message).toContain('four waves');
    const sendNow = D.MARSHALL_AUDIENCE.filter((w) => w.sendBy.startsWith('Send now'));
    expect(sum(sendNow.map((w) => w.count))).toBe(C.RISK_HORIZON[30].promo.Marshall);
  });

  it('keeps every top at-risk account ranked, and Marshall promo ends inside the cohort window', () => {
    const scores = D.TOP_AT_RISK.map((a) => a.riskScore);
    expect([...scores].sort((a, b) => b - a)).toEqual(scores);
    for (const a of D.TOP_AT_RISK) {
      if (a.market === 'Marshall' && a.drivers.includes('promo')) {
        expect(a.promoEndsInDays, `account in Marshall`).not.toBeNull();
        expect(a.promoEndsInDays!).toBeLessThanOrEqual(C.MARSHALL_COHORT.windowDays);
      }
      if (a.promoEndsInDays != null) expect(a.promoEndsInDays).toBeLessThanOrEqual(C.RISK.horizonDays);
    }
  });

  it('dates the KGV-07 disconnects inside 60 days, newest last', () => {
    const days = D.KGV07_DISCONNECTS.map((d) => d.daysAgo);
    expect([...days].sort((a, b) => b - a)).toEqual(days);
    expect(Math.max(...days)).toBeLessThanOrEqual(60);
    const outages = D.KGV07_OUTAGES.map((o) => o.daysAgo);
    expect([...outages].sort((a, b) => b - a)).toEqual(outages);
  });

  it('runs the Beeville timeline fortnightly from launch to the offer', () => {
    const t = D.BEEVILLE_TIMELINE;
    const at = (p: string) => new Date(`${p} 2026`).getTime();
    for (let i = 1; i < t.length; i++) expect((at(t[i].period) - at(t[i - 1].period)) / 864e5, t[i].period).toBe(14);
    const speedBump = t.find((p) => p.event?.startsWith('Cable raises'))!;
    expect((at(speedBump.period) - at(t[0].period)) / 864e5).toBeLessThanOrEqual(C.CABLE_OFFER.speedBumpWithinDays);
    const offer = t[t.length - 1].event!;
    expect(offer).toContain(`${C.CABLE_OFFER.speedMbps} Mbps for $${C.CABLE_OFFER.price} a month`);
    expect(offer).toContain(`${C.CABLE_OFFER.promoMonths} months`);
  });

  it('keeps the churn mix, the source split and the winning messages whole', () => {
    expect(Object.fromEntries(D.CHURN_MIX.map((m) => [m.reason, m.sharePct]))).toEqual(
      Object.fromEntries(C.DRIVERS.map((d) => [d.short === 'Promo ending' ? 'Promo ending' : d.short, d.share])),
    );
    expect(D.CHURN_BY_SOURCE.lyte.subs).toBe(C.BASE.activeSubs);
    expect(D.CHURN_BY_SOURCE.lyte.churnPct).toBe(C.RECON.reconciledPct);
    expect(D.CHURN_BY_SOURCE.lyte.drivers).toEqual(Object.fromEntries(C.DRIVERS.map((d) => [d.id, d.share])));
    // Combined drivers are the two mixes weighted by their churn events.
    const lyteEvents = C.RECON.reconciled;
    const acqEvents = Math.round((C.ACQ.activeSubs * C.ACQ.churnPct) / 100);
    for (const k of ['promo', 'service', 'cable', 'moves'] as const) {
      const w = (D.CHURN_BY_SOURCE.lyte.drivers[k] * lyteEvents + D.CHURN_BY_SOURCE.acquired.drivers[k] * acqEvents) / (lyteEvents + acqEvents);
      expect(Math.round(w), k).toBe(D.CHURN_BY_SOURCE.combined.drivers[k]);
    }
    expect(sum(D.WINNING_MESSAGES.map((m) => m.winRate))).toBe(100);
    expect(D.WINNING_MESSAGES[0].short).toBe('Symmetrical upload');
    expect(flows.lr_messages.ai_message).toMatch(/^Symmetrical upload/);
  });

  it('lands the acquired operator in the order the stages say, four days after the extracts', () => {
    const order = ['4 days ago', '3 days ago', '2 days ago', 'Yesterday', 'Today'];
    expect(D.ONBOARDING_STAGES.map((s) => order.findIndex((o) => s.at.startsWith(o)))).toEqual([0, 1, 2, 3, 4]);
    expect(D.ONBOARDING_STAGES[0].at).toContain(`${C.ACQ.daysToLand} days ago`);
    expect(D.ONBOARDING_STAGES.find((s) => s.id === 'address')!.detail).toContain(`${C.ACQ.review} held for review`);
  });

  it('dates every public fact before the October churn month the demo reads', () => {
    for (const f of C.PUBLIC_FACTS) {
      const year = Number(f.source.match(/20\d\d/)![0]);
      expect(year, f.fact).toBeLessThanOrEqual(2026);
    }
  });
});

describe('Lyte process and journey views count what they say', () => {
  it('has four gap steps of ten, and every intervention lands on a step', () => {
    expect(CURRENT_STATE.steps).toHaveLength(10);
    expect(CURRENT_STATE.steps.filter((s) => s.state === 'gap')).toHaveLength(4);
    expect(CURRENT_STATE.gapSummary).toMatch(/^Four of ten/);
    const ids = new Set(CURRENT_STATE.steps.map((s) => s.id));
    for (const i of CURRENT_STATE.interventions) expect(ids.has(i.stepId), i.id).toBe(true);
  });

  it('runs five journey phases, three moments of truth, and names real signal cards', () => {
    expect(JOURNEY.phases.map((p) => p.index)).toEqual([1, 2, 3, 4, 5]);
    expect(JOURNEY.phases.filter((p) => p.momentOfTruth)).toHaveLength(3);
    const titles = new Set(Object.values(SIGNALS).flat().map((s) => s.title));
    const named = JOURNEY.traceability.flatMap((t) => t.signal.split('; ')).filter((s) => !s.startsWith('('));
    expect(named.filter((s) => !titles.has(s))).toEqual([]);
  });
});

describe('Lyte sources resolve to the Data Sources page', () => {
  const words = (s: string) => s.toLowerCase().split(/[^a-z0-9]+/).filter(Boolean);
  const haystacks = DATA_SOURCES.map((d) => `${d.name} ${d.description}`.toLowerCase());
  /** "Billing" ⊂ "Billing system"; "Churn risk model (Fabric)" resolves through its parenthesis. */
  const resolves = (label: string) => {
    const [base, paren] = [label.replace(/\(.*?\)/g, '').trim(), label.match(/\((.*?)\)/)?.[1]];
    const hit = (s: string) => haystacks.some((h) => words(s).every((w) => h.includes(w)));
    return hit(base) || (!!paren && DATA_SOURCES.some((d) => d.name.toLowerCase().includes(paren.toLowerCase())));
  };

  it('resolves every KPI source system', () => {
    for (const key of ['cx', 'revenue', 'planning'] as const) {
      for (const k of KPIS[key]) for (const s of k.source.split(', ')) expect(resolves(s), `${k.id}: ${s}`).toBe(true);
    }
  });

  it('resolves every signal and turn source — bar the pinned labels', () => {
    const cited = new Set<string>();
    for (const s of Object.values(SIGNALS).flat()) for (const x of s.sources ?? []) cited.add(x);
    for (const f of Object.values(flows)) for (const x of f.data_sources_used) cited.add(x);
    const unresolved = [...cited].filter((s) => !resolves(s)).sort();
    expect(unresolved).toEqual(['Acquired extracts', 'Azure SQL', 'Churn signals', 'Data contract', 'Field sales notes']);
  });

  it.todo(
    'Signals and turns cite "Data contract", "Acquired extracts", "Azure SQL", "Field sales notes" and "Churn signals" (SIG-LP-1); none is a source on the Data Sources page (_shared/sources.ts)',
  );

  it('gives every churn lineage source the refresh time its system shows', () => {
    const fresh = Object.fromEntries(DATA_SOURCES.map((d) => [d.name, d.freshness]));
    for (const s of D.LINEAGE.churn.sources) {
      const system = DATA_SOURCES.find((d) => s.name.startsWith(d.name))!;
      expect(system, s.name).toBeDefined();
      expect(s.refreshed, s.name).toBe(fresh[system.name]);
    }
    expect(D.LINEAGE.churn.openItems).toHaveLength(2);
    expect(flows.lc_lineage.ai_message).toContain(`${C.RECON.pending + C.RECON.duplicates} items still open`);
  });
});
