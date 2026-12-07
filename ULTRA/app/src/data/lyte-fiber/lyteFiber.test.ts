/**
 * Lyte Corporate Intelligence: the figures add up, the conversation walks, and
 * the demo never names what it must not.
 *
 *   1. Figures: every identity the spec's numbers rest on (412 × $76 × 3,
 *      112 − 9 = 103, 4,860 / 5,180…), and every dataset against its headline.
 *   2. Flows: for each leader, every chip routes to a turn that exists, every
 *      offered chip is routed, the golden run walks without looping to its end,
 *      every turn carries a capability, and a turn with a card says one sentence.
 *   3. Probes: typed questions land on the right turn, including the boundaries.
 *   4. Guards: no competitor brand, no internal staff name, no presentation
 *      date anywhere in the script, signals or data.
 */
import { describe, expect, it, beforeEach } from 'vitest';
import { resolveFlowKey as matchInput } from '@core/engine/chatFlowEngine';
import type { PersonaManifest } from '@core/types';
import cx from '@/markets/telecom/clients/lyte-fiber/personas/cx/manifest';
import revenue from '@/markets/telecom/clients/lyte-fiber/personas/revenue/manifest';
import planning from '@/markets/telecom/clients/lyte-fiber/personas/planning/manifest';
import { resetLyteState, getLyteState } from '@/components/network-intelligence/shared/store';
import * as C from './_shared/constants';
import * as D from './_shared/datasets';
import { CHIP, coraFlows, parkerFlows, rowanFlows, sharedFlows } from './_shared/script';
import { SIGNALS } from './_shared/signals';
import { KPIS } from './_shared/kpis';
import { ACTIONS } from './_shared/actions';
import { BLOCK_GROUPS, CANDIDATE_POINTS, HUBS, OFFER_CAPTURE, OVERBUILD_SCHEMATIC, miles } from './_shared/geo';
import { ARCHITECTURE, PORTABILITY } from './_shared/platform';

const sum = (xs: number[]) => xs.reduce((s, x) => s + x, 0);

describe('Lyte figures reconcile', () => {
  it('ties the churn-risk figures together (Step 2)', () => {
    expect(C.RISK.revenueAtRisk).toBe(412 * 76 * 3);
    expect(C.usdK(C.RISK.revenueAtRisk)).toBe('$94K');
    expect(C.usdK(C.RISK.saveableRevenue)).toBe('$52K');
    expect(Math.round((C.RISK.highRisk / C.BASE.activeSubs) * 100)).toBe(C.RISK.shareOfBasePct);
    expect(sum(C.DRIVERS.map((d) => d.share))).toBe(100);
    expect(sum(C.DRIVERS.map((d) => d.count))).toBe(C.RISK.highRisk);
    for (const d of C.DRIVERS) expect(Math.round((d.count / C.RISK.highRisk) * 100)).toBe(d.share);
  });

  it('breaks the 412 down by market, with horizons that only ever grow', () => {
    for (const d of C.DRIVERS) expect(sum(C.MARKETS.map((m) => C.RISK_BY_MARKET[d.id][m]))).toBe(d.count);
    expect(C.RISK_BY_MARKET.promo.Marshall).toBe(C.MARSHALL_COHORT.highRisk);
    expect(C.RISK_HORIZON[60].promo.Marshall).toBe(C.MARSHALL_COHORT.highRisk);
    for (const m of C.MARKETS) if (m !== 'Beeville' && m !== 'Sinton') expect(C.RISK_BY_MARKET.cable[m]).toBe(0);
    for (const d of C.DRIVERS)
      for (const m of C.MARKETS) {
        expect(C.RISK_HORIZON[30][d.id][m]).toBeLessThanOrEqual(C.RISK_HORIZON[60][d.id][m]);
        expect(C.RISK_HORIZON[60][d.id][m]).toBeLessThanOrEqual(C.RISK_BY_MARKET[d.id][m]);
      }
    expect(sum(D.MARSHALL_AUDIENCE.map((a) => a.count))).toBe(C.MARSHALL_COHORT.highRisk);
    expect(sum(D.MARSHALL_AUDIENCE.slice(0, 2).map((a) => a.count))).toBe(C.RISK_HORIZON[30].promo.Marshall);
    expect(D.TOP_AT_RISK).toHaveLength(25);
  });

  it('ties KGV-07 together (Step 3)', () => {
    expect(Math.round((C.KGV07.disconnects60d / C.KGV07.subscribers) * 1000) / 10).toBe(C.KGV07.ratePct);
    expect(Math.round((C.KGV07.ratePct / C.KGV07.baselinePct) * 10) / 10).toBe(C.KGV07.multiple);
    expect(D.KGV07_DISCONNECTS).toHaveLength(C.KGV07.disconnects60d);
    expect(D.KGV07_DISCONNECTS.filter((d) => d.reliability)).toHaveLength(C.KGV07.reliabilityCited);
    expect(D.KGV07_OUTAGES).toHaveLength(C.KGV07.outages30d);
    expect(sum(D.KGV07_OUTAGES.map((o) => o.durationHours))).toBe(C.KGV07.outageHours);
    for (const o of D.KGV07_OUTAGES) expect(o.daysAgo).toBeLessThanOrEqual(30);
    const others = D.KINGSVILLE_CABINETS.filter((c) => c.id !== C.KGV07.cabinet);
    for (const c of others) expect(c.ratePct).toBeLessThan(2);
  });

  it('reconciles October churn (Step 4)', () => {
    const r = C.RECON;
    expect(r.salesforceOrders - r.billingStops).toBe(r.gap);
    expect(r.moves + r.pending + r.duplicates).toBe(r.gap);
    expect(r.salesforceOrders - r.moves).toBe(r.reconciled);
    expect(Math.round((r.reconciled / C.BASE.activeSubs) * 1000) / 10).toBe(r.reconciledPct);
    expect(Math.round((r.salesforceOrders / C.BASE.activeSubs) * 1000) / 10).toBe(r.unreconciledPct);
  });

  it('keeps the competitive figures consistent (Steps 6 and 7)', () => {
    const last = D.BEEVILLE_TIMELINE.at(-1)!;
    const prior = D.BEEVILLE_TIMELINE.at(-2)!;
    expect(last.period).toBe(C.CABLE_OFFER.since.replace('October', 'Oct'));
    expect(Math.round((1 - last.adds / prior.adds) * 100)).toBe(C.CABLE_OFFER.addsDropPct);
    expect(last.cableLosses).toBe(C.CABLE_OFFER.cableDisconnects);
    expect(sum(D.BEEVILLE_TIMELINE.slice(-3, -1).map((p) => p.cableLosses))).toBe(C.CABLE_OFFER.cableDisconnectsPrior);
    for (const t of C.PRICE_PER_MBPS) {
      const mbps = t.tier === '1 Gig' ? 1000 : 500;
      expect(Math.round((t.lytePrice / mbps) * 100) / 100).toBe(t.lyte);
      expect(Math.round((t.cableStandardPrice / mbps) * 100) / 100).toBe(t.cableStandard);
      expect(t.lyte).toBeLessThan(t.cableStandard);
    }
    expect(C.PRICE_PER_MBPS[0].cablePromo).toBe(C.CABLE_OFFER.price / C.CABLE_OFFER.speedMbps);
    expect(C.FWA.byMarket.Uvalde).toBe(C.FWA.uvaldePct);
    const fwa = sum(BLOCK_GROUPS.map((b) => b.fwa));
    expect(Math.round((fwa / sum(BLOCK_GROUPS.map((b) => b.disconnects))) * 100)).toBe(C.FWA.uvaldePct);
    expect(BLOCK_GROUPS.filter((b) => b.flagged)).toHaveLength(C.FWA.blockGroups);
    expect(sum(BLOCK_GROUPS.filter((b) => b.flagged).map((b) => b.fwa)) / fwa).toBeGreaterThan(0.8);
    expect(OVERBUILD_SCHEMATIC.overlap).toBe(C.OVERBUILD.passings);
    expect(sum(OFFER_CAPTURE.map((a) => a.captured))).toBeGreaterThan(0);
  });

  it('keeps the market model consistent (Steps 8 and 9)', () => {
    const scored = D.CANDIDATES;
    expect(scored).toHaveLength(C.MODEL.scored);
    expect(scored.filter((c) => !c.removed && c.irr >= C.MODEL.hurdlePct)).toHaveLength(C.MODEL.clearing);
    expect(scored.filter((c) => !c.removed && c.irrBefore >= C.MODEL.hurdlePct)).toHaveLength(C.MODEL.clearingBefore);
    const top = [...scored].filter((c) => !c.removed).sort((a, b) => b.score - a.score)[0];
    expect(top.id).toBe(C.E07.id);
    expect(top.irr).toBe(C.E07.irr);
    expect(top.costPerPassing).toBe(C.E07.costPerPassing);
    expect(top.passings).toBe(C.E07.passings);
    const c03 = scored.find((c) => c.id === C.C03.id)!;
    expect(c03.removed).toBeTruthy();
    expect(c03.grantCommittedLocations).toBe(C.C03.committed);
    expect(c03.passings).toBe(C.C03.locations);
    // Cost per passing follows the design mix, and the pipeline blends to $1,780.
    for (const c of scored) {
      const mix = (C.MODEL.costAerial * c.aerialShare + C.MODEL.costUnderground * (100 - c.aerialShare)) / 100;
      expect(Math.abs(mix - c.costPerPassing)).toBeLessThanOrEqual(10);
    }
    const blended = sum(scored.map((c) => c.passings * c.costPerPassing)) / sum(scored.map((c) => c.passings));
    expect(Math.round(blended / 10) * 10).toBe(C.MODEL.blendedPipeline);
    // Strong-cable candidates use the recalibrated terminal penetration.
    for (const c of scored) expect(c.terminalPenetration).toBe(c.cableStrength === 'Strong' ? C.MODEL.terminalAfter : C.MODEL.terminalBefore);
    // Each candidate sits at its stated distance from its hub, to within 2 miles.
    for (const c of scored) expect(Math.abs(miles(CANDIDATE_POINTS[c.id], HUBS[c.hub]) - c.hubDistanceMi)).toBeLessThanOrEqual(2);
    const m12 = D.TAKE_RATE_CURVES.find((p) => p.month === 12)!;
    expect(m12.underwriting - m12.beeville!).toBe(C.MODEL.belowCurvePts);
    expect(m12.underwriting - m12.sinton!).toBe(C.MODEL.belowCurvePts);
    expect(D.TAKE_RATE_CURVES.at(-1)!.recalibrated).toBe(C.MODEL.terminalAfter);
    const cross = D.BUY_SENSITIVITY.find((p) => p.buy === p.build)!;
    expect(cross.churn).toBe(C.BUILD_VS_BUY.crossoverChurnPct);
    expect(D.BUY_SENSITIVITY.find((p) => p.churn === 12)!.buy).toBe(C.BUILD_VS_BUY.buyIrr);
  });

  it('ties the acquired operator together (Step 10)', () => {
    expect(C.ACQ.addresses - C.ACQ.matched).toBe(C.ACQ.review);
    expect(Math.round((C.ACQ.matched / C.ACQ.addresses) * 1000) / 10).toBe(C.ACQ.matchPct);
    expect(sum(D.REVIEW_QUEUE.map((r) => r.count))).toBe(C.ACQ.review);
    expect(D.REVIEW_QUEUE[0].reason.toLowerCase()).toContain('rural route');
    const c = D.CHURN_BY_SOURCE;
    expect(c.combined.subs).toBe(C.COMBINED_SUBS);
    const events = C.RECON.reconciled + (C.ACQ.activeSubs * C.ACQ.churnPct) / 100;
    expect(Math.round((events / C.COMBINED_SUBS) * 1000) / 10).toBe(c.combined.churnPct);
    for (const v of Object.values(c)) expect(sum(Object.values(v.drivers))).toBe(100);
  });

  it('gives each leader three signals and four KPIs, every one traced to a source', () => {
    for (const key of ['cx', 'revenue', 'planning'] as const) {
      expect(SIGNALS[key]).toHaveLength(3);
      expect(KPIS[key]).toHaveLength(4);
      // The briefing stays scannable: one line each, three sources at most.
      for (const s of SIGNALS[key]) {
        expect(s.sources?.length, s.id).toBeGreaterThan(0);
        expect(s.sources!.length, `${s.id} sources`).toBeLessThanOrEqual(3);
        expect(String(s.metric_text).length, `${s.id} metric_text`).toBeLessThanOrEqual(24);
        expect(String(s.title).length, `${s.id} title`).toBeLessThanOrEqual(40);
        expect(String(s.description).length, `${s.id} description`).toBeLessThanOrEqual(110);
        expect(String(s.trend).length, `${s.id} action`).toBeLessThanOrEqual(45);
      }
      for (const k of KPIS[key]) expect(k.source.length, k.id).toBeGreaterThan(0);
    }
    expect(KPIS.cx.find((k) => k.id === 'atRisk')!.value).toBe('$94K');
  });

  it('names every architecture layer and the four artifacts Lyte keeps', () => {
    expect(ARCHITECTURE.map((l) => l.layer)).toEqual(['Sources', 'Ingestion', 'Storage and model', 'Semantic layer', 'Intelligence', 'Experience']);
    expect(PORTABILITY.map((p) => p.artifact)).toEqual(['Engineered feature data', 'Prompt libraries', 'Integration pipeline code', 'Logic documentation']);
  });
});

// ─── The conversation ───────────────────────────────────────────────────────

type Flow = { ai_message?: string; suggested_chips?: string[]; capability?: string; points?: string[] };

const LEADERS: Array<{ m: PersonaManifest; end: string; endChip: string | null; probes: Array<[string, string]> }> = [
  {
    m: cx as PersonaManifest,
    end: 'lc_action',
    endChip: CHIP.toRowan,
    probes: [
      [CHIP.riskFull, 'lc_risk'],
      ['which customers are most likely to cancel in the next 90 days', 'lc_risk'],
      ['Before I take 1.6% to the COO, can I trust that number?', 'lc_trust'],
      [CHIP.promoLeaving, 'lc_promo'],
      [CHIP.acquired, 'x_onboard'],
      ['Which cable company is it? Name the competitor', 'x_boundary_names'],
      ["Is this Lyte's real customer data?", 'x_boundary_data'],
      ['what is the weather in Houston', '__default__'],
    ],
  },
  {
    m: revenue as PersonaManifest,
    end: 'lr_fwa',
    endChip: CHIP.toParker,
    probes: [
      ['How did cable respond in Beeville after we launched, and are they targeting our addresses now?', 'lr_cable'],
      [CHIP.pricingFull, 'lr_pricing'],
      [CHIP.churnMix, 'lr_mix'],
      ['Which cable company is it? Name the competitor', 'x_boundary_names'],
    ],
  },
  {
    m: planning as PersonaManifest,
    end: 'x_onboard',
    endChip: null,
    probes: [
      [CHIP.bestReturn, 'lp_rank'],
      [CHIP.hubs, 'lp_hubs'],
      [CHIP.buildOrBuyFull, 'lp_buy'],
      ['We closed on Acquired Operator A last week. Can leadership see them in the same views yet?', 'x_onboard'],
      ['Who is Acquired Operator A? Name the acquired operator', 'x_boundary_names'],
    ],
  },
];

describe.each(LEADERS)('$m.id conversation', ({ m, end, endChip, probes }) => {
  const flows = m.flows.chatFlows as Record<string, Flow>;
  const chips = m.flows.chipToFlowKey;

  beforeEach(resetLyteState);

  it('routes every chip to a turn that exists', () => {
    for (const [chip, key] of Object.entries(chips)) expect(flows[key], `"${chip}" → "${key}"`).toBeDefined();
  });

  it('routes every chip a turn offers, and every opening chip and signal', () => {
    const offered = [...m.ui.initialChips, ...Object.values(m.ui.signalToChip)];
    for (const f of Object.values(flows)) offered.push(...(f.suggested_chips ?? []));
    for (const chip of offered) expect(chips[chip], `unrouted chip "${chip}"`).toBeDefined();
  });

  it('gives every turn text and a capability tag with a callout', () => {
    const triggers = new Set(m.ui.capabilityCallouts.map((c) => c.trigger));
    for (const [key, f] of Object.entries(flows)) {
      expect(f.ai_message?.trim(), key).toBeTruthy();
      if (key.startsWith('lyte_handoff_') || key.startsWith('__')) continue;
      expect(f.capability, key).toBeTruthy();
      expect(triggers.has(m.ui.flowKeyToCapabilityTrigger[key]), `${key} capability callout`).toBe(true);
    }
  });

  it('says one sentence above a card, and keeps the greeting short', () => {
    const greeting = flows[m.ui.greetingFlowKey].ai_message!;
    expect(greeting.length).toBeLessThanOrEqual(260);
    expect(greeting.split(/(?<=[.?!])\s+/).length).toBeLessThanOrEqual(2);
    for (const [key, f] of Object.entries(flows)) {
      if (!m.answers?.({ flowKey: key }, m.signals)?.length) continue;
      const sentences = f.ai_message!.replace(/\b(\d)\.(\d)/g, '$1_$2').split(/(?<=[.?!])\s+(?=[A-Z])/);
      expect(sentences.length, `${key}: "${f.ai_message}"`).toBe(1);
    }
  });

  it('walks the highlighted chips from the greeting to the end of its act without looping', () => {
    const visited: string[] = [];
    let key: string | undefined = m.ui.greetingFlowKey;
    while (key && visited.length < 20) {
      expect(visited, `loops back to ${key}: ${visited.join(' → ')}`).not.toContain(key);
      visited.push(key);
      m.flows.onFlowEnter?.(key);
      if (key === end) break;
      const chip: string = m.ui.goldenPathChip[key];
      expect(flows[key].suggested_chips, `${key} highlights "${chip}" without offering it`).toContain(chip);
      key = chips[chip];
    }
    expect(visited.at(-1)).toBe(end);
    if (endChip) {
      expect(m.ui.goldenPathChip[end]).toBe(endChip);
      expect(chips[endChip]).toMatch(/^lyte_handoff_lyte_/);
    } else {
      expect(m.ui.goldenPathChip[end]).toBeUndefined();
    }
  });

  it('highlights a chip each turn actually offers', () => {
    for (const [key, chip] of Object.entries(m.ui.goldenPathChip)) expect(flows[key]?.suggested_chips ?? [], key).toContain(chip);
  });

  it('hands off by switching persona, never by adding a turn', () => {
    const handoffs = Object.entries(chips).filter(([, k]) => k.startsWith('lyte_handoff_'));
    for (const [, k] of handoffs) expect(m.flows.interceptFlow?.(k, () => {})).toBe(true);
    expect(m.flows.interceptFlow?.(m.ui.greetingFlowKey, () => {})).toBe(false);
  });

  it('records which systems the turn read', () => {
    m.flows.onFlowEnter?.(m.ui.greetingFlowKey);
    expect(getLyteState().lit[m.id]?.length).toBeGreaterThan(0);
  });

  it.each(probes)('"%s" lands on %s', (query, expected) => {
    expect(matchInput(m.flows, query).flowKey).toBe(expected);
  });
});

describe('Lyte spec turns', () => {
  const all = { ...coraFlows(), ...rowanFlows(), ...parkerFlows(), ...sharedFlows() };

  it('scripts all ten spec steps, each with its spec capability', () => {
    const byStep = Object.fromEntries(Object.values(all).filter((f) => f.step).map((f) => [f.step, f.capability]));
    expect(byStep).toEqual({
      1: 'Proactive Intelligence',
      2: 'Predictive Intelligence',
      3: 'Anomaly Detection',
      4: 'Friction Observability',
      5: 'Automated Action',
      6: 'Converged Conversation',
      7: 'Anomaly Detection',
      8: 'Predictive Intelligence',
      9: 'Automated Action',
      10: 'Friction Observability',
    });
  });

  it('keeps every spec figure on screen: in the lead or the card points', () => {
    const shown = (key: string) => [all[key].ai_message, ...(all[key].points ?? [])].join(' ');
    const expectations: Record<string, string[]> = {
      lc_risk: ['412', '6%', '$94K', '41%', '27%', '19%', '13%', '18%', '9%', '55%', '$52K'],
      lc_network: ['KGV-07', '340', '4.7%', '1.5%', '11 hours', '9 of 16'],
      lc_trust: ['112', '97', '15-account', '9', '4 are pending', '2 are duplicate', '103', '6,840', '1.5%'],
      lc_action: ['61%', '$8', '48%', '34%', '118', '30 days', '22', 'KGV-07', '340'],
      lr_cable: ['60 days', 'October 14', '500 Mbps', '$40', '12-month', '22%', '23', '4', '6.1 to 1', '2.8 to 1', '$0.07', '$0.11'],
      lr_fwa: ['14%', '26%', '3 block groups', '$40,000', '2,100'],
      lp_rank: ['14', '12%', 'E-07', '4,200', '$1,620', '88%', '34 miles', '7.8-year', '14.6%', '36%', '40%', '4 points', '2 candidates', 'C-03', '1,900', '4,600'],
      lp_buy: ['1,300', '18 months', '60%', '$1,940', '$1,620', '15.1%', '14.6%', '20%'],
      x_onboard: ['4 days', '5,180', '4,860', '93.8%', '320', '4,700', '2.3%', '1.5%', 'completeness flag'],
    };
    for (const [key, figures] of Object.entries(expectations)) for (const f of figures) expect(shown(key), `${key} shows ${f}`).toContain(f);
  });

  it('keeps every answer short: a lead of 160 characters and at most three short points', () => {
    for (const [key, f] of Object.entries(all)) {
      expect(f.ai_message.length, `${key} lead`).toBeLessThanOrEqual(160);
      expect((f.points ?? []).length, `${key} points`).toBeLessThanOrEqual(3);
      for (const p of f.points ?? []) expect(p.length, `${key} point "${p}"`).toBeLessThanOrEqual(160);
    }
  });

  it('leads the hub table with the candidate the answer names', () => {
    const specs = (planning as PersonaManifest).answers!({ flowKey: 'lp_hubs' }, []) ?? [];
    const table = specs.find((sp) => sp.type === 'data_table')!.props as { rows: Array<{ id: string }> };
    expect(table.rows[0].id).toBe(C.E07.id);
    expect(all.lp_hubs.ai_message).toContain(C.E07.id);
  });

  it('drafts every action the script promises', () => {
    for (const id of ['marshall_campaign', 'kgv07_ticket', 'kingsville_credit', 'ic_memo', 'beeville_counter', 'uvalde_entry_tier', 'acq_playbook']) expect(ACTIONS[id], id).toBeDefined();
  });
});

describe('Lyte never names what it must not', () => {
  const text = JSON.stringify([coraFlows(), rowanFlows(), parkerFlows(), sharedFlows(), SIGNALS, KPIS, ACTIONS, D, ARCHITECTURE]);

  it('names no competitor brand', () => {
    for (const brand of ['Spectrum', 'Charter', 'Comcast', 'Xfinity', 'Cox', 'Suddenlink', 'Optimum', 'T-Mobile', 'Verizon', 'AT&T', 'Starlink', 'Sparklight', 'Vexus', 'Astound', 'Brightspeed', 'Frontier']) expect(text, brand).not.toContain(brand);
  });

  it('names no internal staff and shows no presentation date', () => {
    for (const name of ['Lam', 'Huynh', 'Srinivas', 'Chamarthi', 'Aamer', 'Abbasi']) expect(text, name).not.toMatch(new RegExp(`\\b${name}\\b`));
    for (const date of ['November 3', 'Nov 3', '2026-11-03', 'November 2']) expect(text, date).not.toContain(date);
  });
});
